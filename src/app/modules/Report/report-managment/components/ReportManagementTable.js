import React, { Fragment, memo, useCallback, useMemo, useRef, useState, useEffect } from "react";
import Table from "rc-table";
import "rc-table/assets/index.css";
import clsx from "clsx";
import { formatNumberToCurrency, formatNumberToCurrencyPercent } from "../../../../../utils";
import { useQuery, useMutation } from "@apollo/client";
import { toAbsoluteUrl } from "../../../../../_metronic/_helpers";
import { useIntl } from "react-intl";
import dayjs from "dayjs";
import { useLocation, useHistory } from "react-router-dom";
import queryString from "querystring";
import query_getFactPlanReport from "../../../../../graphql/query_getFactPlanReport";
import { SVGIcon, ADD_NOTE_SVG, HAD_NOTE_SVG, LIST_BOLD_FIELDS, getColorByPercentage, getBorderColorByPercentage, LIST_HIGHTLIGHT_COLOR, LIST_HIGHTLIGHT_BACKGROUND_COLOR, SHOW_LOCKED_ICON, COMPILE_LOCK_ICON } from "../ReportManagementUIHelper";
import { useReportManagementUIContext } from "../ReportManagementContext";
import { Tooltip } from "../../../../../ui/common";
import EditableVertical from "./EditableVertical";
import mutate_upSetFactPlanReport from "../../../../../graphql/mutate_upSetFactPlanReport";
import { useToasts } from "react-toast-notifications";
import AuthorizationWrapper from "../../../../../components/AuthorizationWrapper";
import AddNoteTable from "./AddNoteTable";
import LoadingDialog from "../../../ProductsStore/product-new/LoadingDialog";
import { Card, CardBody, Checkbox, InputVertical } from "../../../../../_metronic/_partials/controls";
import { Button, DropdownWrapper } from "../../../../../ui/common";
import { Field, Formik } from "formik";
import * as Yup from "yup";
import mutate_vrUpsertFactPlanReportManual from "../../../../../graphql/mutate_vrUpsertFactPlanReportManual";
import { omit } from "lodash";
import ModalConfirmClose from "../dialogs/ModalConfirmClose";
import mutate_vrSaveFinalMetricReport from "../../../../../graphql/mutate_vrSaveFinalMetricReport";
import ModalConfirm from "../dialogs/ModalConfirm";

const currentYear = dayjs().year();
const currentMonth = dayjs().month();

