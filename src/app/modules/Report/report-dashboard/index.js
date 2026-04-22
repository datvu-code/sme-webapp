import React, { useState, useCallback, useLayoutEffect, useMemo, useEffect } from "react";
import { Responsive, WidthProvider } from "react-grid-layout";
import { useLocation, useHistory } from "react-router-dom";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css"; // dependency of react-grid-layout
import WidgetConfig from "./components/WidgetConfig";
import ChartRenderer from "./components/ChartRender";
import { Card, CardBody } from "../../../../_metronic/_partials/controls";
import queryString from "querystring";
import { EVENT_TRACKING_FUNCTIONS, TABS } from "./constant";
import ReportDashboardFilter from "./components/ReportDashboardFilter";
import { useSubheader } from "../../../../_metronic/layout";
import { useIntl } from "react-intl";
import { useMutation, useQuery } from "@apollo/client";
import query_opAllDashboard from "../../../../graphql/query_opAllDashboard";
import query_opAllWidget from "../../../../graphql/query_opAllWidget";
import { useCubeMeta } from "../../../../utils/useCubeQueryCustom";
import mutate_opUpsertDashboard from "../../../../graphql/mutate_opUpsertDashboard";
import mutate_eventTracking from "../../../../graphql/mutate_eventTracking";
import query_userMe from "../../../../graphql/user-me";
import { useToasts } from "react-toast-notifications";
import LoadingDialog from "../../ProductsStore/product-new/LoadingDialog";
import SelectDashboard from "./components/SelectDashboard";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import dayjs from "dayjs";
import { Button, Tab } from "../../../../ui/common";
import { getDateRangeByTimeType } from "./helpers";
import { getLastRange } from "../report-dashboard-edit/components/ModalUpdateWidget";
import useTrackingGA4 from "../../../../hooks/useTrackingGA4";

const ResponsiveGridLayout = WidthProvider(Responsive);

