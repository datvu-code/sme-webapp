import { useQuery } from "@apollo/client";
import _ from 'lodash';
import queryString from 'querystring';
import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import { useIntl } from 'react-intl';
import { useHistory, useLocation } from "react-router-dom";
import Select from "react-select";
import { Checkbox } from "../../../../../_metronic/_partials/controls";
import query_coGetPaymentMethodFromListPackage from "../../../../../graphql/query_coGetPaymentMethodFromListPackage";
import query_coGetPaymentMethods from "../../../../../graphql/query_coGetPaymentMethods";
import query_coGetShippingCarrierFromListPackage from "../../../../../graphql/query_coGetShippingCarrierFromListPackage";
import {
    OPTIONS_MAP_SME,
    OPTIONS_ORDER,
    OPTIONS_ORDER_TYPE,
    OPTIONS_PRINT_STATUS,
    OPTIONS_PROCESSING_DEADLINE,
    OPTIONS_SESSION_HANDOVER,
    OPTIONS_SESSION_PICKUP,
    OPTIONS_TYPE_PARCEL,
    OPTION_IS_PAID
} from "../../OrderUIHelpers";
import { SOURCE } from "../../source";

const OrderFilterDrawer = ({ isOpenDrawer, onToggleDrawer, whereCondition, dataTags, optionSubUsers = [], loadingSubUser = false }) => {
    const location = useLocation();
    const history = useHistory();
    const params = queryString.parse(location.search.slice(1, 100000));
    const tabManual = params?.list_source == SOURCE.MANUAL;
    const [filterParams, setFilterParams] = useState({});
    const { formatMessage } = useIntl()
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

    const { data: coGetShippingCarrier } = useQuery(query_coGetShippingCarrierFromListPackage, {
        variables: {
            search: {
                ...(tabManual ? { list_source: [SOURCE.MANUAL, SOURCE.SOCIAL] } : {}),
                range_time: whereCondition.range_time,
                connector_channel_code: whereCondition.connector_channel_code,
                list_store: whereCondition.list_store,
                is_connected: 1
            }
        },
        fetchPolicy: 'cache-and-network'
    });

    const { data: coGetPaymentMethod } = useQuery(query_coGetPaymentMethodFromListPackage, {
        variables: {
            search: {
                ...(tabManual ? { list_source: [SOURCE.MANUAL, SOURCE.SOCIAL] } : {}),
                range_time: whereCondition.range_time,
                connector_channel_code: whereCondition.connector_channel_code,
                list_store: whereCondition.list_store,
                is_connected: 1
            }
        },
        fetchPolicy: 'cache-and-network'
    });

    const { data: coGetPaymentMethods } = useQuery(query_coGetPaymentMethods, {
        fetchPolicy: 'cache-and-network'
    });

    // const { data: dataTags } = useQuery(query_scGetTags)

    useMemo(() => {
        setFilterParams({
            stores: params?.stores || undefined,
            shipping_unit: params?.shipping_unit || undefined,
            payments: params?.payments || undefined,
            payment_methods: params?.payment_methods || undefined,
            in_session_pickup: params?.in_session_pickup || undefined,
            is_shipping: params?.is_shipping || undefined,
            type_parcel: params?.type_parcel || undefined,
            print_status: params?.print_status || undefined,
            filter_map_sme: params?.filter_map_sme || undefined,
            list_source: params?.list_source || undefined,
            deadline_status: params?.deadline_status || undefined,
            after_sale_type: params?.after_sale_type || undefined,
            order_type: !!params?.order_type || params?.order_type == 0 ? params?.order_type : undefined,
            filter_order_type: !!params?.filter_order_type || params?.filter_order_type == 0 ? params?.filter_order_type : undefined,
            is_paid: params?.is_paid,
            tags: params?.tags || undefined,
            rts_sla_expired: params?.rts_sla_expired || undefined,
            list_sales_person: params?.list_sales_person || undefined,
        })
    }, [
        params?.stores, params?.shipping_unit, params?.in_session_pickup, params?.is_shipping,
        params?.payments, params?.payment_methods, isOpenDrawer, params?.type_parcel,
        params?.print_status, params?.filter_map_sme, params?.list_source, params?.deadline_status, params?.order_type,
        params?.is_paid, params?.tags, params?.rts_sla_expired, params?.list_sales_person
    ]);

    const [currentShippingUnit, optionsShippingUnit] = useMemo(() => {
        let parseParamsShippingUnit = filterParams?.shipping_unit?.split('$')
        let _optionsShippingUnit = coGetShippingCarrier?.coGetShippingCarrierFromListPackage?.data?.map(_ship => {
            return { label: _ship.shipping_carrier, value: _ship.shipping_carrier }
        })
        let currentShippingUnit = _optionsShippingUnit?.filter(
            _option => parseParamsShippingUnit?.some(param => param == _option?.value)
        );
        return [currentShippingUnit, _optionsShippingUnit]
    }, [coGetShippingCarrier, params, filterParams])

    const [currentAfterSaleType, optionsAfterSaleType] = useMemo(() => {
        let parseParamsAfterSaletype = filterParams?.after_sale_type?.split('$')
        let optionsAfterSaleType = [{ label: 'Đơn mới', value: 0 }, { label: 'Gửi bù hàng', value: 1 }, { label: 'Đổi hàng lỗi', value: 2 }, { label: 'Đổi sản phẩm ', value: 3 },]
        let currentAfterSaleType = optionsAfterSaleType?.filter(_option => parseParamsAfterSaletype?.some(param => param == _option?.value));
        return [currentAfterSaleType, optionsAfterSaleType]
    }, [params, filterParams])

    const [currentPayments, optionsPayments] = useMemo(() => {
        let parseParamsPayments = filterParams?.payments?.split(',')
        let _optionsPayments = coGetPaymentMethod?.coGetPaymentMethodFromListPackage?.data?.map(_payment => {
            return { label: _payment.payment_method, value: _payment.payment_method }
        })
        let currentPayments = _optionsPayments?.filter(
            _option => parseParamsPayments?.some(param => param == _option?.value)
        );
        return [currentPayments, _optionsPayments]
    }, [coGetPaymentMethod, params, filterParams])

    const [currentPaymentMethods, optionsPaymentMethods] = useMemo(() => {
        let parseParamsPaymentMethods = filterParams?.payment_methods?.split(',');
        
        let _optionsPaymentMethods = coGetPaymentMethods?.coGetPaymentMethods?.map(_method => {
            return { 
                label: _method.label || _method.method_name, 
                value: `${_method.portal_id}-${_method.method_id}`,
                portal_id: _method.portal_id,
                method_id: _method.method_id
            }
        }) || [];

        let currentPaymentMethods = _optionsPaymentMethods?.filter(
            _option => parseParamsPaymentMethods?.some(param => param == _option?.value)
        );
        return [currentPaymentMethods, _optionsPaymentMethods]
    }, [coGetPaymentMethods, params, filterParams])

    const [currentTags, tags] = useMemo(() => {
        let _tags = filterParams?.tags?.split(',')
        let _optionTags = dataTags?.scGetTags?.map(_tag => {
            return { label: _tag.name, value: _tag.id }
        })
        let currentTags = _optionTags?.filter(
            _option => _tags?.some(param => param == _option?.value)
        );
        return [currentTags, _optionTags]
    }, [dataTags, params, filterParams])

    const [currentSalesPersons, optionsSalesPersons] = useMemo(() => {
        let _salesPersons = filterParams?.list_sales_person?.split(',')
        let currentSalesPersons = optionSubUsers?.filter(
            _option => _salesPersons?.some(param => param == _option?.value)
        );
        return [currentSalesPersons, optionSubUsers]
    }, [optionSubUsers, filterParams])

    const onResetFilterParams = useCallback(() => {
        setFilterParams({})
    }, []);

    const onUpdateFilterParams = useCallback((key, value) => {
        setFilterParams(prevParams => ({
            ...prevParams,
            [key]: value
        }))
    }, []);

    const onRemoveFilterProducts = useCallback(() => {
        onResetFilterParams();
    }, []);

    const onConfirmFilterProducts = useCallback(() => {
        let filtered = {
            ..._.omit(params, ['stores', 'shipping_unit', 'payments', 'payment_methods', 'type_parcel', 'print_status', 'after_sale_type', 'deadline_status', 'order_type', 'is_shipping', 'filter_order_type', 'is_paid', 'tags', 'rts_sla_expired', 'list_sales_person']),
            ...filterParams,
            page: 1
        };

        // payment_methods đã là comma-separated string (portal_id-method_id), giữ nguyên

        for (const key in filtered) {
            if (filtered[key] === undefined) delete filtered[key]
        };

        history.push(`${location.pathname}?${queryString.stringify({
            ...filtered
        })}`.replaceAll('%2C', '\,'));
        onResetFilterParams();
        onToggleDrawer();
    }, [filterParams, optionsPaymentMethods]);

    const currentPrintStatus = useMemo(() => {
        let parsePrintStatus = filterParams?.print_status?.split(',');
        let _current = OPTIONS_PRINT_STATUS?.filter(
            _option => parsePrintStatus?.some(param => param == _option?.value)
        );

        return _current || []
    }, [filterParams]);

    const currentOrderType = useMemo(
        () => {
            let orderType = filterParams?.order_type;
            let _current = OPTIONS_ORDER?.filter(
                _option => orderType == _option?.value
            );

            return _current || []
        }, [filterParams]
    );

    const is_paid = useMemo(() => {
        const _current = OPTION_IS_PAID.find(_ => _.value == filterParams?.is_paid)
        return _current || []
    }, [filterParams])

    const filter_order_type = useMemo(
        () => {
            let filter_order_type = filterParams?.filter_order_type;
            let _current = OPTIONS_ORDER_TYPE?.filter(
                _option => filter_order_type == _option?.value
            );
            return _current || []
        }, [filterParams]
    );

    const currentFilterMapSme = useMemo(() => {
        let _current = OPTIONS_MAP_SME?.find(_option => filterParams?.filter_map_sme == _option?.value);

        return _current || []
    }, [filterParams]);

    const currentDeadlineStatus = useMemo(() => {
        let _current = OPTIONS_PROCESSING_DEADLINE?.find(_option => filterParams?.deadline_status == _option?.value);

        return _current || []
    }, [filterParams]);

    const currentDeadlineStatusRtsSlaTime = useMemo(() => {
        let _current = OPTIONS_PROCESSING_DEADLINE?.find(_option => filterParams?.rts_sla_expired == _option?.value);

        return _current || []
    }, [filterParams]);

    const currentSessionPick = useMemo(() => {
        let _current = OPTIONS_SESSION_PICKUP?.find(_option => filterParams?.in_session_pickup == _option?.value);

        return _current || []
    }, [filterParams]);

    const currentSessionHandover = useMemo(() => {
        let _current = OPTIONS_SESSION_HANDOVER?.find(_optioin => filterParams?.is_shipping == _optioin?.value);
        return _current || []
    }, [filterParams])

    return (
        <div className="drawer-filter-wrapper d-flex flex-column justify-content-between">
            <div className="d-flex flex-column">
                <div className="drawer-filter-header d-flex align-items-center">
                    <div className="d-flex align-items-center justify-content-between px-4 flex-grow-1">
                        <p className="drawer-filter-title font-weight-bold mb-0">{formatMessage({ defaultMessage: 'Lọc đơn hàng nâng cao' })}</p>
                        <span onClick={onToggleDrawer}><i className="drawer-filter-icon fas fa-times icon-md ml-6"></i></span>
                    </div>
                </div>

                <div style={{ overflow: 'scroll', overflowX: 'hidden', height: '84vh' }}>
                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Loại đơn" })}</p>
                        <Select
                            placeholder={formatMessage({ defaultMessage: 'Tất cả' })}
                            value={filter_order_type}
                            onChange={values => {
                                onUpdateFilterParams('filter_order_type', values?.value);
                            }}
                            formatOptionLabel={(option, labelMeta) => {
                                return <div>{option.label}</div>
                            }}
                            options={OPTIONS_ORDER_TYPE}
                        />
                    </div>
                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: 'Đơn vị vận chuyển' })}</p>
                        <Select
                            placeholder={formatMessage({ defaultMessage: "Tất cả" })}
                            isMulti
                            isClearable
                            value={currentShippingUnit}
                            options={optionsShippingUnit}
                            onChange={values => {
                                let paramShippingUnit = values?.length > 0
                                    ? _.map(values, 'value')?.join('$')
                                    : undefined;
                                onUpdateFilterParams('shipping_unit', paramShippingUnit);
                            }}
                        />
                    </div>
                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Trạng thái thanh toán" })}</p>
                        <Select
                            placeholder={formatMessage({ defaultMessage: "Tất cả" })}
                            isClearable
                            value={is_paid}
                            onChange={value => {
                                onUpdateFilterParams('is_paid', value?.value);
                            }}
                            options={OPTION_IS_PAID}
                        />
                    </div>
                    {!tabManual && <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Phương thức thanh toán sàn" })}</p>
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
                    </div>}
                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Phương thức thanh toán" })}</p>
                        <Select
                            placeholder={formatMessage({ defaultMessage: "Tất cả" })}
                            isMulti
                            isClearable
                            value={currentPaymentMethods}
                            onChange={values => {
                                if (values?.length > 0) {
                                    // Lưu value (portal_id-method_id) như payments (comma-separated)
                                    let paramsPaymentMethods = _.map(values, 'value')?.join(',');
                                    onUpdateFilterParams('payment_methods', paramsPaymentMethods);
                                } else {
                                    onUpdateFilterParams('payment_methods', undefined);
                                }
                            }}
                            options={optionsPaymentMethods}
                        />
                    </div>

                    <div className="drawer-filter-item p-4">
                        <p className="mb-4 font-weight-bold">{formatMessage({ defaultMessage: "Loại kiện hàng" })}</p>
                        <div
                            className="row"
                        >
                            {OPTIONS_TYPE_PARCEL?.map(_option => {
                                let parsePrintStatus = filterParams?.type_parcel?.split(',') ?? [];
                                return (
                                    <div className="mb-2 col-6 pr-0" key={_option?.value}>
                                        <Checkbox
                                            inputProps={{
                                                'aria-label': 'checkbox'
                                            }}
                                            title={_option.label}
                                            isSelected={parsePrintStatus?.find(element => element == _option.value) ? true : false}
                                            onChange={(e) => {
                                                if (parsePrintStatus?.find(element => element == _option.value)) {
                                                    onUpdateFilterParams('type_parcel', parsePrintStatus.filter(_value => _value != _option.value).join())
                                                } else {
                                                    onUpdateFilterParams('type_parcel', parsePrintStatus.concat([_option.value]).join())
                                                }
                                            }}
                                        />
                                    </div>
                                )
                            })}
                        </div>
                    </div>

                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Tag" })}</p>
                        <Select
                            placeholder={formatMessage({ defaultMessage: "Tất cả" })}
                            isMulti
                            isClearable
                            value={currentTags}
                            onChange={values => {
                                let tag = values?.length > 0
                                    ? _.map(values, 'value')?.join(',')
                                    : undefined;

                                onUpdateFilterParams('tags', tag);
                            }}
                            options={tags}
                        />
                    </div>
                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Trạng thái in" })}</p>
                        <Select
                            placeholder={formatMessage({ defaultMessage: 'Tất cả' })}
                            isClearable
                            isMulti
                            value={currentPrintStatus}
                            onChange={values => {
                                let paramsPrintStatus = values?.length > 0
                                    ? _.map(values, 'value')?.join(',')
                                    : undefined;

                                onUpdateFilterParams('print_status', paramsPrintStatus);
                            }}
                            formatOptionLabel={(option, labelMeta) => {
                                return <div> {option.label}</div>
                            }}
                            options={OPTIONS_PRINT_STATUS}
                        />
                    </div>

                    {!tabManual && <div className="drawer-filter-item p-4">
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
                    </div>}

                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: 'Lý do' })}</p>
                        <Select
                            placeholder={formatMessage({ defaultMessage: "Tất cả" })}
                            isMulti
                            isClearable
                            value={currentAfterSaleType}
                            options={optionsAfterSaleType}
                            onChange={values => {
                                let paramAfterSaleType = values?.length > 0
                                    ? _.map(values, 'value')?.join('$')
                                    : undefined;
                                onUpdateFilterParams('after_sale_type', paramAfterSaleType);
                            }}
                        />
                    </div>

                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Xử lý theo danh sách" })}</p>
                        <Select
                            placeholder={formatMessage({ defaultMessage: 'Chọn' })}
                            isClearable
                            value={currentSessionPick}
                            onChange={value => {
                                onUpdateFilterParams('in_session_pickup', value?.value || undefined);
                            }}
                            formatOptionLabel={(option, labelMeta) => {
                                return <div> {option.label}</div>
                            }}
                            options={OPTIONS_SESSION_PICKUP}
                        />
                    </div>

                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Xử lý theo phiên bàn giao" })}</p>
                        <Select
                            placeholder={formatMessage({ defaultMessage: 'Chọn' })}
                            isClearable
                            value={currentSessionHandover}
                            onChange={value => {
                                onUpdateFilterParams('is_shipping', value?.value || undefined);
                            }}
                            formatOptionLabel={(option, labelMeta) => {
                                return <div> {option.label}</div>
                            }}
                            options={OPTIONS_SESSION_HANDOVER}
                        />
                    </div>

                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Hạn bàn giao" })}</p>
                        <Select
                            placeholder={formatMessage({ defaultMessage: 'Chọn' })}
                            isClearable
                            value={currentDeadlineStatus}
                            onChange={value => {
                                onUpdateFilterParams('deadline_status', value?.value || undefined);
                            }}
                            formatOptionLabel={(option, labelMeta) => {
                                return <div> {option.label}</div>
                            }}
                            options={OPTIONS_PROCESSING_DEADLINE}
                        />
                    </div>
                    {!tabManual && <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Hạn CBH" })}</p>
                        <Select
                            placeholder={formatMessage({ defaultMessage: 'Chọn' })}
                            isClearable
                            value={currentDeadlineStatusRtsSlaTime}
                            onChange={value => {
                                onUpdateFilterParams('rts_sla_expired', value?.value || undefined);
                            }}
                            formatOptionLabel={(option, labelMeta) => {
                                return <div> {option.label}</div>
                            }}
                            options={OPTIONS_PROCESSING_DEADLINE}
                        />
                    </div>}
                    {!tabManual && <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Loại đơn hàng" })}</p>
                        <Select
                            placeholder={formatMessage({ defaultMessage: 'Tất cả' })}
                            value={currentOrderType}
                            onChange={values => {
                                onUpdateFilterParams('order_type', values?.value);
                            }}
                            formatOptionLabel={(option, labelMeta) => {
                                return <div>{option.label}</div>
                            }}
                            options={OPTIONS_ORDER}
                        />
                    </div>}
                    {tabManual && <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Tài khoản phụ" })}</p>
                        <Select
                            placeholder={formatMessage({ defaultMessage: "Tất cả" })}
                            isMulti
                            isClearable
                            isLoading={loadingSubUser}
                            value={currentSalesPersons}
                            onChange={values => {
                                let salesPersons = values?.length > 0
                                    ? _.map(values, 'value')?.join(',')
                                    : undefined;

                                onUpdateFilterParams('list_sales_person', salesPersons);
                            }}
                            options={optionsSalesPersons}
                        />
                    </div>}
                </div>
            </div>

            <div className="form-group mb-6 mt-2 mx-4 d-flex justify-content-between">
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