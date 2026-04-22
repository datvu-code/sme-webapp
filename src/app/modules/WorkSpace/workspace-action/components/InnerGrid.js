import React, { useCallback, useState } from "react";
import { Responsive, WidthProvider } from "react-grid-layout";
import { useIntl } from "react-intl";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
import { Card, CardBody } from "../../../../../_metronic/_partials/controls";
import ModalUpdateWidget from "../../../Report/report-dashboard-edit/components/ModalUpdateWidget";
import ChartRenderer from "../../../Report/report-dashboard-edit/components/ChartRender";

const ResponsiveGridLayout = WidthProvider(Responsive);

/** Empty state component - hiển thị khi section chưa có widget nào */
const EmptyState = ({ onAddItem, sectionId, formatMessage, isPreview = false, isHomepage = false }) => {
	const handleAddItemClick = () => {
		if (onAddItem && !isPreview && !isHomepage) {
			onAddItem(sectionId);
		}
	};

	if (isPreview || isHomepage) {
		return (
			<div
				style={{
					height: "100%",
					padding: "12px",
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					color: "#999",
					fontSize: "14px",
				}}
			>
				{formatMessage({ defaultMessage: "Chưa có chỉ số" })}
			</div>
		);
	}

	return (
		<div
			style={{
				height: "100%",
				padding: "12px",
			}}
		>
			<button
				onClick={handleAddItemClick}
				className="no-drag"
				style={{
					border: "1px dashed #D9D9D9",
					borderRadius: "4px",
					background: "transparent",
					padding: "6px 12px",
					cursor: !isPreview && !isHomepage ? "pointer" : "default",
					display: "inline-flex",
					alignItems: "center",
					gap: "4px",
					transition: "all 0.2s ease",
					color: "#000", // Default black
					fontSize: "14px",
					fontWeight: 400,
					width: "100%",
					textAlign: "center",
					justifyContent: "center",
				}}
				onMouseEnter={(e) => {
					e.currentTarget.style.borderColor = "#1890FF";
					e.currentTarget.style.backgroundColor = "rgba(24, 144, 255, 0.04)";
					e.currentTarget.style.color = "#1890FF";
				}}
				onMouseLeave={(e) => {
					e.currentTarget.style.borderColor = "#D9D9D9";
					e.currentTarget.style.backgroundColor = "transparent";
					e.currentTarget.style.color = "#000";
				}}
				title={formatMessage({ defaultMessage: "Thêm chỉ số" })}
				aria-label={formatMessage({ defaultMessage: "Thêm chỉ số" })}
			>
				<span style={{ fontSize: "13px", lineHeight: 1 }}>+</span>
				<span style={{ fontSize: "13px" }}>{formatMessage({ defaultMessage: "Thêm chỉ số" })}</span>
			</button>
		</div>
	);
};

