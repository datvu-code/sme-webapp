import React, { useMemo, memo, Fragment, useState, useEffect, useCallback } from "react";
import { useIntl } from "react-intl";
import { Checkbox, InputVertical } from "../../../../../_metronic/_partials/controls";
import { Field, useFormikContext } from "formik";
import { formatNumberToCurrency } from "../../../../../utils";
import Table from "rc-table";
import { Link, useLocation, useHistory, useParams } from "react-router-dom";
import { toAbsoluteUrl } from "../../../../../_metronic/_helpers";
import InfoSmeProduct from "../../../../../components/InfoProduct";
import { InputSelectAddons } from "../../../../../_metronic/_partials/controls/forms/InputSelectAddons";
import queryString from 'querystring'
import Pagination from "../../../../../components/Pagination";
import { useMutation } from "@apollo/client";
import mutate_updatePreAllocatedPurchaseOrder from "../../../../../graphql/mutate_updatePreAllocatedPurchaseOrder";
import ModalConfirm from "../dialogs/ModalConfirm";
import { useToasts } from "react-toast-notifications";
import ModalResult from "../dialogs/ModalResult";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { ReSelectVertical } from "../../../../../_metronic/_partials/controls/forms/ReSelectVertical";
import makeAnimated from 'react-select/animated';
import { OPTIONS_GROUP } from "../../WarehouseBillsUIHelper";

const animatedComponents = makeAnimated();

