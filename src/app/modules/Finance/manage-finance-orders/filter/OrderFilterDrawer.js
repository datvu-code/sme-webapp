import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import queryString from 'querystring';
import { useHistory, useLocation } from "react-router-dom";
import Select from "react-select";
import { useQuery } from "@apollo/client";
import _ from 'lodash';
import query_getListFinanceOrderPaymentMethod from "../../../../../graphql/query_getListFinanceOrderPaymentMethod";
import query_prvListProviderConnected from "../../../../../graphql/query_prvListProviderConnected";
import { useIntl } from 'react-intl'
import { OPTIONS_SOURCE_ORDER, OPTIONS_ORDER, PRICE_IN_ORDER_OPTION, ORDER_STATUS_TYPE, RETURN_CANCEL_TYPE, ERP_STATUS, RETURN_TYPE, PRICE_TYPE } from "../../../Order/OrderUIHelpers";
import { INVOICE_ERROR_OPTIONS, RETURN_INVOICE_TYPE, SALE_DOCUMENT_STATUS, ORDER_KOL_TYPE } from "../constants";

const OrderFilterDrawer = ({ STATUS_ORDER_FIlTER_DRAWER,
    CAPITAL_PRICE_STATUS,
    isOpenDrawer,
    onToggleDrawer,
    OPTIONS_WAREHOUSE_STATUS,
    OPTIONS_VERIFY_STATUS,
    dataStore, whereCondition }) => {
    const location = useLocation();
    const history = useHistory();
    const params = queryString.parse(location.search.slice(1, 100000));
    const [filterParams, setFilterParams] = useState({});
    const { formatMessage } = useIntl()

    const { data: dataProviderConnected, loading: loadingProvider } = useQuery(query_prvListProviderConnected, {
        fetchPolicy: 'cache-and-network',
        variables: {
            category_code: 'sme_erp'
        }
    });

    const ERP_PROVIDERS = useMemo(() => {
    const providers = dataProviderConnected?.prvListProviderConnected?.data;
    if (!providers) return [];

    return providers.map(provider => ({
        label: provider?.provider_name,
        value: provider?.id
    }));
    }, [dataProviderConnected]);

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


    const { data: coGetFinancePaymentMethod, refetch: refetchFinancePaymentMethod } = useQuery(query_getListFinanceOrderPaymentMethod, {
        variables: {
            ...whereCondition
        },
        fetchPolicy: 'cache-and-network'
    });

    useEffect(() => {
        refetchFinancePaymentMethod()
    }, [filterParams])

    useMemo(
        () => {
            setFilterParams({
                capital_price_status: params?.capital_price_status || undefined,
                payments: params?.payments || undefined,
                warehouse_status: params?.warehouse_status || undefined,
                verify_status: params?.verify_status || undefined,
                order_status: params?.order_status || undefined,
                list_source: params?.list_source || undefined,
                erp_status: params?.erp_status || undefined,
                erp_provider_connected_id: params?.erp_provider_connected_id || undefined,
                order_type: !!params?.order_type || params?.order_type == 0 ? params?.order_type : undefined,
                return_type: !!params?.return_type || params?.return_type == 0 ? params?.return_type : undefined,
                price_type: !!params?.price_type || params?.price_type == 0 ? params?.price_type : undefined,
                is_lower_cost_price: !!params?.is_lower_cost_price || params?.is_lower_cost_price == 0 ? params?.is_lower_cost_price : undefined,
                return_cancel_type: params?.return_cancel_type || undefined,
                invoice_status_return_orders: params?.invoice_status_return_orders || undefined,
                sale_document_origin_status: params?.sale_document_origin_status || undefined,
                is_kol: !!params?.is_kol || params?.is_kol == 0 ? params?.is_kol : undefined,
                is_invoice_error: !!params?.is_invoice_error || params?.is_invoice_error == 0 ? params?.is_invoice_error : undefined,
            })
        }, [params?.is_invoice_error, params?.isKol, params?.sale_document_origin_status, params?.invoice_status_return_orders, params?.erp_provider_connected_id, params?.price_type, params?.return_type, params?.order_status, params?.list_source, params?.erp_status, params?.warehouse_status, params?.verify_status, params?.payments, params?.capital_price_status, isOpenDrawer, params?.order_type, params?.is_lower_cost_price, params?.return_cancel_type]
    );

    const [currentPayments, optionsPayments] = useMemo(() => {

        let parseParamsPayments = filterParams?.payments
        let optionsPayments = coGetFinancePaymentMethod?.getListFinanceOrderPaymentMethod?.data?.flatMap(_payment => {
            return !!_payment?.payment_method ? { label: _payment?.payment_method, value: _payment?.payment_method } : []
        })
        let currentPayments = optionsPayments?.find(_option => parseParamsPayments == _option?.value)
        return [currentPayments, optionsPayments]
    }, [coGetFinancePaymentMethod, params, filterParams])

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
                ..._.omit(params, ['capital_price_status', 'warehouse_status', 'payments', 'order_status', 'list_source', 'order_type', 'erp_status']),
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

    const currentWarehouseStatus = useMemo(
        () => {
            let parseWarehouseStatus = filterParams?.warehouse_status
            let _current = OPTIONS_WAREHOUSE_STATUS?.find(_option => parseWarehouseStatus == _option?.value)

            return _current || []
        }, [filterParams]
    );
    const currentVerifyStatus = useMemo(
        () => {
            let parseVerifyStatus = filterParams?.verify_status
            let _current = OPTIONS_VERIFY_STATUS?.find(_option => parseVerifyStatus == _option?.value)

            return _current || []
        }, [filterParams]
    );

    const currentOrderType = useMemo(
        () => {
            let orderType = filterParams?.order_type
            let _current = OPTIONS_ORDER?.find(_option => orderType == _option?.value)

            return _current || []
        }, [filterParams]
    );

    const currentReturnCancelType = useMemo(
        () => {
            let returnCancelType = filterParams?.return_cancel_type
            let _current = RETURN_CANCEL_TYPE?.find(_option => returnCancelType == _option?.value)

            return _current || []
        }, [filterParams]
    );

    const currentReturnInvoiceType = useMemo(() => {
        if (!RETURN_INVOICE_TYPE?.length) return [];
        const parseInvoiceType = filterParams?.invoice_status_return_orders?.split(',') || [];
        return RETURN_INVOICE_TYPE.filter(opt => parseInvoiceType.includes(String(opt.value)));
    }, [filterParams, RETURN_INVOICE_TYPE]);

    const currentReturnType = useMemo(
        () => {
            let returnType = filterParams?.return_type
            let _current = RETURN_TYPE?.find(_option => returnType == _option?.value)

            return _current || []
        }, [filterParams]
    );

    const currentSaleDocumentStatus = useMemo(
        () => {
            let saleDocumentStatus = filterParams?.sale_document_origin_status
            let _current = SALE_DOCUMENT_STATUS?.find(_option => saleDocumentStatus == _option?.value)

            return _current || []
        }, [filterParams]
    );
    const currentHasPriceType = useMemo(
        () => {
            let priceType = filterParams?.price_type
            let _current = PRICE_TYPE?.find(_option => priceType == _option?.value)

            return _current || []
        }, [filterParams]
    );
    const currentPriceType = useMemo(
        () => {
            let priceType = filterParams?.is_lower_cost_price
            let _current = PRICE_IN_ORDER_OPTION?.find(_option => priceType == _option?.value)

            return _current || []
        }, [filterParams]
    );

    const currentOrderStatus = useMemo(
        () => {
            let parseOrderStatus = filterParams?.order_status
            let _current = STATUS_ORDER_FIlTER_DRAWER?.find(_option => parseOrderStatus == _option?.value)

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

    const currentErpStatus = useMemo(
        () => {
            let parseErpStatus = filterParams?.erp_status?.split(',');
            let _current = ERP_STATUS?.filter(
                _option => parseErpStatus?.some(param => param == _option?.value)
            );

            return _current || []
        }, [filterParams]
    );

    const currentErpProvider = useMemo(() => {
        if (!ERP_PROVIDERS?.length) return [];
        const parseErpProvider = filterParams?.erp_provider_connected_id?.split(',') || [];
        return ERP_PROVIDERS.filter(opt => parseErpProvider.includes(String(opt.value)));
    }, [filterParams, ERP_PROVIDERS]);

    const currentCapitalPriceStatus = useMemo(
        () => {
            let parseCapitalStatus = filterParams?.capital_price_status
            let _current = CAPITAL_PRICE_STATUS?.find(_option => parseCapitalStatus == _option?.value)

            return _current || []
        }, [filterParams])

    const currentOrderKolType = useMemo(() => {
        let isKol = filterParams?.is_kol;
        let _current = ORDER_KOL_TYPE.find(
            _option => isKol == _option?.value
        );
        return _current || [];
    }, [filterParams]);

    const currentInvoiceError = useMemo(() => {
        let is_invoice_error = filterParams?.is_invoice_error;
        let _current = INVOICE_ERROR_OPTIONS.find(
            _option => is_invoice_error == _option?.value
        );
        return _current || [];
    }, [filterParams]);

    return (
        <div className="drawer-filter-wrapper d-flex flex-column justify-content-between">
            <div className="d-flex flex-column">
                <div className="drawer-filter-header d-flex align-items-center">
                    <div className="d-flex align-items-center justify-content-between px-4 flex-grow-1">
                        <p className="drawer-filter-title font-weight-bold mb-0">{formatMessage({ defaultMessage: 'Lọc đơn hàng nâng cao' })}</p>
                        <span onClick={onToggleDrawer}><i className="drawer-filter-icon fas fa-times icon-md ml-6"></i></span>
                    </div>
                </div>

                <div style={{ overflow: 'scroll', overflowX: 'hidden', height: '80vh' }}>



                    {/* <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Giá vốn" })}</p>
                        <Select
                            placeholder={formatMessage({ defaultMessage: 'Tất cả' })}
                            isClearable
                            value={currentCapitalPriceStatus}
                            onChange={values => {
                                onUpdateFilterParams('capital_price_status', values?.value);
                            }}
                            formatOptionLabel={(option, labelMeta) => {
                                return <div> {option.label}</div>
                            }}
                            options={CAPITAL_PRICE_STATUS}
                        />
                    </div> */}
                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Giá vốn trong đơn" })}</p>                        
                        <Select
                            placeholder={formatMessage({ defaultMessage: 'Tất cả' })}
                            value={currentPriceType}
                            onChange={values => {
                                onUpdateFilterParams('is_lower_cost_price', values?.value);
                            }}
                            formatOptionLabel={(option, labelMeta) => {
                                return <div>{option.label}</div>
                            }}
                            options={PRICE_IN_ORDER_OPTION}
                        />
                    </div>

                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Hình thức thanh toán" })}</p>
                        <Select
                            placeholder={formatMessage({ defaultMessage: "Tất cả" })}
                            isClearable
                            value={currentPayments || []}
                            onChange={values => {
                                onUpdateFilterParams('payments', values?.value);
                            }}
                            formatOptionLabel={(option, labelMeta) => {
                                return <div> {option.label}</div>
                            }}
                            options={optionsPayments}
                        />
                    </div>
                    {params?.tab !== 2 ? (
                        <div className="drawer-filter-item p-4">
                            <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Trạng thái đơn" })}</p>
                            <Select
                                placeholder={formatMessage({ defaultMessage: 'Tất cả' })}
                                isClearable
                                value={currentOrderStatus}
                                onChange={values => {
                                    onUpdateFilterParams('order_status', values?.value);
                                }}
                                formatOptionLabel={(option, labelMeta) => {
                                    return <div> {option.label}</div>
                                }}
                                options={STATUS_ORDER_FIlTER_DRAWER}
                            />
                        </div>
                    ) : null}

                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Tình trạng kho" })}</p>
                        <Select
                            placeholder={formatMessage({ defaultMessage: 'Tất cả' })}
                            isClearable
                            value={currentWarehouseStatus}
                            onChange={values => {
                                onUpdateFilterParams('warehouse_status', values?.value);
                            }}
                            formatOptionLabel={(option, labelMeta) => {
                                return <div> {option.label}</div>
                            }}
                            options={OPTIONS_WAREHOUSE_STATUS}
                        />
                    </div>
                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Trạng thái đối soát" })}</p>
                        <Select
                            placeholder={formatMessage({ defaultMessage: 'Tất cả' })}
                            isClearable
                            value={currentVerifyStatus}
                            onChange={values => {
                                onUpdateFilterParams('verify_status', values?.value);
                            }}
                            formatOptionLabel={(option, labelMeta) => {
                                return <div> {option.label}</div>
                            }}
                            options={OPTIONS_VERIFY_STATUS}
                        />
                    </div>

                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Nguồn phát sinh" })}</p>                        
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
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Đơn thay đổi liên kết" })}</p>                        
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
                    </div>

                    {params?.tab == 2 &&<div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Loại đơn" })}</p>                        
                        <Select
                            options={RETURN_CANCEL_TYPE}
                            placeholder="Tất cả"
                            value={currentReturnCancelType}
                            isClearable={true}
                            onChange={(value) => {
                                onUpdateFilterParams( 'return_cancel_type', value?.value)
                            }}
                            formatOptionLabel={(option, labelMeta) => {
                                return <div>{option.label}</div>;
                            }}
                        />
                    </div>}

                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Loại đơn hoàn" })}</p>                        
                        <Select
                            options={RETURN_TYPE}
                            placeholder="Tất cả"
                            value={currentReturnType}
                            isClearable={true}
                            onChange={(value) => {
                                onUpdateFilterParams( 'return_type', value?.value)
                            }}
                            formatOptionLabel={(option, labelMeta) => {
                                return <div>{option.label}</div>;
                            }}
                        />
                    </div>
                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Giá trị đơn hàng" })}</p>                        
                        <Select
                            options={PRICE_TYPE}
                            placeholder="Tất cả"
                            value={currentHasPriceType}
                            isClearable={true}
                            onChange={(value) => {
                                onUpdateFilterParams( 'price_type', value?.value)
                            }}
                            formatOptionLabel={(option, labelMeta) => {
                                return <div>{option.label}</div>;
                            }}
                        />
                    </div>
                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Trạng thái đẩy sang ERP" })}</p>                        
                        <Select
                            placeholder={formatMessage({ defaultMessage: 'Tất cả' })}
                            isClearable
                            isMulti
                            value={currentErpStatus}
                            onChange={values => {
                                let paramsErpStatus = values?.length > 0
                                    ? _.map(values, 'value')?.join(',')
                                    : undefined;

                                onUpdateFilterParams('erp_status', paramsErpStatus);
                            }}
                            formatOptionLabel={(option, labelMeta) => {
                                return <div>{option.label}</div>
                            }}
                            options={ERP_STATUS}
                        />
                    </div>

                    {/* Phần mềm ERP */}
                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Phần mềm ERP" })}</p>                        
                        <Select
                            placeholder={formatMessage({ defaultMessage: 'Tất cả' })}
                            isClearable
                            isMulti
                            isLoading={loadingProvider}
                            value={currentErpProvider}
                            onChange={values => {
                                let paramsErpProvider = values?.length > 0
                                ? _.map(values, 'value')?.join(',')
                                : undefined;
                                onUpdateFilterParams('erp_provider_connected_id', paramsErpProvider);
                            }}
                            formatOptionLabel={(option, labelMeta) => {
                                return <div>{option.label}</div>
                            }}
                            options={ERP_PROVIDERS}
                        />
                    </div>

                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">
                            {formatMessage({ defaultMessage: "Loại đơn hàng" })}
                        </p>

                        <Select
                            placeholder={formatMessage({ defaultMessage: "Tất cả" })}
                            isClearable
                            value={currentOrderKolType}
                            onChange={(value) => {
                                onUpdateFilterParams("is_kol", value?.value);
                            }}
                            formatOptionLabel={(option) => (
                                <div>{option?.label}</div>
                            )}
                            options={ORDER_KOL_TYPE}
                        />
                    </div>

                    {params?.tab != 2 &&<div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">
                            {formatMessage({ defaultMessage: "Kết quả đẩy hoá đơn" })}
                        </p>

                        <Select
                            placeholder={formatMessage({ defaultMessage: "Tất cả" })}
                            isClearable
                            value={currentInvoiceError}
                            onChange={(value) => {
                                onUpdateFilterParams("is_invoice_error", value?.value);
                            }}
                            formatOptionLabel={(option) => (
                                <div>{option?.label}</div>
                            )}
                            options={INVOICE_ERROR_OPTIONS}
                        />
                    </div>}
    
                    {params?.tab == 2 &&<div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Trạng thái hoá đơn" })}</p>                        
                        <Select
                            options={RETURN_INVOICE_TYPE}
                            placeholder="Tất cả"
                            value={currentReturnInvoiceType}
                            isClearable={true}
                            isMulti
                            onChange={values => {
                                let invoiceStatus = values?.length > 0
                                ? _.map(values, 'value')?.join(',')
                                : undefined;
                                onUpdateFilterParams('invoice_status_return_orders', invoiceStatus);
                            }}
                        />
                    </div>}

                    {params?.tab == 2 &&<div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Trạng thái đẩy dữ liệu chứng từ bán hàng gốc" })}</p>                        
                        <Select
                            options={SALE_DOCUMENT_STATUS}
                            placeholder="Tất cả"
                            value={currentSaleDocumentStatus}
                            isClearable={true}
                            onChange={(value) => {
                                onUpdateFilterParams( 'sale_document_origin_status', value?.value)
                            }}
                            styles={{
                                menu: (styles) => ({
                                    ...styles,
                                    zIndex: 99999,
                                }),
                                menuPortal: (styles) => ({
                                    ...styles,
                                    zIndex: 99999,
                                }),
                            }}
                            menuPortalTarget={document.body}
                        />
                    </div>}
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