export default function ReportDashboard() {
	const location = useLocation();
	const params = queryString.parse(location.search.slice(1, 100000));
	const { setBreadcrumbs } = useSubheader();
	const { formatMessage } = useIntl();
	const [name, setName] = useState('');
	const [listTab, setListTab] = useState([]);
	const [primaryColor, setPrimaryColor] = useState("#ff5628");
	const [valueRangeTime, setValueRangeTime] = useState([]);
	const [valueLastRangeTime, setValueLastRangeTime] = useState([]);
	const [presetType, setPresetType] = useState('custom');
	const [compareType, setCompareType] = useState('custom');
	const [store, setStore] = useState([]);
	const [widgets, setWidgets] = useState([]);
	const [currentDashboard, setCurrentDashboard] = useState(null);
	const history = useHistory()
	const { addToast } = useToasts()
	const { trackView, trackSelect } = useTrackingGA4('dashboard')

	useLayoutEffect(() => {
		setBreadcrumbs([
			{
				title: formatMessage({ defaultMessage: "Dashboard" }),
			},
		]);
	}, []);

	const { data: dataDashboard, loading: loadingDataDashboard, refetch } = useQuery(query_opAllDashboard, {
		fetchPolicy: "network-only",
	});

	const { data: dataUserMe } = useQuery(query_userMe, {
		fetchPolicy: "cache-first",
	});

	useEffect(() => {
		if (dataDashboard?.opAllDashboard?.data?.length) {
			setListTab(dataDashboard?.opAllDashboard?.data?.map(item => ({
				title: item?.name,
				code: item?.id
			})))
		}
	}, [dataDashboard])

	const [opUpsertDashboard, { loading: loadingOpUpsertDashboard }] = useMutation(mutate_opUpsertDashboard, {
		awaitRefetchQueries: true,
		refetchQueries: ["opAllDashboard"],
	});

	const [eventTracking] = useMutation(mutate_eventTracking);

	const trackTabSwitch = useCallback(
		async (nextDashboardId) => {
			const user = dataUserMe?.userMe;
			const payload = JSON.stringify({
				user_name: user?.full_name || user?.email || "",
				dashboard_id: nextDashboardId ?? null,
				sme_id: user?.sme_id ?? null,
			});

			try {
				await eventTracking({
					variables: {
						function: EVENT_TRACKING_FUNCTIONS.REPORT_DASHBOARD,
						payload,
					},
				});
			} catch (e) {
			}
		},
		[dataUserMe, eventTracking]
	);

	const { allCubes } = useCubeMeta();
	const timeDimensions = useMemo(() => {
		if (!allCubes) return [];
		return allCubes.flatMap((cube) => cube.dimensions.filter((dim) => dim.type === "time")?.map((item) => item?.name));
	}, [allCubes]);

	useEffect(() => {
		if (!dataDashboard?.opAllDashboard?.data?.length) {
			setWidgets([])
		} else {
			let currentDashboardTemp = !!params?.code ? dataDashboard?.opAllDashboard?.data?.find(db => db?.id == params?.code) : dataDashboard?.opAllDashboard?.data[0]
			setName(currentDashboardTemp?.name)
			setCurrentDashboard(currentDashboardTemp)
			if (!!currentDashboardTemp?.config) {
				let config = typeof currentDashboardTemp?.config == 'string' ? JSON.parse(currentDashboardTemp?.config) : currentDashboardTemp?.config
				setWidgets(config?.widgets)
				let nextValueRangeTime = config?.filter?.valueRangeTime?.map(item => new Date(item)) || []
				let nextValueLastRangeTime = config?.filter?.valueLastRangeTime?.map(item => new Date(item)) || []
				let nextPresetType = config?.filter?.presetType ?? null
				let nextCompareType = config?.filter?.compareType || 'custom'
				const normalizedPreset = nextPresetType === "dashboard_filter" ? null : nextPresetType
				const hasPreset =
					normalizedPreset && !(normalizedPreset === "custom" && !nextValueRangeTime?.length)
				const hasCompare =
					nextCompareType && !(nextCompareType === "custom" && !nextValueLastRangeTime?.length)
				/* Chỉ màn xem: config vẫn trống trên server; state local dùng hôm qua + kỳ liền trước để hiển thị & chart (không upsert). */
				if (!hasPreset && !nextValueRangeTime?.length && !hasCompare && !nextValueLastRangeTime?.length) {
					const rangeRaw = getDateRangeByTimeType("yesterday") || []
					nextValueRangeTime = rangeRaw.map((item) => new Date(item))
					nextCompareType = "previous_period"
					nextPresetType = "yesterday"
					nextValueLastRangeTime =
						nextValueRangeTime.length === 2
							? getLastRange(nextValueRangeTime[0], nextValueRangeTime[1], "previous_period")
							: []
				}
				setValueRangeTime(nextValueRangeTime)
				setValueLastRangeTime(nextValueLastRangeTime)
				setPresetType(nextPresetType ?? 'custom')
				setCompareType(nextCompareType)
				setStore(config?.filter?.store || [])
				setPrimaryColor(config?.filter?.primaryColor || '#ff5628')
			} else {
				setWidgets([])
				const rangeRaw = getDateRangeByTimeType("yesterday") || []
				const fallbackMain = rangeRaw.map((item) => new Date(item))
				const fallbackCompare =
					fallbackMain.length === 2
						? getLastRange(fallbackMain[0], fallbackMain[1], "previous_period")
						: []
				setPresetType("yesterday")
				setCompareType("previous_period")
				setValueRangeTime(fallbackMain)
				setValueLastRangeTime(fallbackCompare)
				setStore([])
				setPrimaryColor('#ff5628')
			}
		}
	}, [listTab, params?.code, dataDashboard])

	useEffect(() => {
		if (!currentDashboard?.id) return;
		trackView({
			page_title: name
				? `${name} - UpS`
				: formatMessage({ defaultMessage: 'Dashboard' }) + ' - UpS',
		});
	}, [currentDashboard?.id, trackView, name, formatMessage]);

	const handleAddDashboard = async () => {
		const existingNames = listTab.map((t) => t.title);

		let counter = 1;
		let newName = `Bảng mẫu ${counter}`;
		while (existingNames.includes(newName)) {
			counter++;
			newName = `Bảng mẫu ${counter}`;
		}

		try {
			const res = await opUpsertDashboard({
				variables: {
					input: {
						name: newName,
						config: JSON.stringify({
							widgets: [],
							filter: {
								valueRangeTime: [],
								valueLastRangeTime: [],
								presetType: null,
								compareType: null,
								connectorChannelCode: [],
								store: [],
							},
						}),
						is_public: true,
						is_template: false
					},
				},
			});

			if (res?.data?.opUpsertDashboard?.success) {
				await refetch();
				addToast(formatMessage({ defaultMessage: 'Thêm mẫu báo cáo thành công' }), { appearance: 'success' })
				history.push(`/report/dashboard?${queryString.stringify({ code: res.data.opUpsertDashboard?.data.id })}`);

			} else {
				addToast(formatMessage({ defaultMessage: 'Thêm mẫu báo cáo thành công' }), { appearance: 'success' })
			}
		} catch (err) {
			console.error("Lỗi khi thêm dashboard:", err);
		}
	};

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

		return getDashboardTimeRange();
	};

	const getWidgetFilterScopeValue = (widget) => {
		return formatRangeLabel(getWidgetTimeRange(widget));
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

		const rangeLabel = formatRangeLabel(getWidgetCompareRange(widget));
		return `${typeLabel}: ${rangeLabel}`;
	};
	return (
		<>
			<LoadingDialog show={loadingDataDashboard || loadingOpUpsertDashboard} />
			<div className="mb-2 tw-mx-2">
				<Tab
					className="tw-mb-0"
					tabs={listTab?.map((tab, index) => ({
						value: tab.code,
						label: tab.title,
						isActive: () => (params?.code ? tab.code == params?.code : index === 0),
						onClick: (t) => {
							const active = params?.code ? t.value == params?.code : listTab?.findIndex((x) => x.code === t.value) === 0;
							if (active) return;
							trackSelect({
								tab_code: tab.title,
							});
							trackTabSwitch(t.value);
							history.push(`/report/dashboard?${queryString.stringify({ ...params, code: t.value })}`);
						},
					})) ?? []}
					rightContent={
						listTab?.length < 5 ? (
							<Button
								variant="primary"
								onClick={(e) => {
									e.preventDefault();
									handleAddDashboard();
								}}
							>
								+
							</Button>
						) : null
					}
				/>
			</div>
			{!!widgets?.length && <div className="px-2">
				<ReportDashboardFilter
					name={name}
					primaryColor={primaryColor}
					setPrimaryColor={setPrimaryColor}
					setName={setName}
					currentDashboard={currentDashboard}
					setValueRangeTime={setValueRangeTime}
					setValueLastRangeTime={setValueLastRangeTime}
					valueRangeTime={valueRangeTime}
					valueLastRangeTime={valueLastRangeTime}
					presetType={presetType}
					compareType={compareType}
					setCompareType={setCompareType}
					setPresetType={setPresetType}
					store={store}
					setStore={setStore}
					refetch={refetch}
				/>
			</div>}
			{!widgets?.length && <div className="p-2">
				<SelectDashboard currentDashboard={currentDashboard} />
			</div>}
			<ResponsiveGridLayout breakpoints={{ md: 960, sm: 720 }} cols={{ md: 12, sm: 6 }} rowHeight={75} layouts={{ md: widgets }} isDraggable={false} isDroppable={false} isResizable={false}>
				{widgets?.map((w) => {
					const widgetFilterScope = getWidgetFilterScope(w);
					const widgetFilterRange = getWidgetFilterScopeValue(w);
					const widgetCompareLabel = getWidgetCompareLabel(w);
					return (
						<div key={w.i} style={{ height: "100%", position: "relative" }}>
							<OverlayTrigger
								placement="bottom-start"
								trigger={["hover", "focus"]}
								delay={{ show: 120, hide: 80 }}
								container={() => (typeof document !== "undefined" ? document.body : null)}
								popperConfig={{ strategy: "fixed" }}
								overlay={
									<Tooltip id={`widget-tooltip-${w.i}`} className="rpt-widget-hover-tooltip">
										<div className="tw-text-left" style={{ textAlign: "left" }}>
											{w.description && <div>{w.description}</div>}

											<div className="">
												<div>
													<b>Bộ lọc:</b> {widgetFilterScope}: {widgetFilterRange}
												</div>
												{w?.widgetType?.[0]?.widget_type === "card" && (
													<div>
														<b>So sánh với:</b> {widgetCompareLabel}
													</div>
												)}
											</div>
										</div>
									</Tooltip>
								}
							>
								<span
									className="no-drag"
									style={{
										position: "absolute",
										top: 12,
										right: 10,
										display: "inline-flex",
										alignItems: "center",
										justifyContent: "center",
										cursor: "pointer",
										zIndex: 4,
										lineHeight: 1,
									}}
								>
									<i
										className="fas fa-info-circle"
										style={{
											color: "#9ca3af",
											fontSize: 16,
											opacity: 0.55,
											transition: "color 0.2s ease, opacity 0.2s ease",
										}}
										onMouseEnter={(e) => {
											e.currentTarget.style.opacity = "1";
											e.currentTarget.style.color = "#6b7280";
										}}
										onMouseLeave={(e) => {
											e.currentTarget.style.opacity = "0.55";
											e.currentTarget.style.color = "#9ca3af";
										}}
									></i>
								</span>
							</OverlayTrigger>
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
											primaryColor={primaryColor}
											valueRangeTime={valueRangeTime}
											valueLastRangeTime={valueLastRangeTime}
											presetType={presetType}
											compareType={compareType}
											store={store}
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
		</>
	);
}
