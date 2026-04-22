import React, { useState, useRef, useEffect } from "react";
import { useIntl } from "react-intl";
import PopoverAttachLink from "./PopoverAttachLink";
import ModalConfirm from "../../../Report/report-managment/dialogs/ModalConfirm";

const SectionPanel = ({
	sectionId,
	sectionTitle,
	onAddItem,
	onUpdateTitle,
	onAttachLink,
	onRemoveSection,
	sectionLink = null,
	hasItems = false,
	isPreview = false,
	isHomepage = false,
}) => {
	const { formatMessage } = useIntl();
	const [isEditing, setIsEditing] = useState(false);
	const [editValue, setEditValue] = useState(sectionTitle);
	const [showConfirmDelete, setShowConfirmDelete] = useState(false);
	const inputRef = useRef(null);

	useEffect(() => {
		setEditValue(sectionTitle);
	}, [sectionTitle]);

	useEffect(() => {
		if (isEditing && inputRef.current) {
			inputRef.current.focus();
			inputRef.current.select();
		}
	}, [isEditing]);

	const handleEditStart = (e) => {
		e.stopPropagation();
		setIsEditing(true);
		setEditValue(sectionTitle);
	};

	const handleEditSave = () => {
		if (editValue.trim() && editValue.trim() !== sectionTitle) {
			if (onUpdateTitle) {
				onUpdateTitle(sectionId, editValue.trim());
			}
		} else {
			setEditValue(sectionTitle);
		}
		setIsEditing(false);
	};

	const handleEditCancel = () => {
		setEditValue(sectionTitle);
		setIsEditing(false);
	};

	const handleKeyDown = (e) => {
		if (e.key === "Enter") {
			e.preventDefault();
			handleEditSave();
		} else if (e.key === "Escape") {
			e.preventDefault();
			handleEditCancel();
		}
	};

	const handleLinkSave = (linkData) => {
		if (onAttachLink) {
			onAttachLink(sectionId, linkData);
		}
	};

	const handleRemoveClick = (e) => {
		e.stopPropagation();
		setShowConfirmDelete(true);
	};

	return (
		<>
			<div
				className="section-drag-handle"
				style={{
					display: "flex",
					justifyContent: "space-between",
					alignItems: "center",
					padding: "8px 12px",
					backgroundColor: "#fffff",
					fontWeight: 600,
					borderBottom: "1px solid #ddd",
					cursor: isPreview || isHomepage ? "default" : "move",
					height: "47px",
					boxSizing: "border-box",
				}}
			>
				{/* Left: Title - có thể edit khi không preview */}
				<div
					style={{
						display: "flex",
						alignItems: "center",
						marginLeft: 10,
						gap: "8px",
						minWidth: 0,
						flex: 1,
						paddingRight: 10,
					}}
				>
					{!isPreview && !isHomepage && isEditing ? (
						<input
							ref={inputRef}
							type="text"
							value={editValue}
							onChange={(e) => setEditValue(e.target.value)}
							onBlur={handleEditSave}
							onKeyDown={handleKeyDown}
							onClick={(e) => e.stopPropagation()}
							onMouseDown={(e) => e.stopPropagation()}
							onDragStart={(e) => e.stopPropagation()}
							className="no-drag"
							maxLength={120}
							style={{
								padding: "4px 8px",
								border: "1px solid #1890ff",
								borderRadius: "4px",
								fontSize: "14px",
								fontWeight: 500,
								outline: "none",
								minWidth: 0,
								cursor: "text",
								height: "31px",
								boxSizing: "border-box",
								width: "100%",
								maxWidth: "100%",
							}}
						/>
					) : (
						<>
							{!isPreview && !isHomepage ? (
								<button
									onClick={handleEditStart}
									className="no-drag"
									style={{
										fontSize: "14px",
										fontWeight: 600,
										minWidth: 0,
										overflow: "hidden",
										textOverflow: "ellipsis",
										whiteSpace: "nowrap",
										padding: 0,
										background: "none",
										border: "none",
										cursor: "pointer",
										maxWidth: "100%",
										textAlign: "left",
									}}
								>
									{sectionTitle}
								</button>
							) : (
								<span
									style={{
										fontSize: "14px",
										fontWeight: 600,
										minWidth: 0,
										overflow: "hidden",
										textOverflow: "ellipsis",
										whiteSpace: "nowrap",
										textAlign: "left",
										maxWidth: '200px',
									}}
									className="line-clamp-single"
								>
									{sectionTitle}
								</span>
							)}
						</>
					)}
				</div>

				{/* Right: Action Buttons */}
				<div
					style={{
						display: "flex",
						alignItems: "center",
						gap: "8px",
						marginRight: 10,
					}}
					onClick={(e) => e.stopPropagation()}
					onMouseDown={(e) => e.stopPropagation()}
					onDragStart={(e) => e.stopPropagation()}
					className="no-drag"
				>
					{/* + Thêm chỉ số - chỉ hiển thị khi có items và không preview */}
					{!isPreview && !isHomepage && hasItems && (
						<button
							onClick={(e) => {
								e.stopPropagation();
								if (onAddItem) {
									onAddItem(sectionId);
								}
							}}
							className="btn btn-sm btn-link no-drag"
							style={{
								fontSize: "12px",
								padding: "4px 8px",
								color: "#1890ff",
								textDecoration: "none",
								transition: "all 0.2s ease",
							}}
							onMouseEnter={(e) => {
								e.currentTarget.style.color = "#40a9ff";
								e.currentTarget.style.textDecoration = "underline";
							}}
							onMouseLeave={(e) => {
								e.currentTarget.style.color = "#1890ff";
								e.currentTarget.style.textDecoration = "none";
							}}
							title={formatMessage({ defaultMessage: "Thêm chỉ số" })}
							aria-label={formatMessage({ defaultMessage: "Thêm chỉ số" })}
						>
							+ {formatMessage({ defaultMessage: "Thêm chỉ số" })}
						</button>
					)}

					{/* Icon gắn link - chỉ hiển thị khi không preview */}
					{!isPreview && !isHomepage && (
						<div
							onClick={(e) => e.stopPropagation()}
							onMouseDown={(e) => e.stopPropagation()}
							onDragStart={(e) => e.stopPropagation()}
							className="no-drag"
						>
							<PopoverAttachLink
								onConfirm={handleLinkSave}
								initialUrl={sectionLink?.url || ""}
								initialLabel={sectionLink?.label || "Xem thêm"}
							>
								<button
									className="no-drag"
									style={{
										background: "transparent",
										border: "none",
										cursor: "pointer",
										padding: "4px",
										display: "flex",
										alignItems: "center",
										color: sectionLink ? "#1890ff" : "#666",
										transition: "all 0.2s ease",
										borderRadius: "4px",
									}}
									onMouseEnter={(e) => {
										if (!sectionLink) {
											e.currentTarget.style.color = "#1890ff";
											e.currentTarget.style.backgroundColor = "rgba(24, 144, 255, 0.1)";
										}
									}}
									onMouseLeave={(e) => {
										if (!sectionLink) {
											e.currentTarget.style.color = "#666";
											e.currentTarget.style.backgroundColor = "transparent";
										}
									}}
									title={sectionLink ? formatMessage({ defaultMessage: "Chỉnh sửa link" }) : formatMessage({ defaultMessage: "Gắn link" })}
									aria-label={formatMessage({ defaultMessage: "Gắn link" })}
								>
									<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-link-icon lucide-link">
										<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
										<path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
									</svg>
								</button>
							</PopoverAttachLink>
						</div>
					)}

					{/* Link điều hướng - hiển thị khi preview và có link */}
					{isHomepage && !isPreview && sectionLink?.url && (
						<a
							href={sectionLink.url}
							target="_blank"
							rel="noopener noreferrer"
							onClick={(e) => e.stopPropagation()}
							style={{
								display: "flex",
								alignItems: "center",
								color: "#1890ff",
								textDecoration: "none",
								padding: "4px",
								borderRadius: "4px",
								transition: "all 0.2s ease",
							}}
							onMouseEnter={(e) => {
								e.currentTarget.style.backgroundColor = "rgba(24, 144, 255, 0.1)";
							}}
							onMouseLeave={(e) => {
								e.currentTarget.style.backgroundColor = "transparent";
							}}
							title={sectionLink.label || formatMessage({ defaultMessage: "Xem thêm" })}
						>
							<span className="line-clamp-single" style={{ maxWidth: '150px' }}>{sectionLink.label || formatMessage({ defaultMessage: "Xem thêm" })}</span>
						</a>
					)}

					{/* Icon close/trash - chỉ hiển thị khi không preview */}
					{!isPreview && !isHomepage && (
						<button
							onClick={handleRemoveClick}
							className="no-drag"
							style={{
								background: "transparent",
								border: "none",
								cursor: "pointer",
								padding: "4px",
								display: "flex",
								alignItems: "center",
								color: "#666",
								transition: "all 0.2s ease",
								borderRadius: "4px",
							}}
							onMouseEnter={(e) => {
								e.currentTarget.style.color = "#e74c3c";
								e.currentTarget.style.backgroundColor = "rgba(231, 76, 60, 0.1)";
							}}
							onMouseLeave={(e) => {
								e.currentTarget.style.color = "#666";
								e.currentTarget.style.backgroundColor = "transparent";
							}}
							title={formatMessage({ defaultMessage: "Xóa section" })}
							aria-label={formatMessage({ defaultMessage: "Xóa section" })}
						>
							<i className="ki ki-bold-close icon-xs text-muted"></i>
						</button>
					)}
				</div>
			</div>

			{/* Modal Confirm Delete - chỉ hiển thị khi không preview */}
			{!isPreview && !isHomepage && (
				<ModalConfirm
					show={showConfirmDelete}
					onHide={() => setShowConfirmDelete(false)}
					onConfirm={() => {
						if (onRemoveSection) {
							onRemoveSection(sectionId);
						}
						setShowConfirmDelete(false);
					}}
					title={formatMessage({ defaultMessage: "Bạn có chắc chắn muốn xóa section này?" })}
				/>
			)}
		</>
	);
};

export default SectionPanel;


