import { useMutation } from "@apollo/client";
import clsx from "clsx";
import { Field, useFormikContext } from "formik";
import { minBy } from "lodash";
import queryString from 'querystring';
import React, { memo, useCallback, useMemo, useState } from "react";
import { Dropdown } from "react-bootstrap";
import { useIntl } from "react-intl";
import { useHistory, useLocation } from 'react-router-dom';
import { useToasts } from "react-toast-notifications";
import { Card, InputVertical } from "../../../../_metronic/_partials/controls";
import mutate_retryCampaignItem from "../../../../graphql/mutate_retryCampaignItem";
import { useMarketingContext2 } from "../contexts/MarketingContext2";
import { LAZADA_SPECIAL_TYPE } from "../contexts/marketing-constants";
import TableCampaignActions2SubItems from "./TableCampaignActions2SubItems";
import PaginationModal from "../../../../components/PaginationModal";

const DetailCampaignEdit2SubItems = ({
    setShowAddProduct, productSelect, setProductSelect,
    campaignDetail, isActionView,
    saleStatus, subject
}) => {
    const { paramsQuery, queryVariables, campaignSubItems, setCampaignSubItems } = useMarketingContext2();
    const { validateForm, setValues, values, handleSubmit } = useFormikContext();
    const { typeCampaign } = queryVariables;
    const [limit, setLimit] = useState(25);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const { formatMessage } = useIntl();
    const history = useHistory();
    const location = useLocation();
    const { addToast } = useToasts();
    const paramType = useMemo(() => { return paramsQuery?._type || 2 }, [paramsQuery._type])
    const [retryCampaignItem, { loading: loadingRetryItem }] = useMutation(mutate_retryCampaignItem);

    const statusCampaignItems = useMemo(() => {
        const statusList = [
            {
                type: 2,
                title: formatMessage({ defaultMessage: 'Đồng bộ thành công' }),
                count: campaignSubItems?.filter(item => {
                    return values?.typeItem == 1
                        ? !item?.sync_error_message && item?.sync_status == 2
                        : item?.productVariants?.some(variant => !variant?.sync_error_message && variant?.sync_status == 2)
                })?.length
            },
            {
                type: 1,
                title: formatMessage({ defaultMessage: 'Đồng bộ lỗi' }),
                count: campaignSubItems?.filter(item => {
                    return values?.typeItem == 1
                        ? !!item?.sync_error_message
                        : item?.productVariants?.some(variant => !!variant?.sync_error_message)
                })?.length

            },
            {
                type: 3,
                title: formatMessage({ defaultMessage: 'Chưa đồng bộ' }),
                count: campaignSubItems?.filter(item => {
                    return values?.typeItem == 1
                        ? item?.sync_status == 1
                        : item?.productVariants?.some(variant => variant?.sync_status == 1)
                })?.length

            },
        ];

        return statusList
    }, [campaignSubItems]);

    const [dataTable, dataPaginate] = useMemo(() => {
        let data = [];
        if (paramType) {
            data = campaignSubItems?.filter(item => {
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

                return true
            })
        } else {
            data = campaignSubItems
        }
        console.log(paramType, campaignSubItems, data);
        return [
            data?.slice((page - 1) * limit, page * limit)?.filter(item => item?.name?.includes(search) || item?.sku?.includes(search) || item?.productVariants?.some(vr => vr?.sku?.includes(search))),
            data?.filter(item => item?.name?.includes(search) || item?.sku?.includes(search) || item?.productVariants?.some(vr => vr?.sku?.includes(search)))
        ]
    }, [campaignSubItems, page, limit, paramType, search]);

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

    return (
        <Card>
            <div className="d-flex flex-column pb-4 mt-4">
                <strong style={{ fontSize: 14, color: '#000', marginLeft: '12.5px' }}>{subject}</strong>
            </div>
            <div className="d-flex justify-content-between mx-4">
                <div style={{ lineHeight: "36px" }}>
                    {formatMessage({ defaultMessage: "Thêm quà tặng vào chương trình khuyến mãi sàn" })}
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
            {typeCampaign != LAZADA_SPECIAL_TYPE && values?.type != LAZADA_SPECIAL_TYPE && (<><div className='ml-1 row align-items-end mb-8'>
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
                {!isActionView && <div className='col-2 d-dlex flex-row'>
                    <p className="text-muted mb-4">{formatMessage({ defaultMessage: 'Giảm giá' })}</p>
                    <Field
                        name={`discount_percent_sub_item`}
                        value={values?.discount_percent_sub_item}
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
                    {!isActionView && <button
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
                                let formUpdate = { ...values };
                                (campaignSubItems || [])?.filter(item => { // filter để áp giá trị hàng loạt vào tab tương ứng, không áp sang các tab khác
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
                                        if (values[`discount_percent_sub_item`] != null) {
                                            formUpdate[`campaign-${product?.id}-discount-percent_sub_item`] = +values[`discount_percent_sub_item`]
                                            formUpdate[`campaign-${product.id}-promotion_price_sub_item`] = Math.ceil(minPriceVariant - values[`discount_percent_sub_item`] / 100 * minPriceVariant)
                                        }
                                    }

                                    if (values?.typeItem == 2) {
                                        (product?.productVariants || []).forEach(variant => {
                                            if (values[`discount_percent_sub_item`] != null) {
                                                formUpdate[`campaign-${product?.id}-${variant?.id}-discount-percent_sub_item`] = +values[`discount_percent_sub_item`]
                                                formUpdate[`campaign-${product.id}-${variant?.id}-promotion_price_sub_item`] = Math.ceil(variant?.price - values[`discount_percent_sub_item`] / 100 * variant?.price)
                                            }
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
                                        let newProduct = campaignSubItems?.filter(item => {
                                            return !productSelectIds.includes(item?.id)
                                        })
                                        setCampaignSubItems(newProduct);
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
                </div></>)}

            {showTabs &&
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
                                        setPage(1)
                                        history.push(`${location.pathname}?${queryString.stringify({
                                            ...paramsQuery,
                                            _type: item?.type,
                                        })}`)
                                    }}
                                >
                                    {`${item?.title} (${item?.count})`}
                                </a>
                            </li>
                        )
                    })}
                </ul>}

            <TableCampaignActions2SubItems
                search={search}
                stickyTop={campaignDetail?.status != 1 && values?.type != LAZADA_SPECIAL_TYPE ? 118 : 80}
                isEdit
                isActionView={isActionView}
                productSelect={productSelect}
                setProductSelect={setProductSelect}
                isSelectedAll={isSelectedAll}
                handleSelectAll={handleSelectAll}
                loading={loadingRetryItem}
                saleStatus={saleStatus}
                suffix={"_sub_item"}
                page={page}
                limit={limit}
                paramType={paramType}
            />

            <PaginationModal
                page={page}
                limit={limit}
                onSizePage={(limit) => {
                    setPage(1);
                    setLimit(limit);
                }}
                emptyTitle={formatMessage({ defaultMessage: 'Chưa có hàng hóa nào.' })}
                onPanigate={(page) => setPage(page)}
                totalPage={Math.ceil(dataPaginate?.length / limit)}
                totalRecord={dataPaginate?.length}
                count={page * limit >= dataPaginate?.length ? (dataPaginate?.length - (page - 1) * limit) : limit}
            />
        </Card>
    )
}

export default memo(DetailCampaignEdit2SubItems);