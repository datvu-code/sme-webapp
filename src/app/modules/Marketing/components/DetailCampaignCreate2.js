import { Field, useFormikContext } from "formik";
import React, { memo, useState } from "react";
import { Alert, Dropdown } from "react-bootstrap";
import { useIntl } from "react-intl";
import { Card, InputVertical } from "../../../../_metronic/_partials/controls";
import { useMarketingContext2 } from "../contexts/MarketingContext2";
import Pagination from "../pagination";
import TableCampaignActions2 from "./TableCampaignActions2";
import { SHOPEE_CAMPAIGN_TYPE, TIKTOK_CAMPAIGN_TYPE } from "../contexts/marketing-constants";
import { OPTIONS_PRODUCT_APPLY } from "../Constants";
import { RadioGroup } from "../../../../_metronic/_partials/controls/forms/RadioGroup";
import VariantVirtualPriceAlert from "./VariantVirtualPriceAlert";

const DetailCampaignCreate2 = ({
    setShowAddProduct, productSelect, setProductSelect, isSelectedAll, handleSelectAll
}) => {
    const { queryVariables, campaignItems, setCampaignItems, variantsPriceChanged } = useMarketingContext2();
    const { validateForm, setValues, values, handleSubmit, setFieldValue } = useFormikContext();
    const { page, limit, typeCampaign } = queryVariables;
    const [search, setSearch] = useState('');
    const { formatMessage } = useIntl();

    const _TYPE_DISCOUNT_BULK_DEAL = (+typeCampaign) == TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_BULK_DEAL.type
    const _TYPE_DISCOUNT_PROMOTION_COMBO = (+typeCampaign) == SHOPEE_CAMPAIGN_TYPE.TYPE_DISCOUNT_PROMOTION_COMBO.type

    return (
        <Card>
            <div className="d-flex flex-column pb-4 mt-4">
                <strong style={{ fontSize: 14, color: '#000', marginLeft: '12.5px' }}>
                    {formatMessage({ defaultMessage: 'SẢN PHẨM KHUYẾN MÃI' })}
                </strong>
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
                        // disabled={isActionView || (isEdit && values?.status == 2 && !!voucherDetail?.ref_id)}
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
            {values[`typeItem`] != 3 && <>
                <div className="d-flex justify-content-between mx-4 pb-4 mt-4">
                    <div>
                        {(_TYPE_DISCOUNT_BULK_DEAL || _TYPE_DISCOUNT_PROMOTION_COMBO) && <div className="d-flex align-items-center">
                            <span className="mr-12">{formatMessage({ defaultMessage: 'Thêm sản phẩm vào chương trình khuyến mãi sàn' })}</span>
                        </div>}
                    </div>
                    <div className='d-flex align-items-center'>
                        <button
                            type="button"
                            onClick={() => setShowAddProduct(true)}
                            className="btn btn"
                            disabled={!values?.store}
                            style={{ border: "1px solid #ff5629", color: "#ff5629" }}
                        >
                            {formatMessage({ defaultMessage: '+ Thêm sản phẩm' })}
                        </button>
                    </div>
                </div>
                <div className='row mb-8 ml-1'>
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
                    {(!_TYPE_DISCOUNT_PROMOTION_COMBO && !_TYPE_DISCOUNT_BULK_DEAL) && <div className='col-2 d-dlex flex-row'>
                        <p className="text-muted mb-4">{formatMessage({ defaultMessage: 'Giảm giá' })}</p>
                        <Field
                            name={`discount_percent`}
                            value={values.discount_percent}
                            component={InputVertical}
                            type='number'
                            placeholder=""
                            style={{ padding: '0 10px' }}
                            addOnRight={'%'}
                        />
                    </div>}
                    <div className='col-2'></div>
                    {(!_TYPE_DISCOUNT_PROMOTION_COMBO && !_TYPE_DISCOUNT_BULK_DEAL) && <div className='col-2 d-dlex flex-row'>
                        <button
                            className="btn btn-primary btn-elevate mt-8"
                            style={{ padding: '10px 20px' }}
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
                                    (campaignItems || []).forEach(product => {
                                        if (values?.typeItem == 1) {
                                            //     // if (values?.typeDiscount == 1) {
                                            //     //     if (values[`discount_value`] != null) {
                                            //     //         formUpdate[`campaign-${product?.id}-discount-value`] = +values[`discount_value`]
                                            //     //         formUpdate[`campaign-${product.id}-promotion_price`] = minPriceVariant - values[`discount_value`]
                                            //     //     }
                                            //     // } else {
                                            //         if (values[`discount_percent`] != null) {
                                            //             formUpdate[`campaign-${product?.id}-discount-percent`] = +values[`discount_percent`]
                                            //             formUpdate[`campaign-${product.id}-promotion_price`] = Math.ceil(minPriceVariant - values[`discount_percent`] / 100 * minPriceVariant)
                                            //         }
                                            //     // }
                                        }

                                        if (values?.typeItem == 2) {
                                            (product?.productVariants || []).forEach(variant => {
                                                if (values?.typeDiscount == 1) {
                                                    // if (values[`discount_value`] != null) {
                                                    //     formUpdate[`campaign-${product?.id}-${variant?.id}-discount-value`] = +values[`discount_value`]
                                                    //     formUpdate[`campaign-${product.id}-${variant?.id}-promotion_price`] = variant?.price < values[`discount_value`] ? '' : variant?.price - values[`discount_value`]
                                                    // }
                                                } else {
                                                    if (values[`discount_percent`] != null) {
                                                        formUpdate[`campaign-${product?.id}-${variant?.id}-discount-percent`] = +values[`discount_percent`]
                                                        formUpdate[`campaign-${product.id}-${variant?.id}-promotion_price`] = Math.ceil(variant?.price - values[`discount_percent`] / 100 * variant?.price)
                                                    }
                                                }
                                            })
                                        }
                                    })
                                    setValues(formUpdate)
                                }
                            }}
                        >
                            {formatMessage({ defaultMessage: 'ÁP DỤNG CHO TẤT CẢ' })}
                        </button>
                    </div>}
                </div>
                <div
                    className='row mb-4 ml-4 d-dlex align-items-center'
                    style={{ position: 'sticky', top: 44, zIndex: 9, background: '#fff' }}
                >
                    <span style={{ color: '#ff5629' }} className='mr-4'>Đã chọn {productSelect?.length}</span>
                    <Dropdown drop='down'>
                        <Dropdown.Toggle disabled={!productSelect.length} className={`${productSelect?.length ? 'btn-primary' : 'btn-darkk'} btn`} >
                            {formatMessage({ defaultMessage: "Thao tác" })}
                        </Dropdown.Toggle>
                        <Dropdown.Menu>
                            <>
                                <Dropdown.Item className="mb-1 d-flex"
                                    onClick={(e) => {
                                        e.preventDefault()
                                        let productSelectIds = productSelect?.map(item => item.id)
                                        let newProduct = campaignItems?.filter(item => {
                                            return !productSelectIds.includes(item?.id)
                                        })
                                        setCampaignItems(newProduct);
                                        setProductSelect([])
                                    }}>
                                    {formatMessage({ defaultMessage: "Xóa hàng loạt" })}
                                </Dropdown.Item>
                            </>
                        </Dropdown.Menu>
                    </Dropdown>
                </div>
                <VariantVirtualPriceAlert variantsPriceChanged={variantsPriceChanged} />


                <TableCampaignActions2
                    stickyTop={80}
                    search={search}
                    productSelect={productSelect}
                    setProductSelect={setProductSelect}
                    isSelectedAll={isSelectedAll}
                    handleSelectAll={handleSelectAll}
                />

                <Pagination
                    page={page}
                    totalPage={Math.ceil(campaignItems?.filter(item => item?.name?.includes(search) || item?.sku?.includes(search) || item?.productVariants?.some(vr => vr?.sku?.includes(search)))?.length / limit)}
                    limit={limit}
                    totalRecord={campaignItems?.filter(item => item?.name?.includes(search) || item?.sku?.includes(search) || item?.productVariants?.some(vr => vr?.sku?.includes(search)))?.length}
                    count={page * limit >= campaignItems?.filter(item => item?.name?.includes(search) || item?.sku?.includes(search) || item?.productVariants?.some(vr => vr?.sku?.includes(search)))?.length ? (campaignItems?.filter(item => item?.name?.includes(search) || item?.sku?.includes(search) || item?.productVariants?.some(vr => vr?.sku?.includes(search)))?.length - (page - 1) * limit) : limit}
                    basePath={`/marketing/campaign-create-new-v2`}
                    emptyTitle={formatMessage({ defaultMessage: 'Chưa có hàng hóa nào.' })}
                />
            </>}

        </Card>
    )
}

export default memo(DetailCampaignCreate2);