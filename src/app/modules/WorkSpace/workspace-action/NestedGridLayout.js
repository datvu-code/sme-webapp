import React, { useState, useCallback, useEffect, useRef, useMemo } from "react";
import { Responsive, WidthProvider } from "react-grid-layout";
import { useIntl } from "react-intl";
import { useToasts } from "react-toast-notifications";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
import GridBackground from "./components/GridBackground";
import SectionPanel from "./components/SectionPanel";
import InnerGrid from "./components/InnerGrid";
import ModalSelectWidget from "./components/ModalSelectWidget";
import NewsSection from "./components/NewsSection";
import ErrorSection from "./components/ErrorSection";
import ModalSeclectAlert from "./components/ModalSeclectAlert";
import { useRglWidth } from "./hooks/useRglWidth";
import { useCubeMeta } from "../../../../utils/useCubeQueryCustom";
import { getDefaultSectionConfig, canAddMultiple, SECTION_TYPE_IDS } from "./constants/sectionTypes";
import { useSectionContext } from "./contexts/SectionContext";
import { injectGridLayoutStyles } from "./styles";
import { findFirstFit, validateLayoutRows as validateLayoutRowsHelper, getMaxRowsForSection, getSectionMinHeight } from "./utils/gridHelpers";
import useAlerts from "./hooks/useAlert";
import { mappingName, generateColorRange } from "../../Report/report-dashboard-edit/helpers";

const MAX_ROWS = 24;

const ResponsiveGridLayout = WidthProvider(Responsive);

// Inject CSS styles
injectGridLayoutStyles();

