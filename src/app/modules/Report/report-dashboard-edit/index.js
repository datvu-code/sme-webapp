import React, { useEffect, useMemo, useRef, useState } from "react";
import { Responsive, WidthProvider } from "react-grid-layout";
import { useHistory, useLocation } from "react-router-dom";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
import WidgetConfig from "./components/WidgetConfig";
import ChartRenderer from "./components/ChartRender";
import { Card, CardBody } from "../../../../_metronic/_partials/controls";
import { useIntl } from "react-intl";
import DashboardFilter from "./components/DashboardFilter";
import ModalUpdateWidget from "./components/ModalUpdateWidget";
import { useMutation } from "@apollo/client";
import mutate_opUpsertDashboard from "../../../../graphql/mutate_opUpsertDashboard";
import { useCubeMeta } from "../../../../utils/useCubeQueryCustom";
import { useToasts } from "react-toast-notifications";
import LoadingDialog from "../../ProductsStore/product-new/LoadingDialog";
import { blueRange, generateColorRange, mappingName } from "./helpers";
import dayjs from "dayjs";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { v4 as uuidv4 } from "uuid";
import { getDateRangeByTimeType } from "../report-dashboard/helpers";
import { getLastRange } from "./components/ModalUpdateWidget";

const ResponsiveGridLayout = WidthProvider(Responsive);
const EDIT_WIDGET_PANEL_WIDTH = 256;
const EDIT_WIDGET_PANEL_GAP = 16;

