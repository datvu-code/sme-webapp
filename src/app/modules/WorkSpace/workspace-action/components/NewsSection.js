import React, { useState, useMemo } from "react";
import { useIntl } from "react-intl";
import { useQuery } from "@apollo/client";
import dayjs from "dayjs";
import ModalConfirm from "../../../Report/report-managment/dialogs/ModalConfirm";
import query_ObGetWebflowNewFeeds from "../../../../../graphql/query_ obGetWebflowNewFeeds";

// URL blog UpBase
const UPBASE_BLOG_URL = "https://www.upbase.asia/blog";


const getItemStyle = (index) => {
	const styles = [
		{
			iconBg: "rgba(82, 196, 26, 0.082)",
			iconColor: "#52C41A",
		},
		{
			iconBg: "rgba(24, 144, 255, 0.082)",
			iconColor: "#1890FF",
		},
		{
			iconBg: "rgba(114, 46, 209, 0.082)",
			iconColor: "#722ED1",
		},
	];
	return styles[index % styles.length];
};

// Format updated_at thành ngày tháng năm
const formatDate = (updatedAt) => {
	if (!updatedAt) return "";
	return dayjs(updatedAt).format("DD/MM/YYYY");
};

const NewsSection = ({ sectionId, onRemoveSection, isPreview = false, isHomepage = false }) => {
	const { formatMessage } = useIntl();
	const [showConfirmDelete, setShowConfirmDelete] = useState(false);

	const { data, loading, error } = useQuery(query_ObGetWebflowNewFeeds, {
		fetchPolicy: "cache-and-network",
		nextFetchPolicy: "cache-only",
		notifyOnNetworkStatusChange: false,
	});

	const newsItems = useMemo(() => {
		if (!data?.obGetWebflowNewFeeds?.items) {
			return [];
		}

		return data.obGetWebflowNewFeeds.items.map((item) => {
			const fieldData = item.fieldData || {};
			const publishDate = fieldData["publish-date"]

			return {
				name: fieldData.name || "",
				slug: fieldData.slug || "",
				updated_at: publishDate,
			};
		});
	}, [data]);

	return (
		<div
			style={{
				height: "100%",
				display: "flex",
				flexDirection: "column",
				backgroundColor: "#FFFFFF",
				borderRadius: "8px",
				overflow: "hidden",
			}}
		>

			<div
				className="section-drag-handle"
				style={{
					display: "flex",
					justifyContent: "space-between",
					alignItems: "center",
					padding: "8px 12px",
					backgroundColor: "#fffff",
					borderBottom: "1px solid #ddd",
					fontWeight: 600,
					marginBottom: "8px",
					cursor: isPreview || isHomepage ? "default" : "move",
					height: "47px",
					boxSizing: "border-box",
				}}
			>
				<div
					style={{
						display: "flex",
						alignItems: "center",
						marginLeft: 10,
						gap: "8px",
						minWidth: 0,
					}}
				>
					<span
						style={{
							fontSize: "14px",
							fontWeight: 600,
							color: "#1F1F1F",
							minWidth: 0,
							overflow: "hidden",
							textOverflow: "ellipsis",
							whiteSpace: "nowrap",
							maxWidth: "340px",
							textAlign: "left",
						}}
					>
						{formatMessage({ defaultMessage: "Tin tức" })}
					</span>
				</div>

				{isHomepage && !isPreview && (
					<div>
						<a
							href={UPBASE_BLOG_URL}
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
							title={formatMessage({ defaultMessage: "Tất cả" })}
						>
							{formatMessage({ defaultMessage: "Tất cả" })}
						</a>
					</div>
				)}

				{/* Right: Action Button - Nút xóa */}
				{!isPreview && !isHomepage && (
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
						<button
							onClick={(e) => {
								e.stopPropagation();
								setShowConfirmDelete(true);
							}}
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
					</div>
				)}
			</div>

			{/* Danh sách items */}
			<div
				style={{
					flex: 1,
					padding: "12px 10px",
					overflowY: "auto",
				}}
			>
				{loading && (
					<div style={{ padding: "20px", textAlign: "center", color: "#999" }}>
						{formatMessage({ defaultMessage: "Đang tải..." })}
					</div>
				)}
				{error && (
					<div style={{ padding: "20px", textAlign: "center", color: "#e74c3c" }}>
						{formatMessage({ defaultMessage: "Có lỗi xảy ra khi tải dữ liệu" })}
					</div>
				)}
				{!loading && !error && newsItems.length === 0 && (
					<div style={{ padding: "20px", textAlign: "center", color: "#999" }}>
						{formatMessage({ defaultMessage: "Chưa có tin tức nào" })}
					</div>
				)}
				{!loading && !error && newsItems.map((item, index) => {
					const itemStyle = getItemStyle(index);
					return (
						<div
							key={index}
							onClick={() => {
								if (isHomepage && !isPreview && item.slug) {
									window.open(`${UPBASE_BLOG_URL}/${item.slug}`, "_blank", "noopener,noreferrer");
								}
							}}
							style={{
								display: "flex",
								alignItems: "flex-start",
								gap: "12px",
								padding: "12px 6px",
								borderBottom: index < newsItems.length - 1 ? "1px solid #F0F0F0" : "none",
								borderRadius: "8px",
								cursor: "pointer",
								transition: "background-color 0.2s ease",
							}}
							onMouseEnter={(e) => {
								e.currentTarget.style.backgroundColor = "#FAFAFA";
							}}
							onMouseLeave={(e) => {
								e.currentTarget.style.backgroundColor = "transparent";
							}}
						>
							{/* Icon */}
							<div
								style={{
									width: "24px",
									height: "24px",
									borderRadius: "6px",
									backgroundColor: itemStyle.iconBg,
									display: "flex",
									alignItems: "center",
									justifyContent: "center",
									flexShrink: 0,
								}}
							>
								{index === 0 ? (
									// Chart Line Icon
									<svg
										xmlns="http://www.w3.org/2000/svg"
										width="16"
										height="16"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="2"
										strokeLinecap="round"
										strokeLinejoin="round"
										style={{ color: itemStyle.iconColor }}
									>
										<path d="M3 3v16a2 2 0 0 0 2 2h16" />
										<path d="m19 9-5 5-4-4-3 3" />
									</svg>
								) : index === 1 ? (
									<svg
										xmlns="http://www.w3.org/2000/svg"
										width="16"
										height="16"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="2"
										strokeLinecap="round"
										strokeLinejoin="round"
										style={{ color: itemStyle.iconColor }}
									>
										<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
										<path d="M9 18h6" />
										<path d="M10 22h4" />
									</svg>
								) : (
									// Book Marked Icon (cho item 3)
									<svg
										xmlns="http://www.w3.org/2000/svg"
										width="16"
										height="16"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="2"
										strokeLinecap="round"
										strokeLinejoin="round"
										style={{ color: itemStyle.iconColor }}
									>
										<path d="M10 2v8l3-3 3 3V2" />
										<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" />
									</svg>
								)}
							</div>

							{/* Content */}
							<div
								style={{
									flex: 1,
									minWidth: 0,
								}}
							>
								{/* Title */}
								<h4
									style={{
										margin: 0,
										marginBottom: "4px",
										fontSize: "12px",
										fontWeight: 400,
										color: "#1F1F1F",
										lineHeight: "1.4",
										overflow: "hidden",
										textOverflow: "ellipsis",
										display: "-webkit-box",
										WebkitLineClamp: 2,
										WebkitBoxOrient: "vertical",
										wordBreak: "break-word",
									}}
								>
									{item.name}
								</h4>

								{/* Timestamp */}
								<p
									style={{
										margin: 0,
										fontSize: "12px",
										color: "#999999",
										lineHeight: "1.4",
									}}
								>
									{formatDate(item.updated_at)}
								</p>
							</div>

							{/* External Link Icon */}
							<div
								style={{
									display: "flex",
									alignItems: "center",
									flexShrink: 0,
									cursor: "pointer",
									padding: "4px",
									borderRadius: "4px",
									transition: "background-color 0.2s ease",
								}}
								onMouseEnter={(e) => {
									e.currentTarget.style.backgroundColor = "rgba(0, 0, 0, 0.05)";
								}}
								onMouseLeave={(e) => {
									e.currentTarget.style.backgroundColor = "transparent";
								}}
								title={formatMessage({ defaultMessage: "Mở bài viết" })}
							>
								{isHomepage && !isPreview && (
									<svg
										xmlns="http://www.w3.org/2000/svg"
										width="14"
										height="14"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="2"
										strokeLinecap="round"
										strokeLinejoin="round"
										style={{
											color: "#999999",
											flexShrink: 0,
										}}
									>
										<path d="M21 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h6" />
										<path d="m21 3-9 9" />
										<path d="M15 3h6v6" />
									</svg>
								)}
							</div>
						</div>
					);
				})}
			</div>

			{/* Modal Confirm Delete */}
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
		</div>
	);
};

export default NewsSection;