const InfoProduct = ({variantsOrder, loadingProduct, data}) => {
    const { formatMessage } = useIntl();
    const { setFieldValue, values, setValues } = useFormikContext();
    const location = useLocation()
    const params = queryString.parse(location.search.slice(1, 100000))
    const [variantsSelected, setVariantsSelected] = useState([])
    const [showConfirm, setShowConfirm] = useState({show: false})
    const [dataResult, setDataResult] = useState(null)
    const [searchText, setSearchText] = useState(params?.q || '')
    const history = useHistory()
    const {id} = useParams()
    const {addToast} = useToasts()
    const page = useMemo(
        () => {
            try {
                let _page = Number(params?.page);
                if (!Number.isNaN(_page)) {
                    return Math.max(1, _page)
                } else {
                    return 1
                }
            } catch (error) {
                return 1;
            }
        }, [params?.page]
    );

    const limit = useMemo(
    () => {
        try {
            let _value = Number(params?.limit)
            if (!Number.isNaN(_value)) {
                return Math.max(25, _value)
            } else {
                return 25
            }
        } catch (error) {
            return 25
        }
    }, [params?.limit])

    const [updatePreAllocatedPurchaseOrder, {loading: loadingUpdatePreAllocatedPurchaseOrder}] = useMutation(mutate_updatePreAllocatedPurchaseOrder,
        {
            awaitRefetchQueries: true,
            refetchQueries: ['sme_purchase_order_items']
        }
    )

    const isSelectedAll = useMemo(() => {
        if (!data || data?.sme_purchase_order_items?.length == 0) return false;

        return data?.sme_purchase_order_items?.every(variant => variantsSelected?.map(item => item?.id)?.includes(variant?.id));
    }, [variantsSelected, data]);

    const handleSelectAll = useCallback(
        (e) => {
            if (isSelectedAll) {
                setVariantsSelected(prev => prev.filter(item => !data?.sme_purchase_order_items?.some(variant => variant?.id == item?.id)))
            } else {
                const data_filtered = data?.sme_purchase_order_items?.filter(
                    _product => !variantsSelected?.some(__ => __?.id == _product?.id)
                );

                setVariantsSelected(prevState => ([...prevState, ...data_filtered]));
            }
        }, [data?.sme_purchase_order_items, variantsSelected, isSelectedAll]
    );

    const columns = [
        {
            title: <div className='d-flex align-items-center'>
                <Checkbox
                    size="checkbox-md"
                    inputProps={{
                        'aria-label': 'checkbox',
                    }}
                    disabled={data?.sme_purchase_order_items?.length == 0}
                    isSelected={isSelectedAll}
                    onChange={handleSelectAll}
                />
                <span className='ml-1'>{formatMessage({ defaultMessage: 'Hàng hóa kho' })}</span>
            </div>,
            dataIndex: 'name',
            key: 'name',
            align: 'left',
            width: 300,
            render: (_item, record) => {
                let imgAssets = null;
                if (record?.variant?.sme_catalog_product_variant_assets?.[0]?.asset_url) {
                    imgAssets = record?.variant?.sme_catalog_product_variant_assets[0]
                }

                let url = "";
                if (record?.variant?.attributes?.length > 0) {
                    url = `/products/stocks/detail/${record?.variant?.id}`;
                } else {
                    url = `/products/edit/${record?.variant?.sme_catalog_product?.id}`;
                }
                const isSelected = variantsSelected?.map(item => item?.id).includes(record?.id);
                return (
                    <>
                    <div className="d-flex align-items-center">
                    <Checkbox
                        size="checkbox-md"
                        inputProps={{
                            'aria-label': 'checkbox',
                        }}
                        isSelected={isSelected}
                        onChange={(e) => {
                            if (isSelected) {
                                setVariantsSelected(variantsSelected.filter(_ => _?.id != record?.id))
                            } else {
                                setVariantsSelected([...variantsSelected, record])
                            }
                        }}
                    />
                    <Link to={url} target="_blank">
                        <div style={{
                            backgroundColor: '#F7F7FA',
                            width: 40, height: 40,
                            borderRadius: 8,
                            overflow: 'hidden',
                            minWidth: 40
                        }} className='mr-4' >
                            {
                                !!imgAssets && <img src={imgAssets?.asset_url}
                                    style={{ width: 40, height: 40, objectFit: 'contain' }} />
                            }
                        </div>
                    </Link>
                    <div className='d-flex flex-column'>
                        <InfoSmeProduct
                            name={record?.variant?.sme_catalog_product?.name}
                            productOrder={true}
                            isSingle
                            url={() => window.open(url, "_blank")}
                        />
                        <InfoSmeProduct
                            sku={record?.variant?.sku}
                            isSingle
                        />
                        {!!record?.variant?.attributes?.length > 0 && <p className='font-weight-normal text-secondary-custom' >{record?.variant?.name?.replaceAll(' + ', ' - ')}</p>}
                    </div>
                </div>
                </>)
            }
        },
        {
            title: formatMessage({ defaultMessage: 'ĐVT' }),
            dataIndex: 'variantUnit',
            key: 'variantUnit',
            align: 'center',
            width: 100,
            render: (_item, record) => {
                return (
                    <div>
                        {record?.variant?.unit || '--'}
                    </div>
                )
            }
        },
        {
            title: <div className="d-flex align-items-center" style={{gap: 4}}><span>{formatMessage({ defaultMessage: "Đơn giá trước chiết khấu" })}</span>
                <OverlayTrigger
                    overlay={
                        <Tooltip>
                            {formatMessage({defaultMessage: 'Đơn giá trước chiết khấu không bao gồm VAT'})}
                        </Tooltip>
                    }
                >
                    <i className="fas fa-info-circle"></i>
                </OverlayTrigger>
            </div>,
            dataIndex: "price",
            key: "price",
            align: "center",
            width: 250,
            render: (_item, record) => {
                return (
                    <Field
                        name={`variant_${record?.variant?.id}_price`}
                        component={InputVertical}
                        placeholder={formatMessage({ defaultMessage: "Nhập đơn giá trước chiết khấu" })}
                        label={""}
                        type="number"
                        disabled={true}
                        nameTxt={"--"}
                        required
                        customFeedbackLabel={" "}
                        addOnRight={"đ"}
                    />
                );
            },
        },
        {
            title: values?.status == 'completed' ? formatMessage({ defaultMessage: 'Số lượng cần nhập' }) : formatMessage({ defaultMessage: 'Số lượng' }),
            dataIndex: 'variantUnit',
            key: 'variantUnit',
            align: 'center',
            width: 120,
            render: (_item, record) => {
                return <Field
                    name={`variant_${record?.variant?.id}_quantity`}
                    value={values[`variant_${record?.variant?.id}_quantity`]}
                    component={InputVertical}
                    label={''}
                    required={false}
                    type="number"
                    disabled={true} 
                    style={{ textAlign: 'center', background: '#F7F7FA', border: 'none', }}
                    placeholder="--"
                    customFeedbackLabel={' '}
                />
            }
        },
        (values?.status == 'completed' && {
            title: formatMessage({ defaultMessage: 'Số lượng nhập thực tế' }),
            dataIndex: 'variantUnit',
            key: 'variantUnit',
            align: 'center',
            width: 120,
            render: (_item, record) => {
                return <span>{record?.quantity}</span>
            }
        }),
        {
            title: <div className="d-flex align-items-center justify-content-center" style={{gap: 4}}><span>{formatMessage({ defaultMessage: "Tiền chiết khấu" })}</span>
                <OverlayTrigger
                    overlay={
                        <Tooltip>
                            {formatMessage({defaultMessage: 'Tổng tiền chiết khấu trước thuế'})}
                        </Tooltip>
                    }
                >
                    <i className="fas fa-info-circle"></i>
                </OverlayTrigger>
            </div>,
            dataIndex: "discount_price",
            key: "discount_price",
            align: "center",
            width: 250,

            render: (_item, record) => {
                return (
                    <Field
                        name={`variant_${record?.variant?.id}_discount_price`}
                        component={InputVertical}
                        placeholder={formatMessage({ defaultMessage: "Nhập tiền chiết khấu" })}
                        label={""}
                        type="number"
                        nameTxt={"--"}
                        required
                        customFeedbackLabel={" "}
                        disabled={true}
                        addOnRight={"đ"}
                    />
                );
            },
        },
        {
                    title:  <div className="d-flex align-items-center" style={{gap: 4}}><span>{formatMessage({ defaultMessage: "Thành tiền trước thuế GTGT" })}</span>
                        <OverlayTrigger
                            overlay={
                                <Tooltip>
                                    {formatMessage({defaultMessage: 'Thành tiền trước thuế GTGT = Đơn giá trước thuế * Số lượng - Tiền chiết khấu'})}
                                </Tooltip>
                            }
                        >
                            <i className="fas fa-info-circle"></i>
                        </OverlayTrigger>
                    </div>,
                    dataIndex: "paid_price",
                    key: "paid_price",
                    align: "center",
                    width: 250,
        
                    render: (_item, record) => {
                        return (
                            <div className="d-flex flex-column align-items-end">
                                <Field
                                    name={`variant_${record?.variant?.id}_total_price_before_vat`}
                                    component={InputVertical}
                                    placeholder={formatMessage({ defaultMessage: "Nhập thành tiền" })}
                                    label={""}
                                    type="number"
                                    disabled={true}
                                    nameTxt={"--"}
                                    required
                                    customFeedbackLabel={" "}
                                    addOnRight={"đ"}
                                />
                            </div>
                        );
                    },
                },
        {
            title: <div className="d-flex align-items-center" style={{gap: 4}}><span>{formatMessage({ defaultMessage: "Thuế suất GTGT" })}</span>
                <OverlayTrigger
                    overlay={
                        <Tooltip>
                            {formatMessage({defaultMessage: 'Thuế suất GTGT của hàng hoá'})}
                        </Tooltip>
                    }
                >
                    <i className="fas fa-info-circle"></i>
                </OverlayTrigger>
            </div>,
            dataIndex: "VAT",
            key: "VAT",
            align: "center",
            width: 250,
            render: (_item, record) => {
                return (
                    <div className="d-flex flex-column align-items-end">
                        <Field
                            name={`variant_${record?.variant?.id}_vat`}
                            component={InputVertical}
                            placeholder={formatMessage({ defaultMessage: "Nhập thuế GTGT" })}
                            label={""}
                            type="number"
                            nameTxt={"--"}
                            disabled={true}
                            required
                            customFeedbackLabel={" "}
                            addOnRight={"%"}
                        />
                    </div>
                );
            },
        },
        {
            title:  <div className="d-flex align-items-center" style={{gap: 4}}><span>{formatMessage({ defaultMessage: "Tiền thuế GTGT" })}</span>
                <OverlayTrigger
                    overlay={
                        <Tooltip>
                            {formatMessage({defaultMessage: 'Tiền thuế GTGT = Thuế suất * Thành tiền trước thuế GTGT'})}
                        </Tooltip>
                    }
                >
                    <i className="fas fa-info-circle"></i>
                </OverlayTrigger>
            </div>,
            dataIndex: "VAT_value",
            key: "VAT_value",
            align: "center",
            width: 250,
            render: (_item, record) => {
                return (
                    <div className="d-flex flex-column align-items-end">
                        <Field
                            name={`variant_${record?.variant?.id}_vat_value`}
                            component={InputVertical}
                            placeholder={formatMessage({ defaultMessage: "Nhập thuế GTGT" })}
                            label={""}
                            type="number"
                            nameTxt={"--"}
                            disabled={true}
                            required
                            customFeedbackLabel={" "}
                            addOnRight={"đ"}
                        />
                    </div>
                );
            },
        },
        {
            title: <div className="d-flex align-items-center" style={{gap: 4}}><span>{formatMessage({ defaultMessage: "Thành tiền sau thuế GTGT" })}</span>
                <OverlayTrigger
                    overlay={
                        <Tooltip>
                            {formatMessage({defaultMessage: 'Thành tiền sau thuế GTGT = Thành tiền trước thuế GTGT + Tiền thuế GTGT'})}
                        </Tooltip>
                    }
                >
                    <i className="fas fa-info-circle"></i>
                </OverlayTrigger>
            </div>,
            dataIndex: "id",
            key: "id",
            align: "center",
            width: 250,

            render: (_item, record) => {
                return (
                    <div className="d-flex flex-column align-items-end">
                        <Field
                            name={`variant_${record?.variant?.id}_total_price_after_vat`}
                            component={InputVertical}
                            placeholder={formatMessage({ defaultMessage: "Nhập thành tiền sau thuế GTGT" })}
                            label={""}
                            type="number"
                            disabled={true}
                            nameTxt={"--"}
                            required
                            customFeedbackLabel={" "}
                            addOnRight={"đ"}
                        />
                    </div>
                );
            },
        },
        (values?.status == 'completed' && {
            title: formatMessage({ defaultMessage: 'Chênh lệch SL' }),
            dataIndex: 'variantUnit',
            key: 'variantUnit',
            align: 'center',
            width: 150,
            render: (_item, record) => {
                const diffText = () => {
                    if (record?.quantity == null)
                        return <span className='text-center'>--</span>
                    if (record?.quantity > record?.quantity_plan)
                        return <span className='text-center' style={{ color: '#0ADC70', fontWeight: 'bold' }} >{`+${formatNumberToCurrency(record?.quantity - record?.quantity_plan)}`.slice(0, 8)}{`+${record?.quantity - record?.quantity_plan}`.length > 7 ? "..." : ''}</span>
                    if (record?.quantity < record?.quantity_plan)
                        return <span className='text-center' style={{ color: '#FF2A2D', fontWeight: 'bold' }} >{`${formatNumberToCurrency(record?.quantity - record?.quantity_plan)}`.slice(0, 8)}{`${record?.quantity - record?.quantity_plan}`.length > 7 ? "..." : ''}</span>
                    return <span className='text-center' style={{ fontWeight: 'bold' }}>0</span>
                }
                return <span>{diffText()}</span>
            }
        }),
        (values?.status == 'completed' && {
            title: formatMessage({ defaultMessage: 'Ghi chú' }),
            dataIndex: 'variantUnit',
            key: 'variantUnit',
            align: 'center',
            width: 300,
            render: (_item, record) => {
                return <span>{record?.note}</span>
            }
        }),
    ];

    const totalRecord = data?.sme_purchase_order_items_aggregate?.aggregate?.count || 0
    const totalPage = Math.ceil(totalRecord/limit)
    return (
        <Fragment>
            {!!dataResult && <ModalResult result={dataResult} onHide={() => {
                setDataResult(null)
            }}/>}
            {showConfirm?.show && <ModalConfirm show={showConfirm} 
                onHide={() => {
                    setShowConfirm({show: false})
                }}
                onConfirm={async () => {
                    let {data} = await updatePreAllocatedPurchaseOrder({
                        variables: {
                            id: Number(id),
                            items: variantsSelected?.map(variant => {
                                return {
                                    id: variant?.id,
                                    isPreAllocated: showConfirm?.isPreAllocated
                                }
                            })
                        }
                    })
                    if (data?.updatePreAllocatedPurchaseOrder?.success) {
                        setDataResult({
                            total: variantsSelected?.length,
                            totalError: data?.updatePreAllocatedPurchaseOrder?.errors?.length,
                            errors: data?.updatePreAllocatedPurchaseOrder?.errors?.map(item => {
                                const currentItem = variantsSelected?.find(variant => variant?.id == item?.id)
                                return {
                                    sku: currentItem?.variant?.sku,
                                    message: item?.message
                                }
                            })
                        })
                        setVariantsSelected([])
                    } else {
                        addToast(data?.updatePreAllocatedPurchaseOrder?.message, {appearance: 'error'})
                    }
                    setShowConfirm({
                        show: false
                    })
                }}
            />}
            <div className="d-flex align-items-center justify-content-between mb-4">
                <div className="input-icon" style={{ width: '50%' }}>
                    <input
                        type="text"
                        className="form-control"
                        placeholder={formatMessage({ defaultMessage: "Tên/SKU" })}
                        style={{ height: 40 }}
                        value={searchText}
                        onChange={(e) => {
                            setSearchText(e?.target?.value)
                        }}
                        onBlur={(e) => {
                            history.push(`${location?.pathname}?${queryString.stringify({
                                page: 1,
                                q: e.target.value
                            })}`)
                        }}
                        onKeyDown={e => {
                            if (e.keyCode == 13) {
                                history.push(`${location?.pathname}?${queryString.stringify({
                                    page: 1,
                                    q: e.target.value
                                })}`)
                            }
                        }}
                    />
                    <span><i className="flaticon2-search-1 icon-md"></i></span>
                </div>
                {/* {values?.status == 'approved' && <div>
                    <button
                        className="btn btn-outline-primary"
                        style={{ minWidth: 120, cursor: variantsSelected?.length == 0 ? 'not-allowed' : 'pointer' }}
                        disabled={variantsSelected?.length == 0}
                        onClick={() => {
                            setShowConfirm({
                                show: true, 
                                isPreAllocated: false
                            })
                        }}
                    >
                        <span>{formatMessage({ defaultMessage: 'Hủy tạm ứng' })}</span>
                    </button>
                    <button
                        className="btn btn-primary ml-2"
                        style={{ minWidth: 120, cursor: variantsSelected?.length == 0 ? 'not-allowed' : 'pointer' }}
                        disabled={variantsSelected?.length == 0}
                        onClick={() => {
                            setShowConfirm({
                                show: true, 
                                isPreAllocated: true
                            })
                        }}
                    >
                        <span>{formatMessage({ defaultMessage: 'Tạm ứng' })}</span>
                    </button>
                </div>} */}
            </div>
            <div style={{ position: 'relative' }}>
                {loadingProduct && (
                    <div style={{ position: 'absolute', top: '50%', left: '50%', zIndex: 99 }}>
                        <span className="spinner spinner-primary" />
                    </div>
                )}
                <Table
                    className="upbase-table"
                    style={loadingProduct ? { opacity: 0.4 } : {}}
                    columns={columns}
                    data={variantsOrder || []}
                    emptyText={<div className='d-flex flex-column align-items-center justify-content-center my-10'>
                        <img src={toAbsoluteUrl("/media/empty.png")} alt="image" width={80} />
                        <span className='mt-4'>{formatMessage({ defaultMessage: 'Chưa có hàng hóa' })}</span>
                    </div>}
                    tableLayout="auto"
                    scroll={{ y: 450, x: 'max-content' }}
                    sticky={{ offsetHeader: 0 }}
                />
            </div>
            <Pagination
                page={page}
                totalPage={totalPage}
                limit={limit}
                totalRecord={totalRecord}
                count={data?.sme_purchase_order_items?.length}
                basePath={`${location?.pathname}`}
                isShowEmpty={false}
            />
        </Fragment>
    )
};

export default memo(InfoProduct);