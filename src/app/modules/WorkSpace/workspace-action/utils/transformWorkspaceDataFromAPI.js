import dayjs from "dayjs";
import { SECTION_TYPE_IDS } from "../constants/sectionTypes";

export const transformWorkspaceDataFromAPI = (apiData, rangeTimeType, presetRange) => {
	if (!apiData?.config) {
		return { sections: [] };
	}

	try {
		const config = typeof apiData.config == "string"
			? JSON.parse(apiData.config)
			: apiData.config;

		const sessions = config.sessions || [];

		// Sử dụng presetRange được truyền vào (đã là Unix timestamp)
		const computedRangeTime = presetRange;

		const lastRangeTime = (rangeTimeType, compareType) => {
			switch (compareType) {
				case "previous_period":
					switch (rangeTimeType) {
						case "today":
							return [
								dayjs().subtract(1, "day").startOf("day").toISOString(),
								dayjs().startOf("day").toISOString(),
							];
						case "yesterday":
							return [
								dayjs().subtract(2, "day").startOf("day").add(1, "millisecond").toISOString(),
								dayjs().subtract(1, "day").startOf("day").toISOString(),
							];
						case "this_week":
							return [
								dayjs().subtract(1, "week").startOf("week").add(1, 'day').toISOString(),
								dayjs().startOf("week").toISOString(),
							];
						case "last_week":
							return [
								dayjs().subtract(2, "week").startOf("week").add(1, 'day').toISOString(),
								dayjs().subtract(1, "week").startOf("week").toISOString(),
							];
						case "this_month":
							return [
								dayjs().subtract(1, "month").startOf("month").toISOString(),
								dayjs().startOf("month").toISOString(),
							];
						case "last_month":
							return [
								dayjs().subtract(2, "month").startOf("month").add(2, 'day').toISOString(),
								dayjs().subtract(1, "month").startOf("month").toISOString(),
							];
						default:
							return [];
					}

				case "yoy":
					switch (rangeTimeType) {
						case "today":
							return [
								dayjs().subtract(1, "day").startOf("day").subtract(1, 'year').toISOString(),
								dayjs().startOf("day").subtract(1, 'year').toISOString(),
							];
						case "yesterday":
							return [
								dayjs().subtract(2, "day").startOf("day").add(1, "millisecond").subtract(1, 'year').toISOString(),
								dayjs().subtract(1, "day").startOf("day").subtract(1, 'year').toISOString(),
							];
						case "this_week":
							return [
								dayjs().subtract(1, "week").startOf("week").add(1, 'day').subtract(1, 'year').toISOString(),
								dayjs().startOf("week").subtract(1, 'year').toISOString(),
							];
						case "last_week":
							return [
								dayjs().subtract(2, "week").startOf("week").add(1, 'day').subtract(1, 'year').toISOString(),
								dayjs().subtract(1, "week").startOf("week").subtract(1, 'year').toISOString(),
							];
						case "this_month":
							return [
								dayjs().subtract(1, "month").startOf("month").subtract(1, 'year').toISOString(),
								dayjs().startOf("month").subtract(1, 'year').toISOString(),
							];
						case "last_month":
							return [
								dayjs().subtract(2, "month").startOf("month").add(2, 'day').subtract(1, 'year').toISOString(),
								dayjs().subtract(1, "month").startOf("month").subtract(1, 'year').toISOString(),
							];
						default:
							return [];
					}
				default:
					return [];
			}
		};

		const sections = sessions.map((session) => {
			const baseSection = {
				i: session.i || session.id,
				x: session.x || 0,
				y: session.y || 0,
				w: session.w || 4,
				h: session.h || 8,
				minW: session.minW || 4,
				minH: session.minH || 8,
			};

			const widgets = session.list_widget || [];

			const lastRangeTimeLog = widgets.map((widget) => ({
				last_range_time: lastRangeTime(rangeTimeType, widget.compare_type) || [],
			}));

			console.log('lastRangeTimeLog', lastRangeTimeLog);

			const widgetsTransformed = widgets.map((widget) => ({
				...widget,
				i: widget.i,
				x: widget.x || 0,
				y: widget.y || 0,
				w: widget.w || 4,
				h: widget.h || 2,
				minW: widget.minW || 2,
				minH: widget.minH || 2,
				title: widget.title || "",
				type: widget.type,
				config: widget.config || {},
				widgetType: widget.widgetType || [],
				time_type: rangeTimeType ? rangeTimeType : widget.time_type,
				last_range_time: lastRangeTime(rangeTimeType, widget.compare_type) || widget.last_range_time || [],
			}));

			return {
				...baseSection,
				title: session.title || "",
				type: session.type || SECTION_TYPE_IDS.REPORT,
				list_id_error: session.list_id_error || [],
				list_id_warning: session.list_id_warning || [],
				widgets: widgetsTransformed,
				link: session.link || null,
				rangeTime: computedRangeTime,
			};
		});

		return { sections };
	} catch (error) {
		console.error("Error parsing workspace config:", error);
		return { sections: [] };
	}
};

// Giải thích đoạn code:
// Đoạn code dịch data từ api trả về thành dữ liệu mà mình có thể sử dụng được
// Sau đó sẽ truyền vào bên trong file NestedGridLayout.js để hiển thị lên giao diện
// Đoạn code được sử dụng lại trong file Dashboard.js để hiển thị lên giao diện và có thêm bộ lọc
// Khi lọc, sẽ sửa đè lên hai field là time_type và last_range_time
// time_type là khoảng thời gian được chọn để hiển thị
// last_range_time là khoảng thời gian được chọn để so sánh với khoảng thời gian hiện tại
// compare_type là kiểu so sánh với khoảng thời gian hiện tại như kỳ trước, cùng năm kỳ trước,...