export default function ReportDashboardEdit() {
	const { formatMessage } = useIntl();
	const history = useHistory();
	const location = useLocation()
	const [widgets, setWidgets] = useState([]);
	const [showWidgetDetail, setShowWidgetDetail] = useState(null);
	const [name, setName] = useState([]);
	const [valueRangeTime, setValueRangeTime] = useState([]);
	const [valueLastRangeTime, setValueLastRangeTime] = useState([]);
	const [presetType, setPresetType] = useState('custom');
	const [compareType, setCompareType] = useState('custom');
	const [store, setStore] = useState([]);
	const [primaryColor, setPrimaryColor] = useState("#ff5628");
	const { addToast } = useToasts()
	const currentDashboard = location.state?.currentDashboard;
	const prevWidgetsRef = useRef({ dashboardKey: null, count: null });

	const [opUpsertDashboard, { loading: loadingOpUpsertDashboard }] = useMutation(mutate_opUpsertDashboard, {
		awaitRefetchQueries: true,
		refetchQueries: ["opAllDashboard"],
	});
	const { allCubes } = useCubeMeta();
	const timeDimensions = useMemo(() => {
		if (!allCubes) return [];
		return allCubes.flatMap((cube) => cube.dimensions.filter((dim) => dim.type === "time")?.map((item) => item?.name));
	}, [allCubes]);

	const handleUpdateWidget = (change) => {
		const primaryColor = '#ff5629';
		const colorRange = generateColorRange(primaryColor, change?.config?.measures?.length);
		setWidgets((prev) => {
			const isEditable = change?.widgetTypes?.map((item) => item?.widget_type)?.includes("pie");
			if (prev.length === 0) {
				return [
					{
						i: String(uuidv4()),
						type: change?.widgetTypes?.[0]?.widget_type,
						x: 0,
						y: 0,
						w: change?.widgetTypes?.[0]?.widget_type == "card" ? 2 : 6,
						h: change?.widgetTypes?.[0]?.widget_type == "card" ? 2 : 4,
						minW: 2,
						minH: 2,
						title: change?.name,
						...change,
						config: {
							...change?.config,
							dimension: isEditable ? [change?.config?.dimensions?.[0]] : change?.config?.dimensions,
							measure: isEditable ? [change?.config?.measures?.[0]] : change?.config?.measures,
						},
						widgetType: isEditable ? [change?.widgetTypes?.[0]] : change?.widgetTypes,
						measure_config: change?.config?.measures?.map((ms, index) => {
							const measureKey = ms?.split(".")?.[1];
							const isPlan = ms?.includes("_plan");

							return {
								code: ms,
								label: mappingName?.[measureKey],
								color: isPlan ? "#DEE0E3" : colorRange[index], // <-- dùng dải màu tự sinh
							};
						}),
						time_type: null,
						compare_type: 'custom'
					},
				];
			}
			const last = prev[prev.length - 1];

			let newX = 0;
			let newY = 0;

			if ((last.x || 0) + (last.w || 6) < 12) {
				newX = (last.x || 0) + (last.w || 6);
				newY = last.y;
			} else {
				const maxY = Math.max(...prev.map((w) => (w.y || 0) + (w.h || 1)));
				newX = 0;
				newY = maxY;
			}

			const newWidget = {
				i: String(uuidv4()),
				type: change?.widgetTypes?.[0]?.widget_type,
				x: newX,
				y: newY,
				w: change?.widgetTypes?.[0]?.widget_type == "card" ? 2 : 6,
				h: change?.widgetTypes?.[0]?.widget_type == "card" ? 2 : 4,
				minW: 2,
				minH: 2,
				title: change?.name,
				...change,
				config: {
					...change?.config,
					dimension: isEditable ? [change?.config?.dimensions?.[0]] : change?.config?.dimensions,
					measure: isEditable ? [change?.config?.measures?.[0]] : change?.config?.measures,
				},
				widgetType: isEditable ? [change?.widgetTypes?.[0]] : change?.widgetTypes,
				measure_config: change?.config?.measures?.map((ms, index) => {
					const measureKey = ms?.split(".")?.[1];
					const isPlan = ms?.includes("_plan");

					return {
						code: ms,
						label: mappingName?.[measureKey],
						color: isPlan ? "#DEE0E3" : colorRange[index], // <-- dùng dải màu tự sinh
					};
				}),
				time_type: null,
				compare_type: 'custom'

			};

			return [...prev, newWidget];
		});
	};

	const handleSave = async () => {
		const config = {
			filter: {
				valueRangeTime,
				valueLastRangeTime,
				presetType,
				compareType,
				store,
				primaryColor
			},
			widgets
		}
		const { data } = await opUpsertDashboard({
			variables: {
				input: {
					...(!!currentDashboard ? { id: currentDashboard?.id } : {}),
					name: name,
					config: JSON.stringify(config),
					is_public: true,
					is_template: false
				}
			}
		})
		if (data?.opUpsertDashboard?.success) {
			addToast(formatMessage({ defaultMessage: 'Cập nhật báo cáo thành công' }), { appearance: 'success' })
			if (!!currentDashboard) {
				history.push(`/report/dashboard?code=${currentDashboard?.id}`)
			} else {
				history.push(`/report/dashboard`)
			}
		} else {
			addToast(formatMessage({ defaultMessage: 'Vui lòng nhập tên báo cáo' }), { appearance: 'error' })
		}
	};
	useEffect(() => {
		const resetEmptyFilter = () => {
			setValueRangeTime([]);
			setValueLastRangeTime([]);
			setPresetType("custom");
			setCompareType("custom");
			setStore([]);
			setPrimaryColor("#ff5628");
		};

		if (!currentDashboard) {
			setName("");
			setWidgets([]);
			resetEmptyFilter();
			return;
		}

		setName(currentDashboard?.name ?? "");
		if (!currentDashboard?.config) {
			setWidgets([]);
			resetEmptyFilter();
			return;
		}

		let config =
			typeof currentDashboard.config === "string"
				? JSON.parse(currentDashboard.config)
				: currentDashboard.config;
		setWidgets(config?.widgets || []);
		const nextValueRangeTime = config?.filter?.valueRangeTime?.map((item) => new Date(item)) || [];
		const nextValueLastRangeTime = config?.filter?.valueLastRangeTime?.map((item) => new Date(item)) || [];
		const nextPresetType = config?.filter?.presetType ?? null;
		const nextCompareType =
			config?.filter?.compareType != null ? config.filter.compareType : "custom";

		setValueLastRangeTime(nextValueLastRangeTime);
		setValueRangeTime(nextValueRangeTime);
		setPresetType(nextPresetType ?? "custom");
		setCompareType(nextCompareType || "custom");
		setStore(config?.filter?.store || []);
		setPrimaryColor(config?.filter?.primaryColor || "#ff5628");
	}, [currentDashboard]);

	useEffect(() => {
		const dashboardKey = currentDashboard?.id ?? "draft";
		const count = widgets.length;

		if (count > 0) {
			prevWidgetsRef.current = { dashboardKey, count };
			return;
		}

		const prev = prevWidgetsRef.current;
		const sameBoard = prev.dashboardKey === dashboardKey;
		const hadWidgets = prev.count != null && prev.count > 0;

		if (sameBoard && hadWidgets) {
			setValueRangeTime([]);
			setValueLastRangeTime([]);
			setPresetType("custom");
			setCompareType("custom");
			setStore([]);
			setPrimaryColor("#ff5628");
		}

		prevWidgetsRef.current = { dashboardKey, count };
	}, [widgets.length, currentDashboard?.id]);

	const formatRangeLabel = (range) => {
		if (!Array.isArray(range) || range.length < 2) return "Không có giá trị";
		const [start, end] = range;
		const s = dayjs(start);
		const e = dayjs(end);
		if (!s.isValid() || !e.isValid()) return "Không có giá trị";
		return `${s.format("DD/MM/YYYY")} - ${e.format("DD/MM/YYYY")}`;
	};

	const getDashboardTimeRange = () => {
		if (Array.isArray(valueRangeTime) && valueRangeTime.length >= 2) return valueRangeTime;
		if (presetType && presetType !== "custom") {
			const rangeRaw = getDateRangeByTimeType(presetType) || [];
			return rangeRaw.map((item) => new Date(item));
		}
		return [];
	};

	const getDashboardCompareRange = () => {
		if (compareType === "custom") return valueLastRangeTime;
		if (Array.isArray(valueLastRangeTime) && valueLastRangeTime.length >= 2) return valueLastRangeTime;

		const timeRange = getDashboardTimeRange();
		if (!Array.isArray(timeRange) || timeRange.length < 2) return [];
		return getLastRange(timeRange[0], timeRange[1], compareType);
	};

	const getWidgetFilterScope = (widget) => {
		const isEmptyCustomRange = widget?.time_type === "custom" && (!Array.isArray(widget?.range_time) || widget.range_time.length < 2);
		const isDashboardFilter = !widget?.time_type || widget?.time_type === "dashboard_filter" || isEmptyCustomRange;
		return isDashboardFilter ? "Theo Dashboard" : "Theo Chart";
	};

	const getWidgetTimeRange = (widget) => {
		const isEmptyCustomRange = widget?.time_type === "custom" && (!Array.isArray(widget?.range_time) || widget.range_time.length < 2);
		const isDashboardFilter = !widget?.time_type || widget?.time_type === "dashboard_filter" || isEmptyCustomRange;
		if (!isDashboardFilter) {
			if (widget.time_type === "custom") return Array.isArray(widget?.range_time) ? widget.range_time : [];
			const rangeRaw = getDateRangeByTimeType(widget.time_type) || [];
			return rangeRaw.map((item) => new Date(item));
		}
		const dashboardRange = getDashboardTimeRange();
		return dashboardRange;
	};

	const getWidgetCompareType = (widget) => {
		return widget?.compare_type ?? compareType;
	};

	const getWidgetCompareRange = (widget) => {
		const type = getWidgetCompareType(widget);
		if (!type) return [];

		if (type === "custom") {
			if (Array.isArray(widget?.last_range_time) && widget.last_range_time.length >= 2) return widget.last_range_time;
			return valueLastRangeTime;
		}

		const timeRange = getWidgetTimeRange(widget);
		if (!Array.isArray(timeRange) || timeRange.length < 2) return getDashboardCompareRange();

		return getLastRange(timeRange[0], timeRange[1], type);
	};

	const getWidgetCompareLabel = (widget) => {
		const type = getWidgetCompareType(widget);
		if (!type) return "Không so sánh";

		let typeLabel = type;
		if (type === "previous_period") typeLabel = "Kỳ liền trước";
		if (type === "yoy") typeLabel = "Cùng kỳ năm trước";
		if (type === "custom") typeLabel = "Tuỳ chỉnh";

		return `${typeLabel}: ${formatRangeLabel(getWidgetCompareRange(widget))}`;
	};
	return (
		<div className="d-flex" style={{ scrollbarWidth: "none" }}>
			<LoadingDialog show={loadingOpUpsertDashboard} />
			{!!showWidgetDetail && (
				<ModalUpdateWidget
					show={!!showWidgetDetail}
					onHide={() => {
						setShowWidgetDetail(null);
					}}
					valueRangeTime={valueRangeTime}
					valueLastRangeTime={valueLastRangeTime}
					presetType={presetType}
					compareType={compareType}
					store={store}
					primaryColor={primaryColor}
					timeDimensions={timeDimensions}
					widget={showWidgetDetail}
					onConfirm={(value) => {
						setWidgets((prev) => {
							return prev?.map((w) => {
								if (w?.i == value?.i) {
									return value;
								}
								return w;
							});
						});
						setShowWidgetDetail(null);
					}}
				/>
			)}
			<div
				style={{
					width: EDIT_WIDGET_PANEL_WIDTH,
					borderLeft: "1px solid #eee",
					background: "#fafafa",
					height: "calc(100% - 105px)",
					overflowY: "hidden",
					position: "fixed",
					left: 0,
				}}
			>
				<WidgetConfig handleUpdateWidget={handleUpdateWidget} widgetsCurrent={widgets?.map((item) => item?.i)} />
			</div>
			<div
				style={{
					flex: "1 1 auto",
					paddingBottom: 20,
					overflowY: "auto",
					minHeight: "calc(100vh - 300px)",
					minWidth: 0,
					scrollbarWidth: "none",
				}}
			>
				<div>
					<DashboardFilter
						valueRangeTime={valueRangeTime}
						valueLastRangeTime={valueLastRangeTime}
						presetType={presetType}
						compareType={compareType}
						store={store}
						primaryColor={primaryColor}
						setValueLastRangeTime={setValueLastRangeTime}
						setValueRangeTime={setValueRangeTime}
						setPresetType={setPresetType}
						setCompareType={setCompareType}
						setStore={setStore}
						setPrimaryColor={setPrimaryColor}
						name={name}
						setName={setName}
						setWidgets={setWidgets}
					/>
				</div>
				<ResponsiveGridLayout
					breakpoints={{ md: 960, sm: 720 }}
					cols={{ md: 12, sm: 6 }}
					rowHeight={75}
					layouts={{ md: widgets }}
					draggableCancel=".no-drag"
					onDragStop={(layout) => setWidgets((prev) => prev.map((w) => ({ ...w, ...layout.find((l) => l.i === w.i) })))}
					onResize={(layout) => {
						setWidgets((prev) => prev.map((w) => ({ ...w, ...layout.find((l) => l.i === w.i) })));
					}}
				>
					{widgets.map((w) => {
						return (
							<div key={w.i} style={{ height: "100%", position: "relative" }}>
								{/* Nút xoá */}
								<OverlayTrigger
									overlay={
										<Tooltip>
											<div className="tw-text-left" style={{ textAlign: "left" }}>
												{w.description && <div>{w.description}</div>}

												<div>
													<div>
														<b>Bộ lọc:</b> {getWidgetFilterScope(w)} ({formatRangeLabel(getWidgetTimeRange(w))})
													</div>
													{w?.widgetType?.[0]?.widget_type === "card" && (
														<div>
															<b>So sánh với:</b> {getWidgetCompareLabel(w)}
														</div>
													)}
												</div>
											</div>
										</Tooltip>
									}
								>
									<i className="fas fa-info-circle no-drag"
										style={{
											position: "absolute",
											top: 12,
											right: 54,
											background: "transparent",
											border: "none",
											cursor: "pointer",
											color: "#888",
											fontSize: 18,
											zIndex: 2,
											transition: "color 0.2s ease",
										}}></i>
								</OverlayTrigger>
								<button
									onClick={(e) => {
										e.stopPropagation();
										setWidgets((prev) => prev.filter((item) => item?.i !== w?.i));
									}}
									className="no-drag"
									style={{
										position: "absolute",
										top: 6,
										right: 10,
										background: "transparent",
										border: "none",
										cursor: "pointer",
										color: "#888",
										fontSize: 18,
										zIndex: 2,
										transition: "color 0.2s ease",
									}}
									onMouseEnter={(e) => (e.currentTarget.style.color = "#e74c3c")}
									onMouseLeave={(e) => (e.currentTarget.style.color = "#888")}
									title="Xoá widget"
								>
									<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-trash3" viewBox="0 0 16 16">
										<path d="M6.5 1h3a.5.5 0 0 1 .5.5v1H6v-1a.5.5 0 0 1 .5-.5M11 2.5v-1A1.5 1.5 0 0 0 9.5 0h-3A1.5 1.5 0 0 0 5 1.5v1H1.5a.5.5 0 0 0 0 1h.538l.853 10.66A2 2 0 0 0 4.885 16h6.23a2 2 0 0 0 1.994-1.84l.853-10.66h.538a.5.5 0 0 0 0-1zm1.958 1-.846 10.58a1 1 0 0 1-.997.92h-6.23a1 1 0 0 1-.997-.92L3.042 3.5zm-7.487 1a.5.5 0 0 1 .528.47l.5 8.5a.5.5 0 0 1-.998.06L5 5.03a.5.5 0 0 1 .47-.53Zm5.058 0a.5.5 0 0 1 .47.53l-.5 8.5a.5.5 0 1 1-.998-.06l.5-8.5a.5.5 0 0 1 .528-.47M8 4.5a.5.5 0 0 1 .5.5v8.5a.5.5 0 0 1-1 0V5a.5.5 0 0 1 .5-.5" />
									</svg>
								</button>
								<button
									onClick={(e) => {
										e.stopPropagation();
										setShowWidgetDetail(w);
									}}
									className="no-drag"
									style={{
										position: "absolute",
										top: 6,
										right: 30,
										background: "transparent",
										border: "none",
										cursor: "pointer",
										color: "#888",
										fontSize: 18,
										zIndex: 2,
										transition: "color 0.2s ease",
									}}
									onMouseEnter={(e) => (e.currentTarget.style.color = "#e74c3c")}
									onMouseLeave={(e) => (e.currentTarget.style.color = "#888")}
									title="Cài đặt widget"
								>
									<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-gear" viewBox="0 0 16 16">
										<path d="M8 4.754a3.246 3.246 0 1 0 0 6.492 3.246 3.246 0 0 0 0-6.492M5.754 8a2.246 2.246 0 1 1 4.492 0 2.246 2.246 0 0 1-4.492 0" />
										<path d="M9.796 1.343c-.527-1.79-3.065-1.79-3.592 0l-.094.319a.873.873 0 0 1-1.255.52l-.292-.16c-1.64-.892-3.433.902-2.54 2.541l.159.292a.873.873 0 0 1-.52 1.255l-.319.094c-1.79.527-1.79 3.065 0 3.592l.319.094a.873.873 0 0 1 .52 1.255l-.16.292c-.892 1.64.901 3.434 2.541 2.54l.292-.159a.873.873 0 0 1 1.255.52l.094.319c.527 1.79 3.065 1.79 3.592 0l.094-.319a.873.873 0 0 1 1.255-.52l.292.16c1.64.893 3.434-.902 2.54-2.541l-.159-.292a.873.873 0 0 1 .52-1.255l.319-.094c1.79-.527 1.79-3.065 0-3.592l-.319-.094a.873.873 0 0 1-.52-1.255l.16-.292c.893-1.64-.902-3.433-2.541-2.54l-.292.159a.873.873 0 0 1-1.255-.52zm-2.633.283c.246-.835 1.428-.835 1.674 0l.094.319a1.873 1.873 0 0 0 2.693 1.115l.291-.16c.764-.415 1.6.42 1.184 1.185l-.159.292a1.873 1.873 0 0 0 1.116 2.692l.318.094c.835.246.835 1.428 0 1.674l-.319.094a1.873 1.873 0 0 0-1.115 2.693l.16.291c.415.764-.42 1.6-1.185 1.184l-.291-.159a1.873 1.873 0 0 0-2.693 1.116l-.094.318c-.246.835-1.428.835-1.674 0l-.094-.319a1.873 1.873 0 0 0-2.692-1.115l-.292.16c-.764.415-1.6-.42-1.184-1.185l.159-.291A1.873 1.873 0 0 0 1.945 8.93l-.319-.094c-.835-.246-.835-1.428 0-1.674l.319-.094A1.873 1.873 0 0 0 3.06 4.377l-.16-.292c-.415-.764.42-1.6 1.185-1.184l.292.159a1.873 1.873 0 0 0 2.692-1.115z" />
									</svg>
								</button>

								<Card style={{ height: "100%" }}>
									<CardBody
										style={{
											height: "100%",
											display: "flex",
											flexDirection: "column",
										}}
									>
										<div style={{ flex: 1, minHeight: 0 }}>
											<ChartRenderer
												widget={w}
												presetType={presetType}
												compareType={compareType}
												valueRangeTime={valueRangeTime}
												valueLastRangeTime={valueLastRangeTime}
												store={store}
												primaryColor={primaryColor}
												timeDimensions={timeDimensions}
												key={[w?.title, w?.description, w?.widgetType?.[0]?.widget_type, w?.config?.dimension?.join(","), w?.config?.measure?.join(",")].join("_")}
											/>
										</div>
									</CardBody>
								</Card>
							</div>
						);
					})}
				</ResponsiveGridLayout>

				{/* BUTTONS */}
				<div className="form-group d-flex justify-content-end mt-8 group-button-fixed-bottom pr-10" style={{ zIndex: 9 }}>
					<button id="btn-print" className="btn btn-secondary" role="button" type="submit" style={{ width: 150 }} onClick={() => history.push("/report/dashboard")}>
						{formatMessage({ defaultMessage: "Huỷ" })}
					</button>
					<button id="btn-save" className="btn ml-4 btn-primary" type="submit" style={{ width: 150 }} onClick={handleSave}>
						{formatMessage({ defaultMessage: "Lưu lại" })}
					</button>
				</div>
			</div>
		</div>
	);
}

