import React, { useState, useLayoutEffect, useMemo, useEffect, useRef } from "react";
import { useHistory, useLocation } from "react-router-dom";
import { useSubheader } from "../../../../_metronic/layout";
import { useIntl } from "react-intl";
import { useMutation } from "@apollo/client";
import { useSelector } from "react-redux";
import { useToasts } from "react-toast-notifications";
import AsideMenu from "./components/AsideMenu";
import { NestedGridLayout } from "./NestedGridLayout";
import { SectionProvider, useSectionContext } from "./contexts/SectionContext";
import mutate_opUpsertWorkspace from "../../../../graphql/mutate_opUpsertWorkspace";
import { transformWorkspaceDataForAPI } from "./utils/transformWorkspaceData";
import { transformWorkspaceDataFromAPI } from "./utils/transformWorkspaceDataFromAPI";
import { SECTION_TYPE_IDS } from "./constants/sectionTypes";
import LoadingDialog from "../../ProductsStore/product-new/LoadingDialog";
import ConfirmActiveModal from "../workspace-list/components/modals/ConfirmActiveModal";
import { Helmet } from "react-helmet";

const CreateWorkspaceContent = () => {
	const { formatMessage } = useIntl();
	const { setBreadcrumbs } = useSubheader();
	const history = useHistory();
	const location = useLocation();
	const { addToast } = useToasts();
	const user = useSelector((state) => state.auth.user);
	console.log('user', user);
	const sectionContext = useSectionContext();
	const hasMarkedSectionsRef = useRef(false);

	const prefillWorkspace = location.state?.templateWorkspace || null;

	const initialWorkspaceData = useMemo(() => {
		if (prefillWorkspace) return transformWorkspaceDataFromAPI(prefillWorkspace);
		return null;
	}, [prefillWorkspace]);

	const [workspaceName, setWorkspaceName] = useState(prefillWorkspace?.name || "");
	const [workspaceFilter, setWorkspaceFilter] = useState({
		rangeTime: prefillWorkspace?.filter?.rangeTime || [],
		connectorChannelCode: prefillWorkspace?.filter?.connectorChannelCode || "",
	});

	useEffect(() => {
		if (prefillWorkspace?.name) setWorkspaceName(prefillWorkspace.name);
		setWorkspaceFilter({
			rangeTime: prefillWorkspace?.filter?.rangeTime || [],
			connectorChannelCode: prefillWorkspace?.filter?.connectorChannelCode || "",
		});
	}, [prefillWorkspace]);

	// Đánh dấu NEWS/ERROR đã được add khi có init dữ liệu (giống edit)
	useEffect(() => {
		if (hasMarkedSectionsRef.current) return;
		if (!initialWorkspaceData?.sections) return;
		const markSectionAdded = sectionContext?.markSectionAdded;
		if (!markSectionAdded) return;

		initialWorkspaceData.sections.forEach((s) => {
			if ([SECTION_TYPE_IDS.NEWS, SECTION_TYPE_IDS.ERROR].includes(s.type)) {
				markSectionAdded(s.type);
			}
		});
		hasMarkedSectionsRef.current = true;
	}, [initialWorkspaceData, sectionContext]);

	const [showConfirmActiveModal, setShowConfirmActiveModal] = useState(false);

	const [opUpsertWorkspace, { loading: loadingSaveWorkspace }] = useMutation(
		mutate_opUpsertWorkspace,
		{
			awaitRefetchQueries: true,
		}
	);

	useLayoutEffect(() => {
		setBreadcrumbs([
			{
				title: formatMessage({ defaultMessage: "Tạo Workspace" }),
			},
		]);
	}, [formatMessage, setBreadcrumbs]);

	const handleCancel = () => {
		history.goBack();
	};

	/** Check xem có thể enable button save không */
	const canSave = useMemo(() => {
		const hasName = workspaceName.trim().length > 0;
		const sectionsCount = sectionContext?.sectionsCount || 0;
		const hasSections = sectionsCount > 0;
		return hasName || hasSections;
	}, [sectionContext, workspaceName]);

	/** Validate workspace trước khi lưu */
	const validateWorkspace = (workspaceData) => {
		const nameLength = workspaceName.trim().length;
		const hasName = nameLength > 0;
		const hasSections = workspaceData?.sections?.length > 0;

		if (!hasName && !hasSections) {
			return {
				isValid: false,
				message: formatMessage({
					defaultMessage: "Vui lòng đặt tên workspace hoặc thêm ít nhất 1 section",
				}),
			};
		}

		if (!hasName) {
			return {
				isValid: false,
				message: formatMessage({
					defaultMessage: "Vui lòng đặt tên workspace",
				}),
			};
		}

		if (nameLength > 120) {
			return {
				isValid: false,
				message: formatMessage({
					defaultMessage: "Tên workspace không được vượt quá 120 ký tự",
				}),
			};
		}

		if (!hasSections) {
			return {
				isValid: false,
				message: formatMessage({
					defaultMessage: "Vui lòng thêm ít nhất 1 section",
				}),
			};
		}

		return { isValid: true };
	};

	/** Lưu workspace (draft hoặc save and use) */
	const handleSaveWorkspace = async (isDefault = false) => {
		if (!sectionContext) {
			addToast(
				formatMessage({ defaultMessage: "Không thể lấy dữ liệu workspace" }),
				{ appearance: "error" }
			);
			return;
		}

		// Lấy workspace data từ NestedGridLayout
		const workspaceData = sectionContext?.refs?.getWorkspaceData?.current?.();
		if (!workspaceData) {
			addToast(
				formatMessage({ defaultMessage: "Không thể lấy dữ liệu workspace" }),
				{ appearance: "error" }
			);
			return;
		}

		// Validate
		const validation = validateWorkspace(workspaceData);
		if (!validation.isValid) {
			addToast(validation.message, { appearance: "warning" });
			return;
		}

		// Transform data sang format API
		const configData = transformWorkspaceDataForAPI(workspaceData);

		try {
			const { data } = await opUpsertWorkspace({
				variables: {
					input: {
						name: workspaceName.trim(),
						config: JSON.stringify(configData),
						description: "",
						is_default: isDefault ? true : false,
						is_template: false,
						sme_id: user?.sme_id,
						user_id: user?.id,
					},
				},
			});

			if (data?.opUpsertWorkspace?.success) {
				const successMessage = isDefault
					? formatMessage({ defaultMessage: "Lưu và sử dụng thành công" })
					: formatMessage({ defaultMessage: "Lưu nháp thành công" });
				addToast(successMessage, { appearance: "success" });
				history.push("/workspace/list");
			} else {
				const errorMessage = data?.opUpsertWorkspace?.message ||
					(isDefault
						? formatMessage({ defaultMessage: "Lưu và sử dụng thất bại" })
						: formatMessage({ defaultMessage: "Lưu nháp thất bại" }));
				addToast(errorMessage, { appearance: "error" });
			}
		} catch (error) {
			console.error("Error saving workspace:", error);
			addToast(
				formatMessage({ defaultMessage: "Có lỗi xảy ra khi lưu workspace" }),
				{ appearance: "error" }
			);
		}
	};

	const handleSaveDraft = () => {
		handleSaveWorkspace(false);
	};

	const handleSaveAndUse = () => {
		const skipConfirm = localStorage.getItem('workspace_confirm_skip') === '1';

		if (skipConfirm) {
			handleSaveWorkspace(true);
		} else {
			setShowConfirmActiveModal(true);
		}
	};

	const handleConfirmActive = (checked) => {
		if (checked) {
			localStorage.setItem('workspace_confirm_skip', '1');
		}
		setShowConfirmActiveModal(false);
		handleSaveWorkspace(true);
	};

	return (
		<>
			<LoadingDialog show={loadingSaveWorkspace} />
			{showConfirmActiveModal && (
				<ConfirmActiveModal
					show={showConfirmActiveModal}
					workspace={{ name: workspaceName }}
					onHide={() => setShowConfirmActiveModal(false)}
					onConfirm={handleConfirmActive}
				/>
			)}
			<div
				style={{
					display: "flex",
					fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
					minHeight: "100vh",
					marginTop: -66,
					marginRight: -14,
					marginLeft: -14,
				}}

			>
				<Helmet
					titleTemplate={formatMessage({ defaultMessage: `Tạo workspace - UpS` })}
					defaultTitle={formatMessage({ defaultMessage: `Tạo workspace - UpS` })}
				>
					<meta name="description" content={formatMessage({ defaultMessage: `Tạo workspace - UpS` })} />
				</Helmet>
				<AsideMenu
					workspaceName={workspaceName}
					setWorkspaceName={setWorkspaceName}
					onCancel={handleCancel}
					onSaveDraft={handleSaveDraft}
					onSaveAndUse={handleSaveAndUse}
					isSaving={loadingSaveWorkspace}
					isDisabled={!canSave}
				/>
				<div
					style={{
						marginLeft: "240px",
						flex: 1,
						width: "calc(100% - 240px)",
					}}
				>
					<div style={{
						backgroundColor: 'white', 
						borderBottom: '1px solid #D9D9D9',	
						padding: "24px 0px"
					}}>
						<h2 style={{ fontWeight: 'bold', fontSize: 16, paddingLeft: 20, marginBottom: 0 }}>Xem trước</h2>
					</div>
					<NestedGridLayout
						workspace={{
							name: workspaceName,
							filter: workspaceFilter,
						}}
						initialWorkspaceData={initialWorkspaceData}
					/>
				</div>
			</div>
		</>
	);
};

const CreateWorkspace = () => {
	return (
		<SectionProvider>
			<CreateWorkspaceContent />
		</SectionProvider>
	);
};

export default CreateWorkspace;
