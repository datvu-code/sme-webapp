import { useMutation } from "@apollo/client";
import clsx from "clsx";
import { Field, useFormikContext } from "formik";
import { minBy } from "lodash";
import queryString from 'querystring';
import React, { memo, useCallback, useMemo, useState } from "react";
import { Alert, Dropdown } from "react-bootstrap";
import { useIntl } from "react-intl";
import { useHistory, useLocation } from 'react-router-dom';
import { useToasts } from "react-toast-notifications";
import { Card, InputVertical } from "../../../../_metronic/_partials/controls";
import mutate_retryCampaignItem from "../../../../graphql/mutate_retryCampaignItem";
import { useMarketingContext2 } from "../contexts/MarketingContext2";
import { LAZADA_SPECIAL_TYPE, SHOPEE_CAMPAIGN_TYPE, TIKTOK_CAMPAIGN_TYPE } from "../contexts/marketing-constants";
import Pagination from "../pagination";
import TableCampaignActions2 from "./TableCampaignActions2";
import { RadioGroup } from "../../../../_metronic/_partials/controls/forms/RadioGroup";
import { OPTIONS_PRODUCT_APPLY } from "../Constants";
import VariantVirtualPriceAlert from "./VariantVirtualPriceAlert";

const DetailCampaignEdit2 = ({
    setShowAddProduct, productSelect, setProductSelect,
    campaignDetail, isActionView,
    saleStatus, subject
}) => {
    const { paramsQuery, queryVariables, campaignItems, setCampaignItems, variantsPriceChanged } = useMarketingContext2();
    const { validateForm, setValues, values, handleSubmit, setFieldValue } = useFormikContext();
    const { typeCampaign, page, limit } = queryVariables;
    const [search, setSearch] = useState('');
    const { formatMessage } = useIntl();
    const history = useHistory();
    const location = useLocation();
    const { addToast } = useToasts();
    const paramType = useMemo(() => { return paramsQuery?.type || 2 }, [paramsQuery.type])
    const [retryCampaignItem, { loading: loadingRetryItem }] = useMutation(mutate_retryCampaignItem);

    const statusCampaignItems = useMemo(() => {
        const statusList = [
            {
                type: 2,
                title: formatMessage({ defaultMessage: 'Đồng bộ thành công' }),
                count: campaignItems?.filter(item => {
                    return values?.typeItem == 1
                        ? !item?.sync_error_message && item?.sync_status == 2
                        : item?.productVariants?.some(variant => !variant?.sync_error_message && variant?.sync_status == 2)
                })?.length
            },
            {
                type: 1,
                title: formatMessage({ defaultMessage: 'Đồng bộ lỗi' }),
                count: campaignItems?.filter(item => {
                    return values?.typeItem == 1
                        ? !!item?.sync_error_message
                        : item?.productVariants?.some(variant => !!variant?.sync_error_message)
                })?.length

            },
            {
                type: 3,
                title: formatMessage({ defaultMessage: 'Chưa đồng bộ' }),
                count: campaignItems?.filter(item => {
                    return values?.typeItem == 1
                        ? item?.sync_status == 1
                        : item?.productVariants?.some(variant => variant?.sync_status == 1)
                })?.length

            },
        ];

        return statusList
    }, [campaignItems]);

    const [dataTable, dataPaginate] = useMemo(() => {
        let data = [];
        if (paramsQuery?.type) {
            data = campaignItems?.filter(item => {
                if (paramsQuery?.type == 1) {
                    return values?.typeItem == 1
                        ? !!item?.sync_error_message
                        : item?.productVariants?.some(variant => !!variant?.sync_error_message)
                }
                if (paramsQuery?.type == 2) {
                    return values?.typeItem == 1
                        ? !item?.sync_error_message && item?.sync_status == 2
                        : item?.productVariants?.some(variant => !variant?.sync_error_message && variant?.sync_status == 2)
                }
                if (paramsQuery?.type == 3) {
                    return values?.typeItem == 1
                        ? item?.sync_status == 1
                        : item?.productVariants?.some(variant => variant?.sync_status == 1)
                }

                return true
            })
        } else {
            data = campaignItems
        }

        return [
            data?.slice((page - 1) * limit, page * limit)?.filter(item => item?.name?.includes(search) || item?.sku?.includes(search) || item?.productVariants?.some(vr => vr?.sku?.includes(search))),
            data?.filter(item => item?.name?.includes(search) || item?.sku?.includes(search) || item?.productVariants?.some(vr => vr?.sku?.includes(search)))
        ]
    }, [campaignItems, page, limit, paramsQuery, search]);

    const isSelectedAll = useMemo(() => {
        if (dataTable?.length == 0) return false;

        return dataTable?.every(product => productSelect?.some(item => item?.id == product?.id));
    }, [productSelect, dataTable]);

    const handleSelectAll = useCallback(
        (e) => {
            if (isSelectedAll) {
                setProductSelect(prev => prev.filter(item => !dataTable?.some(variant => variant?.id == item?.id)))
            } else {
                const data_filtered = dataTable?.filter(
                    _product => !productSelect?.some(__ => __?.id == _product?.id)
                )
                setProductSelect(prev => [...prev, ...data_filtered]);
            }
        }, [productSelect, dataTable, isSelectedAll]
    );

    const showTabs = campaignDetail?.status != 1 && values?.type != LAZADA_SPECIAL_TYPE
    const disableActionAll = !productSelect.length || isActionView

    const onRetryCampaignItems = async (products) => {
        const { data } = await retryCampaignItem({
            variables: {
                campaign_id: values?.id,
                list_campaign_item_id: values?.typeItem == 1
                    ? products?.map(p => p?.campaign_item_id)
                    : products?.map(_ => _?.productVariants)?.flat()?.filter(variant => !!variant?.sync_error_message)?.map(item => item?.campaign_item_id)
            }
        })
        if (data?.mktRetryCampaignItem?.success) {
            addToast(formatMessage({ defaultMessage: 'Đồng bộ hàng hóa thành công' }), { appearance: 'success' })
        } else {
            addToast(data?.mktRetryCampaignItem?.message, { appearance: 'error' })
        }
    }

    const _TYPE_DISCOUNT_BULK_DEAL = (+values?.type) == TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_BULK_DEAL.type
    const _TYPE_DISCOUNT_PROMOTION_COMBO = (+values?.type) == SHOPEE_CAMPAIGN_TYPE.TYPE_DISCOUNT_PROMOTION_COMBO.type

    return (
        <Card>
            <div className="d-flex flex-column pb-4 mt-4">
                <strong style={{ fontSize: 14, color: '#000', marginLeft: '12.5px' }}>{subject}</strong>
            </div>
            {_TYPE_DISCOUNT_BULK_DEAL && <div className="row mx-2">
                <div className="col-2">
                    <span>{formatMessage({ defaultMessage: 'Sản phẩm được áp dụng' })}</span>
                    <span className="text-danger">*</span>
                </div>
                <div className='col-4 '>
                    <Field
                        name="typeItem"
                        component={RadioGroup}
                        curr
                        disabled={isActionView || (!!campaignDetail?.ref_id)}
                        customFeedbackLabel={' '}
                        options={OPTIONS_PRODUCT_APPLY}
                        onChangeOption={() => {
                            if (values[`typeItem`] == 1) {
                                setFieldValue('typeItem', 3)
                            } else {
                                setFieldValue('typeItem', 1)
                            }
                        }}
                    />
                </div>
            </div>}

            {values["typeItem"] != 3 && <>
                <div className="d-flex justify-content-between mx-4">
                    <div style={{ lineHeight: "36px" }}>
                        {formatMessage({ defaultMessage: "Thêm sản phẩm vào chương trình khuyến mãi sàn" })}
                    </div>
                    <div className='d-flex align-items-center'>
                        <button
                            type="button"
                            onClick={() => setShowAddProduct(true)}
                            className="btn btn"
                            disabled={!values?.store || isActionView}
                            style={{ border: "1px solid #ff5629", color: "#ff5629" }}
                        >
                            {formatMessage({ defaultMessage: '+ Thêm sản phẩm' })}
                        </button>
                    </div>
                </div>
                {
                    typeCampaign != LAZADA_SPECIAL_TYPE && values?.type != LAZADA_SPECIAL_TYPE && (<><div className='ml-1 row align-items-end mb-8'>
                        <div className="col-6 input-icon d-dlex" >
                            <p className="text-muted mb-4" style={{ height: "18px" }}></p>
                            <input
                                type="text"
                                className="form-control"
                                placeholder={formatMessage({ defaultMessage: "Tên sản phẩm/SKU" })}
                                style={{ height: 40 }}
                                onBlur={(e) => {
                                    setSearch(e.target.value)
                                }}
                                onKeyDown={e => {
                                    if (e.keyCode == 13) {
                                        setSearch(e.target.value)
                                    }
                                }}
                            />
                            <span><i className="flaticon2-search-1 icon-md ml-6" style={{ position: 'absolute', top: 50 }}></i></span>
                        </div>
                        {!isActionView && (!_TYPE_DISCOUNT_PROMOTION_COMBO && !_TYPE_DISCOUNT_BULK_DEAL) && <div className='col-2 d-dlex flex-row'>
                            <p className="text-muted mb-4">{formatMessage({ defaultMessage: 'Giảm giá' })}</p>
                            <Field
                                name={`discount_percent`}
                                value={values.discount_percent}
                                component={InputVertical}
                                disabled={isActionView}
                                type='number'
                                placeholder=""
                                style={{ padding: '0 10px' }}
                                addOnRight={'%'}
                            />
                        </div>}
                        <div className='col-2'></div>
                        <div className='col-2 d-dlex flex-row'>
                            {!isActionView && (!_TYPE_DISCOUNT_PROMOTION_COMBO && !_TYPE_DISCOUNT_BULK_DEAL) && <button
                                className="btn btn-primary btn-elevate mt-6"
                                style={{ padding: '10px 20px' }}
                                disabled={isActionView}
                                onClick={async (e) => {
                                    e.preventDefault();
                                    const totalError = await validateForm()
                                    if (Object.keys(totalError)?.filter((item) => {
                                        return ['quantity_per_user_number', 'quantity_number', 'discount_percent', 'discount_value'].includes(item)
                                    })?.length > 0) {
                                        handleSubmit();
                                        return;
                                    } else {
                                        // if (values?.status == 2 && paramsQuery?.type != 3) return;
                                        let formUpdate = { ...values };
                                        (campaignItems || [])?.filter(item => { // filter để áp giá trị hàng loạt vào tab tương ứng, không áp sang các tab khác
                                            if (!showTabs) return true;

                                            if (paramType == 1) {
                                                return values?.typeItem == 1
                                                    ? !!item?.sync_error_message
                                                    : item?.productVariants?.some(variant => !!variant?.sync_error_message)
                                            }
                                            if (paramType == 2) {
                                                return values?.typeItem == 1
                                                    ? !item?.sync_error_message && item?.sync_status == 2
                                                    : item?.productVariants?.some(variant => !variant?.sync_error_message && variant?.sync_status == 2)
                                            }
                                            if (paramType == 3) {
                                                return values?.typeItem == 1
                                                    ? item?.sync_status == 1
                                                    : item?.productVariants?.some(variant => variant?.sync_status == 1)
                                            }
                                        })?.forEach(product => {
                                            const minPriceVariant = minBy(product?.productVariants || [], 'price')?.price;

                                            if (values?.typeItem == 1) {
                                                // if (values?.typeDiscount == 1) {
                                                //     if (values[`discount_value`] != null) {
                                                //         formUpdate[`campaign-${product?.id}-discount-value`] = +values[`discount_value`]
                                                //         formUpdate[`campaign-${product.id}-promotion_price`] = minPriceVariant - values[`discount_value`]
                                                //     }
                                                // } else {
                                                if (values[`discount_percent`] != null) {
                                                    formUpdate[`campaign-${product?.id}-discount-percent`] = +values[`discount_percent`]
                                                    formUpdate[`campaign-${product.id}-promotion_price`] = Math.ceil(minPriceVariant - values[`discount_percent`] / 100 * minPriceVariant)
                                                }
                                                // }
                                            }

                                            if (values?.typeItem == 2) {
                                                (product?.productVariants || []).forEach(variant => {
                                                    // if (!values[`campaign-${product?.id}-${variant?.id}-active`]) return;
                                                    // if (values[`quantity_per_user`].value == 2) {
                                                    //     formUpdate[`campaign-${product?.id}-${variant?.id}-quantity_per_user_number`] = +values[`quantity_per_user_number`]
                                                    //     formUpdate[`campaign-${product?.id}-${variant?.id}-quantity_per_user`] = OPTIONS_TYPE_LIMIT[1]

                                                    //     if (isShopee) {
                                                    //         formUpdate[`campaign-${product?.id}-quantity_per_user_number`] = +values[`quantity_per_user_number`]
                                                    //         formUpdate[`campaign-${product?.id}-quantity_per_user`] = OPTIONS_TYPE_LIMIT[1]
                                                    //     }
                                                    // } else {
                                                    //     formUpdate[`campaign-${product?.id}-${variant?.id}-quantity_per_user`] = OPTIONS_TYPE_LIMIT[0]
                                                    //     if (isShopee) {
                                                    //         formUpdate[`campaign-${product?.id}-quantity_per_user`] = OPTIONS_TYPE_LIMIT[0]
                                                    //     }
                                                    // }
                                                    // if (values[`quantity`].value == 2) {
                                                    //     formUpdate[`campaign-${product?.id}-${variant?.id}-purchase_limit`] = OPTIONS_TYPE_LIMIT[1]
                                                    //     formUpdate[`campaign-${product?.id}-${variant?.id}-purchase_limit_number`] = +values[`quantity_number`]
                                                    // } else {
                                                    //     formUpdate[`campaign-${product?.id}-${variant?.id}-purchase_limit`] = OPTIONS_TYPE_LIMIT[0]
                                                    // }

                                                    // if (values?.typeDiscount == 1) {
                                                    //     if (values[`discount_value`] != null) {
                                                    //         formUpdate[`campaign-${product?.id}-${variant?.id}-discount-value`] = +values[`discount_value`]
                                                    //         formUpdate[`campaign-${product.id}-${variant?.id}-promotion_price`] = variant?.price < values[`discount_value`] ? "" : variant?.price - values[`discount_value`]
                                                    //     }
                                                    // } else {
                                                    if (values[`discount_percent`] != null) {
                                                        formUpdate[`campaign-${product?.id}-${variant?.id}-discount-percent`] = +values[`discount_percent`]
                                                        formUpdate[`campaign-${product.id}-${variant?.id}-promotion_price`] = Math.ceil(variant?.price - values[`discount_percent`] / 100 * variant?.price)
                                                    }
                                                    // }
                                                })
                                            }
                                        })
                                        setValues(formUpdate)
                                    }
                                }}
                            >
                                {formatMessage({ defaultMessage: 'ÁP DỤNG CHO TẤT CẢ' })}
                            </button>}
                        </div>
                    </div>
                        <div className='row mb-4 ml-4 d-dlex align-items-center' style={{ position: 'sticky', top: 44, zIndex: 9, background: '#fff' }}>
                            <span style={{ color: '#ff5629' }} className='mr-4'>Đã chọn {productSelect?.length}</span>
                            <Dropdown drop='down'>
                                <Dropdown.Toggle disabled={disableActionAll} className={`${disableActionAll ? 'btn-dark' : 'btn-primary'} btn`} >
                                    {formatMessage({ defaultMessage: "Thao tác" })}
                                </Dropdown.Toggle>
                                <Dropdown.Menu>
                                    <>
                                        <Dropdown.Item className="mb-1 d-flex"
                                            onClick={(e) => {
                                                e.preventDefault()
                                                if (isActionView) return
                                                let productSelectIds = productSelect?.map(item => item.id)
                                                let newProduct = campaignItems?.filter(item => {
                                                    return !productSelectIds.includes(item?.id)
                                                })
                                                setCampaignItems(newProduct);
                                                setProductSelect([])
                                            }}>
                                            {formatMessage({ defaultMessage: "Xóa hàng loạt" })}
                                        </Dropdown.Item>
                                        {paramType == 1 && <Dropdown.Item className="mb-1 d-flex" onClick={async () => {
                                            if (isActionView) return
                                            onRetryCampaignItems(productSelect)
                                        }} >
                                            {formatMessage({ defaultMessage: `Đồng bộ lại` })}
                                        </Dropdown.Item>}
                                    </>
                                </Dropdown.Menu>
                            </Dropdown>
                        </div></>)
                }
                <VariantVirtualPriceAlert variantsPriceChanged={variantsPriceChanged} />



                {
                    showTabs &&
                    <ul className="nav nav-tabs ml-4" id="myTab" role="tablist"
                        style={{ position: 'sticky', top: 80, zIndex: 1, background: '#fff', borderBottom: 'none' }}>
                        {statusCampaignItems?.map(item => {
                            return (
                                <li className={clsx(`product-status-nav nav-item`, { active: paramType == item?.type })}>
                                    <a
                                        className={clsx(`nav-link font-weight-normal`, { active: paramType == item?.type })}
                                        style={{ fontSize: '13px', minWidth: 100, }}
                                        onClick={e => {
                                            if (paramType != item?.type)
                                                setProductSelect([]);
                                            history.push(`${location.pathname}?${queryString.stringify({
                                                ...paramsQuery,
                                                page: 1,
                                                type: item?.type,
                                            })}`)
                                        }}
                                    >
                                        {`${item?.title} (${item?.count})`}
                                    </a>
                                </li>
                            )
                        })}
                    </ul>
                }
                <TableCampaignActions2
                    search={search}
                    stickyTop={campaignDetail?.status != 1 && values?.type != LAZADA_SPECIAL_TYPE ? 118 : 80}
                    isEdit
                    isActionView={isActionView}
                    productSelect={productSelect}
                    setProductSelect={setProductSelect}
                    isSelectedAll={isSelectedAll}
                    handleSelectAll={handleSelectAll}
                    // onRetryCampaignItems={onRetryCampaignItems}
                    loading={loadingRetryItem}
                    saleStatus={saleStatus}
                />

                <Pagination
                    page={page}
                    totalPage={Math.ceil(dataPaginate?.length / limit)}
                    limit={limit}
                    totalRecord={dataPaginate?.length}
                    count={page * limit >= dataPaginate?.length ? (dataPaginate?.length - (page - 1) * limit) : limit}
                    basePath={`/marketing/sale-2/${campaignDetail?.id}`}
                    emptyTitle={formatMessage({ defaultMessage: 'Chưa có hàng hóa nào.' })}
                />
            </>}


        </Card >
    )
}

export default memo(DetailCampaignEdit2);