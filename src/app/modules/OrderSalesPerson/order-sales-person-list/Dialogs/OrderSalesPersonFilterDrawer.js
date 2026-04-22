import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import queryString from 'querystring';
import { useHistory, useLocation } from "react-router-dom";
import Select from "react-select";
import { useQuery } from "@apollo/client";
import _ from 'lodash';
import { Checkbox } from "../../../../../_metronic/_partials/controls";
import query_coGetShippingCarrierFromListPackage from "../../../../../graphql/query_coGetShippingCarrierFromListPackage";
import query_coGetPaymentMethodFromListPackage from "../../../../../graphql/query_coGetPaymentMethodFromListPackage";
import query_coGetPaymentMethods from "../../../../../graphql/query_coGetPaymentMethods";
import { useIntl } from 'react-intl'
import { OPTIONS_TYPE_PARCEL } from "../Constant";
import { useSelector } from "react-redux";
import { OPTIONS_AFTER_SALE_TYPE, OPTION_IS_PAID } from '../../../Order/OrderUIHelpers'
import { SOURCE } from "../../../Order/source";
const OrderSalesPersonFilterDrawer = ({ isOpenDrawer, onToggleDrawer, whereCondition }) => {
    const location = useLocation();
    const history = useHistory();
    const params = queryString.parse(location.search.slice(1, 100000));
    const [filterParams, setFilterParams] = useState({});
    const { formatMessage } = useIntl()
    const user = useSelector((state) => state.auth.user);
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

    const { data: coGetShippingCarrier, refetch: refetchCoGetShippingCarrier } = useQuery(query_coGetShippingCarrierFromListPackage, {
        variables: {
            search: {
                ...(params?.is_old_order ? { is_old_package: +params?.is_old_order } : {}),
                list_person_in_charge: user?.email,
                list_source: [SOURCE.MANUAL, SOURCE.SOCIAL],
                range_time: whereCondition.range_time,
                connector_channel_code: whereCondition.connector_channel_code,
                list_store: whereCondition.list_store,
                is_connected: 1
            }
        },
        fetchPolicy: 'cache-and-network'
    });

    const { data: coGetPaymentMethod, refetch: refetchCoGetPaymentMethod } = useQuery(query_coGetPaymentMethodFromListPackage, {
        variables: {
            search: {
                ...(params?.is_old_order ? { is_old_package: +params?.is_old_order } : {}),
                list_person_in_charge: user?.email,
                list_source: [SOURCE.MANUAL, SOURCE.SOCIAL],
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

    useEffect(() => {
        refetchCoGetShippingCarrier()
        refetchCoGetPaymentMethod()
    }, [filterParams])


    useMemo(() => {
        setFilterParams({
            shipping_unit: params?.shipping_unit || undefined,
            payments: params?.payments || undefined,
            payment_methods: params?.payment_methods || undefined,
            type_parcel: params?.type_parcel || undefined,
            after_sale_type: params?.after_sale_type || undefined,
            is_paid: params?.is_paid
        })
    }, [params?.shipping_unit, params?.payments, params?.payment_methods, isOpenDrawer, params?.type_parcel, params?.is_paid]);

    const [currentShippingUnit, optionsShippingUnit] = useMemo(() => {
        let parseParamsShippingUnit = filterParams?.shipping_unit?.split('$')
        let optionsShippingUnit = coGetShippingCarrier?.coGetShippingCarrierFromListPackage?.data?.map(_ship => {
            return { label: _ship.shipping_carrier, value: _ship.shipping_carrier }
        })
        let currentShippingUnit = optionsShippingUnit?.filter(
            _option => parseParamsShippingUnit?.some(param => param == _option?.value)
        );
        return [currentShippingUnit, optionsShippingUnit]
    }, [coGetShippingCarrier, params, filterParams])

    const currentAfterSaleType = useMemo(() => {
        let parseParamsAfterSaletype = filterParams?.after_sale_type?.split('$')
        let currentAfterSaleType = OPTIONS_AFTER_SALE_TYPE?.filter(_option => parseParamsAfterSaletype?.some(param => param == _option?.value));
        return currentAfterSaleType
    }, [params, filterParams])

    const [currentPayments, optionsPayments] = useMemo(() => {
        let parseParamsPayments = filterParams?.payments?.split(',')
        let optionsPayments = coGetPaymentMethod?.coGetPaymentMethodFromListPackage?.data?.map(_payment => {
            return { label: _payment.payment_method, value: _payment.payment_method }
        })
        let currentPayments = optionsPayments?.filter(
            _option => parseParamsPayments?.some(param => param == _option?.value)
        );
        return [currentPayments, optionsPayments]
    }, [coGetPaymentMethod, params, filterParams])

    const [currentPaymentMethods, optionsPaymentMethods] = useMemo(() => {
        let parseParamsPaymentMethods = [];
        try {
            if (filterParams?.payment_methods) {
                parseParamsPaymentMethods = typeof filterParams.payment_methods === 'string' 
                    ? JSON.parse(filterParams.payment_methods) 
                    : filterParams.payment_methods;
            }
        } catch (e) {
            parseParamsPaymentMethods = [];
        }

        let _optionsPaymentMethods = coGetPaymentMethods?.coGetPaymentMethods?.map(_method => {
            return { 
                label: _method.label || _method.method_name, 
                value: `${_method.portal_id}-${_method.method_id}`,
                portal_id: _method.portal_id,
                method_id: _method.method_id
            }
        }) || [];

        let currentPaymentMethods = _optionsPaymentMethods?.filter(
            _option => parseParamsPaymentMethods?.some(param => {
                // Nếu param là string (portal_id-method_id)
                if (typeof param === 'string') {
                    return param === _option?.value;
                }
                // Nếu param là object với portal_id và method_id
                if (param?.portal_id && param?.method_id) {
                    return param.portal_id === _option?.portal_id && param.method_id === _option?.method_id;
                }
                // Nếu param có value (portal_id-method_id)
                if (param?.value) {
                    return param.value === _option?.value;
                }
                return false;
            })
        );
        return [currentPaymentMethods, _optionsPaymentMethods]
    }, [coGetPaymentMethods, params, filterParams])

    const is_paid = useMemo(() => {
        const _current = OPTION_IS_PAID.find(_ => _.value == filterParams?.is_paid)
        return _current || []
    }, [filterParams])

    const onResetFilterParams = useCallback(() => { setFilterParams({}) }, []);

    const onUpdateFilterParams = useCallback((key, value) => {
        setFilterParams(prevParams => ({ ...prevParams, [key]: value }))
    }, []);

    const onRemoveFilterProducts = useCallback(() => onResetFilterParams(), []);

    const onConfirmFilterProducts = useCallback(() => {
        let filtered = {
            ..._.omit(params, ['shipping_unit', 'payments', 'payment_methods', 'type_parcel', 'after_sale_type', 'is_paid']),
            ...filterParams,
            page: 1
        };

        // Format payment_methods từ filterParams thành format API
        if (filterParams?.payment_methods) {
            try {
                let paymentMethodsData = typeof filterParams.payment_methods === 'string' 
                    ? JSON.parse(filterParams.payment_methods) 
                    : filterParams.payment_methods;
                
                if (Array.isArray(paymentMethodsData) && paymentMethodsData.length > 0) {
                    // Format thành array of objects với portal_id và method_id
                    let formattedPaymentMethods = paymentMethodsData.map(selected => {
                        if (typeof selected === 'string') {
                            // Nếu là string dạng "portal_id-method_id", parse ra
                            const parts = selected.split('-');
                            if (parts.length === 2) {
                                return { 
                                    portal_id: parseInt(parts[0]), 
                                    method_id: parseInt(parts[1]) 
                                };
                            }
                            return null;
                        } else if (selected?.portal_id && selected?.method_id) {
                            // Nếu đã là object, giữ nguyên
                            return { portal_id: selected.portal_id, method_id: selected.method_id };
                        } else if (selected?.value) {
                            // Nếu có value (portal_id-method_id), parse ra
                            const parts = selected.value.split('-');
                            if (parts.length === 2) {
                                return { 
                                    portal_id: parseInt(parts[0]), 
                                    method_id: parseInt(parts[1]) 
                                };
                            }
                            return null;
                        }
                        return null;
                    }).filter(Boolean);

                    // Lưu vào filtered dạng JSON string cho URL
                    if (formattedPaymentMethods.length > 0) {
                        filtered.payment_methods = JSON.stringify(formattedPaymentMethods);
                    }
                }
            } catch (e) {
                console.error('Error formatting payment_methods:', e);
            }
        }

        for (const key in filtered) {
            if (filtered[key] === undefined) delete filtered[key]
        };

        history.push(`${location.pathname}?${queryString.stringify({ ...filtered })}`.replaceAll('%2C', '\,'));
        onResetFilterParams();
        onToggleDrawer();
    }, [filterParams]
    );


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

                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Phương thức thanh toán" })}</p>
                        <Select
                            placeholder={formatMessage({ defaultMessage: "Tất cả" })}
                            isMulti
                            isClearable
                            value={currentPaymentMethods}
                            onChange={values => {
                                if (values?.length > 0) {
                                    // Lưu dạng array of strings (portal_id-method_id) hoặc objects
                                    let paymentMethodsData = values.map(val => ({
                                        value: val.value, // portal_id-method_id
                                        portal_id: val.portal_id,
                                        method_id: val.method_id
                                    }));
                                    onUpdateFilterParams('payment_methods', JSON.stringify(paymentMethodsData));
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
                            className="radio-list"
                        >
                            {OPTIONS_TYPE_PARCEL?.map((_option, idx) => {
                                let parsePrintStatus = filterParams?.type_parcel?.split(',') ?? [];
                                return (
                                    <div className="mb-2" key={idx}>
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
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: 'Lý do' })}</p>
                        <Select
                            placeholder={formatMessage({ defaultMessage: "Tất cả" })}
                            isMulti
                            isClearable
                            value={currentAfterSaleType}
                            options={OPTIONS_AFTER_SALE_TYPE}
                            onChange={values => {
                                let paramAfterSaleType = values?.length > 0
                                    ? _.map(values, 'value')?.join('$')
                                    : undefined;
                                onUpdateFilterParams('after_sale_type', paramAfterSaleType);
                            }}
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

export default memo(OrderSalesPersonFilterDrawer);