import React, { useState } from "react";
import { useHistory } from "react-router-dom";
import { useIntl } from "react-intl";
import SVG from "react-inlinesvg";
import { toAbsoluteUrl } from "../../../../../_metronic/_helpers";
import { SECTION_TYPE_IDS, canAddMultiple } from "../constants/sectionTypes";
import { useSectionContext } from "../contexts/SectionContext";
import { useClickOutside } from "../../../../../hooks/useClickOutside";

const ExpandIcon = ({ style = {} }) => (
	<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-chevron-down" viewBox="0 0 16 16" style={style}>
		<path fillRule="evenodd" d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708" />
	</svg>
);

const AsideMenu = ({ workspaceName, setWorkspaceName, onSaveDraft, onSaveAndUse, isSaving = false, isDisabled = false }) => {
	const sectionContext = useSectionContext();
	const addedSections = sectionContext?.addedSections || {};
	const { formatMessage } = useIntl();
	const history = useHistory();
	const [toggle, setToggle] = useState(false);
	const ref = useClickOutside(() => {
		if (toggle) setToggle(false);
	});

	const menuItems = [
		{ id: SECTION_TYPE_IDS.REPORT, label: formatMessage({ defaultMessage: "Báo cáo" }), icon: "media/svg/icons/General/Chart.svg" },
		{ id: SECTION_TYPE_IDS.ERROR, label: formatMessage({ defaultMessage: "Lỗi & Cảnh báo" }), icon: "media/svg/icons/General/Warning.svg" },
		{ id: SECTION_TYPE_IDS.NEWS, label: formatMessage({ defaultMessage: "Tin tức" }), icon: "media/svg/icons/General/Notification.svg" },
	];

	return (
		<aside
			style={{
				width: "240px",
				height: "100vh",
				backgroundColor: "#FFFFFF",
				display: "flex",
				flexDirection: "column",
				boxSizing: "border-box",
				overflowY: "auto",
				position: "fixed",
				left: 0,
				top: 0,
				borderRight: "1px solid rgb(225, 227, 229)",
			}}
		>
			{/* Back Button */}
			<div style={{ padding: "5px 14px", borderBottom: "1px solid #E0E0E0", marginBottom: "15px" }}>
				<button
					onClick={() => history.push("/workspace/list")}
					style={{
						display: "flex",
						alignItems: "center",
						gap: "8px",
						background: "transparent",
						border: "none",
						padding: "8px 0",
						cursor: "pointer",
						color: "#1F1F1F",
						fontSize: "14px",
						fontWeight: 500,
						width: "100%",
					}}
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="24"
						height="24"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="2"
						strokeLinecap="round"
						strokeLinejoin="round"
						style={{ width: "16px", height: "16px" }}
					>
						<path d="m15 18-6-6 6-6" />
					</svg>
				</button>
			</div>

			{/* Workspace Name Input */}
			<div style={{ padding: "0 15px 15px", marginBottom: "15px", borderBottom: "1px solid #E0E0E0" }}>
				<input
					type="text"
					value={workspaceName}
					onChange={(e) => setWorkspaceName(e.target.value)}
					placeholder={formatMessage({ defaultMessage: "Nhập tên workspace" })}
					maxLength={120}
					style={{
						width: "100%",
						padding: "10px 12px",
						border: "1px solid #E0E0E0",
						borderRadius: "4px",
						fontSize: "14px",
						color: "#1F1F1F",
						boxSizing: "border-box",
						backgroundColor: "#FFFFFF",
						outline: "none",
					}}
				/>
			</div>

			{/* Menu Items */}
			<div style={{ flex: 1, marginBottom: "24px", padding: "0 15px" }}>
				{menuItems.map((item) => {
					const isAdded = !canAddMultiple(item.id) && (addedSections[item.id] || false);
					const canAdd = sectionContext?.canAddSection?.(item.id) ?? true;

					return (
						<button
							key={item.id}
							onClick={() => {
								if (!isAdded && canAdd && sectionContext?.addSection) {
									sectionContext.addSection(item.id);
								}
							}}
							disabled={isAdded}
							style={{
								width: "100%",
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
								gap: "12px",
								padding: "12px",
								marginBottom: "8px",
								background: "#FFFFFF",
								border: "1px solid rgb(225, 227, 229)",
								borderRadius: "8px",
								cursor: isAdded ? "not-allowed" : "pointer",
								fontSize: "14px",
								fontWeight: 400,
								color: isAdded ? "#999999" : "#1F1F1F",
								transition: "all 0.2s",
								opacity: isAdded ? 0.6 : 1,
							}}
							onMouseEnter={(e) => {
								if (!isAdded) {
									e.currentTarget.style.background = "rgba(45, 104, 255, 0.08)";
								}
							}}
							onMouseLeave={(e) => {
								e.currentTarget.style.background = "#FFFFFF";
							}}
						>
							<div style={{ display: "flex", alignItems: "center", gap: "12px", flex: 1, minWidth: 0 }}>
								<SVG
									src={toAbsoluteUrl(item.icon)}
									style={{
										width: "16px",
										height: "16px",
										color: isAdded ? "#999999" : "#666666",
									}}
								/>
								<span style={{ flex: 1, textAlign: "left", fontWeight: 600 }}>{item.label}</span>
							</div>
							{isAdded && (
								<span
									style={{
										fontSize: "12px",
										color: "#999999",
										fontWeight: 400,
										flexShrink: 0,
									}}
								>
									{formatMessage({ defaultMessage: "Đã thêm" })}
								</span>
							)}
						</button>
					);
				})}
			</div>

			{/* Action Buttons */}
			<div style={{ padding: "15px", borderTop: "1px solid #E0E0E0" }}>
				<div style={{ position: "relative", display: "flex", gap: "4px", alignItems: "center" }}>
					<button
						onClick={() => history.push("/workspace/list")}
						className="btn btn-secondary"
						style={{
							width: 150,
							height: "35px",
							padding: "0 16px",
							cursor: "pointer",
							fontSize: "13px",
							fontWeight: 500,
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
						}}
					>
						{formatMessage({ defaultMessage: "Huỷ" })}
					</button>
					<button
						onClick={onSaveDraft}
						disabled={isSaving || isDisabled}
						className="btn btn-primary"
						style={{
							width: 150,
							height: "35px",
							padding: "0 16px",
							cursor: (isSaving || isDisabled) ? "not-allowed" : "pointer",
							fontSize: "13px",
							fontWeight: 500,
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							opacity: (isSaving || isDisabled) ? 0.6 : 1,
						}}
					>
						{isSaving ? (
							<span style={{ display: "flex", alignItems: "center", gap: 6 }}>
								<span
									className="spinner-border spinner-border-sm"
									role="status"
									aria-hidden="true"
									style={{ width: 14, height: 14 }}
								/>
								{formatMessage({ defaultMessage: "Lưu" })}
							</span>
						) : (
							formatMessage({ defaultMessage: "Lưu" })
						)}
					</button>
					<button
						ref={ref}
						onClick={() => {
							if (!toggle && !isDisabled) setToggle(true);
						}}
						disabled={isSaving || isDisabled}
						className="btn btn-primary"
						style={{
							width: 37,
							height: "35px",
							borderRadius: 6,
							cursor: (isSaving || isDisabled) ? "not-allowed" : "pointer",
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							opacity: (isSaving || isDisabled) ? 0.6 : 1,
						}}
					>
						<ExpandIcon style={{ color: "#FFFFFF", width: 16, height: 16 }} />
					</button>
					{toggle && (
						<div
							ref={ref}
							style={{
								position: "absolute",
								background: "#fff",
								width: 196,
								right: "0px",
								padding: "10px 1rem",
								bottom: "50px",
								borderRadius: "6px",
								cursor: "pointer",
								boxShadow: "0px 3px 8px #00000018",
								zIndex: 10,
							}}
						>
							<div
								className="py-2"
								onClick={() => {
									if (!isDisabled) {
										setToggle(false);
										onSaveAndUse();
									}
								}}
								style={{
									padding: "8px 0",
									cursor: isDisabled ? "not-allowed" : "pointer",
									opacity: isDisabled ? 0.6 : 1,
									color: isDisabled ? "#999999" : "#1F1F1F",
								}}
							>
								{formatMessage({ defaultMessage: "Lưu và Sử dụng" })}
							</div>
						</div>
					)}
				</div>
			</div>
		</aside>
	);
};

export default AsideMenu;

