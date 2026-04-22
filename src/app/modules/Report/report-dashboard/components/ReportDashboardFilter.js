import React, { Fragment, useState, useCallback, useMemo, useEffect, useRef } from "react";
import { useLocation, useHistory } from "react-router-dom";
import queryString from "querystring";
import { Card, CardBody } from "../../../../../_metronic/_partials/controls";
import { useIntl } from "react-intl";
import { debounce, omit } from "lodash";
import { useMutation, useQuery } from "@apollo/client";
import { useToasts } from "react-toast-notifications";
import query_sc_stores_basic from "../../../../../graphql/query_sc_stores_basic";
import query_opAllFilter from "../../../../../graphql/query_opAllFilter";
import DateRangePicker from "rsuite/DateRangePicker";
import makeAnimated from "react-select/animated";
import Select from 'react-select'
import mutate_opDeleteDashboard from "../../../../../graphql/mutate_opDeleteDashboard";
import { Dropdown, OverlayTrigger, Tooltip } from "react-bootstrap";
import { HexColorPicker } from "react-colorful";
import { presetRanges, getLastRange } from "../../report-dashboard-edit/components/ModalUpdateWidget";
import "../style.css";
import dayjs from "dayjs";
import { getDateRangeByTimeType } from "../helpers";

const animatedComponents = makeAnimated();

