import React, { memo, useEffect, useMemo, useState, useCallback } from "react";
import { Modal } from "react-bootstrap";
import { useIntl } from "react-intl";
import ChartRenderer from "./ChartRender";
import { Card, CardBody, InputVertical } from "../../../../../_metronic/_partials/controls";
import { Field, Formik } from "formik";
import * as Yup from "yup";
import DateRangePicker from "rsuite/DateRangePicker";
import Select from "react-select";
import dayjs from "dayjs";
import { getDateRangeByTimeType } from "../helpers";
import "../../report-dashboard/style.css";

/** Khoảng thời gian preset — khoảng ngày lấy từ getDateRangeByTimeType (helpers). `hidden`: không hiện trong UI (vd: Hôm nay). `title`: tooltip công thức. */
export const presetRanges = [
	{
		label: "Hôm nay",
		value: "today",
		hidden: true,
		title:
			"[T, T] Toàn bộ dữ liệu từ 00:00 ngày hiện tại đến thời điểm hiện tại. Tên hiển thị: tên bộ lọc + ngày.",
	},
	{
		label: "Hôm qua",
		value: "yesterday",
		title: "[T-1, T-1] Toàn bộ dữ liệu ngày liền trước (24 giờ).",
	},
	{
		label: "7 ngày trước",
		value: "last_7_days",
		title: "[T-7, T-1] 7 ngày gần nhất, không tính ngày hiện tại.",
	},
	{
		label: "Từ thứ 6 - Hôm qua",
		value: "from_friday_to_yesterday",
		title:
			"Thứ 6 gần nhất đến hôm qua. Nếu hôm nay là Thứ 7, có thể chỉ một ngày (Thứ 6).",
	},
	{
		label: "Đầu tháng - Hôm qua",
		value: "this_month_mtd",
		title: "[1/tháng hiện tại, T-1] Từ ngày 1 đến hết hôm qua (ngày 1 tháng: không áp dụng).",
	},
	{
		label: "30 ngày trước",
		value: "last_30_days",
		title: "[T-30, T-1] 30 ngày gần nhất, không tính ngày hiện tại.",
	},
	{
		label: "Tháng trước",
		value: "last_month",
		title: "Toàn bộ tháng dương lịch liền trước.",
	},
	{
		label: "Tháng này",
		value: "this_month",
		title: "Từ ngày 1 đến ngày cuối tháng hiện tại.",
	},
	{
		label: "3 tháng trước",
		value: "last_3_months",
		hidden: true,
		title: "[1/(M-3), cuối (M-1)] Ba tháng dương lịch đầy đủ gần nhất.",
	},
	{
		label: "6 tháng trước",
		value: "last_6_months",
		hidden: true,
		title: "[1/(M-6), cuối (M-1)] Sáu tháng dương lịch đầy đủ gần nhất.",
	},
	{
		label: "Quý trước",
		value: "last_quarter",
		hidden: true,
		title: "Toàn bộ quý dương lịch liền trước.",
	},
	{
		label: "Quý này",
		value: "this_quarter",
		hidden: true,
		title: "Quý hiện tại (Q1–Q4). Trong quý: actual; phần tương lai có thể null/forecast.",
	},
	{
		label: "H1 năm nay",
		value: "h1",
		hidden: true,
		title: "[01/01, 30/06] Nửa đầu năm.",
	},
	{
		label: "H2 năm nay",
		value: "h2",
		hidden: true,
		title: "[01/07, 31/12] Nửa sau năm.",
	},
	{
		label: "Tuỳ chỉnh",
		value: "custom",
		range: null,
		title: "Chọn khoảng ngày trực tiếp trên lịch.",
	},
];

export const presetRangesForSelect = presetRanges.filter((p) => !p.hidden);

export const getLastRange = (start, end, compareType) => {
	if (compareType === "previous_period") {
		const startDay = dayjs(start).startOf("day");
		const endDay = dayjs(end).endOf("day");
		if (!startDay.isValid() || !endDay.isValid()) return [];

		const days = Math.max(1, endDay.startOf("day").diff(startDay.startOf("day"), "day") + 1);
		const prevEnd = startDay.subtract(1, "day").endOf("day");
		const prevStart = prevEnd.subtract(days - 1, "day").startOf("day");

		return [prevStart.toDate(), prevEnd.toDate()];
	}

	if (compareType === "yoy") {
		const dStart = dayjs(start);
		const dEnd = dayjs(end);
		return [dStart.subtract(1, "year").toDate(), dEnd.subtract(1, "year").toDate()];
	}

	return [];
};

