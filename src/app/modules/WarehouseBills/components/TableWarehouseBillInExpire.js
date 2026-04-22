import { useMutation, useQuery } from "@apollo/client";
import { Field, useFormikContext, ErrorMessage } from "formik";
import _, { sum } from "lodash";
import queryString from 'querystring';
import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useIntl } from 'react-intl';
import { Link, useHistory, useLocation, useParams } from "react-router-dom";
import { useToasts } from "react-toast-notifications";
import * as Yup from "yup";
import { Card, CardBody, CardHeader, Checkbox, InputVertical, InputVerticalWithIncrease } from "../../../../_metronic/_partials/controls";
import client from "../../../../apollo";
import InfoProduct from "../../../../components/InfoProduct";
import Pagination from '../../../../components/Pagination';
import query_warehouse_bill_items from "../../../../graphql/query_warehouse_bill_items";
import { formatNumberToCurrency } from "../../../../utils";
import LoadingDialog from "../../Products/product-new/LoadingDialog";
import ModalCombo from "../../Products/products-list/dialog/ModalCombo";
import { UNIT_ADDONS, TAB_COMPLETE_IN } from "../WarehouseBillsUIHelper";
import AuthorizationWrapper from "../../../../components/AuthorizationWrapper";
import DatePicker from 'rsuite/DatePicker';
import dayjs from "dayjs";
import mutate_warehouseApproveBill from "../../../../graphql/mutate_warehouseApproveBill";
import ModalConfirm from "./ModalConfirm";
import WarehouseItemCount from "./WarehouseItemCount";
import mutate_warehouseUserUpdateBillInbound from "../../../../graphql/mutate_warehouseUserUpdateBillInbound";
import query_warehouseUserGetBillItems from "../../../../graphql/query_warehouseUserGetBillItems";
import { v4 as uuidv4 } from 'uuid';
import mutate_warehouseUserAddBillItem from "../../../../graphql/mutate_warehouseUserAddBillItem";
import mutate_warehouseUserEndBill from "../../../../graphql/mutate_warehouseUserEndBill";

const calculateRowSpan = (data, key) => {
    const rowSpanMap = {};
    let lastValue = null;
    let spanCount = 0;

    data.forEach((item, index) => {
        if (item?.[key] !== lastValue) {
            if (spanCount > 0) {
                rowSpanMap[lastValue] = spanCount;
            }
            lastValue = item[key];
            spanCount = 1;
        } else {
            spanCount++;
        }
    });

    if (spanCount > 0) {
        rowSpanMap[lastValue] = spanCount;
    }

    return rowSpanMap;
};


const getBillItems = async (id) => {
    if (!id) return [];
    const { data } = await client.query({
        query: query_warehouseUserGetBillItems,
        variables: {
            limit: 200,
            offset: 0,
            id: Number(id),
            states: [2, 3, 4],
            search_fields: ['name', 'sku']
        },
        fetchPolicy: "network-only",
    });

    return data?.warehouseUserGetBillItems || [];
}

