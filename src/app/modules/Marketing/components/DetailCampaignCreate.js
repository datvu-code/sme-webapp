import React, { memo, useState } from "react";
import { Card, InputVertical } from "../../../../_metronic/_partials/controls";
import { useIntl } from "react-intl";
import { OPTIONS_ITEM_TYPE, OPTIONS_TYPE_LIMIT, TABS_DETAILS } from "../Constants";
import { Field, useFormikContext } from "formik";
import { useMarketingContext } from "../contexts/MarketingContext";
import { useHistory, useLocation } from 'react-router-dom';
import Select from 'react-select';
import TableCampaignActions from "./TableCampaignActions";
import SupportFeature from "../campaign-create/SupportFeature";
import { Alert, Dropdown } from "react-bootstrap";
import queryString from 'querystring';
import { RadioGroup } from "../../../../_metronic/_partials/controls/forms/RadioGroup";
import { minBy } from "lodash";
import Pagination from "../pagination";
import { CREATE_ON_UPS, LAZADA_SPECIAL_TYPE, SHOPEE_CAMPAIGN_TYPE, TIKTOK_CAMPAIGN_TYPE } from "../contexts/marketing-constants";
import VariantVirtualPriceAlert from "./VariantVirtualPriceAlert";

const DetailCampaignCreate = ({
    setShowImportCampaignDiscount, setShowImportCampaignItems, setShowAddProduct, productSelect, setProductSelect, isEdit = false,
    createFrameImgBatch, removeFrameImgBatch, setShowWarningItemType, isSelectedAll, handleSelectAll
}) => {
    const { isCreateFlashsaleShopee, paramsQuery, queryVariables, campaignItems, setCampaignItems, variantsPriceChanged } = useMarketingContext();
    const { setFieldValue, validateForm, setValues, values, handleSubmit } = useFormikContext();
    const { typeCampaign, page, limit } = queryVariables;
    const [search, setSearch] = useState('');
    const { formatMessage } = useIntl();
    const history = useHistory();
    const location = useLocation();
    const hasSupportFeature = [SHOPEE_CAMPAIGN_TYPE.TYPE_DISCOUNT_SHOPEE.type, TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_TIKTOK.type, TIKTOK_CAMPAIGN_TYPE.TYPE_FLASH_SALE_TIKOK.type].includes(+typeCampaign)
    return (
        <Card>
            <div className="d-flex flex-column pb-4 mt-4">
                <strong
                    style={{ fontSize: 14, color: '#000', marginLeft: '12.5px' }}
                >
                    {formatMessage({ defaultMessage: 'CHI TIẾT' })}
                </strong>
            </div>
            {hasSupportFeature &&
                <div className="col-12 d-flex w-100 mb-4 mt-4" style={{ zIndex: 1 }}>
                    <div style={{ flex: 1 }}>
                        <ul className="nav nav-tabs">
                            {TABS_DETAILS.map((tab, index) => {
                                const isTabActive = (paramsQuery?.tab || 1) == tab?.status
                                if (isCreateFlashsaleShopee && tab.status == 2) return null
                                return (
                                    <li key={index} onClick={() => history.push(`${location.pathname}?${queryString.stringify({ ...paramsQuery, page: 1, tab: tab?.status })}`)}>
                                        <a style={{ fontSize: "16px" }} className={`nav-link ${isTabActive ? "active" : ""}`}>{tab?.title}</a>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                </div>}
            {paramsQuery?.tab != 2 ? (
                <>
                    <div className="d-flex justify-content-between mx-4 pb-4 mt-4">
                        <div>
                            <div className="d-flex align-items-center">
                                <span className="mr-12">{formatMessage({ defaultMessage: 'Chọn sản phẩm hoặc hàng hoá bạn muốn đặt giá khuyến mãi' })}</span>
                                <Field
                                    name="typeItem"
                                    component={RadioGroup}
                                    isCenter
                                    customFeedbackLabel={' '}
                                    disabled={isCreateFlashsaleShopee}
                                    options={OPTIONS_ITEM_TYPE.filter(opt => {
                                        if ((typeCampaign == SHOPEE_CAMPAIGN_TYPE.TYPE_DISCOUNT_SHOPEE.type || !!Object.values(SHOPEE_CAMPAIGN_TYPE).find(ob => ob.type == typeCampaign && ob.note == CREATE_ON_UPS)) && opt.value == 1)
                                            return false;
                                        return true
                                    })}

                                    onChangeOption={() => {
                                        if (campaignItems?.length > 0) {
                                            setShowWarningItemType(true);
                                            return;
                                        }

                                        if (values[`typeItem`] == 1) {
                                            setFieldValue('typeItem', 2)
                                        } else {
                                            setFieldValue('typeItem', 1)
                                        }
                                    }}
                                />
                            </div>
                        </div>
                        <div className='d-flex align-items-center'>
                            {typeCampaign != LAZADA_SPECIAL_TYPE && <Dropdown drop='down' className="mr-4">
                                <Dropdown.Toggle
                                    disabled={!values?.store}
                                    className={`${!!values?.store ? 'btn-primary' : 'btn-darkk'} btn`}
                                >
                                    {formatMessage({ defaultMessage: "Tải file" })}
                                </Dropdown.Toggle>
                                <Dropdown.Menu>
                                    <Dropdown.Item className="mb-1 d-flex"
                                        onClick={() => setShowImportCampaignItems(true)}
                                    >
                                        {formatMessage({ defaultMessage: 'Tải file {name}' }, { name: values?.typeItem == 1 ? 'sản phẩm' : 'hàng hóa' })}
                                    </Dropdown.Item>
                                    <Dropdown.Item
                                        className="mb-1 d-flex"
                                        // disabled={campaignItems?.length == 0}
                                        onClick={() => setShowImportCampaignDiscount(true)}
                                    >
                                        {formatMessage({ defaultMessage: 'Tải file giảm giá' })}
                                    </Dropdown.Item>
                                </Dropdown.Menu>
                            </Dropdown>}
                            {typeCampaign != LAZADA_SPECIAL_TYPE && <button
                                type="button"
                                onClick={() => setShowAddProduct(true)}
                                className="btn btn"
                                disabled={!values?.store}
                                style={{ border: "1px solid #ff5629", color: "#ff5629" }}
                            >
                                {formatMessage({ defaultMessage: '+ Thêm sản phẩm' })}
                            </button>}
                        </div>
                    </div>
                    {typeCampaign != LAZADA_SPECIAL_TYPE && (<><div className='ml-1 row mb-8' style={{ height: "95px" }}>
                        <div className="col-2 input-icon d-dlex" >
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
                        <div className='col-2 d-dlex flex-row'>
                            <p className="text-muted mb-4">{formatMessage({ defaultMessage: 'Giảm giá' })}</p>
                            {values?.typeDiscount == 2 && <Field
                                name={`discount_percent`}
                                value={values.discount_percent}
                                component={InputVertical}
                                type='number'
                                placeholder=""
                                style={{ padding: '0 10px' }}
                                addOnRight={'%'}
                            />}
                            {values?.typeDiscount == 1 && <Field
                                type='number'
                                style={{ padding: '0 10px' }}
                                value={values.discount_value}
                                name={`discount_value`}
                                component={InputVertical}
                                placeholder=""
                                addOnRight={'đ'}
                            />}
                        </div>
                        <div className='col-3 d-dlex flex-row'>
                            <p className="text-muted mb-4">{formatMessage({ defaultMessage: 'Số lượng sản phẩm khuyến mại' })}</p>
                            <div className='d-flex'>
                                <div style={{ width: '70%' }}>
                                    <Select
                                        type='number'
                                        id="quantity"
                                        style={{ zIndex: 10 }}
                                        options={OPTIONS_TYPE_LIMIT}
                                        isOptionDisabled={(opt) => {
                                            if (opt.value == 1 && isCreateFlashsaleShopee) return true
                                            return false
                                        }}
                                        value={values?.quantity}
                                        styles={{
                                            container: (styles) => ({
                                                ...styles,
                                                zIndex: 10
                                            }),
                                        }}
                                        onChange={(value) => {
                                            setFieldValue('quantity', value)
                                        }}
                                    />
                                </div>
                                {values.quantity.value == 2 &&
                                    <div style={{ width: '30%' }}>
                                        <Field
                                            type='number'
                                            name={'quantity_number'}
                                            component={InputVertical}
                                            placeholder=""
                                            value={values.quantity_number}
                                        />
                                    </div>
                                }
                            </div>
                        </div>
                        <div className='col-3 d-dlex flex-row'>
                            <p className="text-muted mb-4">Giới hạn mua</p>
                            <div className='d-flex'>
                                <div style={{ width: '70%' }}>
                                    <Select
                                        id="quantity_per_user"
                                        value={values?.quantity_per_user}
                                        options={OPTIONS_TYPE_LIMIT}
                                        styles={{
                                            container: (styles) => ({
                                                ...styles,
                                                zIndex: 10
                                            }),
                                        }}
                                        onChange={(value) => {
                                            setFieldValue('quantity_per_user', value)
                                        }}
                                    />
                                </div>
                                {values?.quantity_per_user?.value == 2 &&
                                    <div style={{ width: '30%' }}>
                                        <Field
                                            type='number'
                                            name={'quantity_per_user_number'}
                                            component={InputVertical}
                                            placeholder=""
                                            value={values?.quantity_per_user_number}
                                        />
                                    </div>}
                            </div>
                        </div>
                        <div className='col-2 d-dlex flex-row'>
                            <button
                                className="btn btn-primary btn-elevate mt-6"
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
                                        const isShopee = paramsQuery?.channel == 'shopee'; // Màn tạo thì chỉ cần check như này là được 
                                        (campaignItems || []).forEach(product => {
                                            const minPriceVariant = minBy(product?.productVariants || [], 'price')?.price;

                                            if (values?.typeItem == 1) {
                                                if (values[`quantity_per_user`].value == 2) {
                                                    formUpdate[`campaign-${product?.id}-quantity_per_user_number`] = +values[`quantity_per_user_number`]
                                                    formUpdate[`campaign-${product?.id}-quantity_per_user`] = OPTIONS_TYPE_LIMIT[1]
                                                } else {
                                                    formUpdate[`campaign-${product?.id}-quantity_per_user`] = OPTIONS_TYPE_LIMIT[0]
                                                }
                                                if (values[`quantity`].value == 2) {
                                                    formUpdate[`campaign-${product?.id}-purchase_limit`] = OPTIONS_TYPE_LIMIT[1]
                                                    formUpdate[`campaign-${product?.id}-purchase_limit_number`] = +values[`quantity_number`]
                                                } else {
                                                    formUpdate[`campaign-${product?.id}-purchase_limit`] = OPTIONS_TYPE_LIMIT[0]
                                                }

                                                if (values?.typeDiscount == 1) {
                                                    if (values[`discount_value`] != null) {
                                                        formUpdate[`campaign-${product?.id}-discount-value`] = +values[`discount_value`]
                                                        formUpdate[`campaign-${product.id}-promotion_price`] = minPriceVariant - values[`discount_value`]
                                                    }
                                                } else {
                                                    if (values[`discount_percent`] != null) {
                                                        formUpdate[`campaign-${product?.id}-discount-percent`] = +values[`discount_percent`]
                                                        formUpdate[`campaign-${product.id}-promotion_price`] = Math.ceil(minPriceVariant - values[`discount_percent`] / 100 * minPriceVariant)
                                                    }
                                                }
                                            }

                                            if (values?.typeItem == 2) {
                                                (product?.productVariants || []).forEach(variant => {
                                                    if (!values[`campaign-${product?.id}-${variant?.id}-active`]) return;
                                                    if (values[`quantity_per_user`].value == 2) {
                                                        formUpdate[`campaign-${product?.id}-${variant?.id}-quantity_per_user_number`] = +values[`quantity_per_user_number`]
                                                        formUpdate[`campaign-${product?.id}-${variant?.id}-quantity_per_user`] = OPTIONS_TYPE_LIMIT[1]

                                                        if (isShopee) {
                                                            formUpdate[`campaign-${product?.id}-quantity_per_user_number`] = +values[`quantity_per_user_number`]
                                                            formUpdate[`campaign-${product?.id}-quantity_per_user`] = OPTIONS_TYPE_LIMIT[1]
                                                        }
                                                    } else {
                                                        formUpdate[`campaign-${product?.id}-${variant?.id}-quantity_per_user`] = OPTIONS_TYPE_LIMIT[0]
                                                        if (isShopee) {
                                                            formUpdate[`campaign-${product?.id}-quantity_per_user`] = OPTIONS_TYPE_LIMIT[0]
                                                        }
                                                    }
                                                    if (values[`quantity`].value == 2) {
                                                        formUpdate[`campaign-${product?.id}-${variant?.id}-purchase_limit`] = OPTIONS_TYPE_LIMIT[1]
                                                        formUpdate[`campaign-${product?.id}-${variant?.id}-purchase_limit_number`] = +values[`quantity_number`]
                                                    } else {
                                                        formUpdate[`campaign-${product?.id}-${variant?.id}-purchase_limit`] = OPTIONS_TYPE_LIMIT[0]
                                                    }

                                                    if (values?.typeDiscount == 1) {
                                                        if (values[`discount_value`] != null) {
                                                            formUpdate[`campaign-${product?.id}-${variant?.id}-discount-value`] = +values[`discount_value`]
                                                            formUpdate[`campaign-${product.id}-${variant?.id}-promotion_price`] = variant?.price < values[`discount_value`] ? '' : variant?.price - values[`discount_value`]
                                                        }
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
                        </div>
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
                                        {hasSupportFeature && <Dropdown.Item onClick={createFrameImgBatch} className="mb-1 d-flex">
                                            {formatMessage({ defaultMessage: "Thêm khung ảnh hàng loạt" })}
                                        </Dropdown.Item>}
                                        {hasSupportFeature && <Dropdown.Item onClick={async () => await removeFrameImgBatch()} className="mb-1 d-flex">
                                            {formatMessage({ defaultMessage: "Xóa khung ảnh hàng loạt" })}
                                        </Dropdown.Item>}
                                    </>
                                </Dropdown.Menu>
                            </Dropdown>
                        </div></>)}
                    <VariantVirtualPriceAlert variantsPriceChanged={variantsPriceChanged} />


                    <TableCampaignActions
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
                        basePath={`/marketing/campaign-create-new`}
                        emptyTitle={formatMessage({ defaultMessage: 'Chưa có hàng hóa nào.' })}
                    />
                </>
            ) : (isCreateFlashsaleShopee ? <></> : (hasSupportFeature ? <SupportFeature type="create" /> : <></>))}
        </Card>
    )
}

export default memo(DetailCampaignCreate);