const ReportManagementTable = ({ isDisableButton, setIsDisableButton }) => {
    const { formatMessage } = useIntl();
    const location = useLocation();
    const { dataStore, loadingStore, dataMonthYear, loadingDataMonthYear } = useReportManagementUIContext();
    const history = useHistory();
    const { addToast } = useToasts();
    const params = queryString.parse(location.search.slice(1, 100000));
    const [addNote, setAddNote] = useState(false);
    const [currentDimDate, setCurrentDimDate] = useState(null);
    const [initialValues, setInitialValues] = useState(null);
    const [initValidate, setInitValidate] = useState(null);
    const tableRef = useRef(null);
    const [currentOption, setCurrentOption] = useState([]);
    const [fieldsChanged, setFieldsChanged] = useState([]);
    const [showConfirm, setShowConfirm] = useState(false);
    const [showLocked, setShowLocked] = useState([]);
    const [showConfirmLocked, setShowConfirmLocked] = useState(null);

    const year = useMemo(() => {
        if (params?.year) {
            return +params?.year;
        }
        return currentYear;
    }, [params?.year, currentYear]);

    const month = useMemo(() => {
        if (params?.month) {
            return +params?.month;
        }
        return currentMonth + 1;
    }, [params?.month, currentMonth]);

    const isEditable = useMemo(() => {
        if (params?.editable) {
            return !!params?.editable;
        }
        return false;
    }, [params?.editable]);

    const fact_plan_report_id = useMemo(() => {
        if (!loadingDataMonthYear && dataMonthYear?.dimReportDateOption?.success) {
            return dataMonthYear?.dimReportDateOption?.options?.find((item) => item?.year == year && item?.month == month)?.id;
        }
        return null;
    }, [dataMonthYear, loadingDataMonthYear, year, month]);

    const store = useMemo(() => {
        if (params?.store) {
            return +params?.store;
        }

        return dataStore?.sc_stores[0]?.id;
    }, [dataStore, params?.store]);

    const variables = useMemo(() => {
        return {
            fact_plan_report_id,
            store_id: store,
        };
    }, [fact_plan_report_id, store]);

    useEffect(() => {
        setCurrentOption([]);
    }, [variables]);
    //Query here

    const { data: dataPlan, loading: laodingDataPlan } = useQuery(query_getFactPlanReport, {
        variables: variables,
        fetchPolicy: "cache-and-network",
        skip: !fact_plan_report_id || !store,
        onCompleted: (data) => {
            if (data?.getFactPlanReport?.success && data?.getFactPlanReport?.group_fields) {
                setIsDisableButton(false);
            } else {
                setIsDisableButton(true);
            }
        },
    });

    //Update here

    const [vrUpsertFactPlanReportManual, { loading: loadingVrUpsertFactPlanReportManual }] = useMutation(mutate_vrUpsertFactPlanReportManual, {
        refetchQueries: ["getFactPlanReport"],
    });

    const dataTradingReportOverview = useMemo(() => {
        const dataTable = dataPlan?.getFactPlanReport?.group_fields
            ?.filter((field) => field?.group_name != "Hạng mục triển khai")
            ?.flatMap((field) => {
                const fields = field?.fields || [];
                return fields.map((item, index) => ({
                    code: item?.code,
                    title: item?.name,
                    tooltip: item?.tooltip,
                    group_name: field?.group_name,
                    rowSpan: index === 0 ? fields.length : 0,
                }));
            });

        return dataTable;
    }, [dataPlan]);

    const dataMonth = useMemo(() => {
        if (!dataPlan?.getFactPlanReport?.group_month_fields?.length) return [];
        const data = {
            name: dataPlan?.getFactPlanReport?.group_month_fields[0]?.name,
            result_last_locked_at: dataPlan?.getFactPlanReport?.group_month_fields[0]?.result_last_locked_at,
            last_updated_at: dataPlan?.getFactPlanReport?.group_month_fields[0]?.last_updated_at,
            aggregated_status: dataPlan?.getFactPlanReport?.group_month_fields[0]?.aggregated_status,
            dim_report_date_id: dataPlan?.getFactPlanReport?.group_month_fields[0]?.dim_report_date_id,
            from_date: dataPlan?.getFactPlanReport?.group_month_fields[0]?.from_date,
            operation_analysis_count: dataPlan?.getFactPlanReport?.group_month_fields[0]?.operation_analysis_count,
            to_date: dataPlan?.getFactPlanReport?.group_month_fields[0]?.to_date,
            month_fields: dataPlan?.getFactPlanReport?.group_month_fields?.slice(1)?.map(item => {
                const newItem = !item?.code?.includes('aov') ? item : {
                    ...item,
                    plan: Math.round(item?.plan),
                    result: Math.round(item?.result),
                    result_locked: Math.round(item?.result_locked),
                }
                return newItem
            }),
        };
        return data;
    }, [dataPlan]);

    const dataWeek = useMemo(() => {
        if (!dataPlan?.getFactPlanReport?.group_week_fields) return [];
        const data = dataPlan?.getFactPlanReport?.group_week_fields?.map(week => {
            let newWeek = {
                ...week,
                week_fields: week?.week_fields?.map(item => {
                    const newItem = !item?.code?.includes('aov') ? item : {
                        ...item,
                        plan: Math.round(item?.plan),
                        result: Math.round(item?.result),
                    }
                    return newItem
                })
            }
            return newWeek
        })
        return data;
    }, [dataPlan]);

    const percentField = useMemo(() => {
        if (!dataPlan?.getFactPlanReport?.field_percent) return [];
        return dataPlan?.getFactPlanReport?.field_percent;
    }, [dataPlan]);

    const lockedFields = useMemo(() => {
        if (!dataPlan?.getFactPlanReport?.field_locked) return [];
        return dataPlan?.getFactPlanReport?.field_locked;
    }, [dataPlan]);

    const editableFieldsPlan = useMemo(() => {
        if (!dataPlan?.getFactPlanReport?.field_manual) return [];
        return dataPlan?.getFactPlanReport?.field_manual;
    }, [dataPlan]);

    const manualNonProgressiveKeys = useMemo(() => {
        if (!dataPlan?.getFactPlanReport?.manual_non_progressive_keys) return [];
        return dataPlan?.getFactPlanReport?.manual_non_progressive_keys;
    }, [dataPlan]);

    const [upSetFactPlanReport, { loading: loadingUpSetFactPlanReport }] = useMutation(mutate_upSetFactPlanReport, {
        refetchQueries: ["getFactPlanReport"],
    });

    const [vrSaveFinalMetricReport, { loading: loadingVrSaveFinalMetricReport }] = useMutation(mutate_vrSaveFinalMetricReport, {
        refetchQueries: ["getFactPlanReport"]
    })

    const handleUpdate = useCallback(async (value, callback, report_type, code, dim_report_date_id, store_id) => {
        let { data } = await upSetFactPlanReport({
            variables: {
                store_id,
                dim_report_date_id,
                code,
                report_type,
                value: !!value || value == "0" ? +value : null,
            },
        });
        callback();
        if (data?.upSetFactPlanReport?.success) {
            addToast(formatMessage({ defaultMessage: "Cập nhật dữ liệu thành công" }), { appearance: "success" });
        } else {
            addToast(data?.upSetFactPlanReport?.message || formatMessage({ defaultMessage: "Cập nhật dữ liệu thất bại" }), { appearance: "error" });
        }
    }, []);

    const columns = [
        {
            title: <p>Hạng mục</p>,
            dataIndex: "code",
            key: "code",
            width: 150,
            align: "center",
            render: (value, record, index) => {
                const rowSpan = record?.rowSpan;
                //Merge cell category
                return {
                    children: <span className="font-weight-bolder">{record?.group_name}</span>,
                    props: { rowSpan },
                };
            },
            fixed: "left",
        },
        {
            title: <p>Chỉ số</p>,
            dataIndex: "title",
            key: "title",
            align: "left",
            width: 300,
            render(item, record, index) {
                return record?.tooltip ? (
                    <Tooltip content={record?.tooltip}>
                        <p className="pt-2 pb-2 pl-4 mb-0" style={{ fontWeight: LIST_BOLD_FIELDS?.includes(record?.code) ? "bold" : "normal", color: LIST_HIGHTLIGHT_COLOR?.includes(record?.code) ? 'red' : 'black', backgroundColor: LIST_HIGHTLIGHT_BACKGROUND_COLOR?.includes(record?.code) ? '#faf1d1' : "#fff" }}>
                            {record?.title}
                        </p>
                    </Tooltip>
                ) : (
                    <p className="pt-2 pb-2 pl-4 mb-0" style={{ fontWeight: LIST_BOLD_FIELDS?.includes(record?.code) ? "bold" : "normal", color: LIST_HIGHTLIGHT_COLOR?.includes(record?.code) ? 'red' : 'black', backgroundColor: LIST_HIGHTLIGHT_BACKGROUND_COLOR?.includes(record?.code) ? '#faf1d1' : "#fff" }}>
                        {record?.title}
                    </p>
                );
            },

            fixed: "left",
        },
        (!currentOption?.length || currentOption?.includes(dataMonth?.dim_report_date_id)) && {
            title: (
                <div className="d-flex">
                    <span className="mx-auto">{`${dataMonth?.name || ""} (${dayjs(dataMonth?.from_date).format("DD/MM")} - ${dayjs(dataMonth?.to_date).format("DD/MM")})`}</span>
                    <Tooltip content={formatMessage({ defaultMessage: 'Nhấp để chốt chỉ số' })}>
                        <div className="d-flex align-items-center cursor-pointer mr-2" onClick={() => {
                            setShowConfirmLocked({
                                show: true,
                                dim_report_id: dataMonth?.dim_report_date_id,
                                connector_channel_code: dataStore?.sc_stores?.find(item => item?.id == store)?.connector_channel_code,
                                type: 'month'
                            })
                        }}>
                            <COMPILE_LOCK_ICON />
                        </div>
                    </Tooltip>

                    {!isDisableButton && !isEditable && (
                        <AuthorizationWrapper keys={["report_management_action"]}>
                            <div className="d-flex align-items-center ms-auto cursor-pointer mr-2">
                                <span
                                    onClick={() => {
                                        setAddNote(true);
                                        setCurrentDimDate(dataMonth?.dim_report_date_id);
                                    }}
                                >
                                    {dataMonth?.operation_analysis_count ? <HAD_NOTE_SVG /> : <ADD_NOTE_SVG />}
                                </span>
                            </div>
                        </AuthorizationWrapper>
                    )}
                    {!isEditable && (
                        <Tooltip content={dayjs(dataMonth?.last_updated_at)?.format("DD/MM/YYYY HH:mm:ss")}>
                            <div className="d-flex align-items-center ms-auto">
                                <SVGIcon />
                            </div>
                        </Tooltip>
                    )}
                </div>
            ),
            key: "month",
            align: "center",
            children: [
                {
                    title: formatMessage({ defaultMessage: "Kế hoạch" }),
                    dataIndex: "plan_month",
                    key: "plan_month",
                    width: 160,
                    align: "right",
                    render(item, record, index) {
                        const isEdit = editableFieldsPlan?.includes(record?.code) && !isEditable;
                        const dataRow = dataMonth?.month_fields?.find((item) => item?.code == record?.code);
                        const isPercent = percentField?.includes(record?.code);
                        return (
                            <p className="pt-2 pb-2 pl-4 mb-0" style={{ fontWeight: LIST_BOLD_FIELDS?.includes(record?.code) ? "bold" : "normal", color: LIST_HIGHTLIGHT_COLOR?.includes(record?.code) ? 'red' : 'black', backgroundColor: LIST_HIGHTLIGHT_BACKGROUND_COLOR?.includes(record?.code) ? '#faf1d1' : "#fff" }}>
                                {isEdit ? <strong style={{ cursor: "pointer" }} className="pt-2 pb-2 pl-4 pr-2 text-primary">
                                    <EditableVertical
                                        id={record?.id}
                                        isPercent={isPercent}
                                        text={dataRow?.plan ? +dataRow?.plan : "--"}
                                        onConfirm={(value, callback) => {
                                            handleUpdate(value, callback, "plan", record?.code, dataMonth?.dim_report_date_id, store);
                                        }}
                                    />
                                </strong> :
                                    <span style={{ cursor: "default" }} className="pt-2 pb-2 pl-4 pr-2">
                                        {!!dataRow?.plan ? (!isPercent ? `${formatNumberToCurrency(+dataRow?.plan)}` : `${formatNumberToCurrencyPercent(+dataRow?.plan, 2, true)}%`) : "--"}
                                    </span>}
                            </p>)
                    },
                },
                {
                    title: <div className="d-flex justify-content-end" style={{ gap: 4 }}>
                        {dataMonth?.result_last_locked_at && <div className="d-flex align-items-center ms-auto cursor-pointer">
                            <Tooltip content={`Thời gian chốt báo cáo: ${dayjs(dataMonth?.result_last_locked_at, 'YYYY-MM-DD HH:mm:ss').format('DD/MM/YYYY HH:mm')}`}>
                                <span
                                    onClick={() => {
                                        if (showLocked?.includes(dataMonth?.dim_report_date_id)) {
                                            setShowLocked(prev => prev?.filter(item => item != dataMonth?.dim_report_date_id))
                                        } else {
                                            setShowLocked(prev => ([...prev, dataMonth?.dim_report_date_id]))
                                        }
                                    }}
                                >
                                    <SHOW_LOCKED_ICON color={showLocked?.includes(dataMonth?.dim_report_date_id) ? '#005815' : '#ff5629'} />
                                </span>
                            </Tooltip>
                        </div>}
                        <span>{formatMessage({ defaultMessage: "Thực hiện" })}</span>
                    </div>,
                    dataIndex: "process_month",
                    key: "process_month",
                    width: 160,
                    align: "right",
                    render(item, record, index) {
                        const dataRow = dataMonth?.month_fields?.find((item) => item?.code == record?.code);
                        const isPercent = percentField?.includes(record?.code);
                        const isEdit = manualNonProgressiveKeys?.includes(record?.code) && isEditable;
                        const result = (showLocked?.includes(dataMonth?.dim_report_date_id) && lockedFields?.includes(record?.code)) ? dataRow?.result_locked : dataRow?.result
                        return (
                            isEdit ? (
                                <div
                                    style={{ cursor: "pointer", background: fieldsChanged?.includes(`value-${dataMonth?.dim_report_date_id}-${record?.code}`) ? "rgba(245, 198, 203, 0.3)" : "#fff" }}
                                    className="p-2"
                                >
                                    <Field
                                        name={`value-${dataMonth?.dim_report_date_id}-${record?.code}`}
                                        component={InputVertical}
                                        placeholder={formatMessage({ defaultMessage: "Nhập giá trị" })}
                                        label={""}
                                        required={false}
                                        customFeedbackLabel={" "}
                                        onChangeValue={(e) => {
                                            if (fieldsChanged?.includes(`value-${dataMonth?.dim_report_date_id}-${record?.code}`) && result == e?.target?.value) {
                                                setFieldsChanged((pre) => pre?.filter((item) => item != `value-${dataMonth?.dim_report_date_id}-${record?.code}`));
                                            }
                                            if (!fieldsChanged?.includes(`value-${dataMonth?.dim_report_date_id}-${record?.code}`) && result != e?.target?.value) {
                                                setFieldsChanged([...fieldsChanged, `value-${dataMonth?.dim_report_date_id}-${record?.code}`]);
                                            }
                                        }}
                                        decimalScale={2}
                                        style={{ textAlign: "right", border: '1px solid #ff5629' }}
                                    />
                                </div>
                            ) : (
                                <p className="pt-2 pb-2 pl-4 mb-0" style={{ fontWeight: LIST_BOLD_FIELDS?.includes(record?.code) ? "bold" : "normal", color: LIST_HIGHTLIGHT_COLOR?.includes(record?.code) ? 'red' : 'black', backgroundColor: LIST_HIGHTLIGHT_BACKGROUND_COLOR?.includes(record?.code) ? '#faf1d1' : "#fff" }}>
                                    <span className="pt-2 pb-2 pl-4 pr-2">
                                        {result != null ? (!isPercent ? `${formatNumberToCurrency(Number(result))}` : `${formatNumberToCurrencyPercent(Number(result), 2, true)}%`) : "--"}
                                    </span>
                                </p>
                            ));
                    },
                },
                {
                    title: (
                        <div>
                            <span>{formatMessage({ defaultMessage: "Tỷ lệ" })}</span>
                        </div>
                    ),
                    dataIndex: "ratio_month",
                    key: "ratio_month",
                    align: "center",
                    width: 160,
                    render(item, record, index) {
                        const dataRow = dataMonth?.month_fields?.find((item) => item?.code == record?.code);
                        return (
                            <p className="pt-2 pb-2 pl-4 mb-0" style={{ fontWeight: LIST_BOLD_FIELDS?.includes(record?.code) ? "bold" : "normal", color: LIST_HIGHTLIGHT_COLOR?.includes(record?.code) ? 'red' : 'black', backgroundColor: LIST_HIGHTLIGHT_BACKGROUND_COLOR?.includes(record?.code) ? '#faf1d1' : "#fff" }}>
                                <div className="d-block h-100" style={{ backgroundColor: getColorByPercentage(dataRow?.gap), borderRadius: 4, width: 'cal(100%-20px)', margin: '0 10px', border: `1px solid ${getBorderColorByPercentage(dataRow?.gap)}` }}>
                                    <span className={clsx("mb-2")} >
                                        {!!dataRow?.gap ? `${formatNumberToCurrencyPercent(Number(dataRow?.gap)?.toFixed(2))}%` : "--"}
                                    </span>
                                </div>
                            </p>
                        );
                    },
                },
            ],
        },
        ...dataWeek
            ?.filter((item) => !currentOption?.length || currentOption?.includes(item?.dim_report_date_id))
            ?.map((week) => {
                return {
                    title: (
                        <div className="d-flex">
                            <span className="mx-auto">{`${week?.name || ""} (${dayjs(week?.from_date).format("DD/MM")} - ${dayjs(week?.to_date).format("DD/MM")})`}</span>
                            <Tooltip content={formatMessage({ defaultMessage: 'Nhấp để chốt chỉ số' })}>
                                <div className="d-flex align-items-center cursor-pointer mr-2" onClick={() => {
                                    setShowConfirmLocked({
                                        show: true,
                                        dim_report_id: week?.dim_report_date_id,
                                        connector_channel_code: dataStore?.sc_stores?.find(item => item?.id == store)?.connector_channel_code,
                                        type: 'week'
                                    })

                                }}>
                                    <COMPILE_LOCK_ICON />
                                </div>
                            </Tooltip>

                            {!isDisableButton && !isEditable && (
                                <AuthorizationWrapper keys={["report_management_action"]}>
                                    <div className="d-flex align-items-center ms-auto cursor-pointer mr-2">
                                        <span
                                            onClick={() => {
                                                setAddNote(true);
                                                setCurrentDimDate(week?.dim_report_date_id);
                                            }}
                                        >
                                            {week?.operation_analysis_count ? <HAD_NOTE_SVG /> : <ADD_NOTE_SVG />}
                                        </span>
                                    </div>
                                </AuthorizationWrapper>
                            )}
                            {!isEditable && (
                                <Tooltip content={dayjs(week?.last_updated_at)?.format("DD/MM/YYYY HH:mm:ss")}>
                                    <div className="d-flex align-items-center ms-auto">
                                        <SVGIcon />
                                    </div>
                                </Tooltip>
                            )}
                        </div>
                    ),
                    key: "month",
                    align: "center",
                    children: [
                        {
                            title: formatMessage({ defaultMessage: "Kế hoạch" }),
                            dataIndex: "plan_month",
                            key: "plan_month",
                            width: 160,
                            align: "right",
                            render(item, record, index) {
                                const dataRow = week?.week_fields?.find((item) => item?.code == record?.code);
                                const isPercent = percentField?.includes(record?.code);
                                const isEdit = editableFieldsPlan?.includes(record?.code) && !isEditable;
                                return <p className="pt-2 pb-2 pl-4 mb-0" style={{ fontWeight: LIST_BOLD_FIELDS?.includes(record?.code) ? "bold" : "normal", color: LIST_HIGHTLIGHT_COLOR?.includes(record?.code) ? 'red' : 'black', backgroundColor: LIST_HIGHTLIGHT_BACKGROUND_COLOR?.includes(record?.code) ? '#faf1d1' : "#fff" }}>
                                    {isEdit ? <strong style={{ cursor: "pointer" }} className="pt-2 pb-2 pl-4 pr-2 text-primary">
                                        <EditableVertical
                                            isPercent={isPercent}
                                            id={record?.id}
                                            text={!!dataRow?.plan ? +dataRow?.plan : "--"}
                                            onConfirm={(value, callback) => {
                                                handleUpdate(value, callback, "plan", record?.code, week?.dim_report_date_id, store);
                                            }}
                                        />
                                    </strong> : <span className="pt-2 pb-2 pl-4 pr-2">
                                        {!!dataRow?.plan ? (!isPercent ? `${formatNumberToCurrency(+dataRow?.plan)}` : `${formatNumberToCurrencyPercent(+dataRow?.plan, 2, true)}%`) : "--"}
                                    </span>}
                                </p>
                            },
                        },
                        {
                            title: <div className="d-flex justify-content-end" style={{ gap: 4 }}>
                                {week?.result_last_locked_at && <div className="d-flex align-items-center ms-auto cursor-pointer">
                                    <Tooltip content={`Thời gian chốt báo cáo: ${dayjs(week?.result_last_locked_at, 'YYYY-MM-DD HH:mm:ss').format('DD/MM/YYYY HH:mm')}`}>
                                        <span
                                            onClick={() => {
                                                if (showLocked?.includes(week?.dim_report_date_id)) {
                                                    setShowLocked(prev => prev?.filter(item => item != week?.dim_report_date_id))
                                                } else {
                                                    setShowLocked(prev => ([...prev, week?.dim_report_date_id]))
                                                }
                                            }}
                                        >
                                            <SHOW_LOCKED_ICON color={showLocked?.includes(week?.dim_report_date_id) ? '#005815' : '#ff5629'} />
                                        </span>
                                    </Tooltip>
                                </div>}
                                <span>{formatMessage({ defaultMessage: "Thực hiện" })}</span>
                            </div>,
                            dataIndex: "process_month",
                            key: "process_month",
                            width: 160,
                            align: "right",
                            render(item, record, index) {
                                const dataRow = week?.week_fields?.find((item) => item?.code == record?.code);
                                const isPercent = percentField?.includes(record?.code);
                                const isEdit = manualNonProgressiveKeys?.includes(record?.code) && isEditable;
                                const result = (showLocked?.includes(week?.dim_report_date_id) && lockedFields?.includes(record?.code)) ? dataRow?.result_locked : dataRow?.result;
                                return isEdit ? (
                                    <div
                                        style={{ cursor: "pointer", background: fieldsChanged?.includes(`value-${week?.dim_report_date_id}-${record?.code}`) ? "rgba(245, 198, 203, 0.3)" : "#fff" }}
                                        className="p-2"
                                    >
                                        <Field
                                            name={`value-${week?.dim_report_date_id}-${record?.code}`}
                                            component={InputVertical}
                                            placeholder={formatMessage({ defaultMessage: "Nhập giá trị" })}
                                            label={""}
                                            required={false}
                                            customFeedbackLabel={" "}
                                            onChangeValue={(e) => {
                                                if (fieldsChanged?.includes(`value-${week?.dim_report_date_id}-${record?.code}`) && result == e?.target?.value) {
                                                    setFieldsChanged((pre) => pre?.filter((item) => item != `value-${week?.dim_report_date_id}-${record?.code}`));
                                                }
                                                if (!fieldsChanged?.includes(`value-${week?.dim_report_date_id}-${record?.code}`) && result != e?.target?.value) {
                                                    setFieldsChanged([...fieldsChanged, `value-${week?.dim_report_date_id}-${record?.code}`]);
                                                }
                                            }}
                                            decimalScale={2}
                                            style={{ textAlign: "right", border: '1px solid #ff5629' }}
                                        />
                                    </div>
                                ) : (
                                    <p className="pt-2 pb-2 pl-4 mb-0" style={{ fontWeight: LIST_BOLD_FIELDS?.includes(record?.code) ? "bold" : "normal", color: LIST_HIGHTLIGHT_COLOR?.includes(record?.code) ? 'red' : 'black', backgroundColor: LIST_HIGHTLIGHT_BACKGROUND_COLOR?.includes(record?.code) ? '#faf1d1' : "#fff" }}>
                                        <span className="pt-2 pb-2 pl-4 pr-2">
                                            {result != null ? (!isPercent ? `${formatNumberToCurrency(Number(result))}` : `${formatNumberToCurrencyPercent(Number(result), 2, true)}%`) : "--"}
                                        </span>
                                    </p>
                                );
                            },
                        },
                        {
                            title: (
                                <div>
                                    <span>{formatMessage({ defaultMessage: "Tỷ lệ" })}</span>
                                </div>
                            ),
                            dataIndex: "ratio_month",
                            key: "ratio_month",
                            align: "center",
                            width: 160,
                            render(item, record, index) {
                                const dataRow = week?.week_fields?.find((item) => item?.code == record?.code);
                                return (
                                    <p className="pt-2 pb-2 pl-4 mb-0" style={{ fontWeight: LIST_BOLD_FIELDS?.includes(record?.code) ? "bold" : "normal", color: LIST_HIGHTLIGHT_COLOR?.includes(record?.code) ? 'red' : 'black', backgroundColor: LIST_HIGHTLIGHT_BACKGROUND_COLOR?.includes(record?.code) ? '#faf1d1' : "#fff" }}>
                                        <div className="d-block h-100" style={{ backgroundColor: getColorByPercentage(dataRow?.gap), borderRadius: 4, width: 'cal(100%-20px)', margin: '0 10px', border: `1px solid ${getBorderColorByPercentage(dataRow?.gap)}` }}>
                                            <span className={clsx("mb-2")} >
                                                {!!dataRow?.gap ? `${formatNumberToCurrencyPercent(Number(dataRow?.gap)?.toFixed(2))}%` : "--"}
                                            </span>
                                        </div>
                                    </p>
                                );
                            },
                        },
                    ],
                };
            }),
    ];
    const weekOptions = useMemo(() => {
        if (!dataWeek?.length || !dataMonth) return [];
        //Merge week option and month option
        return [
            {
                label: `${dataMonth?.name || ""}`,
                value: dataMonth?.dim_report_date_id,
                type: "month",
            },
        ]?.concat(
            dataWeek?.map((week) => ({
                label: `${week?.name || ""} (${dayjs(week?.from_date).format("DD/MM")} - ${dayjs(week?.to_date).format("DD/MM")})`,
                value: week?.dim_report_date_id,
                type: "week",
            }))
        );
    }, [dataWeek, dataMonth]);

    useMemo(() => {
        let validate = [];
        let initValue = [];
        (dataWeek || [])?.forEach((week, index) => {
            week?.week_fields
                ?.filter((field) => editableFieldsPlan?.includes(field?.code))
                ?.forEach((field) => {
                    initValue[`value-${week?.dim_report_date_id}-${field?.code}`] = field?.result || null;
                    validate[`value-${week?.dim_report_date_id}-${field?.code}`] = Yup.number()
                        .typeError("Vui lòng nhập kiểu dữ liệu hợp lệ.")
                        .transform((value, originalValue) => {
                            return originalValue == "--" || originalValue === "" ? null : +value;
                        })
                        .nullable()
                        .min(0, "Giá trị nhập không phải số thập phân trong khoảng từ 0 đến 10.000.000.000")
                        .max(10000000000, "Giá trị nhập không phải số thập phân trong khoảng từ 0 đến 10.000.000.000");
                });
        });
        dataMonth?.month_fields
            ?.filter((field) => manualNonProgressiveKeys?.includes(field?.code))
            ?.forEach((field) => {
                initValue[`value-${dataMonth?.dim_report_date_id}-${field?.code}`] = field?.result || null;
                validate[`value-${dataMonth?.dim_report_date_id}-${field?.code}`] = Yup.number()
                    .typeError("Vui lòng nhập kiểu dữ liệu hợp lệ.")
                    .transform((value, originalValue) => {
                        return originalValue == "--" || originalValue === "" ? null : +value;
                    })
                    .nullable()
                    .min(0, "Giá trị nhập không phải số thập phân trong khoảng từ 0 đến 10.000.000.000")
                    .max(10000000000, "Giá trị nhập không phải số thập phân trong khoảng từ 0 đến 10.000.000.000");
            });
        setInitialValues((prev) => ({
            ...prev,
            ...initValue,
        }));
        setInitValidate(Yup.object().shape(validate));
    }, [dataPlan, editableFieldsPlan]);

    return (
        <Card>
            <LoadingDialog show={laodingDataPlan || loadingVrUpsertFactPlanReportManual || loadingUpSetFactPlanReport || loadingVrSaveFinalMetricReport} />
            {showConfirmLocked?.show && <ModalConfirm
                title={formatMessage({ defaultMessage: 'Hệ thống sẽ ghi nhận chốt các chỉ số liên quan đến NMV nhà bán. Bạn có muốn đồng ý tiếp tục?' })}
                show={showConfirmLocked?.show}
                onHide={() => setShowConfirmLocked(null)}
                onConfirm={async () => {
                    let { data } = await vrSaveFinalMetricReport({
                        variables: {
                            store_id: +store,
                            dim_report_id: showConfirmLocked?.dim_report_id,
                            connector_channel_code: showConfirmLocked?.connector_channel_code,
                        }
                    })
                    if (data?.vrSaveFinalMetricReport?.success) {
                        addToast(formatMessage({ defaultMessage: 'Chốt chỉ số {type} thành công' }, { type: showConfirmLocked?.type == 'week' ? 'tuần' : 'tháng' }), { appearance: 'success' })
                    } else {
                        addToast(data?.vrSaveFinalMetricReport?.error || formatMessage({ defaultMessage: 'Chốt chỉ số {type} thất bại' }, { type: showConfirmLocked?.type == 'week' ? 'tuần' : 'tháng' }), { appearance: 'error' })
                    }
                    setShowConfirmLocked(null)
                }}
            />}
            <CardBody>
                <Formik initialValues={initialValues} validationSchema={initValidate} onSubmit={async (values) => { }} validateOnChange={false} enableReinitialize>
                    {({ values, setFieldValue, handleSubmit, errors, handleBlur, validateForm, resetForm }) => {
                        return (
                            <>
                                {!!showConfirm && (
                                    <ModalConfirmClose
                                        show={showConfirm}
                                        onHide={() => {
                                            setShowConfirm(false);
                                        }}
                                        onConfirm={() => {
                                            resetForm();
                                            let queryParams = omit(params, "editable");
                                            history.push(`/report/managment?${queryString.stringify(queryParams)}`);
                                            setShowConfirm(false);
                                        }}
                                    />
                                )}
                                {!laodingDataPlan && <div className="d-flex align-items-center py-2 px-4 mb-4" style={{ backgroundColor: "#CFF4FC", border: "1px solid #B6EFFB", borderRadius: 4 }}>
                                    {dataMonth?.aggregated_status == 1 ? <strong className="fs-14" style={{ color: "#055160" }}>
                                        Hệ thống đang tải dữ liệu. Vui lòng thử lại sau ít phút...
                                    </strong> : <strong className="fs-14" style={{ color: "#055160" }}>
                                        Thời gian tổng hợp dữ liệu gần nhất: {dataMonth?.last_updated_at ? dayjs(dataMonth?.last_updated_at)?.format("DD/MM/YYYY HH:mm:ss") : '--'}
                                    </strong>}
                                </div>}
                                <div className="mb-8 d-flex justify-content-end align-items-center">
                                    <div className="d-flex align-items-center tw-justify-end tw-gap-2">
                                        <DropdownWrapper
                                            drop="start"
                                            variant="outline"
                                            toggle={formatMessage({ defaultMessage: "Hiển thị" })}
                                            options={(weekOptions || []).map((option) => {
                                                const isSelected = currentOption?.includes(option?.value);
                                                return {
                                                    label: (
                                                        <>
                                                            <Checkbox
                                                                size="checkbox-md"
                                                                inputProps={{ "aria-label": "checkbox" }}
                                                                isSelected={isSelected}
                                                            />
                                                            <span className="ml-2">{option?.label}</span>
                                                        </>
                                                    ),
                                                    onClick: () => {
                                                        if (isSelected) {
                                                            setCurrentOption(currentOption.filter((_) => _ != option?.value));
                                                        } else {
                                                            setCurrentOption([...currentOption, option?.value]);
                                                        }
                                                    },
                                                };
                                            })}
                                        />
                                        {isEditable && (
                                            <>
                                                <Button
                                                    type="submit"
                                                    variant="primary"
                                                    onClick={async () => {
                                                        let error = await validateForm();
                                                        if (Object.keys(error).length > 0) {
                                                            handleSubmit();
                                                            return;
                                                        } else {
                                                            let fields = [];
                                                            dataTradingReportOverview
                                                                ?.filter((field) => manualNonProgressiveKeys?.includes(field?.code))
                                                                ?.forEach((field) => {
                                                                    dataWeek?.forEach((week) => {
                                                                        const rawVal = values?.[`value-${week?.dim_report_date_id}-${field?.code}`];
                                                                        fields?.push({
                                                                            code: field?.code,
                                                                            dim_report_date_id: week?.dim_report_date_id,
                                                                            value: rawVal != null && rawVal !== "" ? Math.round(Number(rawVal) * 100) / 100 : null,
                                                                        });
                                                                    });
                                                                });

                                                            dataTradingReportOverview
                                                                ?.filter((field) => manualNonProgressiveKeys?.includes(field?.code))
                                                                ?.forEach((field) => {
                                                                    const rawVal = values?.[`value-${dataMonth?.dim_report_date_id}-${field?.code}`];
                                                                    fields?.push({
                                                                        code: field?.code,
                                                                        dim_report_date_id: dataMonth?.dim_report_date_id,
                                                                        value: rawVal != null && rawVal !== "" ? Math.round(Number(rawVal) * 100) / 100 : null,
                                                                    });
                                                                });
                                                            let { data } = await vrUpsertFactPlanReportManual({
                                                                variables: {
                                                                    fields: fields,
                                                                    store_id: +store,
                                                                },
                                                            });
                                                            if (data?.vrUpsertFactPlanReportManual?.success) {
                                                                addToast(formatMessage({ defaultMessage: "Cập nhật báo cáo thành công" }), { appearance: "success" });
                                                                let queryParams = omit({ ...params }, "editable");
                                                                history.push(`/report/managment?${queryString.stringify(queryParams)}`);
                                                            } else {
                                                                addToast(data?.vrUpsertFactPlanReportManual?.message || formatMessage({ defaultMessage: "Cập nhật báo cáo thất bại" }), {
                                                                    appearance: "error",
                                                                });
                                                            }
                                                        }
                                                    }}
                                                >
                                                    {formatMessage({ defaultMessage: "Lưu lại" })}
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="secondary"
                                                    onClick={() => {
                                                        setShowConfirm(true);
                                                    }}
                                                >
                                                    {formatMessage({ defaultMessage: "Hủy bỏ" })}
                                                </Button>
                                            </>
                                        )}
                                    </div>
                                </div>
                                <div style={{ position: "relative", marginBottom: 20 }} ref={tableRef}>
                                    <Table
                                        style={laodingDataPlan ? { opacity: 0.4 } : {}}
                                        className="upbase-table report-management-table"
                                        columns={columns}
                                        data={dataTradingReportOverview || []}
                                        tableLayout="auto"
                                        emptyText={
                                            <div className="d-flex flex-column align-items-center justify-content-center my-10">
                                                <img src={toAbsoluteUrl("/media/empty.png")} alt="image" width={80} />
                                                <span className="mt-4">
                                                    {formatMessage({
                                                        defaultMessage: "Chưa có dữ liệu",
                                                    })}
                                                </span>
                                            </div>
                                        }
                                        sticky={{
                                            offsetHeader: 60,
                                        }}
                                        scroll={{
                                            x: !currentOption?.length || currentOption?.length > 1 ? "max-content" : false,
                                            y: addNote ? "calc(100vh - 500px)" : "max-content",
                                        }}
                                    />
                                    {addNote && <AddNoteTable show={addNote} onHide={() => setAddNote(false)} fact_plan_report_id={currentDimDate} store_id={store} month={month} />}
                                </div>
                            </>
                        );
                    }}
                </Formik>
            </CardBody>
        </Card>
    );
};

export default memo(ReportManagementTable);