// Component cho Inner Grid (grid con bên trong section)
const InnerGrid = ({ sectionId, items, onLayoutChange, onRemoveItem, onDragStop, onUpdateWidget, onAddItem, onItemClick, valueRangeTime, connectorChannelCode, timeDimensions, maxRows, primaryColor, isPreview = false, isHomepage = false }) => {
	const { formatMessage } = useIntl();
	const [showWidgetDetail, setShowWidgetDetail] = useState(null);
	const [isDragging, setIsDragging] = useState(false);

	const handleDragStart = useCallback(
		() => {
			setIsDragging(true);
		},
		[]
	);

	const handleDragStop = useCallback(
		(layout) => {
			setIsDragging(false);
			// Merge layout mới vào items hiện tại (giữ lại các fields khác của widget)
			const updatedItems = items.map((item) => {
				const layoutItem = layout.find((l) => l.i === item.i);
				if (layoutItem) {
					return { ...item, ...layoutItem };
				}
				return item;
			});

			// Cập nhật state
			onDragStop(sectionId, updatedItems);
		},
		[sectionId, items, onDragStop]
	);

	const handleResize = useCallback(
		(layout) => {
			// Merge layout mới vào items hiện tại (giữ lại các fields khác của widget)
			const updatedItems = items.map((item) => {
				const layoutItem = layout.find((l) => l.i === item.i);
				if (layoutItem) {
					return { ...item, ...layoutItem };
				}
				return item;
			});

			// Cập nhật state
			onLayoutChange(sectionId, updatedItems);
		},
		[sectionId, items, onLayoutChange]
	);

	return (
		<>
			{!isPreview && !isHomepage && !!showWidgetDetail && (
				<ModalUpdateWidget
					show={!!showWidgetDetail}
					onHide={() => {
						setShowWidgetDetail(null);
					}}
					connectorChannelCode={connectorChannelCode}
					timeDimensions={timeDimensions}
					widget={showWidgetDetail}
					primaryColor={primaryColor}
					onConfirm={(value) => {
						if (onUpdateWidget) {
							onUpdateWidget(sectionId, value);
						}
						setShowWidgetDetail(null);
					}}
				/>
			)}
			<div
				className="no-drag"
				style={{ height: "100%", position: "relative" }}
				onMouseDown={(e) => {
					// Ngăn event bubbling lên outer grid
					e.stopPropagation();
				}}
				onDragStart={(e) => {
					// Ngăn drag event của outer grid
					e.stopPropagation();
				}}
			>
				{items.length === 0 ? (
					<EmptyState onAddItem={onAddItem} sectionId={sectionId} formatMessage={formatMessage} isPreview={isPreview} isHomepage={isHomepage} />
				) : (
					<ResponsiveGridLayout
						className="layout no-drag"
						layouts={{ md: items }}
						breakpoints={{ md: 960, sm: 720 }}
						cols={{ md: 12, sm: 12 }}
						rowHeight={30}
						margin={[12, 12]}
						isDraggable={!isPreview && !isHomepage}
						isResizable={!isPreview && !isHomepage}
						compactType={null}
						preventCollision={true}
						maxRows={maxRows}
						useCSSTransforms={true}
						isBounded={!isDragging}
						onDragStart={handleDragStart}
						onDragStop={handleDragStop}
						onResizeStop={handleResize}
						draggableCancel=".no-drag"
					>
						{items.map((item) => {
							return (
								<div key={item.i} style={{ height: "100%", position: "relative" }}>
									{/* Nút xóa */}
									{!isPreview && !isHomepage && (
										<button
											className="no-drag"
											onClick={(e) => {
												e.stopPropagation();
												onRemoveItem(sectionId, item.i);
											}}
											style={{
												position: "absolute",
												top: 6,
												right: 10,
												background: "transparent",
												border: "none",
												cursor: !isPreview && !isHomepage ? "pointer" : "default",
												color: "#888",
												fontSize: 18,
												zIndex: 2,
												transition: "color 0.2s ease",
											}}
											onMouseEnter={(e) => (e.currentTarget.style.color = "#e74c3c")}
											onMouseLeave={(e) => (e.currentTarget.style.color = "#888")}
											title={formatMessage({ defaultMessage: "Xóa widget" })}
										>
											<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-trash3" viewBox="0 0 16 16">
												<path d="M6.5 1h3a.5.5 0 0 1 .5.5v1H6v-1a.5.5 0 0 1 .5-.5M11 2.5v-1A1.5 1.5 0 0 0 9.5 0h-3A1.5 1.5 0 0 0 5 1.5v1H1.5a.5.5 0 0 0 0 1h.538l.853 10.66A2 2 0 0 0 4.885 16h6.23a2 2 0 0 0 1.994-1.84l.853-10.66h.538a.5.5 0 0 0 0-1zm1.958 1-.846 10.58a1 1 0 0 1-.997.92h-6.23a1 1 0 0 1-.997-.92L3.042 3.5zm-7.487 1a.5.5 0 0 1 .528.47l.5 8.5a.5.5 0 0 1-.998.06L5 5.03a.5.5 0 0 1 .47-.53Zm5.058 0a.5.5 0 0 1 .47.53l-.5 8.5a.5.5 0 1 1-.998-.06l.5-8.5a.5.5 0 0 1 .528-.47M8 4.5a.5.5 0 0 1 .5.5v8.5a.5.5 0 0 1-1 0V5a.5.5 0 0 1 .5-.5" />
											</svg>
										</button>
									)}
									{/* Nút cài đặt - chỉ hiển thị với widget type pie */}
									{!isPreview && !isHomepage && (
										<button
											onClick={(e) => {
												e.stopPropagation();
												setShowWidgetDetail(item);
											}}
											className="no-drag"
											style={{
												position: "absolute",
												top: 6,
												right: 30,
												background: "transparent",
												border: "none",
												cursor: !isPreview && !isHomepage ? "pointer" : "default",
												color: "#888",
												fontSize: 18,
												zIndex: 2,
												transition: "color 0.2s ease",
											}}
											onMouseEnter={(e) => (e.currentTarget.style.color = "#1890ff")}
											onMouseLeave={(e) => (e.currentTarget.style.color = "#888")}
											title={formatMessage({ defaultMessage: "Cài đặt widget" })}
										>
											<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-gear" viewBox="0 0 16 16">
												<path d="M8 4.754a3.246 3.246 0 1 0 0 6.492 3.246 3.246 0 0 0 0-6.492M5.754 8a2.246 2.246 0 1 1 4.492 0 2.246 2.246 0 0 1-4.492 0" />
												<path d="M9.796 1.343c-.527-1.79-3.065-1.79-3.592 0l-.094.319a.873.873 0 0 1-1.255.52l-.292-.16c-1.64-.892-3.433.902-2.54 2.541l.159.292a.873.873 0 0 1-.52 1.255l-.319.094c-1.79.527-1.79 3.065 0 3.592l.319.094a.873.873 0 0 1 .52 1.255l-.16.292c-.892 1.64.901 3.434 2.541 2.54l.292-.159a.873.873 0 0 1 1.255.52l.094.319c.527 1.79 3.065 1.79 3.592 0l.094-.319a.873.873 0 0 1 1.255-.52l.292.16c1.64.893 3.434-.902 2.54-2.541l-.159-.292a.873.873 0 0 1 .52-1.255l.319-.094c1.79-.527 1.79-3.065 0-3.592l-.319-.094a.873.873 0 0 1-.52-1.255l.16-.292c.893-1.64-.902-3.433-2.541-2.54l-.292.159a.873.873 0 0 1-1.255-.52zm-2.633.283c.246-.835 1.428-.835 1.674 0l.094.319a1.873 1.873 0 0 0 2.693 1.115l.291-.16c.764-.415 1.6.42 1.184 1.185l-.159.292a1.873 1.873 0 0 0 1.116 2.692l.318.094c.835.246.835 1.428 0 1.674l-.319.094a1.873 1.873 0 0 0-1.115 2.693l.16.291c.415.764-.42 1.6-1.185 1.184l-.291-.159a1.873 1.873 0 0 0-2.693 1.116l-.094.318c-.246.835-1.428.835-1.674 0l-.094-.319a1.873 1.873 0 0 0-2.692-1.115l-.292.16c-.764.415-1.6-.42-1.184-1.185l.159-.291A1.873 1.873 0 0 0 1.945 8.93l-.319-.094c-.835-.246-.835-1.428 0-1.674l.319-.094A1.873 1.873 0 0 0 3.06 4.377l-.16-.292c-.415-.764.42-1.6 1.185-1.184l.292.159a1.873 1.873 0 0 0 2.692-1.115z" />
											</svg>
										</button>
									)}

									<Card
										style={{ height: "100%", cursor: onItemClick && !isPreview && !isHomepage ? "pointer" : "default" }}
										onClick={(e) => {
											if (onItemClick && !e.target.closest('.no-drag')) {
												onItemClick(item);
											}
										}}
									>
										<CardBody
											style={{
												height: "100%",
												display: "flex",
												flexDirection: "column",
											}}
										>
											<div style={{ flex: 1, minHeight: 0 }}>
												{item?.widgetType ? (
													<ChartRenderer
														widget={item}
														valueRangeTime={valueRangeTime}
														connectorChannelCode={connectorChannelCode}
														timeDimensions={timeDimensions}
														primaryColor={primaryColor}
														key={[item?.title, item?.description, item?.widgetType?.[0]?.widget_type, item?.config?.dimension?.join(","), item?.config?.measure?.join(",")].join("_")}
													/>
												) : (
													<div style={{ padding: "8px" }}>
														<div style={{ fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>
															{item.title || `Item ${item.i}`}
														</div>
														<div style={{ fontSize: "11px", color: "#666" }}>
															{formatMessage({ defaultMessage: "Kéo thả và resize trong section này" })}
														</div>
													</div>
												)}
											</div>
										</CardBody>
									</Card>
								</div>
							);
						})}
					</ResponsiveGridLayout>
				)}
			</div>
		</>
	);
};

export default InnerGrid;