export const NestedGridLayout = ({
	workspace,
	workspaceName,
	workspaceFilter,
	initialWorkspaceData,
	isPreview = false,
	isHomepage = false,
}) => {
	const workspaceNameValue = workspace?.name ?? workspaceName ?? "";
	const workspaceFilterValue = workspace?.filter ?? workspaceFilter ?? { rangeTime: ["2025-12-01", "2025-12-07"], connectorChannelCode: "" };

	const sectionContext = useSectionContext();

	const onAddSectionRef = sectionContext?.refs?.addSection;
	const onAddNewsSectionRef = sectionContext?.refs?.addNewsSection;
	const onAddErrorSectionRef = sectionContext?.refs?.addErrorSection;
	const onGetWorkspaceDataRef = sectionContext?.refs?.getWorkspaceData;
	const onSectionRemovedCallback = sectionContext?.onSectionRemoved;
	const setSectionsCount = sectionContext?.setSectionsCount;
	const { formatMessage } = useIntl();
	const { addToast } = useToasts();
	const gridLayoutRef = useRef(null);
	const rglWidth = useRglWidth(gridLayoutRef);
	const { allCubes } = useCubeMeta();
	const timeDimensions = useMemo(() => {
		if (!allCubes) return [];
		return allCubes.flatMap((cube) => cube.dimensions.filter((dim) => dim.type === "time")?.map((item) => item?.name));
	}, [allCubes]);

	const alerts = useAlerts(initialWorkspaceData);
	const { sectionSelectedMessages, setSectionSelectedMessages, flatAlerts, loadingAlertStats } = alerts;
	// Map theo type + message để tránh nhầm lẫn giữa error / warning
	const alertIdByTypeAndMessage = useMemo(() => {
		const map = {};
		const addToMap = (type, message, id) => {
			if (!type || !message || !id) return;
			const key = `${type}|${message}`;
			if (!map[key]) {
				map[key] = id;
			}
			// fallback khi type không xác định (giữ lần gặp đầu tiên)
			if (!map[message]) {
				map[message] = id;
			}
		};

		flatAlerts.forEach((a) => {
			addToMap(a?.type, a?.message_error, a?.id);
		});

		const statItems = alerts.alertStatsData?.report_alert_stats?.items || [];
		statItems.forEach((it) => {
			// report_alert_stats có thể không trả type, nên chỉ set nếu có
			const type = (it?.type || "").toLowerCase();
			addToMap(type, it?.message_error, it?.alert_id);
		});

		return map;
	}, [flatAlerts, alerts.alertStatsData]);

	const initialOuterLayout = [];
	const [outerLayout, setOuterLayout] = useState(initialOuterLayout);
	const validLayoutRef = useRef(initialOuterLayout);

	// Update sections count trong context mỗi khi outerLayout thay đổi
	useEffect(() => {
		if (setSectionsCount) {
			setSectionsCount(outerLayout.length);
		}
	}, [outerLayout, setSectionsCount]);

	const [innerLayouts, setInnerLayouts] = useState({});
	const [showModalSelectWidget, setShowModalSelectWidget] = useState(false);
	const [currentSectionId, setCurrentSectionId] = useState(null);
	const [sectionTitlesState, setSectionTitles] = useState({});
	const [sectionLinks, setSectionLinks] = useState({});
	const [sectionTypes, setSectionTypes] = useState({});
	const [activeSectionId, setActiveSectionId] = useState(null);
	const [primaryColor, setPrimaryColor] = useState("#ff5628");
	const [showModalSelectAlert, setShowModalSelectAlert] = useState(false);
	const [currentActiveTab, setCurrentActiveTab] = useState("error");
	const hasLoadedInitialDataRef = useRef(false);

	useEffect(() => {
		setSectionTitles({});
	}, [formatMessage]);

	/** Tính số hàng cho grid background dựa trên layout hiện tại */
	const calculateRows = useCallback(() => {
		if (outerLayout.length === 0) return Math.min(20, MAX_ROWS);
		const maxY = Math.max(...outerLayout.map((s) => (s.y || 0) + (s.h || 8)));
		return Math.min(Math.max(20, maxY + 4), MAX_ROWS);
	}, [outerLayout]);


	/** Lấy border style cho section dựa trên active state */
	const getSectionBorder = useCallback(
		(sectionId) => {
			return sectionId === activeSectionId ? "2px solid #1890ff" : "1px solid #E0E0E0";
		},
		[activeSectionId]
	);

	/** Xử lý thay đổi layout của sections (chỉ cập nhật state, không validate) */
	const handleOuterLayoutChange = useCallback((layout) => {
		setOuterLayout(layout);
	}, []);

	/** Xử lý khi bắt đầu drag section */
	const handleDragStart = useCallback((layout, oldItem) => {
		setActiveSectionId(oldItem.i);
	}, []);

	/** Xử lý khi bắt đầu resize section */
	const handleResizeStart = useCallback((layout, oldItem) => {
		setActiveSectionId(oldItem.i);
	}, []);

	/** Xử lý khi kết thúc drag section (validate và revert nếu vượt quá MAX_ROWS) */
	const handleDragStop = useCallback(
		(layout, oldItem, newItem, placeholder, e, element) => {
			setOuterLayout(layout);
		},
		[]
	);

	const updateSectionMinH = useCallback((sectionId, currentInnerLayouts) => {
		const minH = getSectionMinHeight(sectionId, currentInnerLayouts);

		// Update outerLayout với minH mới
		setOuterLayout((prevOuterLayout) => {
			return prevOuterLayout.map((section) => {
				if (section.i === sectionId) {
					return { ...section, minH };
				}
				return section;
			});
		});
	}, []);

	/** Xử lý khi kết thúc resize section (validate và revert nếu vượt quá MAX_ROWS) */
	const handleResizeStop = useCallback(
		(layout, oldItem, newItem, placeholder, e, element) => {
			setOuterLayout(layout);
		},
		[]
	);

	/** Xử lý thay đổi layout của widgets trong section */
	const handleInnerLayoutChange = useCallback((sectionId, layout) => {
		console.log('handleInnerLayoutChange', sectionId, layout);
		setInnerLayouts((prev) => {
			const newInnerLayouts = {
				...prev,
				[sectionId]: layout,
			};
			updateSectionMinH(sectionId, newInnerLayouts);
			return newInnerLayouts;
		});
	}, [updateSectionMinH]);

	/** Xử lý khi kết thúc drag widget trong section */
	const handleInnerDragStop = useCallback(
		(sectionId, layout) => {
			const section = outerLayout.find((s) => s.i === sectionId);
			if (!section) return;

			const maxRows = getMaxRowsForSection(section.h || 8);

			if (!validateLayoutRowsHelper(layout, maxRows)) {
				addToast(
					formatMessage({
						defaultMessage: "Không thể di chuyển widget vượt quá giới hạn section.",
					}),
					{ appearance: "warning" }
				);
				return;
			}

			const maxCol = Math.max(...layout.map((item) => (item.x || 0) + (item.w || 0)), 0);
			if (maxCol > 12) {
				addToast(
					formatMessage({
						defaultMessage: "Widget không thể vượt quá 12 cột.",
					}),
					{ appearance: "warning" }
				);
				return; // Không cập nhật state, revert về layout cũ
			}

			setInnerLayouts((prev) => {
				const newInnerLayouts = {
					...prev,
					[sectionId]: layout,
				};
				updateSectionMinH(sectionId, newInnerLayouts);
				return newInnerLayouts;
			});
		},
		[outerLayout, formatMessage, addToast, updateSectionMinH]
	);

	/** Mở modal để chọn widget thêm vào section */
	const handleAddItem = useCallback(
		(sectionId, activeTab = "error") => {
			if (isPreview || isHomepage) return; // Không cho phép thêm item khi preview
			const sectionType = sectionTypes[sectionId] || SECTION_TYPE_IDS.REPORT;
			setCurrentSectionId(sectionId);
			setCurrentActiveTab(activeTab);

			if (sectionType === SECTION_TYPE_IDS.ERROR) {
				setShowModalSelectAlert(true);
			} else {
				setShowModalSelectWidget(true);
			}
		},
		[sectionTypes, isPreview, isHomepage]
	);

	/** Thêm widgets vào section (tự động tính vị trí và validate bounds) */
	const handleAddWidgets = useCallback(
		(sectionId, widgets) => {
			console.log('ADD widgets', widgets);
			const section = outerLayout.find((s) => s.i === sectionId);
			if (!section) {
				addToast(
					formatMessage({ defaultMessage: "Không tìm thấy section" }),
					{ appearance: "error" }
				);
				return;
			}

			const maxRows = getMaxRowsForSection(section.h || 8);
			const sectionItems = innerLayouts[sectionId] || [];
			const newWidgets = [];
			const allItems = [...sectionItems]; // Track tất cả items (existing + new) để check overlap

			widgets.forEach((change) => {
				const isEditable = change?.widgetTypes?.map((item) => item?.widget_type)?.includes("pie");
				const widgetWidth = change?.widgetTypes?.[0]?.widget_type === "card" ? 6 : 12;
				const widgetHeight = change?.widgetTypes?.[0]?.widget_type === "card" ? 4 : 4;

				const place = findFirstFit(allItems, widgetWidth, widgetHeight, 12, maxRows);

				if (!place) {
					return;
				}

				if (!validateLayoutRowsHelper([{ y: place.y, h: widgetHeight }], maxRows)) {
					return;
				}

				const measures = isEditable ? [change?.config?.measures?.[0]] : change?.config?.measures;
				const normalMeasures = measures?.filter(m => !m?.includes("_plan")) || [];
				const colorRange = generateColorRange(primaryColor, normalMeasures.length);

				const newWidget = {
					i: change?.id,
					type: change?.widgetTypes?.[0]?.widget_type,
					x: place.x,
					y: place.y,
					w: widgetWidth,
					h: widgetHeight,
					minW: 2,
					minH: 2,
					title: change?.name,
					...change,
					config: {
						...change?.config,
						dimension: isEditable ? [change?.config?.dimensions?.[0]] : change?.config?.dimensions,
						measure: measures,
					},
					widgetType: isEditable ? [change?.widgetTypes?.[0]] : change?.widgetTypes,
					measure_config: measures?.map((ms, index) => {
						const measureKey = ms?.split(".")?.[1];
						const isPlan = ms?.includes("_plan");

						// Tìm index trong normalMeasures để lấy màu đúng
						const normalIndex = normalMeasures.findIndex(m => m === ms);

						return {
							code: ms,
							label: mappingName?.[measureKey] || ms,
							color: isPlan ? "#DEE0E3" : (normalIndex >= 0 ? colorRange[normalIndex] : primaryColor),
						};
					}) || [],
					time_type: 'last_7_days',
					compare_type: 'previous_period'
				};

				allItems.push(newWidget);
				newWidgets.push(newWidget);
			});

			if (newWidgets.length === 0) {
				addToast(
					formatMessage({
						defaultMessage: "Section đã đầy. Không thể thêm thêm chỉ số.",
					}),
					{ appearance: "warning" }
				);
				return;
			}

			if (newWidgets.length < widgets.length) {
				// Một số widgets không thể thêm
				const addedCount = newWidgets.length;
				const totalCount = widgets.length;
				addToast(
					formatMessage(
						{
							defaultMessage: "Đã thêm {addedCount}/{totalCount} chỉ số. Một số chỉ số không thể thêm do không đủ không gian.",
						},
						{ addedCount, totalCount }
					),
					{ appearance: "warning" }
				);
			}

			setInnerLayouts((prev) => {
				const newInnerLayouts = {
					...prev,
					[sectionId]: [...(prev[sectionId] || []), ...newWidgets],
				};
				updateSectionMinH(sectionId, newInnerLayouts);
				return newInnerLayouts;
			});
		},
		[innerLayouts, outerLayout, formatMessage, addToast, updateSectionMinH, primaryColor]
	);

	/** Xóa widget khỏi section */
	const handleRemoveItem = useCallback((sectionId, itemId) => {
		setInnerLayouts((prev) => {
			const newInnerLayouts = {
				...prev,
				[sectionId]: (prev[sectionId] || []).filter((item) => item.i !== itemId),
			};
			updateSectionMinH(sectionId, newInnerLayouts);
			return newInnerLayouts;
		});
	}, [updateSectionMinH]);

	/** Cập nhật cấu hình widget trong section */
	const handleUpdateWidget = useCallback((sectionId, updatedWidget) => {
		console.log('updatedWidget ham handleUpdateWidget', updatedWidget);
		setInnerLayouts((prev) => {
			const newInnerLayouts = {
				...prev,
				[sectionId]: (prev[sectionId] || []).map((item) => {
					if (item.i === updatedWidget.i) {
						return updatedWidget;
					}
					return item;
				}),
			};
			updateSectionMinH(sectionId, newInnerLayouts);
			return newInnerLayouts;
		});
	}, [updateSectionMinH]);

	/** Cập nhật tiêu đề section */
	const handleUpdateTitle = useCallback((sectionId, newTitle) => {
		setSectionTitles((prev) => ({
			...prev,
			[sectionId]: newTitle,
		}));
	}, []);

	/** Gắn link cho section */
	const handleAttachLink = useCallback((sectionId, linkData) => {
		setSectionLinks((prev) => ({
			...prev,
			[sectionId]: linkData,
		}));
	}, []);

	/** Xóa section và tất cả widgets bên trong */
	const handleRemoveSection = useCallback(
		(sectionId) => {
			setOuterLayout((prev) => {
				const newLayout = prev.filter((s) => s.i !== sectionId);
				// Cập nhật validLayoutRef khi xóa section
				validLayoutRef.current = newLayout;
				return newLayout;
			});
			setInnerLayouts((prev) => {
				const newLayouts = { ...prev };
				delete newLayouts[sectionId];
				return newLayouts;
			});
			setSectionTitles((prev) => {
				const newTitles = { ...prev };
				delete newTitles[sectionId];
				return newTitles;
			});
			setSectionLinks((prev) => {
				const newLinks = { ...prev };
				delete newLinks[sectionId];
				return newLinks;
			});
			const removedSectionType = sectionTypes[sectionId];
			setSectionTypes((prev) => {
				const newTypes = { ...prev };
				delete newTypes[sectionId];
				return newTypes;
			});

			// Notify parent component về section bị xóa
			if (onSectionRemovedCallback && removedSectionType) {
				onSectionRemovedCallback(removedSectionType);
			}

			addToast(formatMessage({ defaultMessage: "Xóa section thành công" }), { appearance: "success" });
		},
		[addToast, formatMessage, sectionTypes, onSectionRemovedCallback]
	);


	/** Thêm section mới theo type (report/news/error) */
	const handleAddSectionByType = useCallback(
		(sectionType = SECTION_TYPE_IDS.REPORT) => {
			const config = getDefaultSectionConfig(sectionType);
			if (!config) {
				console.warn(`Unknown section type: ${sectionType}`);
				return false;
			}

			// Kiểm tra có thể thêm multiple không
			if (!canAddMultiple(sectionType)) {
				const hasExistingSection = Object.values(sectionTypes).some(type => type === sectionType);
				if (hasExistingSection) {
					return false;
				}
			}

			// Tính toán vị trí mới sử dụng first-fit algorithm
			const defaultW = config.size.w;
			const defaultH = config.size.h;

			const place = findFirstFit(outerLayout, defaultW, defaultH, 12, MAX_ROWS);

			if (!place) {
				addToast(
					formatMessage({
						defaultMessage: `Không còn chỗ trống trong grid. Hãy xóa hoặc thu nhỏ bớt các section trước khi thêm mới.`,
					}),
					{ appearance: "warning" }
				);
				return false;
			}

			const { x: newX, y: newY } = place;

			// Tạo section mới
			const newSectionId = `section-${sectionType}-${Date.now()}`;
			const newSection = {
				i: newSectionId,
				x: newX,
				y: newY,
				w: defaultW,
				h: defaultH,
				minW: config.minSize.w,
				minH: config.minSize.h,
			};

			// Validate layout một lần nữa (đảm bảo an toàn)
			const newLayout = [...outerLayout, newSection];
			if (!validateLayoutRowsHelper(newLayout, MAX_ROWS)) {
				addToast(
					formatMessage({
						defaultMessage: `Max ${MAX_ROWS} rows reached. Cannot add new section.`,
					}),
					{ appearance: "warning" }
				);
				return false;
			}

			// Cập nhật state
			validLayoutRef.current = newLayout;
			setOuterLayout(newLayout);

			// Lấy title từ config (đã có defaultTitle)
			const sectionTitle = sectionType === SECTION_TYPE_IDS.REPORT
				? formatMessage({ defaultMessage: "Báo cáo" })
				: config.title;

			// Cập nhật section title
			setSectionTitles((prev) => ({
				...prev,
				[newSectionId]: sectionTitle,
			}));

			// Cập nhật section type (chỉ cho NEWS và ERROR)
			if (sectionType !== SECTION_TYPE_IDS.REPORT) {
				setSectionTypes((prev) => ({
					...prev,
					[newSectionId]: sectionType,
				}));
			}

			// Khởi tạo inner layout cho REPORT section
			if (sectionType === SECTION_TYPE_IDS.REPORT) {
				setInnerLayouts((prev) => ({
					...prev,
					[newSectionId]: [],
				}));
			}

			return true;
		},
		[outerLayout, sectionTypes, formatMessage, addToast]
	);

	/** Thêm section "report" (backward compatibility) */
	const handleAddSection = useCallback(() => {
		handleAddSectionByType(SECTION_TYPE_IDS.REPORT);
	}, [handleAddSectionByType]);

	/** Thêm section "news" (backward compatibility) */
	const handleAddNewsSection = useCallback(() => {
		return handleAddSectionByType(SECTION_TYPE_IDS.NEWS);
	}, [handleAddSectionByType]);

	/** Thêm section "error" (backward compatibility) */
	const handleAddErrorSection = useCallback(() => {
		return handleAddSectionByType(SECTION_TYPE_IDS.ERROR);
	}, [handleAddSectionByType]);

	useEffect(() => {
		if (onAddSectionRef) {
			onAddSectionRef.current = handleAddSection;
		}
	}, [onAddSectionRef, handleAddSection]);

	useEffect(() => {
		if (onAddNewsSectionRef) {
			onAddNewsSectionRef.current = handleAddNewsSection;
		}
	}, [onAddNewsSectionRef, handleAddNewsSection]);

	useEffect(() => {
		if (onAddErrorSectionRef) {
			onAddErrorSectionRef.current = handleAddErrorSection;
		}
	}, [onAddErrorSectionRef, handleAddErrorSection]);

	/** Lấy dữ liệu workspace để export (bao gồm sections, widgets, config) */
	const getWorkspaceData = useCallback(() => {
		const sections = outerLayout.map((section) => {
			const sectionWidgets = (innerLayouts[section.i] || []).map((widget) => {
				// Chỉ lấy các thuộc tính cần thiết của widget
				const {
					i,
					x,
					y,
					w,
					h,
					minW,
					minH,
					title,
					type,
					config,
					widgetType,
					...restWidgetData
				} = widget;

				return {
					i,
					x,
					y,
					w,
					h,
					minW,
					minH,
					title,
					type,
					config,
					widgetType,
					...restWidgetData, // Giữ lại các thuộc tính khác từ widget object
				};
			});

			const sectionType = sectionTypes[section.i] || SECTION_TYPE_IDS.REPORT;
			const baseSection = {
				i: section.i,
				x: section.x,
				y: section.y,
				w: section.w,
				h: section.h,
				minW: section.minW,
				minH: section.minH,
				title: sectionTitlesState[section.i] || `Section ${section.i}`,
				type: sectionType,
				widgets: sectionWidgets,
				link: sectionLinks[section.i] || null,
			};

			if (sectionType === SECTION_TYPE_IDS.ERROR) {
				const selected = sectionSelectedMessages[section.i] || { error: [], warning: [] };
				const mapMessagesToIds = (messages, type) =>
					(messages || [])
						.map((msg) => alertIdByTypeAndMessage[`${type}|${msg}`] || alertIdByTypeAndMessage[msg] || null)
						.filter(Boolean);

				const list_id_error = mapMessagesToIds(selected.error, "error");
				const list_id_warning = mapMessagesToIds(selected.warning, "warning");

				return {
					...baseSection,
					list_id_error,
					list_id_warning
				};
			}

			return baseSection;
		});

		return {
			name: workspaceNameValue || "",
			filter: {
				rangeTime: workspaceFilterValue?.rangeTime || [],
				connectorChannelCode: workspaceFilterValue?.connectorChannelCode || "",
			},
			sections,
		};
	}, [outerLayout, innerLayouts, sectionTitlesState, sectionTypes, sectionLinks, workspaceNameValue, workspaceFilterValue, sectionSelectedMessages, alertIdByTypeAndMessage]);

	/** Load workspace data từ initialWorkspaceData prop vào state */
	useEffect(() => {
		if (initialWorkspaceData && !hasLoadedInitialDataRef.current) {
			hasLoadedInitialDataRef.current = true;
			const { sections } = initialWorkspaceData;

			if (!sections || sections.length === 0) {
				return;
			}

			// Transform sections về outerLayout format
			const newOuterLayout = sections.map((section) => ({
				i: section.i,
				x: section.x,
				y: section.y,
				w: section.w,
				h: section.h,
				minW: section.minW,
				minH: section.minH,
			}));

			setOuterLayout(newOuterLayout);
			validLayoutRef.current = newOuterLayout;

			// Set section titles
			const newTitles = {};
			sections.forEach((section) => {
				if (section.title) {
					newTitles[section.i] = section.title;
				}
			});
			setSectionTitles(newTitles);

			// Set section types
			const newTypes = {};
			sections.forEach((section) => {
				if (section.type) {
					newTypes[section.i] = section.type;
				}
			});
			setSectionTypes(newTypes);

			// Set inner layouts (widgets)
			const newInnerLayouts = {};
			sections.forEach((section) => {
				if (section.widgets && section.widgets.length > 0) {
					newInnerLayouts[section.i] = section.widgets;
				}
			});
			setInnerLayouts(newInnerLayouts);

			// Set section links
			const newLinks = {};
			sections.forEach((section) => {
				if (section.link) {
					newLinks[section.i] = section.link;
				}
			});
			setSectionLinks(newLinks);
		}
	}, [initialWorkspaceData]);

	useEffect(() => {
		if (onGetWorkspaceDataRef) {
			onGetWorkspaceDataRef.current = getWorkspaceData;
		}
	}, [onGetWorkspaceDataRef, getWorkspaceData]);

	return (
		<div style={{
			padding: isPreview || isHomepage ? "20px 0px" : "20px"
		}}>
			<div
				ref={gridLayoutRef}
				style={{ position: "relative", minHeight: "600px", width: "100%" }}
			>
				{rglWidth > 0 && (
					<GridBackground
						containerWidth={rglWidth}
						rows={calculateRows()}
						borderRadius={8}
						isPreview={isPreview}
						isHomepage={isHomepage}
					/>
				)}
				<ResponsiveGridLayout
					maxRows={MAX_ROWS}
					className="layout outer-grid-layout"
					layouts={{ md: outerLayout }}
					breakpoints={{ md: 960, sm: 720 }}
					cols={{ md: 12, sm: 12 }}
					rowHeight={30}
					margin={[12, 12]}
					containerPadding={[0, 0]}
					isDraggable={!isPreview && !isHomepage}
					isResizable={!isPreview && !isHomepage}
					compactType={null}
					preventCollision={true}
					useCSSTransforms={true}
					onLayoutChange={handleOuterLayoutChange}
					onDragStart={handleDragStart}
					onDragStop={handleDragStop}
					onResizeStart={handleResizeStart}
					onResizeStop={handleResizeStop}
					draggableCancel=".no-drag"
					draggableHandle=".section-drag-handle"
					style={{ minHeight: "600px", position: "relative", zIndex: 1, width: "100%" }}
				>
					{outerLayout.map((section) => {
						const sectionType = sectionTypes[section.i] || SECTION_TYPE_IDS.REPORT;
						const borderStyle = getSectionBorder(section.i);

						if (sectionType === SECTION_TYPE_IDS.NEWS) {
							return (
								<div
									key={section.i}
									style={{
										height: "100%",
										backgroundColor: "#fff",
										border: borderStyle,
										borderRadius: "8px",
										overflow: "hidden",
										display: "flex",
										flexDirection: "column",
										boxSizing: "border-box",
										padding: 0,
										margin: 0,
										minWidth: 0,
										maxWidth: "100%",
										cursor: "pointer",
									}}
								>
									<NewsSection
										sectionId={section.i}
										onRemoveSection={handleRemoveSection}
										isPreview={isPreview}
										isHomepage={isHomepage}
									/>
								</div>
							);
						}

						if (sectionType === SECTION_TYPE_IDS.ERROR) {
							return (
								<div
									key={section.i}
									style={{
										height: "100%",
										backgroundColor: "#fff",
										border: borderStyle,
										borderRadius: "8px",
										overflow: "hidden",
										display: "flex",
										flexDirection: "column",
										boxSizing: "border-box",
										padding: 0,
										margin: 0,
										minWidth: 0,
										maxWidth: "100%",
										cursor: "pointer",
									}}
								>
									<ErrorSection
										sectionId={section.i}
										onRemoveSection={handleRemoveSection}
										items={innerLayouts[section.i] || []}
										onRemoveItem={handleRemoveItem}
										onAddItem={handleAddItem}
										onRemoveAlertMessage={(sectionId, tab, messageError) => {
											setSectionSelectedMessages(prev => ({
												...prev,
												[sectionId]: {
													error: prev[sectionId]?.error || [],
													warning: prev[sectionId]?.warning || [],
													[tab]: (prev[sectionId]?.[tab] || []).filter(msg => msg !== messageError),
												},
											}));
										}}
										alertsData={flatAlerts}
										selectedMessagesPerTab={sectionSelectedMessages[section.i] || { error: [], warning: [] }}
										isPreview={isPreview}
										loading={loadingAlertStats}
										isHomepage={isHomepage}
									/>
								</div>
							);
						}

						return (
							<div
								key={section.i}
								style={{
									height: "100%",
									backgroundColor: "#fff",
									border: borderStyle,
									borderRadius: "8px",
									overflow: "hidden",
									display: "flex",
									flexDirection: "column",
									boxSizing: "border-box",
									padding: 0,
									margin: 0,
									minWidth: 0,
									maxWidth: "100%",
									cursor: "pointer",
								}}
							>
								<SectionPanel
									sectionId={section.i}
									sectionTitle={sectionTitlesState[section.i] || `Section ${section.i}`}
									onAddItem={handleAddItem}
									onUpdateTitle={handleUpdateTitle}
									onAttachLink={handleAttachLink}
									onRemoveSection={handleRemoveSection}
									sectionLink={sectionLinks[section.i] || null}
									hasItems={(innerLayouts[section.i] || []).length > 0}
									isPreview={isPreview}
									isHomepage={isHomepage}
								/>
								<div
									className="inner-grid-wrapper"
									style={{
										flex: 1,
										overflow: "hidden",
										padding: "4px 8px 8px",
										width: "100%",
										maxWidth: "100%",
										boxSizing: "border-box",
										minWidth: 0,
										marginLeft: 0,
										marginRight: 0,
									}}
									onMouseDown={(e) => {
										e.stopPropagation();
									}}
								>
									<InnerGrid
										sectionId={section.i}
										items={innerLayouts[section.i] || []}
										onLayoutChange={handleInnerLayoutChange}
										onRemoveItem={handleRemoveItem}
										onDragStop={handleInnerDragStop}
										onUpdateWidget={handleUpdateWidget}
										onAddItem={handleAddItem}
										valueRangeTime={workspaceFilterValue?.rangeTime || []}
										connectorChannelCode={workspaceFilterValue?.connectorChannelCode || ""}
										timeDimensions={timeDimensions}
										maxRows={getMaxRowsForSection(section.h || 8)}
										primaryColor={primaryColor}
										isPreview={isPreview}
										isHomepage={isHomepage}
									/>
								</div>
							</div>
						);
					})}
				</ResponsiveGridLayout>
			</div>

			{!isPreview && !isHomepage && (
				<>
					<ModalSelectWidget
						show={showModalSelectWidget}
						onHide={() => {
							setShowModalSelectWidget(false);
							setCurrentSectionId(null);
						}}
						sectionId={currentSectionId}
						onConfirm={handleAddWidgets}
						widgetsCurrent={innerLayouts[currentSectionId]?.map((item) => item?.i) || []}
					/>

					<ModalSeclectAlert
						show={showModalSelectAlert}
						onHide={() => {
							setShowModalSelectAlert(false);
							setCurrentSectionId(null);
						}}
						activeTab={currentActiveTab}
						existingSelectedMessages={currentSectionId ? sectionSelectedMessages[currentSectionId]?.[currentActiveTab] || [] : []}
						onConfirm={(selectedMessages) => {
							if (currentSectionId) {
								setSectionSelectedMessages(prev => ({
									...prev,
									[currentSectionId]: {
										error: prev[currentSectionId]?.error || [],
										warning: prev[currentSectionId]?.warning || [],
										[currentActiveTab]: [...new Set([...(prev[currentSectionId]?.[currentActiveTab] || []), ...selectedMessages])],
									},
								}));
							}
							setShowModalSelectAlert(false);
							setCurrentSectionId(null);
						}}
					/>
				</>
			)}
		</div>
	);
};