const UNIT_OPTIONS = [
	{ value: "đ", label: "VNĐ (đ)" },
	{ value: "%", label: "Phần trăm (%)" },
];

const ModalUpdateWidget = memo(({ show, onHide, onConfirm, widget, timeDimensions, primaryColor, ...props }) => {
	const { formatMessage } = useIntl();
	const [currentWidget, setCurrentWidget] = useState(widget);
	const [compareType, setCompareType] = useState("custom");
	const [presetType, setPresetType] = useState("custom");
	const [valueRangeTime, setValueRangeTime] = useState([]);
	const [lastRangeTime, setValueLastRangeTime] = useState([]);
	const isSameDayRange = useCallback((rangeA, rangeB) => {
		if (!Array.isArray(rangeA) || !Array.isArray(rangeB)) return false;
		if (rangeA.length < 2 || rangeB.length < 2) return false;
		return (
			dayjs(rangeA[0]).isSame(rangeB[0], "day") &&
			dayjs(rangeA[1]).isSame(rangeB[1], "day")
		);
	}, []);
	const initialValues = useMemo(() => {
		const initial = {};
		(currentWidget?.measure_config || [])?.forEach((measure, index) => {
			initial[`measure_label_${measure?.code?.replace(".", "_")}`] = measure?.label || "";
		});
		return {
			name: widget?.title,
			description: widget?.description,
			...initial,
		};
	}, [widget, currentWidget]);
	useEffect(() => {
		if (widget?.range_time?.length && widget?.time_type === "custom") {
			setValueRangeTime(widget?.range_time.map((item) => new Date(item)));
			setPresetType("custom");
		} else if (widget?.time_type && widget?.time_type !== "custom") {
			if (widget.time_type === "dashboard_filter") {
				setPresetType("dashboard_filter");
				setCurrentWidget((prev) => ({
					...prev,
					time_type: null,
					range_time: [],
				}));
				if (Array.isArray(props?.valueRangeTime) && props.valueRangeTime.length) {
					setValueRangeTime(props.valueRangeTime);
				} else {
					setValueRangeTime([]);
				}
			} else {
				const range = getDateRangeByTimeType(widget.time_type);
				if (range?.length) {
					setValueRangeTime(range.map((item) => new Date(item)));
				}
				setPresetType(widget.time_type);
			}
		} else {
			setPresetType("dashboard_filter");
			if (Array.isArray(props?.valueRangeTime) && props.valueRangeTime.length) {
				setValueRangeTime(props.valueRangeTime);
			} else {
				setValueRangeTime([]);
			}
		}

		/* So sánh: ưu tiên widget; nếu widget chưa có thì lấy theo bộ lọc Dashboard (props). */
		let nextLastRange = [];
		let nextCompareType = "custom";
		if (widget?.last_range_time?.length >= 2) {
			nextLastRange = widget.last_range_time.map((item) => new Date(item));
			nextCompareType = widget.compare_type || "custom";
		} else if (Array.isArray(props?.valueLastRangeTime) && props.valueLastRangeTime.length >= 2) {
			nextLastRange = props.valueLastRangeTime.map((item) => new Date(item));
			nextCompareType =
				props?.compareType != null && props.compareType !== ""
					? props.compareType
					: "previous_period";
		} else if (widget?.compare_type) {
			nextCompareType = widget.compare_type;
		} else if (props?.compareType != null && props.compareType !== "") {
			nextCompareType = props.compareType;
		}

		setValueLastRangeTime(nextLastRange);
		setCompareType(nextCompareType);
		setCurrentWidget((prev) => ({
			...prev,
			last_range_time: nextLastRange,
			compare_type: nextCompareType,
		}));
	}, [widget, props?.valueRangeTime, props?.valueLastRangeTime, props?.compareType]);

	useEffect(() => {
		if (!valueRangeTime?.length || valueRangeTime.length < 2) return;

		const [start, end] = valueRangeTime;
		const previousPeriodRange = getLastRange(start, end, "previous_period");
		const isFollowingPreviousPeriod =
			compareType === "previous_period" ||
			isSameDayRange(lastRangeTime, previousPeriodRange);

		if (!isFollowingPreviousPeriod || previousPeriodRange?.length < 2) return;

		if (!isSameDayRange(lastRangeTime, previousPeriodRange)) {
			setValueLastRangeTime(previousPeriodRange);
		}
		if (compareType !== "previous_period") {
			setCompareType("previous_period");
		}
		setCurrentWidget((prev) => ({
			...prev,
			compare_type: "previous_period",
			last_range_time: previousPeriodRange,
		}));
	}, [compareType, valueRangeTime, lastRangeTime, isSameDayRange]);

	const dashboardWidgetDateRanges = useMemo(
		() => [
			{
				label: formatMessage({ defaultMessage: "Theo bộ lọc Dashboard" }),
				placement: "left",
				value: () => {
					if (Array.isArray(props?.valueRangeTime) && props.valueRangeTime.length >= 2) {
						return [new Date(props.valueRangeTime[0]), new Date(props.valueRangeTime[1])];
					}
					const fallback = new Date();
					return [fallback, fallback];
				},
			},
			...presetRangesForSelect
				.filter((p) => p.value !== "custom")
				.map((p) => ({
					label: p.label,
					placement: "left",
					...(p.title ? { title: p.title } : {}),
					value: () => {
						const rangeRaw = getDateRangeByTimeType(p.value) || [];
						const dates = rangeRaw.map((item) => (item instanceof Date ? item : new Date(item)));
						if (dates.length >= 2) return [dates[0], dates[1]];
						const fallback = new Date();
						return [fallback, fallback];
					},
				})),
		],
		[formatMessage, props?.valueRangeTime]
	);

	const compareWidgetDateRanges = useMemo(
		() => [
			{
				label: formatMessage({ defaultMessage: "Kỳ liền trước" }),
				placement: "left",
				value: () => {
					if (!valueRangeTime?.length || valueRangeTime.length < 2) {
						const d = new Date();
						return [d, d];
					}
					const [start, end] = valueRangeTime;
					const next = getLastRange(start, end, "previous_period");
					if (next?.length >= 2) return [next[0], next[1]];
					const d = new Date();
					return [d, d];
				},
			},
		],
		[formatMessage, valueRangeTime]
	);

	const formatDateRangeLabel = useCallback((values) => {
		if (!Array.isArray(values) || values.length < 2 || !values[0] || !values[1]) return "";
		return `${dayjs(values[0]).format("DD/MM/YYYY")} - ${dayjs(values[1]).format("DD/MM/YYYY")}`;
	}, []);

	const selectedPresetLabel = useMemo(() => {
		if (presetType === "dashboard_filter") {
			return formatMessage({ defaultMessage: "Theo bộ lọc Dashboard" });
		}
		return presetRanges.find((p) => p.value === presetType)?.label || null;
	}, [presetType, formatMessage]);

	const selectedCompareLabel = useMemo(() => {
		if (compareType === "previous_period") {
			return formatMessage({ defaultMessage: "Kỳ liền trước" });
		}
		if (compareType === "custom") {
			return formatMessage({ defaultMessage: "Tuỳ chỉnh" });
		}
		return null;
	}, [compareType, formatMessage]);
	return (
		<Formik
			enableReinitialize
			initialValues={initialValues}
			validationSchema={Yup.object().shape({
				name: Yup.string().required("Vui lòng nhập tên báo cáo"),
			})}
		>
			<Modal size="xl" show={show} aria-labelledby="example-modal-sizes-title-md" dialogClassName={"body-dialog-scheduled-frame"} centered onHide={onHide} backdrop={true}>
				<Modal.Header>
					<Modal.Title>{formatMessage({ defaultMessage: "Tuỳ chỉnh báo cáo" })}</Modal.Title>
					<span>
						<i
							style={{ cursor: "pointer" }}
							onClick={() => {
								onHide();
							}}
							className="drawer-filter-icon fas fa-times icon-md text-right"
						></i>
					</span>
				</Modal.Header>

				<Modal.Body className="overlay overlay-block cursor-default">
					<div className="row">
						<div className="col-7">
							<Card style={{ height: "-webkit-fill-available" }}>
								<CardBody>
									<ChartRenderer
										widget={currentWidget}
										// Use modal-local filter state for accurate preview
										presetType={presetType}
										compareType={compareType}
										valueRangeTime={valueRangeTime}
										valueLastRangeTime={lastRangeTime}
										timeDimensions={timeDimensions}
										primaryColor={primaryColor}
										key={[
											currentWidget?.title,
											currentWidget?.description,
											currentWidget?.widgetType?.[0]?.widget_type,
											currentWidget?.config?.dimension?.join(","),
											currentWidget?.config?.measure?.join(","),
										].join("_")}
										setCurrentWidget={setCurrentWidget}
									/>
								</CardBody>
							</Card>
						</div>
						<div className="col-5">
							<Card>
								<CardBody>
									<div>
										<Field
											name={`name`}
											component={InputVertical}
											placeholder={formatMessage({ defaultMessage: "Tên báo cáo" })}
											label={"Tên báo cáo"}
											required
											customFeedbackLabel={" "}
											type="text"
											onBlurChange={(value) => {
												setCurrentWidget((prev) => ({
													...prev,
													title: value,
												}));
											}}
										/>
									</div>
									<div>
										<Field
											name={`description`}
											component={InputVertical}
											placeholder={formatMessage({ defaultMessage: "Mô tả" })}
											label={"Mô tả"}
											customFeedbackLabel={" "}
											type="text"
											onBlurChange={(value) => {
												setCurrentWidget((prev) => ({
													...prev,
													description: value,
												}));
											}}
										/>
									</div>

									<div>
										<label className="col-form-label rpt-report-label-sm">{formatMessage({ defaultMessage: "Thời gian" })}</label>
										<DateRangePicker
											className="dashboard-widget-time-picker"
											style={{ width: "100%" }}
											character={" - "}
											format={"dd/MM/yyyy"}
											value={valueRangeTime}
											placeholder={"DD/MM/YYYY - DD/MM/YYYY"}
											placement={"autoVerticalEnd"}
											preventOverflow
											containerPadding={16}
											container={() => (typeof document !== "undefined" ? document.body : null)}
											menuClassName="dashboard-widget-time-picker-menu"
											ranges={dashboardWidgetDateRanges}
											onShortcutClick={(range) => {
												if (range?.label === formatMessage({ defaultMessage: "Theo bộ lọc Dashboard" })) {
													setPresetType("dashboard_filter");
													setCurrentWidget((prev) => ({
														...prev,
														time_type: null,
														range_time: [],
													}));
													setValueRangeTime(props?.valueRangeTime || []);
													return;
												}

												const preset = presetRangesForSelect.find((p) => p.label === range?.label);
												if (!preset?.value) return;
												setPresetType(preset.value);
												const rangeRaw = getDateRangeByTimeType(preset.value) || [];
												const rangeDates = (rangeRaw || []).map((item) => (item instanceof Date ? item : new Date(item)));
												setValueRangeTime(rangeDates);
												setCurrentWidget((prev) => ({
													...prev,
													time_type: preset.value,
													range_time: [],
												}));
											}}
											onChange={(values) => {
												if (values?.length === 2) {
													const matchedPreset = presetRangesForSelect.find((p) => {
														if (!p?.value || p.value === "custom") return false;
														const presetRange = getDateRangeByTimeType(p.value) || [];
														if (presetRange.length < 2) return false;
														const [pStart, pEnd] = presetRange.map((item) =>
															item instanceof Date ? item : new Date(item)
														);
														return dayjs(values[0]).isSame(pStart, "day") && dayjs(values[1]).isSame(pEnd, "day");
													});

													const dashboardRange = Array.isArray(props?.valueRangeTime)
														? props.valueRangeTime.map((item) => (item instanceof Date ? item : new Date(item)))
														: [];
													const isDashboardRange =
														dashboardRange.length >= 2 &&
														dayjs(values[0]).isSame(dashboardRange[0], "day") &&
														dayjs(values[1]).isSame(dashboardRange[1], "day");

													if (isDashboardRange) {
														setPresetType("dashboard_filter");
														setCurrentWidget((prev) => ({
															...prev,
															time_type: null,
															range_time: [],
														}));
														setValueRangeTime(values);
														return;
													}

													if (matchedPreset) {
														setPresetType(matchedPreset.value);
														setCurrentWidget((prev) => ({
															...prev,
															time_type: matchedPreset.value,
															range_time: [],
														}));
														setValueRangeTime(values);
														return;
													}

													setPresetType("custom");
													setCurrentWidget((prev) => ({
														...prev,
														time_type: "custom",
														range_time: values,
													}));
													setValueRangeTime(values);
												} else {
													setPresetType("dashboard_filter");
													setCurrentWidget((prev) => ({
														...prev,
														time_type: null,
														range_time: [],
													}));
													setValueRangeTime(props?.valueRangeTime || []);
												}
											}}
											renderValue={(values) => {
												const rangeText = formatDateRangeLabel(values);
												if (!rangeText) return "";
												if (presetType === "custom") return rangeText;
												return selectedPresetLabel ? `${selectedPresetLabel} | ${rangeText}` : rangeText;
											}}
											locale={{
												sunday: "CN",
												monday: "T2",
												tuesday: "T3",
												wednesday: "T4",
												thursday: "T5",
												friday: "T6",
												saturday: "T7",
												ok: formatMessage({ defaultMessage: "Đồng ý" }),
												today: formatMessage({ defaultMessage: "Hôm nay" }),
												yesterday: formatMessage({ defaultMessage: "Hôm qua" }),
												hours: formatMessage({ defaultMessage: "Giờ" }),
												minutes: formatMessage({ defaultMessage: "Phút" }),
												seconds: formatMessage({ defaultMessage: "Giây" }),
												formattedMonthPattern: "MM/yyyy",
												formattedDayPattern: "dd/MM/yyyy",
												last7Days: formatMessage({ defaultMessage: "7 ngày qua" }),
											}}
										/>
									</div>
									{widget?.widgetType?.[0]?.widget_type == "card" && (
										<div className="mb-2">
											<label className="col-form-label rpt-report-label-sm">{formatMessage({ defaultMessage: "So sánh với" })}</label>
											<DateRangePicker
												className="dashboard-widget-time-picker"
												style={{ width: "100%" }}
												character={" - "}
												format={"dd/MM/yyyy"}
												value={lastRangeTime}
												placeholder={"DD/MM/YYYY - DD/MM/YYYY"}
												placement={"autoVerticalEnd"}
												preventOverflow
												containerPadding={16}
												container={() => (typeof document !== "undefined" ? document.body : null)}
												menuClassName="dashboard-widget-time-picker-menu"
												cleanable
												ranges={compareWidgetDateRanges}
												onShortcutClick={() => {
													setCompareType("previous_period");
													setCurrentWidget((prev) => ({
														...prev,
														compare_type: "previous_period",
													}));
													if (valueRangeTime?.length >= 2) {
														const [start, end] = valueRangeTime;
														const newRange = getLastRange(start, end, "previous_period");
														setValueLastRangeTime(newRange);
														setCurrentWidget((prev) => ({
															...prev,
															last_range_time: newRange,
														}));
													}
												}}
												onChange={(values) => {
													if (values == null || (Array.isArray(values) && values.length === 0)) {
														setCompareType("custom");
														setCurrentWidget((prev) => ({
															...prev,
															compare_type: "custom",
															last_range_time: [],
														}));
														setValueLastRangeTime([]);
														return;
													}

													if (values?.length) {
														const prevRange =
															valueRangeTime?.length >= 2
																? getLastRange(valueRangeTime[0], valueRangeTime[1], "previous_period")
																: [];
														const isPreviousPeriod =
															prevRange?.length >= 2 &&
															dayjs(values[0]).isSame(prevRange[0], "day") &&
															dayjs(values[1]).isSame(prevRange[1], "day");
														const nextCompareType = isPreviousPeriod ? "previous_period" : "custom";
														setCompareType(nextCompareType);
														setCurrentWidget((prev) => ({
															...prev,
															compare_type: nextCompareType,
															last_range_time: values,
														}));
														setValueLastRangeTime(values);
													}
												}}
												renderValue={(values) => {
													const rangeText = formatDateRangeLabel(values);
													if (!rangeText) return "";
													if (compareType === "custom") return rangeText;
													return selectedCompareLabel ? `${selectedCompareLabel} | ${rangeText}` : rangeText;
												}}
												locale={{
													sunday: "CN",
													monday: "T2",
													tuesday: "T3",
													wednesday: "T4",
													thursday: "T5",
													friday: "T6",
													saturday: "T7",
													ok: formatMessage({ defaultMessage: "Đồng ý" }),
													today: formatMessage({ defaultMessage: "Hôm nay" }),
													yesterday: formatMessage({ defaultMessage: "Hôm qua" }),
													hours: formatMessage({ defaultMessage: "Giờ" }),
													minutes: formatMessage({ defaultMessage: "Phút" }),
													seconds: formatMessage({ defaultMessage: "Giây" }),
													formattedMonthPattern: "MM/yyyy",
													formattedDayPattern: "dd/MM/yyyy",
													last7Days: formatMessage({ defaultMessage: "7 ngày qua" }),
												}}
											/>
										</div>
									)}

									<label className="col-form-label rpt-report-label-sm">{formatMessage({ defaultMessage: "Tên chỉ số" })}</label>
									{currentWidget?.config?.measures?.map((ms) => (
										<div key={ms} className="p-3 mb-2" style={{ border: "1px solid #eee", borderRadius: 6 }}>
											<div className="font-weight-bold mb-2">{ms}</div>

											{/* Tên hiển thị */}
											{widget?.widgetType?.[0]?.widget_type != "card" && (
												<>
													<Field
														name={`measure_label_${ms?.replace(".", "_")}`}
														component={InputVertical}
														placeholder={formatMessage({ defaultMessage: "Tên hiển thị" })}
														label={"Tên hiển thị"}
														required
														customFeedbackLabel={" "}
														type="text"
														onBlurChange={(value) => {
															setCurrentWidget((prev) => ({
																...prev,
																measure_config: prev?.measure_config?.map((item) => {
																	if (item?.code == ms) {
																		return {
																			...item,
																			label: value,
																		};
																	}
																	return item;
																}),
															}));
														}}
													/>
												</>
											)}
											<label className="col-form-label mt-2">Đơn vị</label>
											<Select
												options={UNIT_OPTIONS}
												isClearable
												className="select-report-custom"
												value={UNIT_OPTIONS.find((u) => u.value === currentWidget?.measure_config?.find((m) => m.code === ms)?.unit)}
												placeholder="Chọn đơn vị"
												onChange={(opt) => {
													if (opt?.value) {
														setCurrentWidget((prev) => ({
															...prev,
															measure_config: prev?.measure_config?.map((item) => (item.code === ms ? { ...item, unit: opt?.value } : item)),
														}));
													} else {
														setCurrentWidget((prev) => ({
															...prev,
															measure_config: prev?.measure_config?.map((item) => (item.code === ms ? { ...item, unit: null } : item)),
														}));
													}

												}}
											/>
										</div>
									))}
								</CardBody>
							</Card>
						</div>
					</div>
					<div className="d-flex justify-content-end">
						<div className="form-group mb-0">
							<button
								id="kt_login_signin_submit"
								className="btn btn-light btn-elevate mr-3"
								style={{ width: 120 }}
								onClick={(e) => {
									e.preventDefault();
									onHide();
								}}
							>
								<span className="font-weight-boldest">{formatMessage({ defaultMessage: "Hủy" })}</span>
							</button>
							<button
								className={`btn btn-primary font-weight-bold`}
								style={{ width: 120 }}
								onClick={() => {
									onConfirm(currentWidget);
								}}
							>
								<span className="font-weight-boldest">{formatMessage({ defaultMessage: "Đồng ý" })}</span>
							</button>
						</div>
					</div>
				</Modal.Body>
			</Modal>
		</Formik>
	);
});

export default ModalUpdateWidget;
