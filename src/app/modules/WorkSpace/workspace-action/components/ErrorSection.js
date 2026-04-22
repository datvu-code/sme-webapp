import React, { useState, useMemo } from "react";
import { useIntl } from "react-intl";
import ModalConfirm from "../../../Report/report-managment/dialogs/ModalConfirm";

const MAP_CASE_STUDY_TYPE = { "case_study": "Case Study" };
const MAP_GUIDELINE_TYPE = { "guideline": "Hướng dẫn" };

const ErrorSection = ({
	sectionId,
	onRemoveSection,
	onAddItem,
	alertsData = [],
	selectedMessagesPerTab = { error: [], warning: [] },
	onRemoveAlertMessage,
	isPreview = false,
	isHomepage = false,
	loading
}) => {
	const { formatMessage } = useIntl();
	const [activeTab, setActiveTab] = useState("error");
	const [expandedAlertId, setExpandedAlertId] = useState(null);
	const [showConfirmDeleteSection, setShowConfirmDeleteSection] = useState(false);
	const [hoveredAlertId, setHoveredAlertId] = useState(null);
	// Filter alerts
	const filteredAlerts = useMemo(() => {
		const selectedMessages = selectedMessagesPerTab[activeTab] || [];
		if (!alertsData.length || !selectedMessages.length) return [];
		const filtered = alertsData.filter((a) => {
			const msg = a?.message_error;
			const type = a?.type?.toLowerCase();
			const total = a?.total_errors;
			// Chỉ ở homepage mới ẩn các alert có total_errors = 0 hoặc null/undefined
			if (isHomepage && (total == 0 || total == null)) return false;
			if (!selectedMessages.includes(msg)) return false;
			return activeTab == type;
		});

		// Ở homepage, sắp xếp theo total_errors từ lớn đến bé
		if (isHomepage) {
			return filtered.sort((a, b) => {
				const totalA = a?.total_errors || 0;
				const totalB = b?.total_errors || 0;
				return totalB - totalA;
			});
		}

		return filtered;
	}, [alertsData, selectedMessagesPerTab, activeTab, isHomepage]);

	// isPreview: tắt toàn bộ action; isHomepage: bật các action (xem link, expand) vốn dùng cho preview
	const isInteractive = isHomepage && !isPreview;

	// Calculate count for each tab
	const tabCounts = useMemo(() => {
		const counts = { error: 0, warning: 0 };
		['error', 'warning'].forEach(tabType => {
			const selectedMessages = selectedMessagesPerTab[tabType] || [];
			if (alertsData.length && selectedMessages.length) {
				counts[tabType] = alertsData.filter((a) => {
					const msg = a?.message_error;
					const type = a?.type?.toLowerCase();
					const total = a?.total_errors;
					// Chỉ ở homepage mới ẩn các alert có total_errors = 0 hoặc null/undefined
					if (isHomepage && (total == 0 || total == null)) return false;
					if (!selectedMessages.includes(msg)) return false;
					return tabType == type;
				}).length;
			}
		});
		return counts;
	}, [alertsData, selectedMessagesPerTab, isHomepage]);

	const handleRemoveAlert = (alert) => {
		onRemoveAlertMessage(sectionId, activeTab, alert?.message_error);
	};

	/* ---------------------- UI Components ---------------------- */

	const AddButton = ({ full }) =>
		!isPreview && !isHomepage && (
			<button
				onClick={(e) => {
					e.stopPropagation();
					onAddItem(sectionId, activeTab);
				}}
				className="no-drag cursor-pointer px-3 py-2"
				style={{
					border: "1px dashed #BFBFBF",
					width: full ? "100%" : "auto",
					borderRadius: 4,
					fontSize: 13,
					transition: ".2s",
					backgroundColor: "transparent",
				}}
			>
				+ {formatMessage({ defaultMessage: "Thêm chỉ số" })}
			</button>
		);

	const Tab = ({ type, label }) => (
		<button
			onClick={(e) => {
				e.stopPropagation();
				setActiveTab(type);
				setExpandedAlertId(null); // Reset expanded when switching tabs
			}}
			style={{
				flex: 1,
				padding: "12px 16px",
				border: "none",
				background: "transparent",
				borderBottom: activeTab == type ? "3px solid #1677ff" : "3px solid transparent",
				color: activeTab == type ? "#1677ff" : "#666",
				fontWeight: activeTab == type ? 600 : 400,
				cursor: "pointer",
				transition: ".2s",
				width: "fit-content",
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				gap: 8,
			}}
		>
			<span style={{ fontSize: 14 }}>{label}</span>

			{tabCounts[type] > 0 && <span
				style={{
					width: "20px",
					height: "20px",
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					fontWeight: 600,
					color: type == "error" ? "#F30000" : "#FFAE00",
					border: type == "error" ? "1px solid #F30000" : "1px solid #FFAE00",
					backgroundColor: type == "error" ? "#FEF3F2" : "#FFF7E6",
					borderRadius: "50%", // hình tròn
				}}
			>
				<span style={{ fontSize: 12 }}>{tabCounts[type]}</span>
			</span>}
		</button>
	);

	const handleLinkClick = (item) => {
		if (item?.link) {
			window.open(item?.link, "_blank");
		}
	}

	return (
		<div
			style={{
				height: "100%",
				display: "flex",
				flexDirection: "column",
				background: "#FFF",
			}}
		>
			{/* Header */}
			<div
				className="section-drag-handle px-4 py-3 d-flex justify-content-between align-items-center"
				style={{ background: "#FFFFFF", borderBottom: "1px solid #E5E5E5", borderTopLeftRadius: 10, borderTopRightRadius: 10, height: "47px", cursor: isPreview || isHomepage ? "default" : "move", }}
			>
				<div className="d-flex align-items-center" style={{ fontSize: 14, fontWeight: 600 }}>
					{formatMessage({ defaultMessage: "Lỗi & Cảnh báo" })}
				</div>

				{/* Actions */}
				{!isPreview && !isHomepage && (
					<div className="no-drag" style={{ display: "flex", gap: 8 }}>
						{filteredAlerts.length > 0 && (
							<div
								onClick={(e) => {
									e.stopPropagation();
									onAddItem(sectionId, activeTab);
								}}
								className="no-drag px-2 py-1 cursor-pointer"
								role="button"
								style={{ color: "#1890FF" }}
							>
								+ {formatMessage({ defaultMessage: "Thêm chỉ số" })}
							</div>
						)}

						<div
							onClick={() => setShowConfirmDeleteSection(true)}
							className="no-drag cursor-pointer"
							role="button"
						>
							<i className="ki ki-bold-close icon-xs"></i>
						</div>
					</div>
				)}
			</div>

			{/* Tabs */}
			<div
				className="no-drag"
				style={{
					display: "flex",
					borderBottom: "1px solid #E5E5E5",
					padding: "0 12px",
					background: "#FFF",
				}}
			>
				<Tab type="error" label={formatMessage({ defaultMessage: "Lỗi" })} />
				<Tab type="warning" label={formatMessage({ defaultMessage: "Cảnh báo" })} />
			</div>

			{/* List */}
			<div
				style={{
					flex: 1,
					padding: "12px",
					overflowY: "auto",
					display: "flex",
					flexDirection: "column",
					gap: 10,
					cursor: "default",
				}}
			>
				{loading && (
					<div className="text-center py-4">
						<span className="spinner spinner-primary" style={{ marginRight: 20 }} ></span>
					</div>
				)}

				{!loading ? (
					filteredAlerts.length == 0 ? (
						<AddButton full />
					) : (
						filteredAlerts.map((alert, i) => {
							const total = alert?.total_errors;
							const isExpanded = expandedAlertId == alert.id;
							const caseStudies = alert?.case_studies || [];
							const opGuideLines = alert?.op_guide_lines || [];
							const hasDetailsData = caseStudies.length > 0 || opGuideLines.length > 0;
							const canShowDetails = isInteractive && hasDetailsData;

							return (
								<div
									key={alert.id}
									style={{
										display: "flex",
										flexDirection: "column",
										gap: 8,
									}}
								>
									<div
										className="no-drag px-3 py-2 d-flex justify-content-between align-items-center"
										style={{
											fontSize: 13,
											fontWeight: 600,
											borderRadius: 8,
											backgroundColor: alert?.type == "error" ? "#FFF1F0" : "#FFF7E6",
											transition: ".2s",
										}}
										onMouseEnter={(e) => {
											e.currentTarget.style.backgroundColor = alert?.type == "error" ? "#FFE2E0" : "#FFEFD6";
											setHoveredAlertId(alert.id);
										}}
										onMouseLeave={(e) => {
											e.currentTarget.style.backgroundColor = alert?.type == "error" ? "#fef3f2" : "#fff8f1";
											setHoveredAlertId(null);
										}}
									>
										<div
											className="d-flex align-items-center py-2"
											style={{ flex: 1, gap: 6 }}
										>
											<span style={{ fontWeight: 700, fontSize: 15 }}>{total ?? "--"}</span>
											<span>{alert?.message_error}</span>

										</div>

										<div className="no-drag" style={{ display: "flex", gap: 10, alignItems: "center" }}>
											{isInteractive && alert?.link && hoveredAlertId == alert.id && (
												<span
													onClick={(e) => {
														e.stopPropagation();
														handleLinkClick(alert);
													}}
													style={{ fontSize: 11, color: "#999", marginLeft: 8, cursor: "pointer" }}
													title="Xem thêm"
												>
													<IconEye />
												</span>
											)}
											{canShowDetails && hoveredAlertId == alert.id && (
												<span
													onClick={(e) => {
														e.stopPropagation();
														setExpandedAlertId(isExpanded ? null : alert.id);
													}}
													style={{ fontSize: 11, color: "#999", marginLeft: 8, cursor: "pointer" }}
													title="Hướng dẫn"
												>
													<IconBook />
												</span>
											)}
											{/* Remove button - Ẩn khi preview */}
											{!isPreview && !isHomepage && (
												<button
													onClick={(e) => {
														e.stopPropagation();
														handleRemoveAlert(alert);
													}}
													className="no-drag"
													style={{
														background: "transparent",
														border: "none",
														cursor: "pointer",
														color: "#999",
													}}
												>
													<i className="ki ki-bold-close icon-xs"></i>
												</button>
											)}
										</div>
									</div>

									{/* Expanded details */}
									{isInteractive && isExpanded && canShowDetails && (
										<div
											className="error-section-expanded no-drag"
											style={{
												position: "relative",
												transition: "all 0.3s ease",
												maxHeight: isExpanded ? "100%" : 0,
												overflow: "hidden",
												opacity: isExpanded ? 1 : 0,
												transform: isExpanded ? "translateY(0)" : "translateY(-10px)",
												background: "#f8f8f8",
												borderRadius: 8,
											}}
										>
											{[...caseStudies.map(item => ({ ...item, _detailType: "case" })), ...opGuideLines.map(item => ({ ...item, _detailType: "guide" }))].map((item, idx, arr) => {
												const showBorder = arr.length > 1 && idx < arr.length - 1;
												const typeLabel = item._detailType == "case"
													? MAP_CASE_STUDY_TYPE[item?.type] || "-"
													: MAP_GUIDELINE_TYPE[item?.type] || "-";

												return (
													<div
														key={`${item._detailType}-${item.id || idx}`}
														style={{
															padding: "12px 16px",
															display: "flex",
															justifyContent: "space-between",
															alignItems: "center",
															borderBottom: showBorder ? "1px solid #eee" : "none",
															gap: 10
														}}
													>
														<div>
															<div style={{ fontWeight: 500, fontSize: 13 }} className="line-clamp-single">
																{item?.name || "-"}
															</div>
															<div style={{ fontSize: 12, color: "#666", marginTop: 4 }}>
																{typeLabel}
															</div>
														</div>
														{item?.link && (
															<a
																className="no-drag"
																href={item.link}
																target="_blank"
																rel="noopener noreferrer"
																onClick={() => handleLinkClick(item)}
																style={{ cursor: "pointer", display: "inline-flex" }}
															>
																<IconLink />
															</a>
														)}
													</div>
												);
											})}
										</div>

									)}
								</div>
							);
						})
					)) : null}
			</div>

			{/* Modal Confirm Delete Section */}
			{!isPreview && !isHomepage && (
				<ModalConfirm
					show={showConfirmDeleteSection}
					onHide={() => setShowConfirmDeleteSection(false)}
					onConfirm={() => {
						onRemoveSection(sectionId);
						setShowConfirmDeleteSection(false);
					}}
					title={formatMessage({ defaultMessage: "Bạn có chắc muốn xóa section này?" })}
				/>
			)}
		</div>
	);
};

export default ErrorSection;

const IconLink = () => {
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: "#999", flexShrink: 0 }}
		>
			<path d="M21 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h6" />
			<path d="m21 3-9 9" />
			<path d="M15 3h6v6" />
		</svg>
	)
}

const IconEye = () => {
	return (
		<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-eye-icon lucide-eye"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" /><circle cx="12" cy="12" r="3" /></svg>
	)
}

const IconBook = () => {
	return (
		<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-book-icon lucide-book"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" /></svg>
	)
}