/** Bộ lọc màn xem: không ghi API. Nếu config dashboard không có khung thời gian, parent (`report-dashboard/index.js`) hydrate state local = hôm qua + kỳ liền trước chỉ để hiển thị/chart. */
export default function ReportDashboardFilter({ name, setName, currentDashboard, refetch, primaryColor, setPrimaryColor, store, setStore, valueRangeTime, setValueRangeTime, presetType, setPresetType, compareType, setCompareType, valueLastRangeTime, setValueLastRangeTime }) {
    const location = useLocation();
    const history = useHistory();
    const params = queryString.parse(location.search.slice(1, 100000));
    const { formatMessage } = useIntl();
    const [showColorPicker, setShowColorPicker] = useState(false)
    const [isMainDatePickerOpen, setIsMainDatePickerOpen] = useState(false);
    const [isCompareDatePickerOpen, setIsCompareDatePickerOpen] = useState(false);
    const colorPickerRef = useRef(null);
    const mainDatePickerControlRef = useRef(null);
    const compareDatePickerControlRef = useRef(null);
    const { addToast } = useToasts();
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
                logo: dataStores?.op_connector_channels?.find(cn => cn?.code == _store?.connector_channel_code)?.logo_asset_url || '',
                value: _store?.id,
                connector_channel_code: _store?.connector_channel_code
            })) || []
        );
    }, [dataStores]);

    const [opDeleteDashboard, { loading: loadingOpDeleteDashboard }] = useMutation(mutate_opDeleteDashboard, {
        awaitRefetchQueries: true,
        refetchQueries: ["opAllDashboard"],
    });

    const handleDeleteDashboard = async () => {
        let { data } = await opDeleteDashboard({
            variables: {
                id: currentDashboard?.id
            }
        })
        if (data?.opDeleteDashboard?.success) {
            addToast(formatMessage({ defaultMessage: 'Xoá báo cáo thành công' }), { appearance: 'success' })
            refetch()
            history.push('/report/dashboard')
        } else {
            addToast(formatMessage({ defaultMessage: 'Xoá báo cáo thất bại' }), { appearance: 'error' })
        }
    }

    const applyPrimaryColorLocal = useCallback(
        debounce((color) => {
            setPrimaryColor(color);
        }, 300),
        [setPrimaryColor]
    );

    const resolvedValueRangeTime =
        valueRangeTime?.length
            ? valueRangeTime
            : (presetType && presetType !== "custom"
                ? (getDateRangeByTimeType(presetType) || []).map((item) => (item instanceof Date ? item : new Date(item)))
                : []);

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
                    if (!resolvedValueRangeTime?.length) {
                        const d = new Date();
                        return [d, d];
                    }
                    const [start, end] = resolvedValueRangeTime;
                    const next = getLastRange(start, end, "previous_period");
                    if (next?.length >= 2) return [next[0], next[1]];
                    const d = new Date();
                    return [d, d];
                },
            },
        ],
        [resolvedValueRangeTime, formatMessage]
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

    useEffect(() => {
        if (!compareType || compareType === "custom") return;
        if (!resolvedValueRangeTime?.length) return;

        const [start, end] = resolvedValueRangeTime;
        const newRange = getLastRange(start, end, compareType);
        setValueLastRangeTime(newRange);
    }, [compareType, resolvedValueRangeTime]);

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
    return (
        <div className="p-1">
            <Card className="tw-mb-0 tw-rounded-b-none">
                <CardBody>
                    <div className="d-flex justify-content-between align-items-center">
                        <div className="fs-14 flex-grow-1">
                            <span
                                style={{
                                    fontSize: 18,
                                    fontWeight: 600,
                                    display: "inline-block",
                                    width: "100%",
                                }}
                            >
                                {name}
                            </span>
                        </div>
                        <div className="d-flex" style={{ gap: 10 }}>
                            {!params?.fullScreen && <>
                                <button
                                    type="button"
                                    className="btn btn-outline-primary btn-elevate mr-2 d-flex align-items-center px-4 rpt-report-action-btn"
                                    onClick={() => {
                                        history.push({
                                            pathname: '/report/dashboard/edit',
                                            state: {
                                                currentDashboard: currentDashboard
                                            }
                                        })
                                    }}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-gear" viewBox="0 0 16 16">
                                        <path d="M8 4.754a3.246 3.246 0 1 0 0 6.492 3.246 3.246 0 0 0 0-6.492M5.754 8a2.246 2.246 0 1 1 4.492 0 2.246 2.246 0 0 1-4.492 0" />
                                        <path d="M9.796 1.343c-.527-1.79-3.065-1.79-3.592 0l-.094.319a.873.873 0 0 1-1.255.52l-.292-.16c-1.64-.892-3.433.902-2.54 2.541l.159.292a.873.873 0 0 1-.52 1.255l-.319.094c-1.79.527-1.79 3.065 0 3.592l.319.094a.873.873 0 0 1 .52 1.255l-.16.292c-.892 1.64.901 3.434 2.541 2.54l.292-.159a.873.873 0 0 1 1.255.52l.094.319c.527 1.79 3.065 1.79 3.592 0l.094-.319a.873.873 0 0 1 1.255-.52l.292.16c1.64.893 3.434-.902 2.54-2.541l-.159-.292a.873.873 0 0 1 .52-1.255l.319-.094c1.79-.527 1.79-3.065 0-3.592l-.319-.094a.873.873 0 0 1-.52-1.255l.16-.292c.893-1.64-.902-3.433-2.541-2.54l-.292.159a.873.873 0 0 1-1.255-.52zm-2.633.283c.246-.835 1.428-.835 1.674 0l.094.319a1.873 1.873 0 0 0 2.693 1.115l.291-.16c.764-.415 1.6.42 1.184 1.185l-.159.292a1.873 1.873 0 0 0 1.116 2.692l.318.094c.835.246.835 1.428 0 1.674l-.319.094a1.873 1.873 0 0 0-1.115 2.693l.16.291c.415.764-.42 1.6-1.185 1.184l-.291-.159a1.873 1.873 0 0 0-2.693 1.116l-.094.318c-.246.835-1.428.835-1.674 0l-.094-.319a1.873 1.873 0 0 0-2.692-1.115l-.292.16c-.764.415-1.6-.42-1.184-1.185l.159-.291A1.873 1.873 0 0 0 1.945 8.93l-.319-.094c-.835-.246-.835-1.428 0-1.674l.319-.094A1.873 1.873 0 0 0 3.06 4.377l-.16-.292c-.415-.764.42-1.6 1.185-1.184l.292.159a1.873 1.873 0 0 0 2.692-1.115z" />
                                    </svg>
                                    <span className="ml-2">Tuỳ chỉnh</span>
                                </button>
                                <button
                                    type="button"
                                    // className="btn btn-light-primary btn-sm d-flex align-items-center gap-2"
                                    className="btn btn-outline-primary btn-elevate mr-2 d-flex align-items-center px-4 rpt-report-action-btn"
                                    onClick={() => {
                                        history.push(`/report/dashboard?${queryString.stringify(
                                            { ...params, fullScreen: 1 }
                                        )}`)
                                    }}
                                >
                                    <span>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                                            <path d="M1.5 1a.5.5 0 0 0-.5.5v4a.5.5 0 0 1-1 0v-4A1.5 1.5 0 0 1 1.5 0h4a.5.5 0 0 1 0 1zM10 .5a.5.5 0 0 1 .5-.5h4A1.5 1.5 0 0 1 16 1.5v4a.5.5 0 0 1-1 0v-4a.5.5 0 0 0-.5-.5h-4a.5.5 0 0 1-.5-.5M.5 10a.5.5 0 0 1 .5.5v4a.5.5 0 0 0 .5.5h4a.5.5 0 0 1 0 1h-4A1.5 1.5 0 0 1 0 14.5v-4a.5.5 0 0 1 .5-.5m15 0a.5.5 0 0 1 .5.5v4a1.5 1.5 0 0 1-1.5 1.5h-4a.5.5 0 0 1 0-1h4a.5.5 0 0 0 .5-.5v-4a.5.5 0 0 1 .5-.5" />
                                        </svg>
                                    </span>
                                    <span className="ml-2">Toàn màn hình</span>
                                </button>
                            </>}
                            {!!params?.fullScreen && <button
                                type="button"
                                className="btn btn-outline-primary btn-elevate mr-2 d-flex align-items-center px-4 rpt-report-action-btn"
                                onClick={() => {
                                    history.push(`/report/dashboard?${queryString.stringify(
                                        omit(params, ['fullScreen'])
                                    )}`)
                                }}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-fullscreen-exit" viewBox="0 0 16 16">
                                    <path d="M5.5 0a.5.5 0 0 1 .5.5v4A1.5 1.5 0 0 1 4.5 6h-4a.5.5 0 0 1 0-1h4a.5.5 0 0 0 .5-.5v-4a.5.5 0 0 1 .5-.5m5 0a.5.5 0 0 1 .5.5v4a.5.5 0 0 0 .5.5h4a.5.5 0 0 1 0 1h-4A1.5 1.5 0 0 1 10 4.5v-4a.5.5 0 0 1 .5-.5M0 10.5a.5.5 0 0 1 .5-.5h4A1.5 1.5 0 0 1 6 11.5v4a.5.5 0 0 1-1 0v-4a.5.5 0 0 0-.5-.5h-4a.5.5 0 0 1-.5-.5m10 1a1.5 1.5 0 0 1 1.5-1.5h4a.5.5 0 0 1 0 1h-4a.5.5 0 0 0-.5.5v4a.5.5 0 0 1-1 0z" />
                                </svg>
                                <span className="ml-2">Thu nhỏ màn hình</span>
                            </button>}
                            <Dropdown drop="down">
                                <Dropdown.Toggle
                                    className="btn btn-outline-primary btn-elevate mr-2 d-flex align-items-center px-4 rpt-report-action-btn rpt-report-dashboard-actions-toggle tw-gap-2"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-list-icon lucide-list"><path d="M3 5h.01" /><path d="M3 12h.01" /><path d="M3 19h.01" /><path d="M8 5h13" /><path d="M8 12h13" /><path d="M8 19h13" /></svg>
                                    <span className="ml-2 mb-0">{formatMessage({ defaultMessage: "Thao tác" })}</span>
                                </Dropdown.Toggle>
                                <Dropdown.Menu>
                                    <Dropdown.Item
                                        className="mb-1 d-flex"
                                        onClick={e => {
                                            e.preventDefault();
                                            handleDeleteDashboard()
                                        }} >
                                        {formatMessage({ defaultMessage: 'Xoá' })}
                                    </Dropdown.Item>
                                </Dropdown.Menu>
                            </Dropdown>
                        </div>
                    </div>
                </CardBody>
            </Card>
            <Card className="rpt-dashboard-filter-card tw-rounded-t-none tw-mb-0">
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
                                            value={resolvedValueRangeTime}
                                            placeholder={"DD/MM/YYYY - DD/MM/YYYY"}
                                            placement="bottomStart"
                                            preventOverflow
                                            containerPadding={16}
                                            container={() => (typeof document !== "undefined" ? document.body : null)}
                                            menuClassName="rpt-report-datepicker-menu"
                                            open={isMainDatePickerOpen}
                                            onOpen={() => setIsMainDatePickerOpen(true)}
                                            onClose={() => setIsMainDatePickerOpen(false)}
                                            cleanable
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
                                                    setPresetType("custom");
                                                    setValueLastRangeTime([]);
                                                    setCompareType("custom");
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
                                            disabled={!resolvedValueRangeTime?.length}
                                            ranges={compareDashboardRanges}
                                            onShortcutClick={() => {
                                                setCompareType("previous_period");
                                                if (resolvedValueRangeTime?.length >= 2) {
                                                    const [start, end] = resolvedValueRangeTime;
                                                    const newRange = getLastRange(start, end, "previous_period");
                                                    setValueLastRangeTime(newRange);
                                                }
                                            }}
                                            onChange={(values) => {
                                                if (values == null || (Array.isArray(values) && values.length === 0)) {
                                                    setCompareType("custom");
                                                    setValueLastRangeTime([]);
                                                    return;
                                                }
                                                if (!resolvedValueRangeTime?.length) {
                                                    setValueLastRangeTime([]);
                                                    return;
                                                }
                                                if (values?.length === 2) {
                                                    const prevRange = getLastRange(
                                                        resolvedValueRangeTime[0],
                                                        resolvedValueRangeTime[1],
                                                        "previous_period"
                                                    );
                                                    const isPreviousPeriod =
                                                        prevRange?.length >= 2 &&
                                                        dayjs(values[0]).isSame(prevRange[0], "day") &&
                                                        dayjs(values[1]).isSame(prevRange[1], "day");
                                                    const nextCompareType = isPreviousPeriod ? "previous_period" : "custom";
                                                    setCompareType(nextCompareType);
                                                    setValueLastRangeTime(values);
                                                } else {
                                                    setCompareType("previous_period");
                                                    if (resolvedValueRangeTime?.length >= 2) {
                                                        const [start, end] = resolvedValueRangeTime;
                                                        const newRange = getLastRange(start, end, "previous_period");
                                                        setValueLastRangeTime(newRange);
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
                                            setStore(values?.map(item => item?.value));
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
                                            <Tooltip id="primary-color-filter-tooltip-view">
                                                Bộ lọc mặc định được lấy từ cấu hình trong phần "Tùy chỉnh"
                                            </Tooltip>
                                        }
                                    >
                                        <i
                                            className="fas fa-info-circle no-drag"
                                            style={{
                                                background: "transparent",
                                                border: "none",
                                                cursor: "pointer",
                                                color: "#888",
                                                fontSize: 18,
                                                lineHeight: 1,
                                                zIndex: 2,
                                                transition: "color 0.2s ease",
                                            }}
                                        ></i>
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
                                    <HexColorPicker color={primaryColor} onChange={(color) => {
                                        applyPrimaryColorLocal(color);
                                    }} />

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

                                                if (val.length <= 7) {
                                                    setPrimaryColor(val);
                                                }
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
        </div>
    );
}
