import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import queryString from 'querystring';
import { useHistory, useLocation } from "react-router-dom";
import Select from "react-select";
import { useIntl } from "react-intl";
import _, { omit } from 'lodash'
import { useQuery } from "@apollo/client";
import { OPTIONS_MAP_SME, RETURN_TYPES } from "./OrderReturnStatus";
import { TAB_RETURN_STATUS } from "../return-order/utils/contants";
import { DAMAGED_STATUS, DISPUTE_STATUS_OPTIONS, NEAR_DISPUTE_DEADLINES_OPTIONS } from "./utils/contants";
import query_coGetReasonReturnOrder from "../../../../graphql/query_coGetReasonReturnOrder";
import useConditionCodeOptions from "./hooks/useConditionCodeOptions";

const OrderReturnFilterDrawer = ({ dataWarehouse, isOpenDrawer, onToggleDrawer, whereCondition }) => {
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

    let optionsProcesedWarehouse = dataWarehouse?.map(wh => {
        return { label: wh?.name, value: wh?.id }
    })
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


    useMemo(() => {
        setFilterParams({
            processed_warehouse: params?.processed_warehouse || undefined,
            list_warehouse_import: params?.list_warehouse_import || undefined,
            reasontype: params?.reasontype || undefined,
            filter_map_sme: params?.filter_map_sme || undefined,
            list_warehouse_export: params?.list_warehouse_export || undefined,
            source: params?.source || undefined,
            list_dispute_status: params?.list_dispute_status || undefined,
            is_damaged: params?.is_damaged || undefined,
            reason_return: params?.reason_return || undefined,
            near_dispute_deadlines: params?.near_dispute_deadlines || undefined,
            list_condition_code: params?.list_condition_code || undefined,
        })
    }, [params?.reasontype, params?.filter_map_sme, isOpenDrawer, params?.processed_warehouse, params?.list_warehouse_import, params?.reason_return, params?.near_dispute_deadlines, params?.list_condition_code]);

    const currenImportStatus = useMemo(() => {
        let parsImportStatus = filterParams?.processed_warehouse?.split(',');
        let _current = STATUS_WAREHOUSING?.filter(
            _option => parsImportStatus?.some(param => param == _option?.value)
        );
        return _current || []
    }, [filterParams]);

    const searchForReasons = useMemo(() => {
        if (!whereCondition) return null;
        return _.omit(whereCondition, ['list_cancel_reason']);
    }, [whereCondition]);

    const { data: dataReasons } = useQuery(query_coGetReasonReturnOrder, {
        variables: { search: searchForReasons || {} },
        fetchPolicy: 'cache-and-network',
        skip: !isOpenDrawer || !searchForReasons,
    });

    const optionsReasonReturn = useMemo(() => {
        const list = dataReasons?.coGetReasonReturnOrder?.data || [];
        return list.map((r) => ({ label: r?.reason_text || '', value: r?.reason_text || '' })).filter((o) => o.value);
    }, [dataReasons]);

    const currentReason = useMemo(() => {
        let parseReason = filterParams?.reasontype?.split(',');
        let _current = RETURN_TYPES?.filter(_option => parseReason?.some(param => param == _option?.value));

        return _current || []
    }, [filterParams]);

    const currentProcesedWarehouse = useMemo(() => {
        let parseParamsProcessWarehouse = filterParams?.list_warehouse_import?.split(',')

        let currentWh = optionsProcesedWarehouse?.filter(_option => parseParamsProcessWarehouse?.some(param => param == _option?.value));
        return currentWh || []
    }, [dataWarehouse, params, filterParams])

    const currentExportedWarehouse = useMemo(() => {
        let currentExportedWarehouse = filterParams?.list_warehouse_export?.split(',')

        let currentWh = optionsProcesedWarehouse?.filter(_option => currentExportedWarehouse?.some(param => param == _option?.value));
        return currentWh || []
    }, [dataWarehouse, params, filterParams])


    const currentSource = useMemo(() => {
        return TAB_RETURN_STATUS?.find(item => item?.value == filterParams?.source) || null
    }, [filterParams])

    const [currentFilterMapSme] = useMemo(() => {
        let current = filterParams?.filter_map_sme
        let _current = OPTIONS_MAP_SME?.find(_option => current == _option?.value)

        return [_current || [], OPTIONS_MAP_SME]
    }, [params, filterParams])

    const currentDisputeStatus = useMemo(() => {
        const raw = filterParams?.list_dispute_status;
        if (raw === undefined || raw === null) return [];
        const parts = raw.split(',').map(s => s?.trim()).filter(Boolean);
        return (DISPUTE_STATUS_OPTIONS || []).filter(opt => parts.includes(opt?.value)) || [];
    }, [filterParams])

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
    }, [filterParams])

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
    }, [nearDisputeDeadlinesParam]);

    const currentConditionCodes = useMemo(() => {
        const parseCodes = filterParams?.list_condition_code?.split(',')?.map((s) => s?.trim()).filter(Boolean);
        if (!parseCodes?.length) return [];
        return (conditionCodeOptions || []).filter((_option) => parseCodes?.some((param) => param == _option?.value));
    }, [filterParams?.list_condition_code, conditionCodeOptions]);

    const onResetFilterParams = useCallback(() => { setFilterParams({}) }, []);

    const onUpdateFilterParams = useCallback((key, value) => {
        setFilterParams(prevParams => ({ ...prevParams, [key]: value }))
    }, []);

    const onRemoveFilterProducts = useCallback(() => onResetFilterParams(), []);

    const onConfirmFilterProducts = useCallback(() => {
        let filtered = {
            ...omit(params, ['reasontype', 'filter_map_sme', 'processed_warehouse', 'list_warehouse_import', 'list_warehouse_export', 'source', 'list_dispute_status', 'is_damaged', 'reason_return', 'near_dispute_deadlines', 'list_condition_code']),
            ...filterParams,
            page: 1
        };

        for (const key in filtered) {
            if (filtered[key] === undefined) delete filtered[key]
        };

        history.push(`${location.pathname}?${queryString.stringify({ ...filtered })}`.replaceAll('%2C', '\,'));
        onResetFilterParams();
        onToggleDrawer();
    }, [filterParams]);

    return (
        <div className="drawer-filter-wrapper d-flex flex-column justify-content-between">
            <div className="d-flex flex-column">
                <div className="drawer-filter-header d-flex align-items-center">
                    <div className="d-flex align-items-center justify-content-between px-4 flex-grow-1">
                        <p className="drawer-filter-title font-weight-bold mb-0">{formatMessage({ defaultMessage: 'Lọc nâng cao' })}</p>
                        <span onClick={onToggleDrawer}><i className="drawer-filter-icon fas fa-times icon-md ml-6"></i></span>
                    </div>
                </div>

                <div style={{ overflow: 'scroll', overflowX: 'hidden', height: '84vh' }}>
                  

                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Lỗi do" })}</p>
                        <Select
                            placeholder={formatMessage({ defaultMessage: "Tất cả" })}
                            isMulti
                            isClearable
                            value={currentReason || {}}
                            onChange={values => {
                                let paramsReasontype = values?.length > 0
                                    ? _.map(values, 'value')?.join(',')
                                    : undefined;

                                onUpdateFilterParams('reasontype', paramsReasontype);
                            }}
                            options={RETURN_TYPES}
                        />
                    </div>

                      <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: 'Trạng thái nhập kho' })}</p>
                        <Select
                            name="processed_warehouse"
                            placeholder={formatMessage({ defaultMessage: "Tất cả" })}
                            isClearable
                            isMulti
                            value={currenImportStatus}
                            onChange={values => {
                                let importType = values?.length > 0
                                    ? _.map(values, 'value')?.join(',')
                                    : undefined;

                                onUpdateFilterParams('processed_warehouse', importType);
                            }}
                            formatOptionLabel={(option) => {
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
                            value={currentConditionCodes || []}
                            onChange={values => {
                                let conditionCodes = values?.length > 0
                                    ? _.map(values, 'value')?.join(',')
                                    : undefined;
                                onUpdateFilterParams('list_condition_code', conditionCodes);
                            }}
                            options={conditionCodeOptions}
                            isLoading={loadingConditionCodeOptions}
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

                  

                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Trạng thái liên kết hàng hoá kho" })}</p>
                        <Select
                            placeholder={formatMessage({ defaultMessage: 'Tất cả' })}
                            isClearable
                            value={currentFilterMapSme || {}}
                            onChange={values => {
                                onUpdateFilterParams('filter_map_sme', values?.value);
                            }}
                            formatOptionLabel={(option, labelMeta) => {
                                return <div> {option.label}</div>
                            }}
                            options={OPTIONS_MAP_SME}
                        />
                    </div>

                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Kho nhập hàng" })}</p>
                        <Select
                            placeholder={formatMessage({ defaultMessage: "Tất cả" })}
                            isMulti
                            isClearable
                            value={currentProcesedWarehouse || {}}
                            onChange={values => {
                                let paramsWH = values?.length > 0
                                    ? _.map(values, 'value')?.join(',')
                                    : undefined;

                                onUpdateFilterParams('list_warehouse_import', paramsWH);
                            }}
                            options={optionsProcesedWarehouse}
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
                            options={optionsProcesedWarehouse}
                        />
                    </div>
                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Đơn hoàn" })}</p>
                        <Select
                            placeholder={formatMessage({ defaultMessage: "Tất cả" })}
                            isClearable
                            value={currentSource}
                            onChange={values => {
                                onUpdateFilterParams('source', values?.value);
                            }}
                            options={TAB_RETURN_STATUS}
                        />
                    </div>

                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Trạng thái khiếu nại" })}</p>
                        <Select
                            placeholder={formatMessage({ defaultMessage: "Tất cả" })}
                            isMulti
                            isClearable
                            value={currentDisputeStatus || {}}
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
                            options={DAMAGED_STATUS}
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

export default memo(OrderReturnFilterDrawer);