import React, { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@apollo/client";
import query_opAllFilter from "../../../../../graphql/query_opAllFilter";
import { Card, CardBody } from "../../../../../_metronic/_partials/controls";
import { InputVertical } from "../../../../../ui/common";
import { useIntl } from "react-intl";
import query_sc_stores_basic from "../../../../../graphql/query_sc_stores_basic";
import makeAnimated from "react-select/animated";
import Select from "react-select";
import { Field, Formik } from "formik";
import * as Yup from "yup";
import { HexColorPicker } from "react-colorful";
import { debounce } from "lodash";
import { getLastRange, presetRanges } from "./ModalUpdateWidget";
import { getDateRangeByTimeType } from "../helpers";
import DateRangePicker from "rsuite/DateRangePicker";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import "../../report-dashboard/style.css";
import dayjs from "dayjs";

const animatedComponents = makeAnimated();

export default function DashboardFilter({ setName, name, primaryColor, setPrimaryColor, store, setStore, valueRangeTime, setValueRangeTime, valueLastRangeTime, setValueLastRangeTime, presetType, setPresetType, compareType, setCompareType }) {
	const [showColorPicker, setShowColorPicker] = useState(false);
	const [isMainDatePickerOpen, setIsMainDatePickerOpen] = useState(false);
	const [isCompareDatePickerOpen, setIsCompareDatePickerOpen] = useState(false);
	const colorPickerRef = useRef(null);
	const mainDatePickerControlRef = useRef(null);
	const compareDatePickerControlRef = useRef(null);
	const { formatMessage } = useIntl();
	const { data, loading, error } = useQuery(query_opAllFilter, {
		fetchPolicy: "cache-and-network",
	});
	const listFilter = useMemo(() => {
		if (!data?.opAllFilter?.data?.length) return [];
		return data?.opAllFilter?.data;
	}, [data]);
	const hasDateRangeFilter = useMemo(
		() => listFilter?.some((filter) => filter?.type == "date_range"),
		[listFilter]
	);
	const hasStoreFilter = useMemo(
		() => listFilter?.some((filter) => filter?.type == "select" && filter?.code == "store"),
		[listFilter]
	);

	const { loading: loadingStores, data: dataStores } = useQuery(query_sc_stores_basic, {
		variables: {
			context: "order",
		},
		fetchPolicy: "cache-and-network",
	});

	const storesActive = useMemo(() => {
		return (
			dataStores?.sc_stores?.map((_store) => ({
				label: _store?.name,
				logo:
					dataStores?.op_connector_channels?.find((cn) => cn?.code == _store?.connector_channel_code)
						?.logo_asset_url || "",
				value: _store?.id,
				connector_channel_code: _store?.connector_channel_code,
			})) || []
		);
	}, [dataStores]);

	const saveColor = useCallback(
		debounce((color) => {
			setPrimaryColor(color);
		}, 300),
		[name, store]
	);
	useEffect(() => {
		if (!compareType || compareType === "custom") return;
		if (!valueRangeTime?.length) return;
		const [start, end] = valueRangeTime;
		const newRange = getLastRange(start, end, compareType);
		setValueLastRangeTime(newRange);
	}, [compareType, valueRangeTime]);

	/* Khung thời gian đổi + So sánh với đang trống → điền kỳ liền trước (chỉ khi đổi main, không deps valueLastRangeTime để user có thể xóa compare tạm thời). */
	useEffect(() => {
		if (!valueRangeTime?.length || valueRangeTime.length < 2) return;
		const compareEmpty = !valueLastRangeTime?.length || valueLastRangeTime.length < 2;
		if (!compareEmpty) return;
		const [start, end] = valueRangeTime;
		const newRange = getLastRange(start, end, "previous_period");
		if (newRange?.length >= 2) {
			setValueLastRangeTime(newRange);
			setCompareType("previous_period");
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ phản ứng khi valueRangeTime thay đổi
	}, [valueRangeTime]);

	useEffect(() => {
		if (!showColorPicker) return;

		const handleClickOutside = (event) => {
			if (colorPickerRef.current && !colorPickerRef.current.contains(event.target)) {
				setShowColorPicker(false);
			}
		};

		document.addEventListener("mousedown", handleClickOutside);
		return () => {
			document.removeEventListener("mousedown", handleClickOutside);
		};
	}, [showColorPicker]);

	useEffect(() => {
		if (!isMainDatePickerOpen && !isCompareDatePickerOpen) return;
		const isControlVisible = (controlRef) => {
			const el = controlRef?.current;
			if (!el) return false;
			const rect = el.getBoundingClientRect();
			return rect.bottom > 0 && rect.top < window.innerHeight;
		};
		const handleScrollClose = () => {
			if (isMainDatePickerOpen && !isControlVisible(mainDatePickerControlRef)) {
				setIsMainDatePickerOpen(false);
			}
			if (isCompareDatePickerOpen && !isControlVisible(compareDatePickerControlRef)) {
				setIsCompareDatePickerOpen(false);
			}
		};
		window.addEventListener("scroll", handleScrollClose, true);
		return () => {
			window.removeEventListener("scroll", handleScrollClose, true);
		};
	}, [isMainDatePickerOpen, isCompareDatePickerOpen]);

	const dashboardDateRanges = useMemo(() => {
		return presetRanges
			.filter((p) => p.value !== "custom" && !p.hidden)
			.map((p) => ({
				label: p.label,
				placement: "left",
				...(p.title ? { title: p.title } : {}),
				value: (_calendarDate) => {
					const rangeRaw = getDateRangeByTimeType(p.value) || [];
					const dates = rangeRaw.map((item) =>
						item instanceof Date ? item : new Date(item)
					);
					if (dates.length >= 2) return [dates[0], dates[1]];
					const fallback = new Date();
					return [fallback, fallback];
				},
			}));
	}, []);

	const compareDashboardRanges = useMemo(
		() => [
			{
				label: formatMessage({ defaultMessage: "Kỳ liền trước" }),
				placement: "left",
				title: formatMessage({
					defaultMessage:
						"Cùng độ dài kỳ với bộ lọc chính, dịch về trước (kỳ liền trước).",
				}),
				value: () => {
					if (!valueRangeTime?.length) {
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
		[valueRangeTime, formatMessage]
	);

	const matchPresetForDates = useCallback((values) => {
		if (!values?.length || values.length < 2) return null;
		for (const p of presetRanges) {
			if (p.value === "custom" || p.hidden) continue;
			const rangeRaw = getDateRangeByTimeType(p.value) || [];
			if (rangeRaw.length < 2) continue;
			const d0 = rangeRaw[0] instanceof Date ? rangeRaw[0] : new Date(rangeRaw[0]);
			const d1 = rangeRaw[1] instanceof Date ? rangeRaw[1] : new Date(rangeRaw[1]);
			if (dayjs(values[0]).isSame(d0, "day") && dayjs(values[1]).isSame(d1, "day")) {
				return p.value;
			}
		}
		return "custom";
	}, []);

	const formatDateRangeLabel = useCallback((values) => {
		if (!Array.isArray(values) || values.length < 2 || !values[0] || !values[1]) return "";
		return `${dayjs(values[0]).format("DD/MM/YYYY")} - ${dayjs(values[1]).format("DD/MM/YYYY")}`;
	}, []);


	const selectedPresetLabel = useMemo(
		() => presetRanges.find((p) => p.value === presetType)?.label || null,
		[presetType]
	);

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
			initialValues={{
				name: name || "",
			}}
			validationSchema={Yup.object().shape({
				name: Yup.string().required("Vui lòng nhập tên báo cáo"),
			})}
		>
			<>
				<Card className="tw-mx-3 tw-mb-2">
					<div className="row px-4 py-2">
						<Field
							name={`name`}
							component={InputVertical}
							placeholder={formatMessage({ defaultMessage: "Tên báo cáo" })}
							label={""}
							style={{
								border: "none",
							}}
							required
							customFeedbackLabel={" "}
							type="text"
							onBlurChange={(value) => {
								setName(value);
							}}
						/>
					</div>
				</Card>
				<Card className="rpt-dashboard-filter-card tw-mx-3 tw-mb-0">
					<CardBody className="rpt-dashboard-filter-card-body">
					<div
						className="rpt-dashboard-filter-row w-100"
						style={{ minWidth: 0 }}
					>
						{hasDateRangeFilter && (
							<Fragment>
								<div className="rpt-df-a min-w-0 w-100">
									<div className="rpt-dashboard-filter-field">
										<label className="mb-0 fw-semibold text-gray-800 rpt-report-label-sm">
											{formatMessage({ defaultMessage: "Khung thời gian" })}
										</label>
										<div className="rpt-dashboard-filter-control" ref={mainDatePickerControlRef}>
											<DateRangePicker
												className="rpt-report-datepicker-sm"
												style={{ width: "100%" }}
												character={" - "}
												format={"dd/MM/yyyy"}
												value={valueRangeTime}
												placeholder={"DD/MM/YYYY - DD/MM/YYYY"}
												placement="bottomStart"
												preventOverflow
												containerPadding={16}
												container={() => (typeof document !== "undefined" ? document.body : null)}
												menuClassName="rpt-report-datepicker-menu"
												open={isMainDatePickerOpen}
												onOpen={() => setIsMainDatePickerOpen(true)}
												onClose={() => setIsMainDatePickerOpen(false)}
												ranges={dashboardDateRanges}
												onShortcutClick={(range) => {
													const preset = presetRanges.find((pr) => pr.label === range.label);
													if (preset?.value) setPresetType(preset.value);
												}}
												onChange={(values) => {
													if (values?.length) {
														setValueRangeTime(values);
														const nextPresetType = matchPresetForDates(values) ?? "custom";
														setPresetType(nextPresetType);
													} else {
														setValueRangeTime([]);
														setPresetType(null);
														setCompareType("custom");
														setValueLastRangeTime([]);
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
									</div>
								</div>
								<div className="rpt-df-b min-w-0 w-100">
									<div className="rpt-dashboard-filter-field">
										<label className="mb-0 fw-semibold text-gray-800 rpt-report-label-sm">
											{formatMessage({ defaultMessage: "So sánh với" })}
										</label>
										<div className="rpt-dashboard-filter-control" ref={compareDatePickerControlRef}>
											<DateRangePicker
												className="rpt-report-datepicker-sm"
												style={{ width: "100%" }}
												character={" - "}
												format={"dd/MM/yyyy"}
												value={valueLastRangeTime}
												placeholder={formatMessage({
													defaultMessage: "So sánh với",
												})}
												placement="bottomStart"
												preventOverflow
												containerPadding={16}
												container={() => (typeof document !== "undefined" ? document.body : null)}
												open={isCompareDatePickerOpen}
												onOpen={() => setIsCompareDatePickerOpen(true)}
												onClose={() => setIsCompareDatePickerOpen(false)}
												cleanable
												disabled={!valueRangeTime?.length}
												ranges={compareDashboardRanges}
												onShortcutClick={() => {
													setCompareType("previous_period");
													if (valueRangeTime?.length >= 2) {
														const [start, end] = valueRangeTime;
														setValueLastRangeTime(
															getLastRange(start, end, "previous_period")
														);
													}
												}}
												onChange={(values) => {
													if (values == null || (Array.isArray(values) && values.length === 0)) {
														setCompareType("custom");
														setValueLastRangeTime([]);
														return;
													}
													if (!valueRangeTime?.length) {
														setValueLastRangeTime([]);
														return;
													}
													if (values?.length === 2) {
														const prevRange = getLastRange(valueRangeTime[0], valueRangeTime[1], "previous_period");
														const isPreviousPeriod =
															prevRange?.length >= 2 &&
															dayjs(values[0]).isSame(prevRange[0], "day") &&
															dayjs(values[1]).isSame(prevRange[1], "day");
														setCompareType(isPreviousPeriod ? "previous_period" : "custom");
														setValueLastRangeTime(values);
													} else {
														setCompareType("previous_period");
														if (valueRangeTime?.length >= 2) {
															const [start, end] = valueRangeTime;
															setValueLastRangeTime(
																getLastRange(start, end, "previous_period")
															);
														} else {
															setValueLastRangeTime([]);
														}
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
									</div>
								</div>
							</Fragment>
						)}
						{hasStoreFilter && (
							<div className="rpt-df-c min-w-0">
								<div className="rpt-dashboard-filter-field">
									<label className="mb-0 fw-semibold text-gray-800 rpt-report-label-sm">
										{formatMessage({ defaultMessage: "Gian hàng" })}
									</label>
									<div className="rpt-dashboard-filter-control">
										<Select
											options={storesActive}
											value={storesActive?.filter(_store => store?.includes(_store?.value))}
											className="select-report-custom w-100"
											placeholder={formatMessage({ defaultMessage: "Chọn gian hàng" })}
											components={animatedComponents}
											isClearable
											isMulti
											styles={{
												container: (styles) => ({
													...styles,
													zIndex: 9,
												}),
											}}
											onChange={(values) => {
												setStore(values?.map(item => item?.value))
											}}
											formatOptionLabel={(option) => {
												return (
													<div>
														{!!option.logo && (
															<img
																src={option.logo}
																style={{
																	width: 15,
																	height: 15,
																	marginRight: 4,
																}}
															/>
														)}
														{option.label}
													</div>
												);
											}}
										/>
									</div>
								</div>
							</div>
						)}
						<div className="rpt-df-d min-w-0 position-relative" ref={colorPickerRef}>
								<div className="rpt-dashboard-filter-field">
									<label className="mb-0 fw-semibold text-gray-800 rpt-report-label-sm">
										{formatMessage({ defaultMessage: "Màu" })}
									</label>
									<div className="rpt-dashboard-filter-control d-flex align-items-center tw-gap-2 flex-shrink-0">
										<div
											style={{
												width: 32,
												height: 32,
												borderRadius: 6,
												border: "1px solid #ccc",
												background: primaryColor,
												cursor: "pointer",
												transition: "all 0.2s ease",
												boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
											}}
											onClick={() => setShowColorPicker((prev) => !prev)}
											onMouseEnter={(e) => (e.currentTarget.style.boxShadow = "0 2px 6px rgba(0,0,0,0.15)")}
											onMouseLeave={(e) => (e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.08)")}
										/>
										<OverlayTrigger
											placement="top"
											overlay={
												<Tooltip id="primary-color-filter-tooltip-edit">
													Cấu hình này sẽ được áp dụng mỗi khi bạn mở báo cáo
												</Tooltip>
											}
										>
											<i className="fas fa-info-circle no-drag"
												style={{
													background: "transparent",
													border: "none",
													cursor: "pointer",
													color: "#888",
													fontSize: 18,
													lineHeight: 1,
													zIndex: 2,
													transition: "color 0.2s ease",
												}}></i>
										</OverlayTrigger>
									</div>
								</div>

								{showColorPicker && (
									<div
										style={{
											position: "absolute",
											top: 40,
											right: 0,
											zIndex: 999,
											padding: 12,
											borderRadius: 10,
											background: "#fff",
											border: "1px solid #eee",
											boxShadow: "0 8px 20px rgba(0,0,0,0.12)",
											animation: "fadeIn 0.15s ease-out",
										}}
									>
										<HexColorPicker color={primaryColor} onChange={saveColor} />

										<div style={{ marginTop: 10 }}>
											<label
												style={{
													fontSize: 12,
													marginBottom: 4,
													display: "block",
													color: "#666",
													fontWeight: 500,
												}}
											>
												HEX
											</label>

											<input
												type="text"
												value={primaryColor}
												maxLength={7}
												onChange={(e) => {
													let val = e.target.value;
													if (!/^#?[0-9A-Fa-f]*$/.test(val)) return;
													if (!val.startsWith("#")) val = "#" + val;
													if (val.length <= 7) setPrimaryColor(val);
												}}
												style={{
													width: "100%",
													padding: "6px 8px",
													borderRadius: 6,
													border: "1px solid #ccc",
													fontSize: 13,
													outline: "none",
													transition: "all 0.2s",
												}}
												onFocus={(e) => (e.target.style.border = "1px solid #4096ff")}
												onBlur={(e) => (e.target.style.border = "1px solid #ccc")}
											/>
										</div>
									</div>
								)}
							</div>
					</div>
					</CardBody>
				</Card>
			</>
		</Formik>
	);
}
