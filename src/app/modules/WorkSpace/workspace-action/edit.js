import React, { useState, useLayoutEffect, useMemo, useRef } from "react";
import { useHistory, useParams } from "react-router-dom";
import { useSubheader } from "../../../../_metronic/layout";
import { useIntl } from "react-intl";
import { useMutation, useQuery } from "@apollo/client";
import { useSelector } from "react-redux";
import { useToasts } from "react-toast-notifications";
import AsideMenu from "./components/AsideMenu";
import { NestedGridLayout } from "./NestedGridLayout";
import { SectionProvider, useSectionContext } from "./contexts/SectionContext";
import mutate_opUpsertWorkspace from "../../../../graphql/mutate_opUpsertWorkspace";
import query_opFindWorkSpace from "../../../../graphql/query_ opFindWorkSpace";
import { transformWorkspaceDataForAPI } from "./utils/transformWorkspaceData";
import { transformWorkspaceDataFromAPI } from "./utils/transformWorkspaceDataFromAPI";
import { SECTION_TYPE_IDS } from "./constants/sectionTypes";
import LoadingDialog from "../../ProductsStore/product-new/LoadingDialog";
import ConfirmActiveModal from "../workspace-list/components/modals/ConfirmActiveModal";
import { Helmet } from "react-helmet";

