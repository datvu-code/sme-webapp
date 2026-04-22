import React, { useEffect, useMemo, useState } from "react";
import { useQuery } from "@apollo/client";
import query_opAllWidget from "../../../../../graphql/query_opAllWidget";
import { useIntl } from "react-intl";
import "../../report-dashboard/style.css";

const WIDGET_LIB_ICON_SIZE = 18;

export default function WidgetConfig({ handleUpdateWidget }) {
	const [search, setSearch] = useState('')
	const [collapsedGroups, setCollapsedGroups] = useState({})
	const {formatMessage} = useIntl()
	const { data, loading, error } = useQuery(query_opAllWidget, {
		fetchPolicy: "cache-and-network",
	});

	const groupedWidgets = useMemo(() => {
		const widgets = data?.opAllWidget?.data || [];
		const groups = {};

		widgets
			?.forEach((w) => {
				const groupName = w.groupWidget?.name || "Khác";
				if (!groups[groupName]) groups[groupName] = [];
				groups[groupName].push(w);
			});

		// Trả về mảng [{groupName, widgets}]
		return Object.entries(groups).map(([name, items]) => ({
			groupName: name,
			widgets: items,
		}));
	}, [data]);

	useEffect(() => {
		if (!groupedWidgets.length || Object.keys(collapsedGroups).length) return;
		const initialCollapsed = groupedWidgets.reduce((acc, group) => {
			acc[group.groupName] = true;
			return acc;
		}, {});
		setCollapsedGroups(initialCollapsed);
	}, [groupedWidgets, collapsedGroups]);

	/** Có từ khóa: mở nhóm đầu tiên có kết quả; các nhóm khác đóng để dễ thấy kết quả. */
	useEffect(() => {
		if (!groupedWidgets.length) return;
		const q = search.trim().toLowerCase();
		if (!q) return;

		const firstMatch = groupedWidgets.find((group) =>
			(group.widgets || []).some((w) => w?.name?.toLowerCase().includes(q))
		);

		setCollapsedGroups(() => {
			const next = groupedWidgets.reduce((acc, group) => {
				acc[group.groupName] = true;
				return acc;
			}, {});
			if (firstMatch) {
				next[firstMatch.groupName] = false;
			}
			return next;
		});
	}, [search, groupedWidgets]);

	const toggleGroupCollapse = (groupName) => {
		setCollapsedGroups((prev) => {
			const next = groupedWidgets.reduce((acc, group) => {
				acc[group.groupName] = true;
				return acc;
			}, {});
			const isCurrentlyCollapsed = prev[groupName] ?? true;
			next[groupName] = !isCurrentlyCollapsed;
			return next;
		});
	};
	const getIcon = (type) => {
		switch (type) {
			case "table":
				return (
					<svg xmlns="http://www.w3.org/2000/svg" width={WIDGET_LIB_ICON_SIZE} height={WIDGET_LIB_ICON_SIZE} fill="#003a8c" className="bi bi-table" viewBox="0 0 16 16">
						<path d="M0 2a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2zm15 2h-4v3h4zm0 4h-4v3h4zm0 4h-4v3h3a1 1 0 0 0 1-1zm-5 3v-3H6v3zm-5 0v-3H1v2a1 1 0 0 0 1 1zm-4-4h4V8H1zm0-4h4V4H1zm5-3v3h4V4zm4 4H6v3h4z" />
					</svg>
				);
			case "pie":
				return (
					<svg viewBox="0 0 20 20" width={WIDGET_LIB_ICON_SIZE} height={WIDGET_LIB_ICON_SIZE} xmlns="http://www.w3.org/2000/svg" fill="#000000">
						<g id="SVGRepo_bgCarrier" stroke-width="0"></g>
						<g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g>
						<g id="SVGRepo_iconCarrier">
							{" "}
							<g id="layer1">
								{" "}
								<path
									d="M 10 0 A 10 10 0 0 0 0 10 A 10 10 0 0 0 10 20 A 10 10 0 0 0 20 10 A 10 10 0 0 0 10 0 z M 10 1 A 9 9 0 0 1 13.755859 1.8320312 L 9.65625 9.5800781 L 1.2578125 12.095703 A 9 9 0 0 1 1 10 A 9 9 0 0 1 10 1 z M 14.640625 2.3007812 A 9 9 0 0 1 17.271484 4.7148438 L 11.337891 8.5410156 L 14.640625 2.3007812 z M 17.8125 5.5546875 A 9 9 0 0 1 19 10 A 9 9 0 0 1 18.939453 11.005859 L 11.353516 9.7226562 L 17.8125 5.5546875 z M 9.6621094 10.623047 L 12.056641 18.75 A 9 9 0 0 1 10 19 A 9 9 0 0 1 1.5429688 13.054688 L 9.6621094 10.623047 z M 10.707031 10.626953 L 18.767578 11.992188 A 9 9 0 0 1 13.015625 18.470703 L 10.707031 10.626953 z "
									style={{ fill: "#003a8c", fillOpacity: 1, stroke: "none", strokeWidth: 0 }}
								></path>{" "}
							</g>{" "}
						</g>
					</svg>
				);
			case "bubble":
				return (
					<svg width={WIDGET_LIB_ICON_SIZE} height={WIDGET_LIB_ICON_SIZE} viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg" fill="#003a8c">
						<g id="SVGRepo_bgCarrier" strokeWidth="0" />
						<g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round" />
						<g id="SVGRepo_iconCarrier">
							{" "}
							<g id="layer1">
								{" "}
								<path
									d="M 0,2 V 18 H 20 V 17 H 1 V 2 Z m 14,1 a 2,2 0 0 0 -2,2 2,2 0 0 0 2,2 2,2 0 0 0 2,-2 2,2 0 0 0 -2,-2 z m 0,1 A 1,1 0 0 1 15,5 1,1 0 0 1 14,6 1,1 0 0 1 13,5 1,1 0 0 1 14,4 Z M 9,7 a 3,3 0 0 0 -3,3 3,3 0 0 0 3,3 3,3 0 0 0 3,-3 3,3 0 0 0 -3,-3 z m 0,1 a 2,2 0 0 1 2,2 2,2 0 0 1 -2,2 2,2 0 0 1 -2,-2 2,2 0 0 1 2,-2 z m 7.5,2 A 2.5,2.5 0 0 0 14,12.5 2.5,2.5 0 0 0 16.5,15 2.5,2.5 0 0 0 19,12.5 2.5,2.5 0 0 0 16.5,10 Z m 0,1 A 1.5,1.5 0 0 1 18,12.5 1.5,1.5 0 0 1 16.5,14 1.5,1.5 0 0 1 15,12.5 1.5,1.5 0 0 1 16.5,11 Z m -12,1 A 1.5,1.5 0 0 0 3,13.5 1.5,1.5 0 0 0 4.5,15 1.5,1.5 0 0 0 6,13.5 1.5,1.5 0 0 0 4.5,12 Z m 0,1 A 0.5,0.5 0 0 1 5,13.5 0.5,0.5 0 0 1 4.5,14 0.5,0.5 0 0 1 4,13.5 0.5,0.5 0 0 1 4.5,13 Z"
									style={{ fill: "#003a8c", fillOpacity: 1, stroke: "none", strokeWidth: 0 }}
								/>{" "}
							</g>{" "}
						</g>
					</svg>
				);
			case "vertical_bar":
				return (
					<svg xmlns="http://www.w3.org/2000/svg" width={WIDGET_LIB_ICON_SIZE} height={WIDGET_LIB_ICON_SIZE} fill="#003a8c" className="bi bi-bar-chart-line" viewBox="0 0 16 16">
						<path d="M11 2a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v12h.5a.5.5 0 0 1 0 1H.5a.5.5 0 0 1 0-1H1v-3a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v3h1V7a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v7h1zm1 12h2V2h-2zm-3 0V7H7v7zm-5 0v-3H2v3z" />
					</svg>
				);
			case "line":
				return (
					<svg xmlns="http://www.w3.org/2000/svg" width={WIDGET_LIB_ICON_SIZE} height={WIDGET_LIB_ICON_SIZE} fill="#003a8c" className="bi bi-graph-up" viewBox="0 0 16 16">
						<path
							fillRule="evenodd"
							d="M0 0h1v15h15v1H0zm14.817 3.113a.5.5 0 0 1 .07.704l-4.5 5.5a.5.5 0 0 1-.74.037L7.06 6.767l-3.656 5.027a.5.5 0 0 1-.808-.588l4-5.5a.5.5 0 0 1 .758-.06l2.609 2.61 4.15-5.073a.5.5 0 0 1 .704-.07"
						/>
					</svg>
				);
			case "double_donut":
				return (
					<svg width={WIDGET_LIB_ICON_SIZE} height={WIDGET_LIB_ICON_SIZE} viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg" fill="#000000">
						<g id="SVGRepo_bgCarrier" stroke-width="0"></g>
						<g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g>
						<g id="SVGRepo_iconCarrier">
							{" "}
							<g id="layer1">
								{" "}
								<path
									d="M 10 0 A 10 10 0 0 0 0 10 A 10 10 0 0 0 10 20 A 10 10 0 0 0 20 10 A 10 10 0 0 0 10 0 z M 10 1 A 9 9 0 0 1 13.755859 1.8320312 L 12.351562 4.4882812 A 6 6 0 0 0 10 4 A 6 6 0 0 0 4 10 A 6 6 0 0 0 4.1308594 11.234375 L 1.2578125 12.095703 A 9 9 0 0 1 1 10 A 9 9 0 0 1 10 1 z M 14.640625 2.3007812 A 9 9 0 0 1 17.271484 4.7148438 L 14.748047 6.3417969 A 6 6 0 0 0 13.238281 4.9492188 L 14.640625 2.3007812 z M 10 5 A 5 5 0 0 1 15 10 A 5 5 0 0 1 10 15 A 5 5 0 0 1 5 10 A 5 5 0 0 1 10 5 z M 17.8125 5.5546875 A 9 9 0 0 1 19 10 A 9 9 0 0 1 18.939453 11.005859 L 15.974609 10.503906 A 6 6 0 0 0 16 10 A 6 6 0 0 0 15.292969 7.1796875 L 17.8125 5.5546875 z M 15.806641 11.490234 L 18.767578 11.992188 A 9 9 0 0 1 13.015625 18.470703 L 12.167969 15.587891 A 6 6 0 0 0 15.806641 11.490234 z M 4.421875 12.191406 A 6 6 0 0 0 10 16 A 6 6 0 0 0 11.208984 15.876953 L 12.056641 18.75 A 9 9 0 0 1 10 19 A 9 9 0 0 1 1.5429688 13.054688 L 4.421875 12.191406 z "
									style={{ fill: "#003a8c", fillOpacity: 1, stroke: "none", strokeWidth: 0 }}
								></path>{" "}
							</g>{" "}
						</g>
					</svg>
				);
			case "waterfall":
				return (
					<svg width={WIDGET_LIB_ICON_SIZE} height={WIDGET_LIB_ICON_SIZE} viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg" fill="#000000">
						<g id="SVGRepo_bgCarrier" stroke-width="0"></g>
						<g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g>
						<g id="SVGRepo_iconCarrier">
							{" "}
							<g id="layer1">
								{" "}
								<path
									d="M 0 2 L 0 18 L 20 18 L 20 17 L 1 17 L 1 2 L 0 2 z M 18 2 L 18 4 L 17 4 L 17 9 L 18 9 L 18 11 L 19 11 L 19 9 L 20 9 L 20 4 L 19 4 L 19 2 L 18 2 z M 8 4 L 8 6 L 7 6 L 7 11 L 8 11 L 8 13 L 9 13 L 9 11 L 10 11 L 10 6 L 9 6 L 9 4 L 8 4 z M 13 5 L 13 7 L 12 7 L 12 12 L 13 12 L 13 14 L 14 14 L 14 12 L 15 12 L 15 7 L 14 7 L 14 5 L 13 5 z M 18 5 L 19 5 L 19 8 L 18 8 L 18 5 z M 3 7 L 3 9 L 2 9 L 2 14 L 3 14 L 3 16 L 4 16 L 4 14 L 5 14 L 5 9 L 4 9 L 4 7 L 3 7 z M 8 7 L 9 7 L 9 10 L 8 10 L 8 7 z M 13 8 L 14 8 L 14 11 L 13 11 L 13 8 z M 3 10 L 4 10 L 4 13 L 3 13 L 3 10 z "
									style={{ fill: "#003a8c", fillOpacity: 1, stroke: "none", strokeWidth: 0 }}
								></path>{" "}
							</g>{" "}
						</g>
					</svg>
				);
			case "vertical_stacked_bar":
				return (
					<svg
						width={WIDGET_LIB_ICON_SIZE}
						height={WIDGET_LIB_ICON_SIZE}
						viewBox="0 -1.5 2253 2253"
						xmlns="http://www.w3.org/2000/svg"
						xmlnsXlink="http://www.w3.org/1999/xlink"
						xmlSpace="preserve"
						xmlnsSerif="http://www.serif.com/"
						style={{
							fillRule: "evenodd",
							clipRule: "evenodd",
							strokeLinecap: "round",
							strokeLinejoin: "round",
							strokeMiterlimit: 1.5,
						}}
						fill="#000000"
					>
						<g id="SVGRepo_bgCarrier" strokeWidth="0"></g>
						<g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"></g>
						<g id="SVGRepo_iconCarrier">
							<rect id="stacked_bar_chart" x="1.997" y="0" width="2250" height="2250" style={{ fill: "none" }} />
							<rect x="397.831" y="1187.5" width="312.5" height="666.667" style={{ fill: "#1c4e80", stroke: "#202020", strokeWidth: "66.67px" }} />
							<rect x="397.831" y="1000" width="312.5" height="187.5" style={{ fill: "#ea6a47", stroke: "#202020", strokeWidth: "66.67px" }} />
							<rect x="397.831" y="708.333" width="312.5" height="281.25" style={{ fill: "#eee", stroke: "#202020", strokeWidth: "66.67px" }} />
							<rect x="918.664" y="1437.5" width="312.5" height="416.667" style={{ fill: "#1c4e80", stroke: "#202020", strokeWidth: "66.67px" }} />
							<rect x="1439.5" y="1229.17" width="312.5" height="625" style={{ fill: "#1c4e80", stroke: "#202020", strokeWidth: "66.67px" }} />
							<rect x="918.664" y="1312.5" width="312.5" height="125" style={{ fill: "#ea6a47", stroke: "#202020", strokeWidth: "66.67px" }} />
							<rect x="1439.5" y="914.583" width="312.5" height="314.583" style={{ fill: "#ea6a47", stroke: "#202020", strokeWidth: "66.67px" }} />
							<rect
								x="918.664"
								y="1062.5"
								width="312.5"
								height="250"
								style={{
									fill: "#eee",
									fillOpacity: 1,
									strokeWidth: 2,
									stroke: "#202020",
								}}
							/>
							<rect x="1439.5" y="395.833" width="312.5" height="518.75" style={{ fill: "#eee", stroke: "#202020", strokeWidth: "66.67px" }} />
							<g>
								<path d="M289.497,387.5l-100,-200l-100,200l200,-0Z" style={{ fill: "#202020" }} />
								<path d="M1864.5,1962.5l200,100l-200,100l0,-200Z" style={{ fill: "#202020" }} />
								<path d="M189.497,347.5l0,1715l1715,-0" style={{ fill: "none", stroke: "#202020", strokeWidth: "2px" }} />
							</g>
						</g>
					</svg>
				);
			default:
				return (
					<svg xmlns="http://www.w3.org/2000/svg" width={WIDGET_LIB_ICON_SIZE} height={WIDGET_LIB_ICON_SIZE} fill="#003a8c" className="bi bi-5-circle" viewBox="0 0 16 16">
						<path d="M1 8a7 7 0 1 1 14 0A7 7 0 0 1 1 8m15 0A8 8 0 1 0 0 8a8 8 0 0 0 16 0m-8.006 4.158c-1.57 0-2.654-.902-2.719-2.115h1.237c.14.72.832 1.031 1.529 1.031.791 0 1.57-.597 1.57-1.681 0-.967-.732-1.57-1.582-1.57-.767 0-1.242.45-1.435.808H5.445L5.791 4h4.705v1.103H6.875l-.193 2.343h.064c.17-.258.715-.68 1.611-.68 1.383 0 2.561.944 2.561 2.585 0 1.687-1.184 2.806-2.924 2.806Z" />
					</svg>
				);
		}
	};
	return (
		<div style={{ height: "100%", overflowY: "auto", background: "#fff", padding: "1rem" }}>
			<strong style={{ fontSize: 14, display: "block", marginBottom: 12 }}>Thư viện Dashboard</strong>
			<input
				type="text"
				className="form-control mb-8"
				placeholder={formatMessage({ defaultMessage: "Tìm kiếm widget" })}
				style={{ height: 40 }}
				value={search || ""}
				onChange={(e) => {
					setSearch(e.target.value);
				}}
			/>
			{groupedWidgets.map((group) => {
				const filteredWidgets =
					group?.widgets?.filter(item => item?.name?.toLowerCase()?.includes(search.toLowerCase())) || [];
				if (!filteredWidgets.length) return null;
				const isCollapsed = !!collapsedGroups[group.groupName];

				return (
				<div key={group.groupName} style={{ marginBottom: 20 }}>
					<div
						role="button"
						tabIndex={0}
						onClick={() => {
							toggleGroupCollapse(group.groupName);
						}}
						onKeyDown={(e) => {
							if (e.key === "Enter" || e.key === " ") {
								e.preventDefault();
								toggleGroupCollapse(group.groupName);
							}
						}}
						style={{
							fontWeight: "bold",
							color: "#333",
							marginBottom: 8,
							fontSize: 13,
							borderBottom: "1px solid #eee",
							paddingBottom: 4,
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							cursor: "pointer",
						}}
					>
						<span>{group?.groupName}</span>
						<span style={{ display: "inline-flex", alignItems: "center", color: "#6b7280" }}>
							<svg
								className={`rpt-widget-config-group-chevron ${isCollapsed ? "is-collapsed" : ""}`}
								width={16}
								height={16}
								viewBox="0 0 16 16"
								fill="currentColor"
								aria-hidden
							>
								<path
									fillRule="evenodd"
									d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z"
								/>
							</svg>
						</span>
					</div>

					<div
						className={`rpt-widget-config-expand-wrap ${isCollapsed ? "" : "is-open"}`}
						aria-hidden={isCollapsed}
					>
						<div className="rpt-widget-config-expand-inner">
							<div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
								{filteredWidgets.map((item, index) => (
									<div
										className="rpt-widget-config-row rpt-widget-config-item"
										key={item.id}
										onClick={() => {
											handleUpdateWidget(item);
										}}
										style={{
											position: "relative",
											padding: 8,
											borderRadius: 6,
											background: "#fff",
											cursor: "pointer",
											display: "flex",
											alignItems: "center",
											justifyContent: "space-between",
											fontSize: 12,
											animationDelay: `${index * 32}ms`,
										}}
										onMouseEnter={(e) => {
											e.currentTarget.style.background = "#f7f7f7";
											e.currentTarget.style.transform = "translateY(-1px)";
											e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.1)";
											const plus = e.currentTarget.querySelector(".hover-plus");
											if (plus) plus.style.opacity = "1";
										}}
										onMouseLeave={(e) => {
											e.currentTarget.style.background = "#fff";
											e.currentTarget.style.transform = "none";
											e.currentTarget.style.boxShadow = "none";
											const plus = e.currentTarget.querySelector(".hover-plus");
											if (plus) plus.style.opacity = "0";
										}}
									>
										<div style={{ display: "flex", alignItems: "center", gap: 10 }}>
											<span className="rpt-widget-config-icon-wrap">{getIcon(item?.widgetTypes?.[0]?.widget_type)}</span>
											<strong>{item.name}</strong>
										</div>

										<div
											className="hover-plus rpt-widget-config-plus"
											style={{
												opacity: 0,
												fontSize: 18,
												fontWeight: 300,
												lineHeight: 1,
												color: "#666",
												paddingRight: 6,
											}}
											onClick={(e) => {
												e.stopPropagation();
												handleUpdateWidget(item);
											}}
										>
											+
										</div>
									</div>
								))}
							</div>
						</div>
					</div>
				</div>
			)})}
		</div>
	);
}