const TableWarehouseBillInExpire = ({ onSetSchema, status, warehouse, expense, setExpense, generalData }) => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const history = useHistory();
    const params = queryString.parse(useLocation().search.slice(1, 100000));
    const { handleSubmit, setFieldValue, values, validateForm, errors, setValues} = useFormikContext();
    const { id: idWarehouseBill } = useParams();
    const [showConfirm, setShowConfirm] = useState(false)
    const [selectedVariants, setSelectedVariants] = useState([])
    const [searchText, setSearchText] = useState(null);
    const [isNotEnough, setIsNotEnough] = useState(false);
    const [loadingProduct, setLoadingProduct] = useState(true)
    const [isFocus, setIsFocus] = useState(false)

    const page = useMemo(
        () => {
            try {
                let _page = Number(params.page);
                if (!Number.isNaN(_page)) {
                    return Math.max(1, _page)
                } else {
                    return 1
                }
            } catch (error) {
                return 1;
            }
        }, [params.page]
    );

    const limit = useMemo(
        () => {
            try {
                let _value = Number(params.limit)
                if (!Number.isNaN(_value)) {
                    return Math.max(25, _value)
                } else {
                    return 25
                }
            } catch (error) {
                return 25
            }
        }, [params.limit]
    );

    const states = useMemo(() => {
        if(!params?.status || params?.status == 'all') {
            return [0, 1, 2, 3, 4]
        }
        if(params?.status == 'notyet') {
            return [0]
        } else if(params?.status == 'khop') {
            return [1]
        } else {
            return [2, 3, 4]
        }
    }, [params?.status])

    const [approveWarehouseBill, { loading: loadingWarehouseApproveBill }] = useMutation(mutate_warehouseApproveBill, {
        awaitRefetchQueries: true,
        refetchQueries: ['warehouse_bills', 'warehouse_bill_items', 'warehouse_bills_by_pk']
    });

    // const [mutateUpdatePOInbound, {loading: loadingUpdatePOInbound}] = useMutation(mutate_warehouseUserUpdateBillInbound, {
    //     refetchQueries: ['warehouse_bill_items', 'warehouse_bill_items_aggregate']
    // })
    const [mutateUpdatePOInbound, {loading: loadingUpdatePOInbound}] = useMutation(mutate_warehouseUserAddBillItem, {
        refetchQueries: ['warehouse_bill_items', 'warehouse_bill_items_aggregate']
    })

    const [warehouseUserEndBill, { loading: loadingWarehouseUserEndBill }] = useMutation(mutate_warehouseUserEndBill, {
        awaitRefetchQueries: true,
        refetchQueries: ["warehouse_bills", "warehouse_bill_items", 'warehouse_bills_by_pk', "userListWarehouseBills"],
    });

    const { data, loading, error, refetch} = useQuery(query_warehouseUserGetBillItems, {
        variables: {
            limit,
            offset: (page - 1) * limit,
            id: Number(idWarehouseBill),
            states: states,
            search: searchText,
            search_fields: ['name', 'sku']
        },
        fetchPolicy: 'cache-and-network',
        onCompleted: (data) => {
            setSelectedVariants(data?.warehouseUserGetBillItems)
        }
    });

    let totalRecord = useMemo(() => {
        if(!data?.warehouseUserCountBillItems) return 0;
        if(params?.status == 'khop') {
            return data?.warehouseUserCountBillItems?.imported || 0;
        } else if (params?.status == 'lech') {
            return data?.warehouseUserCountBillItems?.under_over_imported || 0;
        } else {
            return data?.warehouseUserCountBillItems?.total || 0;
        }
    }, [data?.warehouseUserCountBillItems])
    let totalPage = Math.ceil(totalRecord / limit);

    const flattenedItems = selectedVariants?.flatMap(billItem => {
        return billItem?.items?.map(item => ({
            ...item,
            product: billItem?.product,
            variant: billItem?.variant,
            variant_id: billItem?.variant?.id,
            total_quantity_plan: billItem?.total_quantity_plan
        }));
    });
    useMemo(() => {
        let validateSchema = {}
        if (!!selectedVariants) {
            const currentDate = dayjs().startOf('day').unix();
            selectedVariants?.forEach(bill_item => {
                bill_item?.items?.forEach(item => {
                    validateSchema[`bill-${bill_item?.variant?.id}-${item?.id}-qty`] = Yup.number()
                        .required(formatMessage({ defaultMessage: 'Vui lòng nhập số lượng nhập kho theo lô' }))
                        .min(1, formatMessage({ defaultMessage: 'Số lượng nhập kho theo lô phải lớn hơn 0.' }))
                        .max(999999, formatMessage({ defaultMessage: 'Số lượng nhập kho theo lô phải nhỏ hơn 999.999' }))
                    validateSchema[`bill-${bill_item?.variant?.id}-${item?.id}-lot-code`] = Yup.string()
                        .nullable()
                        .max(35, 'Mã lô tối đa 35 kí tự')
                    validateSchema[`bill-${bill_item?.variant?.id}-${item?.id}-expirationDate`] =  Yup.number()
                        .nullable()
                        .required('Ngày hết hạn là bắt buộc')
                        .when(`bill-${bill_item?.variant?.id}-${item?.id}-productionDate`, {
                            is: (productionDate) => !!productionDate,
                            then: Yup.number()
                                .test(
                                    'is-greater-than-production-date',
                                    'Ngày hết hạn phải sau ngày sản xuất',
                                    function(value) {
                                        const productionDate = this.resolve(Yup.ref(`bill-${bill_item?.variant?.id}-${item?.id}-productionDate`));
                                        return value ? value > productionDate : true;
                                    }
                                )
                        })
                        .test(
                            'is-greater-than-now',
                            'Ngày hết hạn phải sau ngày hiện tại',
                            function (value) {
                                const statusType = this.resolve(Yup.ref(`statusType`));
                                if (statusType?.value == 'new') {
                                    return value ? value > currentDate : true
                                } else {
                                    return !!value
                                }
                            }
                        );
                    });
            });
            onSetSchema(Yup.object().shape(validateSchema))
            const fieldValues = {...values}
            selectedVariants?.forEach((bill) => {
                bill?.items?.forEach(item => {
                    fieldValues[`bill-${bill?.variant?.id}-${item?.id}-stock_preallocate`] = !!item?.is_include_stock_preallocate;
                    fieldValues[`bill-${bill?.variant?.id}-${item?.id}-stock_preallocate-qty`] = item?.stock_preallocate;
                    fieldValues[`bill-${bill?.variant?.id}-${item?.id}-qty`] = values[`bill-${bill?.variant?.id}-${item?.id}-qty`] || (item?.quantity_plan != null ? item?.quantity_plan : undefined);
                    fieldValues[`bill-${bill?.variant?.id}-${item?.id}-expirationDate`] = values[`bill-${bill?.variant?.id}-${item?.id}-expirationDate`] || (item?.expired_info ? item?.expired_info?.expiredDate : undefined);
                    fieldValues[`bill-${bill?.variant?.id}-${item?.id}-lot-code`] = values[`bill-${bill?.variant?.id}-${item?.id}-lot-code`] || (item?.expired_info ? item?.expired_info?.lotSerial : undefined);
                    fieldValues[`bill-${bill?.variant?.id}-${item?.id}-productionDate`] = values[`bill-${bill?.variant?.id}-${item?.id}-productionDate`] || (item?.expired_info ? item?.expired_info?.manufactureDate : undefined);
                    fieldValues[`bill-${bill?.variant?.id}-${item?.id}-price`] = item?.price || 0;
                    fieldValues[`bill-${bill?.variant?.id}-${item?.id}-discount`] = item?.discount_value || 0;
                    fieldValues[`bill-${bill?.variant?.id}-${item?.id}-discount-unit`] = _.find(UNIT_ADDONS, _unit => _unit.value == item?.discount_type) || UNIT_ADDONS[0];
                    setValues(fieldValues)
                    setTimeout(() => {
                        setFieldValue('__changed__', false)
                    }, 50);
                });
            }
            );
        }
    }, [selectedVariants])

    const rowSpanMap = calculateRowSpan(flattenedItems || [], 'variant_id');

    const renderTableHeader = useMemo(
        () => {
            if (status == 'new') {
                return (
                    <tr className="text-left" >
                        <th style={{ fontSize: '14px' }} width='20%'>
                            <span>{formatMessage({ defaultMessage: 'Sản phẩm' })}</span>
                        </th>
                        <th style={{ fontSize: '14px' }} width='6%' className="text-center">
                            <span>{formatMessage({ defaultMessage: 'ĐVT' })}</span>
                        </th>
                        <th style={{ fontSize: '14px' }} width='6%' className="text-center">
                            <span>{formatMessage({ defaultMessage: 'Mã lô' })}</span>
                        </th>
                        <th style={{ fontSize: '14px' }} width='12%' className="text-center">
                            <span>{formatMessage({ defaultMessage: 'Ngày sản xuất' })}</span>
                        </th>
                        <th style={{ fontSize: '14px' }} width='12%' className="text-center">
                            <span>{formatMessage({ defaultMessage: 'Hạn sử dụng' })}</span>
                        </th>
                        <th style={{ fontSize: '14px' }} width='10%' className="text-center">
                            <span>{formatMessage({ defaultMessage: 'Số lượng cần nhập' })}</span>
                        </th>
                        {!!values?.sme_purchase_order_id && <th style={{ fontSize: '14px' }} width='12%' className="text-center">
                            <span>{formatMessage({ defaultMessage: 'Số lượng theo lô' })}</span>
                        </th>}
                        {!!values?.sme_purchase_order_id && <th style={{ fontSize: '14px' }} width='10%' className="text-center">
                            <span>{formatMessage({ defaultMessage: 'Thao tác' })}</span>
                        </th>}
                    </tr>
                )
            }

            return (
                <tr className="text-left" >
                    <th style={{ fontSize: '14px' }} width='15%'>
                        <span>{formatMessage({ defaultMessage: 'Sản phẩm' })}</span>
                    </th>
                    <th style={{ fontSize: '14px' }} width='8%' className="text-center">
                        <span>{formatMessage({ defaultMessage: 'ĐVT' })}</span>
                    </th>
                    <th style={{ fontSize: '14px' }} width='8%' className="text-center">
                        <span>{formatMessage({ defaultMessage: 'Mã lô' })}</span>
                    </th>
                    <th style={{ fontSize: '14px' }} width='10%' className="text-center">
                        <span>{formatMessage({ defaultMessage: 'Ngày sản xuất' })}</span>
                    </th>
                    <th style={{ fontSize: '14px' }} width='10%' className="text-center">
                        <span>{formatMessage({ defaultMessage: 'Hạn sử dụng' })}</span>
                    </th>
                    <th style={{ fontSize: '14px' }} width='12%' className="text-center">
                        <span>{formatMessage({ defaultMessage: 'Số lượng cần nhập' })}</span>
                    </th>
                    <th style={{ fontSize: '14px' }} className="text-center" width='12%'>
                        <span>{formatMessage({ defaultMessage: 'Số lượng thực tế' })}</span>
                    </th>
                    <th style={{ fontSize: '14px' }} className="text-center" width='8%'>
                        <span>{formatMessage({ defaultMessage: 'Chênh lệch' })}</span>
                    </th>
                    <th style={{ fontSize: '14px' }} className="text-center" width='12%'>
                        <span>{formatMessage({ defaultMessage: 'Ghi chú' })}</span>
                    </th>
                </tr>
            )
        }, [status]
    );

    const onUpdateWareHouseBill = async () => {
        setIsFocus(true)
        let error = await validateForm(values);
        console.log(error)
        if (Object.values(error).length != 0) {
            handleSubmit();
            addToast(formatMessage({ defaultMessage: 'Vui lòng nhập đầy đủ các trường thông tin đã được khoanh đỏ' }), { appearance: 'error' });
            return;
        }

        const feeData = expense?.map(_expense => ({
            title: values[`bill-expense-${_expense?.id}-title`],
            value: values[`bill-expense-${_expense?.id}-value`],
        }))?.filter(_expense => !!_expense.title && !!_expense.value)

        if (feeData?.length == 0) setExpense([])
        if(!!values?.sme_purchase_order_id && status == 'new') {
            let items = []
            selectedVariants?.forEach(variant => {
                variant?.items?.forEach(item => {
                    items.push({
                        discount_type: values[`bill-${item?.variant_id}-${item?.id}-discount-unit`]?.value,
                        discount_value: values[`bill-${item?.variant_id}-${item?.id}-discount`],
                        is_include_stock_preallocate: values[`bill-${item?.variant_id}-${item?.id}-stock_preallocate`] ? 1 : 0,
                        quantity: values[`bill-${item?.variant_id}-${item?.id}-qty`],
                        sku: variant?.variant?.sku,
                        expiredDate: values[`bill-${item?.variant_id}-${item?.id}-expirationDate`] ? dayjs(values[`bill-${item?.variant_id}-${item?.id}-expirationDate`]*1000).format('DD/MM/YYYY') : '',
                        manufactureDate: values[`bill-${item?.variant_id}-${item?.id}-productionDate`] ? dayjs(values[`bill-${item?.variant_id}-${item?.id}-productionDate`]*1000).format('DD/MM/YYYY') : '',
                        lot_serial: values[`bill-${item?.variant_id}-${item?.id}-lot-code`] || ''
                    })
                })
            });
            let { data: dataUpdatePOInbound } = await mutateUpdatePOInbound({
                variables: { 
                    id: Number(idWarehouseBill),
                    items: items,
                }
            });
            if (dataUpdatePOInbound?.warehouseUserAddBillItem?.success) {
                let { data } = await approveWarehouseBill({
                    variables: { id: Number(idWarehouseBill) }
                });
                if (data?.warehouseApproveBill?.success) {
                    addToast(formatMessage({ defaultMessage: `Duyệt phiếu nhập kho thành công` }), { appearance: 'success' });
                } else {
                    addToast(formatMessage({ defaultMessage: `Lưu phiếu nhập kho thành công` }), { appearance: 'success' });
                }
            } else {
                addToast(dataUpdatePOInbound?.warehouseUserAddBillItem?.message || formatMessage({ defaultMessage: `Lưu phiếu nhập kho thất bại` }),{ appearance: 'error' });
            }
        } else {
            let { data } = await approveWarehouseBill({
                variables: { id: Number(idWarehouseBill) }
            });
    
            if (data?.warehouseApproveBill?.success) {
                addToast(formatMessage({ defaultMessage: `Duyệt phiếu nhập kho thành công` }), { appearance: 'success' });
            } else {
                addToast(data?.warehouseApproveBill?.message || formatMessage({ defaultMessage: `Duyệt phiếu nhập kho thất bại` }),{ appearance: 'error' });
            }
        }
    }

    const handleSave = async () => {
        setIsFocus(true)
        let error = await validateForm(values);

        if (Object.values(error).length != 0) {
            handleSubmit();
            addToast(formatMessage({ defaultMessage: 'Vui lòng nhập đầy đủ các trường thông tin đã được khoanh đỏ' }), { appearance: 'error' });
            return;
        }
        let items = []
        selectedVariants?.forEach(variant => {
            variant?.items?.forEach(item => {
                items.push({
                    discount_type: values[`bill-${item?.variant_id}-${item?.id}-discount-unit`]?.value,
                    discount_value: values[`bill-${item?.variant_id}-${item?.id}-discount`],
                    is_include_stock_preallocate: values[`bill-${item?.variant_id}-${item?.id}-stock_preallocate`] ? 1 : 0,
                    quantity: values[`bill-${item?.variant_id}-${item?.id}-qty`],
                    sku: variant?.variant?.sku,
                    expiredDate: values[`bill-${item?.variant_id}-${item?.id}-expirationDate`] ? dayjs(values[`bill-${item?.variant_id}-${item?.id}-expirationDate`]*1000).format('DD/MM/YYYY') : '',
                    manufactureDate: values[`bill-${item?.variant_id}-${item?.id}-productionDate`] ? dayjs(values[`bill-${item?.variant_id}-${item?.id}-productionDate`]*1000).format('DD/MM/YYYY') : '',
                    lot_serial: values[`bill-${item?.variant_id}-${item?.id}-lot-code`] || ''
                })
            })
        });
        console.log(items)
        let { data: dataUpdate } = await mutateUpdatePOInbound({
            variables: { 
                id: Number(idWarehouseBill),
                items: items
            }
        });
        if (dataUpdate?.warehouseUserAddBillItem?.success) {
            addToast(formatMessage({ defaultMessage: `Lưu phiếu nhập kho thành công` }), { appearance: 'success' });
        } else {
            addToast(dataUpdate?.warehouseUserAddBillItem?.message || formatMessage({ defaultMessage: `Lưu phiếu nhập kho thất bại` }),{ appearance: 'error' });
        }
    }

    useMemo(async () => {
        const dataItems = await getBillItems(idWarehouseBill)
        setIsNotEnough(dataItems?.some(bill_item => {
            return bill_item?.items?.some(item => item?.quantity < item?.quantity_plan)
        }))
        setLoadingProduct(false)
    }, [])
    console.log(generalData)

    const handleConfirm = async () => {
        const dataItems = await getBillItems(idWarehouseBill);
        setShowConfirm(false)
        history.push({
            pathname: `/products/warehouse-bill/create`,
            state: {
                dataVariants: dataItems?.map(variant => {
                    return {
                        bill_items: variant?.items?.filter(item => item?.quantity < item?.quantity_plan).map(item => ({
                            ...item,
                            expire_info: {
                                quantity: item?.quantity_plan - item?.quantity,
                                expiredDate: dayjs(item.expired_info.expiredDate*1000).format('DD-MM-YYYY'),
                                manufactureDate: item.expired_info.manufactureDate ? dayjs(item.expired_info.manufactureDate*1000).format('DD-MM-YYYY') : undefined,
                                lotSerial: item.expired_info.lotSerial
                            },
                            variant: {
                                ...variant?.variant,
                                sme_catalog_product_variant_assets: variant?.variant?.assets?.map(asset => ({
                                    ...asset,
                                    asset_url: asset?.asset_url
                                })),
                                sme_catalog_product: {
                                    name: variant?.product?.name,
                                }
                            },
                        })),
                        variant: {
                            ...variant?.variant,
                            sme_catalog_product_variant_assets: variant?.variant?.assets?.map(asset => ({
                                ...asset,
                                asset_url: asset?.asset_url
                            })),
                            sme_catalog_product: {
                                name: variant?.product?.name,
                            }
                        },
                        sme_store_id: generalData?.sme_warehouse_id,
                        variant_id: variant?.variant?.id,
                    }
                }),
                productType: generalData?.product_type || 0,
                warehouseId: generalData?.sme_warehouse_id || null,
                note: `${generalData?.code} cần nhập kho bổ sung`,
                protocol: generalData?.protocol || null,
                estimated_delivery_at: generalData?.estimated_delivery_at,
                related_warehouse_bill_id: generalData?.id,
                sme_purchase_order_id: generalData?.sme_purchase_order_id,
                statusType: generalData?.product_variant_status || 'new'
            },
            search: `?type=${generalData?.type}`
        })
    }

    const getQuantity = useCallback((status) => {
        if (status =='khop') {
            return data?.warehouseUserCountBillItems?.imported || 0
        } else if (status == 'lech') {
            return  data?.warehouseUserCountBillItems?.under_over_imported || 0
        } else {
            return data?.warehouseUserCountBillItems?.total || 0
        }
    }, [data])

    return (
        <>
            <LoadingDialog show={loadingWarehouseApproveBill || loadingWarehouseUserEndBill} />
            {showConfirm && <ModalConfirm 
                show={showConfirm}
                onHide={() => {setShowConfirm(false)}}
                title={formatMessage({defaultMessage: 'Hệ thống sẽ khởi tạo một phiếu nhập hàng mới với những sản phẩm còn nhập thiếu. Bạn có đồng ý nhập yêu cầu bổ sung?'})}
                onConfirm={() => {handleConfirm()}}
            />}
            <Card>
                <CardHeader title={<div className="d-flex flex-column">
                    <span>{formatMessage({ defaultMessage: 'SẢN PHẨM NHẬP KHO' })}</span>
                </div>}>
                </CardHeader>
                <CardBody>
                    {status != 'new' && <div className="row justify-content-between">
                        <div className=" col-4 mb-2 input-icon" >
                            <input
                                type="text"
                                className="form-control"
                                placeholder={formatMessage({ defaultMessage: "Tên/SKU" })}
                                style={{ height: 40 }}
                                onBlur={(e) => {
                                    setSearchText(e.target.value)
                                }}
                                onKeyDown={e => {
                                    if (e.keyCode == 13) {
                                        setSearchText(e.target.value)
                                    }
                                }}
                            />
                            <span><i className="flaticon2-search-1 icon-md ml-6" style={{ position: 'absolute', top: 20 }}></i></span>
                        </div>
                    </div>}
                    {status != 'new' && <div className='d-flex w-100 mt-8' style={{ position: 'sticky', top: 45, background: '#fff', zIndex: 1 }}>
                        <div style={{ flex: 1 }} >
                            <ul className="nav nav-tabs" id="myTab" role="tablist" style={{ borderBottom: 'none' }} >
                                {
                                    TAB_COMPLETE_IN.map((_tab, index) => {
                                        const { title, status } = _tab;
                                        const isActive = params?.status ? status == (params?.status) : status == 'all'
                                        return (
                                            <li
                                                key={`tab-order-${index}`}
                                                className={`nav-item ${isActive ? 'active' : ''}`}
                                            >
                                                <a className={`nav-link font-weight-normal ${isActive ? 'active' : ''}`}
                                                    style={{ fontSize: '13px' }}
                                                    onClick={() => {
                                                        history.push(`/products/warehouse-bill/in/${idWarehouseBill}?${queryString.stringify({
                                                            ...params,
                                                            page: 1,
                                                            status: status
                                                        })}`)
                                                    }}
                                                >
                                                    <span className="mr-2">{title} </span>
                                                    {`(${getQuantity(status)})`}
                                                </a>
                                            </li>
                                        )
                                    })
                                }
                            </ul>
                        </div>
                    </div>}
                    <div style={{
                        boxShadow: "inset -1px 0px 0px #D9D9D9, inset 1px 0px 0px #D9D9D9, inset 0px 1px 0px #D9D9D9, inset 0px -1px 0px #D9D9D9",
                        borderRadius: 6, minHeight: 220
                    }} >
                        <table className="table product-list table-borderless table-vertical-center fixed">
                            <thead 
                                style={{
                                    position: 'sticky', top: 46, background: '#F3F6F9', fontWeight: 'bold', fontSize: '14px', zIndex: 1,
                                    borderRight: '1px solid #d9d9d9', borderLeft: '1px solid #d9d9d9',
                                    borderBottom: '1px solid #F0F0F0',
                                    borderLeft: '1px solid #d9d9d9'
                                }}
                            >
                                {renderTableHeader}
                            </thead>
                            <tbody>
                                {loading && <div className='text-center w-100 mt-4' style={{ position: 'absolute' }} >
                                    <span className="ml-3 spinner spinner-primary"></span>
                                </div>}
                                {!!error && !loading && (
                                    <div className="w-100 text-center mt-8" style={{ position: 'absolute' }} >
                                        <div className="d-flex flex-column justify-content-center align-items-center">
                                            <i className='far fa-times-circle text-danger' style={{ fontSize: 48, marginBottom: 8 }}></i>
                                            <p className="mb-6">{formatMessage({ defaultMessage: 'Xảy ra lỗi trong quá trình tải dữ liệu' })}</p>
                                            <button
                                                className="btn btn-primary btn-elevate"
                                                style={{ width: 100 }}
                                                onClick={e => {
                                                    e.preventDefault();
                                                    refetch();
                                                }}
                                            >
                                                {formatMessage({ defaultMessage: 'Tải lại' })}
                                            </button>
                                        </div>
                                    </div>
                                )}
                                {
                                    !error && !loading && flattenedItems?.map((_wareHouseBill, index) => {
                                        const linkProduct = () => {
                                            if (_wareHouseBill?.variant?.is_combo == 1) {
                                                return `/products/edit-combo/${_wareHouseBill?.variant?.product_id}`
                                            }
                                            if (_wareHouseBill?.variant?.attributes?.length > 0) {
                                                return `/products/stocks/detail/${_wareHouseBill?.variant_id}`
                                            } else {
                                                return `/products/edit/${_wareHouseBill?.variant?.product_id}`
                                            }
                                        }
                                        const diffText = () => {
                                            if (_wareHouseBill?.quantity == null)
                                                return <td className='text-center'>--</td>
                                            if (_wareHouseBill?.quantity > _wareHouseBill?.quantity_plan)
                                                return <td className='text-center' style={{ color: '#0ADC70', fontWeight: 'bold' }} >{`+${formatNumberToCurrency(_wareHouseBill?.quantity - _wareHouseBill?.quantity_plan)}`.slice(0, 8)}{`+${_wareHouseBill?.quantity - _wareHouseBill?.quantity_plan}`.length > 7 ? "..." : ''}</td>
                                            if (_wareHouseBill?.quantity < _wareHouseBill?.quantity_plan)
                                                return <td className='text-center' style={{ color: '#FF2A2D', fontWeight: 'bold' }} >{`${formatNumberToCurrency(_wareHouseBill?.quantity - _wareHouseBill?.quantity_plan)}`.slice(0, 8)}{`${_wareHouseBill?.quantity - _wareHouseBill?.quantity_plan}`.length > 7 ? "..." : ''}</td>
                                            return <td className='text-center' style={{ fontWeight: 'bold' }}>0</td>
                                        }
                                        const rowSpan = rowSpanMap[_wareHouseBill.variant_id] || 0;
                                        if (rowSpanMap[_wareHouseBill.variant_id] > 0) {
                                            rowSpanMap[_wareHouseBill.variant_id] = 0;
                                        }
                                        const foundVariant = selectedVariants?.find(item => item?.variant?.id == _wareHouseBill?.variant_id)
                                        const isNotMatch = _wareHouseBill?.total_quantity_plan != sum(foundVariant?.items?.map((item) => values[`bill-${item?.variant_id}-${item?.id}-qty`]))
                                        return (
                                            <>
                                            <tr key={`warehouse-bill-item-${_wareHouseBill?.id}`} style={{ borderBottom: '1px solid #D9D9D9', background: isNotMatch && !!values?.sme_purchase_order_id ? '#f5ecec' : '#fff' }}>
                                                {rowSpan > 0 && (<td rowSpan={rowSpan}>
                                                    <div style={{ verticalAlign: 'top', display: 'flex', flexDirection: 'row', marginBottom: 16 }}>
                                                        <Link to={linkProduct()} target="_blank">
                                                            <div style={{
                                                                backgroundColor: '#F7F7FA',
                                                                width: 80, height: 80,
                                                                borderRadius: 8,
                                                                overflow: 'hidden',
                                                                minWidth: 80
                                                            }} className='mr-6' >
                                                                {
                                                                    !!_wareHouseBill?.variant?.assets[0]?.asset_url && <img src={_wareHouseBill?.variant?.assets[0]?.asset_url}
                                                                        style={{ width: 80, height: 80, objectFit: 'contain' }} />
                                                                }
                                                            </div>
                                                        </Link>
                                                        <div>
                                                            <InfoProduct
                                                                name={_wareHouseBill?.product?.name}
                                                                sku={_wareHouseBill?.variant?.sku}
                                                                url={linkProduct()}
                                                            />

                                                            {
                                                                !!_wareHouseBill?.variant?.attributes?.length > 0 && <p className='text-secondary-custom mt-2'>
                                                                    {_wareHouseBill?.variant?.name?.replaceAll(' + ', ' - ')}
                                                                </p>
                                                            }
                                                        </div>
                                                    </div>
                                                    {status == 'new' && rowSpan< 10 && !!values?.sme_purchase_order_id && <div className="d-flex align-items-center">
                                                        <span className="text-primary cursor-pointer" onClick={() => {
                                                            const newSelectedVariants = selectedVariants?.map(item => {
                                                                if (item?.variant?.id == _wareHouseBill?.variant?.id) {
                                                                    return {
                                                                        ...item,
                                                                        items: [...item?.items, {
                                                                            id: uuidv4(),
                                                                            variant_id: _wareHouseBill?.variant?.id,
                                                                            quantity_plan: _wareHouseBill?.quantity_plan,
                                                                            expired_info: {
                                                                                qty: 0,
                                                                                lot_code: '',
                                                                                production_date: null,
                                                                                expiration_date: null,
                                                                            }
                                                                        }]
                                                                    }
                                                                }
                                                                return item
                                                            })
                                                            setSelectedVariants(newSelectedVariants)
                                                        }}>{formatMessage({ defaultMessage: '+ Thêm hạn sử dụng'})}</span>
                                                    </div>}
                                                </td>)}
                                                {rowSpan > 0 && <td className="text-center" rowSpan={rowSpan}>{_wareHouseBill?.variant?.unit || '--'}</td>}
                                                <td className="text-center">
                                                    {status == 'new' && !!values?.sme_purchase_order_id ? 
                                                        <Field
                                                            name={`bill-${_wareHouseBill?.variant_id}-${_wareHouseBill?.id}-lot-code`}
                                                            component={InputVertical}
                                                            label={''}
                                                            required={false}
                                                            onChange={() => {
                                                                setFieldValue('__cahnged__', true)
                                                            }}
                                                            customFeedbackLabel={' '}
                                                            cols={['', 'col-12']}
                                                            rows={4}
                                                        /> : 
                                                        <span>{_wareHouseBill?.expired_info?.lotSerial}</span>
                                                    }
                                                </td>
                                                <td className="text-center">
                                                    {status == 'new' && !!values?.sme_purchase_order_id ? 
                                                            <DatePicker onChange={date => {
                                                                    setFieldValue('__changed', true)
                                                                    setIsFocus(true)
                                                                    setFieldValue(`bill-${_wareHouseBill?.variant_id}-${_wareHouseBill?.id}-productionDate`, date? dayjs(date).startOf('day').unix() : null)
                                                                }}
                                                                format={"dd/MM/yyyy"}
                                                                placeholder="Chọn ngày sản xuất"
                                                                value={values[`bill-${_wareHouseBill?.variant_id}-${_wareHouseBill?.id}-productionDate`] ? new Date(values[`bill-${_wareHouseBill?.variant_id}-${_wareHouseBill?.id}-productionDate`]*1000): null}
                                                                
                                                            /> : <p>{_wareHouseBill?.expired_info?.manufactureDate ? dayjs(_wareHouseBill?.expired_info?.manufactureDate*1000).format('DD-MM-YYYY') : '--'}</p>
                                                    }
                                                </td>
                                                <td className="text-center">
                                                {status == 'new' && !!values?.sme_purchase_order_id ? 
                                                        <>
                                                            <DatePicker onChange={date => {
                                                                    let dateArr = []
                                                                    selectedVariants?.forEach(bill => {
                                                                        if (bill?.variant?.id == _wareHouseBill?.variant?.id) {
                                                                            bill?.items?.forEach(item => {
                                                                                dateArr.push(values[`bill-${bill?.variant?.id}-${item?.id}-expirationDate`])
                                                                            })
                                                                        }
                                                                    })
                                                                    if(dateArr?.includes(dayjs(date).startOf('day').unix())) {
                                                                        addToast(formatMessage({ defaultMessage: 'Ngày hết hạn không được trùng nhau' }), { appearance: 'error', autoDismiss: true });
                                                                        return
                                                                    }
                                                                    setIsFocus(true)
                                                                    setFieldValue(`bill-${_wareHouseBill?.variant_id}-${_wareHouseBill?.id}-expirationDate`, date ? dayjs(date).startOf('day').unix() : null)
                                                                    
                                                                }}
                                                                format={"dd/MM/yyyy"}
                                                                placeholder="Chọn ngày hết hạn"
                                                                value={values[`bill-${_wareHouseBill?.variant_id}-${_wareHouseBill?.id}-expirationDate`] ? new Date(values[`bill-${_wareHouseBill?.variant_id}-${_wareHouseBill?.id}-expirationDate`]*1000) : null}
                                                                className={`${isFocus && errors[`bill-${_wareHouseBill?.id}-expirationDate`] ? 'error-border' : ''}`}
                                                            />
                                                            {isFocus && errors[`bill-${_wareHouseBill?.variant_id}-${_wareHouseBill?.id}-expirationDate`] && (
                                                                <p className="text-danger">{errors[`bill-${_wareHouseBill?.variant_id}-${_wareHouseBill?.id}-expirationDate`]}</p>
                                                            )}</>
                                                         : <p>{_wareHouseBill?.expired_info?.expiredDate ? dayjs(_wareHouseBill?.expired_info?.expiredDate*1000).format('DD-MM-YYYY') : '--'}</p>
                                                    }

                                                </td>
                                                {!!rowSpan && status == 'new' && !!values?.sme_purchase_order_id && <td className="text-center" rowSpan={rowSpan}>
                                                    {formatNumberToCurrency(_wareHouseBill?.total_quantity_plan)}
                                                </td>}
                                                {!values?.sme_purchase_order_id && <td className="text-center">
                                                    {formatNumberToCurrency(_wareHouseBill?.quantity_plan)}
                                                </td>}
                                                {!!values?.sme_purchase_order_id && <td className="text-center">
                                                    <Field
                                                        name={`bill-${_wareHouseBill?.variant?.id}-${_wareHouseBill?.id}-qty`}
                                                        component={InputVerticalWithIncrease}
                                                        label={''}
                                                        required={false}
                                                        customFeedbackLabel={' '}
                                                        cols={['', 'col-12']}
                                                        countChar
                                                        maxChar={'255'}
                                                        rows={4}
                                                        disabled={status != 'new'}
                                                    />
                                                </td>}
                                                {status != 'new' && <>
                                                <td className="text-center">
                                                    <span>{formatNumberToCurrency(_wareHouseBill?.quantity)}</span>
                                                </td>
                                                {diffText()}
                                                <td className="text-center">
                                                    <span>{_wareHouseBill?.note}</span>
                                                </td></>}
                                                {status == 'new' && !!values?.sme_purchase_order_id && <td className="text-center">
                                                    {foundVariant?.items?.length > 1 && <i
                                                        class="fas fa-trash-alt"
                                                        role="button"
                                                        style={{ color: 'red' }}
                                                        onClick={() => {
                                                            setFieldValue('__changed__', true);
                                                            let newSelectedVariants = [...selectedVariants];
                                                            newSelectedVariants = selectedVariants?.map(item => {
                                                                if (item?.variant?.id == _wareHouseBill?.variant_id) {
                                                                    item.items = item?.items?.filter(item => item?.id != _wareHouseBill?.id)
                                                                }
                                                                return item
                                                            })
                                                            setSelectedVariants(newSelectedVariants)
                                                        }}
                                                    />}
                                                </td>}
                                            </tr>
                                            </>
                                        )
                                    })
                                }
                            </tbody>
                        </table>
                        {!error && !loading && (
                            <Pagination
                                page={page}
                                totalPage={totalPage}
                                loading={loading}
                                limit={limit}
                                totalRecord={totalRecord}
                                count={selectedVariants?.length}
                                basePath={`/products/warehouse-bill/in/${idWarehouseBill}`}
                                emptyTitle={formatMessage({ defaultMessage: 'Chưa có sản phẩm nhập kho' })}
                            />
                        )}
                    </div>
                </CardBody>
            </Card>

            <div className='form-group d-flex justify-content-end mt-8 group-button-fixed-bottom pr-10'>
                <button
                    className="btn btn-secondary mr-2"
                    style={{ width: 150 }}
                    onClick={e => {
                        e.preventDefault()
                        history.push('/products/warehouse-bill/list')
                    }}
                >
                    {formatMessage({ defaultMessage: 'Quay lại' })}
                </button>
                {status == 'new' && !!values?.sme_purchase_order_id && !!values?.isEditable && (
                    <>
                        <AuthorizationWrapper keys={['warehouse_bill_in_action']}>
                            <button
                                className="btn btn-primary mr-2"
                                style={{ width: 150 }}
                                disabled={data?.warehouse_bill_items?.length == 0}
                                onClick={handleSave}
                            >
                                {formatMessage({ defaultMessage: 'Lưu lại' })}
                            </button>
                        </AuthorizationWrapper>
                    </>
                )}
                {status == 'new' && !!values?.isEditable && (
                    <>
                        <AuthorizationWrapper keys={['warehouse_bill_in_approve']}>
                            <button
                                className="btn btn-primary"
                                style={{ width: 150 }}
                                disabled={data?.warehouse_bill_items?.length == 0}
                                onClick={() => {
                                    onUpdateWareHouseBill('complete')}}
                            >
                                {formatMessage({ defaultMessage: 'Duyệt phiếu' })}
                            </button>
                        </AuthorizationWrapper>
                    </>
                )}
                {status == 'complete' && !!values?.isEditable && !values?.sme_warehouse_transfer_id && (
                    <>
                        <AuthorizationWrapper keys={['warehouse_bill_in_create']}>
                            <button
                                className="btn btn-primary"
                                style={{ width: 200 }}
                                disabled={!loadingProduct &&(!isNotEnough || generalData?.related_warehouse_bill_id)}
                                onClick={(e) => {
                                    e.preventDefault()
                                    setShowConfirm(true)}}
                            >
                                {formatMessage({ defaultMessage: 'Yêu cầu nhập bổ sung' })}
                            </button>
                        </AuthorizationWrapper>
                    </>
                )}
                {status == 'complete' && !!values?.isEditable && (
                    <>
                        <AuthorizationWrapper keys={['warehouse_bill_in_approve']}>
                            <button
                                className="btn btn-primary ml-2"
                                onClick={async (e) => {
                                    e.preventDefault()
                                    let {data} = await warehouseUserEndBill({
                                        variables: {
                                            ids: [Number(idWarehouseBill)]
                                        }
                                    })
                                    if (data?.warehouseUserEndBill?.success && data?.warehouseUserEndBill?.data?.errors?.length == 0) {
                                        addToast(formatMessage({ defaultMessage: `Hoàn thành phiếu nhập kho thành công` }), { appearance: "success" });
                                    } else {
                                        addToast(data?.warehouseUserEndBill?.data?.errors?.[0]?.message || data?.warehouseUserEndBill?.message || formatMessage({ defaultMessage: `Hoàn thành phiếu nhập kho thất bại` }), {
                                            appearance: "error",
                                        });
                                    }
                                }}
                            >
                                {formatMessage({ defaultMessage: 'Hoàn thành' })}
                            </button>
                        </AuthorizationWrapper>
                    </>
                )}
            </div>
        </>
    )
}

export default memo(TableWarehouseBillInExpire);