const EditWorkspaceContent = () => {
    const { id } = useParams();
    const { formatMessage } = useIntl();
    const { setBreadcrumbs } = useSubheader();
    const history = useHistory();
    const { addToast } = useToasts();
    const user = useSelector((state) => state.auth.user);
    const sectionContext = useSectionContext();

    const [workspaceName, setWorkspaceName] = useState("");
    const [workspaceFilter] = useState({
        rangeTime: [],
        connectorChannelCode: "",
    });
    const [showConfirmActiveModal, setShowConfirmActiveModal] = useState(false);
    const hasMarkedSectionsRef = useRef(false);

    const { data: workspaceData, loading: loadingWorkspace } = useQuery(
        query_opFindWorkSpace,
        {
            variables: { id: Number(id) },
            skip: !id,
            fetchPolicy: "cache-and-network",
        }
    );

    // API data
    const apiWorkspaceData = workspaceData?.opFindWorkSpace;

    // Transform data from API → FE format
    const initialWorkspaceData = useMemo(() => {
        if (apiWorkspaceData) return transformWorkspaceDataFromAPI(apiWorkspaceData);
        return null;
    }, [apiWorkspaceData]);

    const [opUpsertWorkspace, { loading: loadingSaveWorkspace }] = useMutation(
        mutate_opUpsertWorkspace,
        { awaitRefetchQueries: true }
    );

    // Breadcrumb
    useLayoutEffect(() => {
        setBreadcrumbs([
            { title: formatMessage({ defaultMessage: "Chỉnh sửa Workspace" }) },
        ]);
    }, [formatMessage, setBreadcrumbs]);

    // Fill workspace name
    useLayoutEffect(() => {
        if (apiWorkspaceData?.name) setWorkspaceName(apiWorkspaceData.name);
    }, [apiWorkspaceData]);

    // Mark NEWS + ERROR sections
    const markSectionAdded = sectionContext?.markSectionAdded;
    useLayoutEffect(() => {
        if (hasMarkedSectionsRef.current) return; // Đã mark rồi
        if (!initialWorkspaceData?.sections) return; // Chưa có data
        if (!markSectionAdded) return; // Context chưa sẵn sàng

        initialWorkspaceData.sections.forEach((s) => {
            if ([SECTION_TYPE_IDS.NEWS, SECTION_TYPE_IDS.ERROR].includes(s.type)) {
                markSectionAdded(s.type);
            }
        });
        hasMarkedSectionsRef.current = true;
    }, [initialWorkspaceData, markSectionAdded]);

    // Can Save check
    const canSave = useMemo(() => {
        const hasName = workspaceName.trim().length > 0;
        const sectionsCount = sectionContext?.sectionsCount || 0;
        return hasName || sectionsCount > 0;
    }, [sectionContext, workspaceName]);

    // Validation
    const validateWorkspace = (workspaceData) => {
        const trimmed = workspaceName.trim();
        const hasName = trimmed.length > 0;
        const hasSections = workspaceData?.sections?.length > 0;

        if (!hasName && !hasSections)
            return { isValid: false, message: formatMessage({ defaultMessage: "Vui lòng đặt tên workspace hoặc thêm ít nhất 1 section" }) };

        if (!hasName)
            return { isValid: false, message: formatMessage({ defaultMessage: "Vui lòng đặt tên workspace" }) };

        if (trimmed.length > 120)
            return { isValid: false, message: formatMessage({ defaultMessage: "Tên workspace không được vượt quá 120 ký tự" }) };

        if (!hasSections)
            return { isValid: false, message: formatMessage({ defaultMessage: "Vui lòng thêm ít nhất 1 section" }) };

        return { isValid: true };
    };

    // Save workspace
    const saveWorkspace = async (isDefault) => {
        const workspaceData = sectionContext?.refs?.getWorkspaceData?.current?.();
        if (!workspaceData) {
            addToast(formatMessage({ defaultMessage: "Không thể lấy dữ liệu workspace" }), { appearance: "error" });
            return;
        }

        const validation = validateWorkspace(workspaceData);
        if (!validation.isValid) {
            addToast(validation.message, { appearance: "warning" });
            return;
        }

        const configData = transformWorkspaceDataForAPI(workspaceData);

        try {
            const res = await opUpsertWorkspace({
                variables: {
                    input: {
                        id: Number(id),
                        name: workspaceName.trim(),
                        config: JSON.stringify(configData),
                        description: "",
                        is_default: isDefault ? true : (apiWorkspaceData?.is_default ?? false),
                        is_template: false,
                        sme_id: user?.sme_id,
                        user_id: user?.id,
                    },
                },
            });

            const success = res?.data?.opUpsertWorkspace?.success;
            const msg = success
                ? (isDefault
                    ? formatMessage({ defaultMessage: "Lưu và sử dụng thành công" })
                    : formatMessage({ defaultMessage: "Cập nhật workspace thành công" }))
                : (res?.data?.opUpsertWorkspace?.message ||
                    (isDefault
                        ? formatMessage({ defaultMessage: "Lưu và sử dụng thất bại" })
                        : formatMessage({ defaultMessage: "Cập nhật workspace thất bại" })));

            addToast(msg, { appearance: success ? "success" : "error" });

            if (success) history.push("/workspace/list");
        } catch (e) {
            addToast(formatMessage({ defaultMessage: "Có lỗi xảy ra khi lưu workspace" }), { appearance: "error" });
        }
    };

    const handleSaveDraft = () => saveWorkspace(false);

    const handleSaveAndUse = () => {
        const skip = localStorage.getItem("workspace_confirm_skip") === "1";
        if (skip) return saveWorkspace(true);
        setShowConfirmActiveModal(true);
    };

    const handleConfirmActive = (checked) => {
        if (checked) localStorage.setItem("workspace_confirm_skip", "1");
        setShowConfirmActiveModal(false);
        saveWorkspace(true);
    };

    if (loadingWorkspace) return <LoadingDialog show={loadingWorkspace} />;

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
            <Helmet
                titleTemplate={formatMessage({ defaultMessage: `Chỉnh sửa workspace - UpS` })}
                defaultTitle={formatMessage({ defaultMessage: `Chỉnh sửa workspace - UpS` })}
            >
                <meta name="description" content={formatMessage({ defaultMessage: `Chỉnh sửa workspace - UpS` })} />
            </Helmet>

            <div style={{
                display: "flex", fontFamily: "Inter, sans-serif", minHeight: "100vh",
                marginTop: -66,
                marginRight: -14,
                marginLeft: -14,
            }}>
                <AsideMenu
                    workspaceName={workspaceName}
                    setWorkspaceName={setWorkspaceName}
                    onCancel={() => history.goBack()}
                    onSaveDraft={handleSaveDraft}
                    onSaveAndUse={handleSaveAndUse}
                    isSaving={loadingSaveWorkspace}
                    isDisabled={!canSave}
                />

                <div style={{ marginLeft: "240px", flex: 1, width: "calc(100% - 240px)" }}>
                    <div style={{
                        backgroundColor: 'white',
                        borderBottom: '1px solid #D9D9D9',
                        padding: "24px 0px"
                    }}>
                        <h2 style={{ fontWeight: 'bold', fontSize: 16, paddingLeft: 20, marginBottom: 0 }}>Xem trước</h2>
                    </div>
                    <NestedGridLayout
                        workspace={{ name: workspaceName, filter: workspaceFilter }}
                        initialWorkspaceData={initialWorkspaceData}
                    />
                </div>
            </div>
        </>
    );
};

const EditWorkspace = () => (
    <SectionProvider>
        <EditWorkspaceContent />
    </SectionProvider>
);

export default EditWorkspace;
