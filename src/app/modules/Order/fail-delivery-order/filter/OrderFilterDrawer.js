import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import queryString from 'querystring';
import { useHistory, useLocation } from "react-router-dom";
import Select from "react-select";
import _ from 'lodash';
// import { STATUS_WAREHOUSING } from "../../return-order/utils/contants";
import query_coGetPaymentMethodFailDelivery from "../../../../../graphql/query_coGetPaymentMethodFailDelivery";
import query_coGetReasonCancelFailDelivery from "../../../../../graphql/query_coGetReasonCancelFailDelivery";
import { useQuery } from "@apollo/client";
import { OPTIONS_SOURCE_ORDER, STATUS_FAIL_DELIVERY_ORDER } from "../../OrderUIHelpers";
import { useIntl } from "react-intl";
import { DAMAGED_STATUS, DISPUTE_STATUS_OPTIONS, NEAR_DISPUTE_DEADLINES_OPTIONS } from "../../refund-order/utils/contants";
import { RETURN_TYPES } from "../Dialog/UpsertReason.js/constant";
import useConditionCodeOptions from "./hooks/useConditionCodeOptions";

const OrderFilterDrawer = ({ dataWarehouse, isOpenDrawer, onToggleDrawer, whereCondition, OPTIONS_MAP_SME }) => {
    const location = useLocation();
    const history = useHistory();
    const params = queryString.parse(location.search.slice(1, 100000));
    const [filterParams, setFilterParams] = useState({});
    const { formatMessage } = useIntl()
    const { options: conditionCodeOptions, loading: loadingConditionCodeOptions } = useConditionCodeOptions();
    const STATUS_WAREHOUSING = [
        {
            value: 0,
            label: formatMessage({ defaultMessage: "Chưa xử lý" })
        },
        {
            value: 1,
            label: formatMessage({ defaultMessage: "Không nhập kho" }),
        },
        {
            value: 2,
            label: formatMessage({ defaultMessage: "Nhập kho một phần" }),
        },
        {
            value: 3,
            label: formatMessage({ defaultMessage: "Nhập kho toàn bộ" }),
        },
    ];
    useEffect(() => {
        if (isOpenDrawer) {
            document.body.classList.add('no-scroll');
        } else {
            document.body.classList.remove('no-scroll');
        }

        return () => {
            document.body.classList.remove('no-scroll');
        };
    }, [isOpenDrawer]);

    const { data: coGetPaymentMethodFailDelivery, refetch: refetchCoGetPaymentMethodFailDelivery } = useQuery(query_coGetPaymentMethodFailDelivery, {
        variables: {
            search: {
                range_time: whereCondition.range_time,
                connector_channel_code: whereCondition.connector_channel_code,
                list_store: whereCondition.list_store,
                is_connected: 1,
                ...(params?.is_old_order ? { is_old_order: Number(params?.is_old_order) } : {}),
                logistic_fail: STATUS_FAIL_DELIVERY_ORDER?.map(value => value?.status),
                search_time_type: whereCondition?.search_time_type
            }
        },
        fetchPolicy: 'cache-and-network'
    });

    useEffect(() => {
        refetchCoGetPaymentMethodFailDelivery()

    }, [filterParams])

    useMemo(
        () => {
            setFilterParams({
                import_type: params?.import_type || undefined,
                payments: params?.payments || undefined,
                filter_map_sme: params?.filter_map_sme || undefined,
                list_source: params?.list_source || undefined,
                processed_warehouse: params?.processed_warehouse || undefined,
                list_warehouse_export: params?.list_warehouse_export || undefined,
                list_dispute_status: params?.list_dispute_status !== undefined ? params?.list_dispute_status : undefined,
                is_damaged: params?.is_damaged || undefined,
                reason_return: params?.reason_return || undefined,
                near_dispute_deadlines: params?.near_dispute_deadlines || undefined,
                sme_cancel_reason_types: params?.sme_cancel_reason_types || undefined,
                list_condition_code: params?.list_condition_code || undefined,
            })
        }, [params?.import_type, params?.payments, isOpenDrawer, params?.processed_warehouse, params?.filter_map_sme, params?.list_source, params?.list_warehouse_export, params?.list_dispute_status, params?.is_damaged, params?.reason_return, params?.near_dispute_deadlines, params?.sme_cancel_reason_types, params?.list_condition_code]
    );

    const searchForReasons = useMemo(() => {
        if (!whereCondition) return null;
        return _.omit(whereCondition, ['list_cancel_reason']);
    }, [whereCondition]);

    const { data: dataReasons } = useQuery(query_coGetReasonCancelFailDelivery, {
        variables: { search: searchForReasons || {} },
        fetchPolicy: 'cache-and-network',
        skip: !isOpenDrawer || !searchForReasons,
    });

    const optionsReasonReturn = useMemo(() => {
        const list = dataReasons?.coGetReasonCancelFailDelivery?.data || [];
        return list.map((r) => ({ label: r?.reason_text || '', value: r?.reason_text || '' })).filter((o) => o.value);
    }, [dataReasons]);

    const onResetFilterParams = useCallback(
        () => {
            setFilterParams({})
        }, []
    );

    const onUpdateFilterParams = useCallback(
        (key, value) => {
            setFilterParams(prevParams => ({
                ...prevParams,
                [key]: value
            }))
        }, []
    );

    const onRemoveFilterProducts = useCallback(
        () => {
            onResetFilterParams();
        }, []
    );

    const onConfirmFilterProducts = useCallback(
        () => {
            let filtered = {
                ..._.omit(params, ['import_type', 'payments', 'processed_warehouse', 'list_source', 'filter_map_sme', 'list_warehouse_export', 'list_dispute_status', 'is_damaged', 'reason_return', 'near_dispute_deadlines', 'sme_cancel_reason_types', 'list_condition_code']),
                ...filterParams,
                page: 1
            };

            for (const key in filtered) {
                if (filtered[key] === undefined) delete filtered[key]
            };

            history.push(`${location.pathname}?${queryString.stringify({
                ...filtered
            })}`.replaceAll('%2C', '\,'));
            onResetFilterParams();
            onToggleDrawer();
        }, [filterParams]
    );

    const currenImportStatus = useMemo(
        () => {
            let parsImportStatus = filterParams?.import_type?.split(',');
            let _current = STATUS_WAREHOUSING?.filter(
                _option => parsImportStatus?.some(param => param == _option?.value)
            );

            return _current || []
        }, [filterParams]
    );

    const currentFilterMapSme = useMemo(
        () => {
            let _current = OPTIONS_MAP_SME?.find(
                _option => filterParams?.filter_map_sme == _option?.value
            );

            return _current || []
        }, [filterParams]
    );

    const currentListSource = useMemo(
        () => {
            let parseListSource = filterParams?.list_source?.split(',');
            let _current = OPTIONS_SOURCE_ORDER?.filter(
                _option => parseListSource?.some(param => param == _option?.value)
            );

            return _current || []
        }, [filterParams]
    );

    const [currentPayments, optionsPayments] = useMemo(() => {
        let parseParamsPayments = filterParams?.payments?.split(',')
        let optionsPayments = coGetPaymentMethodFailDelivery?.coGetPaymentMethodFailDelivery?.data?.map(_payment => {
            return { label: _payment.payment_method, value: _payment.payment_method }
        })
        let currentPayments = optionsPayments?.filter(
            _option => parseParamsPayments?.some(param => param == _option?.value)
        );
        return [currentPayments, optionsPayments]
    }, [coGetPaymentMethodFailDelivery, params, filterParams])

    const [currentSmeWarehouse, optionsSmeWarehouse, currentExportedWarehouse] = useMemo(() => {
        let parseSmeWarehouse = filterParams?.processed_warehouse?.split(',')
        let optionsPayments = dataWarehouse?.map(wh => {
            return { label: wh?.name, value: wh?.id }
        })
        let currentSmeWarehouse = optionsPayments?.filter(_option => parseSmeWarehouse?.some(param => param == _option?.value));

        let currentExportedWarehouse = filterParams?.list_warehouse_export?.split(',')
        let currentWh = optionsPayments?.filter(_option => currentExportedWarehouse?.some(param => param == _option?.value));

        return [currentSmeWarehouse, optionsPayments, currentWh]
    }, [dataWarehouse, params, filterParams])

    const currentDisputeStatus = useMemo(() => {
        const raw = filterParams?.list_dispute_status;
        if (raw === undefined || raw === null) return [];
        const parts = raw.split(',').map(s => s?.trim()).filter(Boolean);
        return (DISPUTE_STATUS_OPTIONS || []).filter(opt => parts.includes(opt?.value)) || [];
    }, [filterParams]);

    const currentDamagedStatus = useMemo(() => {
        const isDamagedParam = filterParams?.is_damaged;
        if (isDamagedParam === undefined || isDamagedParam === null || isDamagedParam === '') {
            return null;
        }
        const parseDamagedStatus = typeof isDamagedParam === 'string'
            ? isDamagedParam.split(',').filter(Boolean)
            : [isDamagedParam];
        const _current = DAMAGED_STATUS?.find(_option => parseDamagedStatus?.some(param => param == _option?.value));
        return _current || null;
    }, [filterParams]);

    const currentReasonReturn = useMemo(() => {
        const parse = filterParams?.reason_return?.split(',')?.map((s) => s?.trim()).filter(Boolean);
        if (!parse?.length) return [];
        const fromApi = (optionsReasonReturn || []).filter((_option) => parse?.some((param) => param == _option?.value));
        if (fromApi?.length) return fromApi;
        return parse.map((t) => ({ label: t, value: t }));
    }, [filterParams, optionsReasonReturn]);

    const nearDisputeDeadlinesParam = filterParams?.near_dispute_deadlines;
    const currentNearDisputeDeadlines = useMemo(() => {
        if (nearDisputeDeadlinesParam === undefined || nearDisputeDeadlinesParam === null || nearDisputeDeadlinesParam === '') return null;
        return NEAR_DISPUTE_DEADLINES_OPTIONS?.find(opt => opt?.value == nearDisputeDeadlinesParam) || null;
    }, [nearDisputeDeadlinesParam, NEAR_DISPUTE_DEADLINES_OPTIONS]);

    const currentSmeCancelReasonTypes = useMemo(() => {
        const parseTypes = filterParams?.sme_cancel_reason_types?.split(',')?.map((s) => s?.trim()).filter(Boolean);
        if (!parseTypes?.length) return [];
        return (RETURN_TYPES || []).filter((_option) => parseTypes?.some((param) => param == _option?.value));
    }, [filterParams?.sme_cancel_reason_types]);

    const currentConditionCodes = useMemo(() => {
        const parseCodes = filterParams?.list_condition_code?.split(',')?.map((s) => s?.trim()).filter(Boolean);
        if (!parseCodes?.length) return [];
        return (conditionCodeOptions || []).filter((_option) => parseCodes?.some((param) => param == _option?.value));
    }, [filterParams?.list_condition_code, conditionCodeOptions]);

    return (
        <div className="drawer-filter-wrapper d-flex flex-column justify-content-between">
            <div className="d-flex flex-column">
                <div className="drawer-filter-header d-flex align-items-center">
                    <div className="d-flex align-items-center justify-content-between px-4 flex-grow-1">
                        <p className="drawer-filter-title font-weight-bold mb-0">{formatMessage({ defaultMessage: 'Lọc nâng cao' })}</p>
                        <span onClick={onToggleDrawer}><i className="drawer-filter-icon fas fa-times icon-md ml-6"></i></span>
                    </div>
                </div>

                <div style={{ overflow: 'scroll', overflowX: 'hidden', height: '80vh' }}>
                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Lỗi do" })}</p>
                        <Select
                            placeholder={formatMessage({ defaultMessage: "Tất cả" })}
                            isClearable
                            isMulti
                            value={currentSmeCancelReasonTypes}
                            onChange={(values) => {
                                const cancelReasonTypes = values?.length > 0
                                    ? _.map(values, 'value')?.join(',')
                                    : undefined;
                                onUpdateFilterParams('sme_cancel_reason_types', cancelReasonTypes);
                            }}
                            options={RETURN_TYPES}
                            formatOptionLabel={(option) => <div>{option?.label}</div>}
                        />
                    </div>


                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: 'Trạng thái nhập kho' })}</p>
                        <Select
                            placeholder={formatMessage({ defaultMessage: "Tất cả" })}
                            isClearable
                            isMulti
                            value={currenImportStatus}
                            onChange={values => {
                                let importType = values?.length > 0
                                    ? _.map(values, 'value')?.join(',')
                                    : undefined;

                                onUpdateFilterParams('import_type', importType);
                            }}
                            formatOptionLabel={(option, labelMeta) => {
                                return <div> {option.label}</div>
                            }}
                            options={STATUS_WAREHOUSING}
                        />
                    </div>

                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">Trạng thái hàng hoá</p>
                        <Select
                            name="list_condition_code"
                            placeholder={formatMessage({ defaultMessage: "Tất cả" })}
                            isMulti
                            isClearable
                            value={currentConditionCodes}
                            onChange={values => {
                                const conditionCodes = values?.length > 0
                                    ? _.map(values, 'value')?.join(',')
                                    : undefined;
                                onUpdateFilterParams('list_condition_code', conditionCodes);
                            }}
                            options={conditionCodeOptions}
                            isLoading={loadingConditionCodeOptions}
                        />
                    </div>

                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: 'Hình thức thanh toán' })}</p>
                        <Select
                            placeholder={formatMessage({ defaultMessage: "Tất cả" })}
                            isMulti
                            isClearable
                            value={currentPayments}
                            onChange={values => {
                                let paramsPayments = values?.length > 0
                                    ? _.map(values, 'value')?.join(',')
                                    : undefined;

                                onUpdateFilterParams('payments', paramsPayments);
                            }}
                            options={optionsPayments}
                        />
                    </div>

                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Trạng thái liên kết hàng hoá kho" })}</p>
                        <Select
                            placeholder={formatMessage({ defaultMessage: 'Tất cả' })}
                            isClearable
                            value={currentFilterMapSme}
                            onChange={value => {
                                onUpdateFilterParams('filter_map_sme', value?.value || undefined);
                            }}
                            formatOptionLabel={(option, labelMeta) => {
                                return <div> {option.label}</div>
                            }}
                            options={OPTIONS_MAP_SME}
                        />
                    </div>

                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Loại đơn" })}</p>
                        <Select
                            placeholder={formatMessage({ defaultMessage: 'Tất cả' })}
                            isClearable
                            isMulti
                            value={currentListSource}
                            onChange={values => {
                                let paramsListSource = values?.length > 0
                                    ? _.map(values, 'value')?.join(',')
                                    : undefined;

                                onUpdateFilterParams('list_source', paramsListSource);
                            }}
                            formatOptionLabel={(option, labelMeta) => {
                                return <div>{formatMessage(option.label)}</div>
                            }}
                            options={OPTIONS_SOURCE_ORDER}
                        />
                    </div>


                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Kho nhập hàng" })}</p>
                        <Select
                            placeholder={formatMessage({ defaultMessage: 'Tất cả' })}
                            isClearable
                            isMulti
                            value={currentSmeWarehouse}
                            onChange={values => {
                                let paramsSmeWarehouse = values?.length > 0
                                    ? _.map(values, 'value')?.join(',')
                                    : undefined;

                                onUpdateFilterParams('processed_warehouse', paramsSmeWarehouse);
                            }}
                            formatOptionLabel={(option, labelMeta) => {
                                return <div>{option.label}</div>
                            }}
                            options={optionsSmeWarehouse}
                        />
                    </div>
                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Kho xử lý" })}</p>
                        <Select
                            placeholder={formatMessage({ defaultMessage: "Tất cả" })}
                            isMulti
                            isClearable
                            value={currentExportedWarehouse || {}}
                            onChange={values => {
                                let paramsWH = values?.length > 0
                                    ? _.map(values, 'value')?.join(',')
                                    : undefined;

                                onUpdateFilterParams('list_warehouse_export', paramsWH);
                            }}
                            options={optionsSmeWarehouse}
                        />
                    </div>

                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Trạng thái khiếu nại" })}</p>
                        <Select
                            placeholder={formatMessage({ defaultMessage: "Tất cả" })}
                            isMulti
                            isClearable
                            value={currentDisputeStatus || []}
                            onChange={values => {
                                let paramsDisputeStatus = values?.length > 0
                                    ? _.map(values, 'value')?.join(',')
                                    : undefined;
                                onUpdateFilterParams('list_dispute_status', paramsDisputeStatus);
                            }}
                            options={DISPUTE_STATUS_OPTIONS}
                            formatOptionLabel={(option) => <div>{option.label}</div>}
                        />
                    </div>

                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Ưu tiên khiếu nại" })}</p>
                        <Select
                            placeholder={formatMessage({ defaultMessage: "Tất cả" })}
                            isClearable
                            value={currentNearDisputeDeadlines}
                            onChange={value => {
                                onUpdateFilterParams('near_dispute_deadlines', value?.value ?? undefined);
                            }}
                            options={NEAR_DISPUTE_DEADLINES_OPTIONS}
                            formatOptionLabel={(option) => <div>{option.label}</div>}
                        />
                    </div>

                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Trạng thái thiệt hại" })}</p>
                        <Select
                            placeholder={formatMessage({ defaultMessage: "Tất cả" })}
                            isClearable
                            value={currentDamagedStatus}
                            onChange={values => {
                                onUpdateFilterParams('is_damaged', values?.value);
                            }}
                            formatOptionLabel={(option) => <div>{option.label}</div>}
                            options={DAMAGED_STATUS}
                        />
                    </div>

                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Nguyên nhân hoàn trả" })}</p>
                        <Select
                            placeholder={formatMessage({ defaultMessage: "Tất cả" })}
                            isMulti
                            isClearable
                            value={currentReasonReturn || []}
                            onChange={values => {
                                let reasonReturn = values?.length > 0 ? _.map(values, 'value')?.join(',') : undefined;
                                onUpdateFilterParams('reason_return', reasonReturn);
                            }}
                            options={optionsReasonReturn}
                            formatOptionLabel={(option) => <div>{option.label}</div>}
                            isLoading={!dataReasons && !!searchForReasons}
                        />
                    </div>
                </div>
            </div>

            <div className="form-group my-6 mx-4 d-flex justify-content-between">
                <button
                    className="btn btn-light btn-elevate mr-6"
                    style={{ width: '47%' }}
                    onClick={onRemoveFilterProducts}
                >
                    <span className="font-weight-boldest">{formatMessage({ defaultMessage: 'Xoá bộ lọc' })}</span>
                </button>
                <button
                    className={`btn btn-primary font-weight-bold`}
                    style={{ width: '47%' }}
                    onClick={onConfirmFilterProducts}
                >
                    <span className="font-weight-boldest">{formatMessage({ defaultMessage: 'Lọc' })}</span>
                </button>
            </div>
        </div>
    )
};

export default memo(OrderFilterDrawer);