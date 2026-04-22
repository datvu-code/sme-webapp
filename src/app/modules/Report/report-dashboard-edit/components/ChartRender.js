import React from "react";
import D3LineChart from "./LineChart";
import D3BarChart from "./BarChart";
import D3PieChart from "./PieChart";
import OverviewCard from "./OverviewCard";
import TableWidget from "./TableWidget";
import Treemap from "./TreeMap";
import D3WaterfallChart from "./WaterfallChart";
import D3BubbleChart from "./BubbleChart";
import D3DoubleDoughnutChart from "./DoubleDoughnutChart";
import dayjs from "dayjs";
import D3StackedBarChart from "./VerticalStackBar";
import D3ProgressSingle from "./ProgressChart";
import D3MixChart from "./MixChart";
import { getDateRangeByTimeType } from "../helpers";

const ChartRenderer = ({ widget, timeDimensions, setCurrentWidget, primaryColor, store, valueRangeTime, valueLastRangeTime, compareType, presetType }) => {
	const filters = [];
	const widgetDimensions = widget?.config?.dimension || [];
	const widgetTimeDimensions = widget?.config?.timeDimensions?.map((item) => item?.dimension) || [];
	const allTimeDim = [...widgetDimensions, ...widgetTimeDimensions];
	const firstDim = widget?.config?.dimension?.[0] || "";
	const firstMeasure = widget?.config?.measure?.[0] || "";

	const modelName = firstDim?.split(".")[0] || firstMeasure?.split(".")[0];
	const widgetTimeType = widget?.time_type === "dashboard_filter" ? null : widget?.time_type;
	const hasWidgetTime = !!widgetTimeType;
	const normalizedDashboardRange =
		Array.isArray(valueRangeTime) && valueRangeTime.length >= 2
			? valueRangeTime.map((item) => (item instanceof Date ? item : new Date(item)))
			: [];
	const presetDerivedRange =
		presetType && presetType !== "custom" && presetType !== "dashboard_filter"
			? getDateRangeByTimeType(presetType) || []
			: [];
	const resolvedDashboardRange =
		presetType === "dashboard_filter" || presetType === "custom"
			? normalizedDashboardRange
			: presetDerivedRange;
	const hasDashboardTime = Array.isArray(resolvedDashboardRange) && resolvedDashboardRange.length >= 2;

	if (widgetTimeType && modelName) {
		if (widgetTimeType === "custom") {
			if (widget?.range_time?.length) {
				const [start, end] = widget.range_time.map((date) => dayjs(date).format("YYYY-MM-DD"));
				filters.push({
					member: `${modelName}.report_date`,
					operator: "inDateRange",
					values: [start, end],
				});
			} else {
				filters.push({
					member: `${modelName}.report_date`,
					operator: "inDateRange",
					values: [dayjs().subtract(6, "day").format("YYYY-MM-DD"), dayjs().format("YYYY-MM-DD")],
				});
			}
		} else {
			const range = getDateRangeByTimeType(widgetTimeType) || [];
			if (Array.isArray(range) && range.length >= 2) {
				filters.push({
					member: `${modelName}.report_date`,
					operator: "inDateRange",
					values: range,
				});
			}
		}
	} else if (hasDashboardTime && modelName) {
		if (presetType === "custom") {
			const [start, end] = valueRangeTime.map((date) => dayjs(date).format("YYYY-MM-DD"));
			filters.push({
				member: `${modelName}.report_date`,
				operator: "inDateRange",
				values: [start, end],
			});
		} else {
			const [start, end] = resolvedDashboardRange.map((date) => dayjs(date).format("YYYY-MM-DD"));
			if (start && end) {
				filters.push({
					member: `${modelName}.report_date`,
					operator: "inDateRange",
					values: [start, end],
				});
			}
		}
	}
	if (store?.length && modelName) {
		filters.push({
			member: `${modelName}.store_id`,
			operator: "equals",
			values: store,
		});
	}
	const hasAnyTime = hasWidgetTime || hasDashboardTime;
	const cubeQuery = hasAnyTime
		? {
				dimensions: widget?.config?.dimension,
				measures: widget?.config?.measure,
				timeDimensions: widget?.config?.timeDimensions,
				order: widget?.config?.order,
				limit: widget?.config?.limit,
				filters,
		  }
		: null;
	switch (widget?.widgetType?.[0]?.widget_type) {
		case "line":
			return <D3LineChart primaryColor={primaryColor} widget={widget} title={widget?.title} cubeQuery={cubeQuery} dimension={allTimeDim} measures={widget?.config?.measure} setCurrentWidget={setCurrentWidget} />;
		case "progress_card":
			return <D3ProgressSingle primaryColor={primaryColor} widget={widget} title={widget?.title} cubeQuery={cubeQuery} dimension={allTimeDim} measures={widget?.config?.measure} setCurrentWidget={setCurrentWidget} />;
		case "vertical_bar":
			return <D3BarChart primaryColor={primaryColor} widget={widget} title={widget?.title} cubeQuery={cubeQuery} dimension={allTimeDim} measures={widget?.config?.measure} setCurrentWidget={setCurrentWidget} />;
		case "mix_chart":
			return <D3MixChart primaryColor={primaryColor} widget={widget} title={widget?.title} cubeQuery={cubeQuery} dimension={allTimeDim} measures={widget?.config?.measure} setCurrentWidget={setCurrentWidget} />;
		case "vertical_stacked_bar":
			return <D3StackedBarChart primaryColor={primaryColor} widget={widget} title={widget?.title} cubeQuery={cubeQuery} dimension={allTimeDim} measures={widget?.config?.measure} setCurrentWidget={setCurrentWidget} />;
		case "pie":
			return <D3PieChart primaryColor={primaryColor} widget={widget} title={widget?.title} cubeQuery={cubeQuery} dimension={allTimeDim} measures={widget?.config?.measure} setCurrentWidget={setCurrentWidget} />;

		case "card":
			return <OverviewCard primaryColor={primaryColor} title={widget?.title} cubeQuery={cubeQuery} dimension={allTimeDim} measures={widget?.config?.measure} setCurrentWidget={setCurrentWidget} widget={widget} valueLastRangeTime={valueLastRangeTime} />;
		case "waterfall":
			return <D3WaterfallChart primaryColor={primaryColor} title={widget?.title} cubeQuery={cubeQuery} dimension={allTimeDim} measures={widget?.config?.measure} setCurrentWidget={setCurrentWidget} widget={widget} />;
		case "bubble":
			return <D3BubbleChart primaryColor={primaryColor} title={widget?.title} cubeQuery={cubeQuery} dimension={allTimeDim} measures={widget?.config?.measure} widget={widget} setCurrentWidget={setCurrentWidget} />;
		case "table":
			return <TableWidget primaryColor={primaryColor} title={widget?.title} cubeQuery={cubeQuery} dimension={allTimeDim} measures={widget?.config?.measure} widget={widget} setCurrentWidget={setCurrentWidget} />;
		case "treemap":
			return <Treemap primaryColor={primaryColor} title={widget?.title} cubeQuery={cubeQuery} dimension={allTimeDim} measures={widget?.config?.measure} widget={widget} setCurrentWidget={setCurrentWidget} />;
		case "double_donut":
			return <D3DoubleDoughnutChart primaryColor={primaryColor} title={widget?.title} cubeQuery={cubeQuery} dimension={allTimeDim} measures={widget?.config?.measure} widget={widget} setCurrentWidget={setCurrentWidget} />;
		default:
			return <div>Không có biểu đồ phù hợp</div>;
	}
};

export default ChartRenderer;
