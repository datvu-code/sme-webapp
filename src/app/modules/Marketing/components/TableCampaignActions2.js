import { Field, useFormikContext } from "formik";
import 'rc-table/assets/index.css';
import React, { Fragment, memo, useMemo, useState } from "react";
import { useIntl } from 'react-intl';
import { Checkbox, InputVertical } from "../../../../_metronic/_partials/controls";
import HoverImage from "../../../../components/HoverImage";
import InfoProduct from "../../../../components/InfoProduct";
import { formatNumberToCurrency } from "../../../../utils";
import LoadingDialog from "../../FrameImage/LoadingDialog";
import { useMarketingContext2 } from "../contexts/MarketingContext2";
import { SHOPEE_CAMPAIGN_TYPE, TIKTOK_CAMPAIGN_TYPE } from "../contexts/marketing-constants";
import minBy from "lodash/minBy";
import maxBy from "lodash/maxBy";
import sumBy from "lodash/sumBy";
import { OverlayTrigger, Tooltip } from "react-bootstrap";

const TableCampaignActions2 = ({
    productSelect,
    setProductSelect,
    search,
    isSelectedAll,
    handleSelectAll,
    isActionView = false,
    stickyTop = 44,
    loading,
}) => {
    const { formatMessage } = useIntl();
    const { values, setFieldValue } = useFormikContext();
    const { campaignItems, setCampaignItems, queryVariables, paramsQuery, logisticsChannel, variantsPriceChanged } = useMarketingContext2();
    const { page, limit, typeCampaign } = queryVariables;
    const [expands, setExpands] = useState([]);
    const _TYPE_DISCOUNT_PACKAGE_DEAL = ((+values?.type) == TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_PACKAGE_DEAL.type) || ((+typeCampaign) == TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_PACKAGE_DEAL.type)
    const _TYPE_ADD_ON_DEAL = ((+values?.type) == SHOPEE_CAMPAIGN_TYPE.TYPE_ADD_ON_DEAL.type) || ((+typeCampaign) == SHOPEE_CAMPAIGN_TYPE.TYPE_ADD_ON_DEAL.type)
    const _TYPE_DISCOUNT_BULK_DEAL = ((+values?.type) == TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_BULK_DEAL.type) || ((+paramsQuery?.typeCampaign) == TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_BULK_DEAL.type)
    const _TYPE_DISCOUNT_PROMOTION_COMBO = ((+values?.type) == SHOPEE_CAMPAIGN_TYPE.TYPE_DISCOUNT_PROMOTION_COMBO.type) || ((+paramsQuery?.typeCampaign) == SHOPEE_CAMPAIGN_TYPE.TYPE_DISCOUNT_PROMOTION_COMBO.type)

    const buildProductVariants = (variant, product) => {
        const _isActionView = isActionView
        const variantsActive = product?.productVariants?.filter(variant => values[`campaign-${product?.id}-${variant?.id}-active`])
        const isDisabledSwitch = variantsActive?.length == 1
        return (
            <Fragment>
                <td style={{ fontSize: '14px', borderTop: 'none', borderBottom: 'none' }}>
                    <div style={{ verticalAlign: 'top', display: 'flex', flexDirection: 'row' }}>
                        <div style={{
                            width: 68, height: 68,
                            borderRadius: 8,
                            overflow: 'hidden',
                            minWidth: 68
                        }} className='mr-6' />
                        <div className='w-100 d-flex flex-column justify-content-center'>
                            <InfoProduct
                                short={true}
                                sku={variant.sku}
                            />
                            {variant?.name != product?.name && <span className='font-weight-normal text-secondary-custom' >{variant?.name?.replaceAll(' + ', ' - ')}</span>}
                        </div>
                    </div>
                </td>
                <td style={{ fontSize: '14px', textAlign: 'center', borderTop: 'none', borderBottom: 'none' }}>
                    {formatNumberToCurrency(variant?.price) || ''}
                    <span>đ</span>
                    {variantsPriceChanged?.filter(item => item?.sc_variant_id == variant?.id)?.length > 0 &&
                       <OverlayTrigger
                       trigger={["hover"]}
                       placement="top"
                       overlay={<Tooltip id="tool_tip_warning_price">Việc này có thể vi phạm <a href="https://banhang.shopee.vn/edu/article/2310" target="_blank" style={{ textDecoration: 'underline' }}>Quy định Giá Ảo</a>
                       </Tooltip>}
                       rootClose
                       delay={{ show: 250, hide: 1200}}
                   >
                       <i className="fs-14 mx-1 fas fa-info-circle" style={{color: "#f1ae46"}}></i>
                   </OverlayTrigger>}
                </td>
                {_TYPE_DISCOUNT_PACKAGE_DEAL &&
                    <td style={{ fontSize: '14px', textAlign: 'center', borderTop: 'none', borderBottom: 'none' }}>
                        <Field
                            style={{ fontSize: '14px', textAlign: 'center' }}
                            type='number'
                            isCampaign
                            name={`campaign-${product?.id}-${variant?.id}-discount-percent`}
                            disabled={_isActionView}
                            onFocusChangeValue={(value) => {
                                if (value == '' || value < 1 || value > 99) {
                                    setFieldValue(`campaign-${product?.id}-${variant?.id}-promotion_price`, '')
                                    // setFieldValue(`campaign-${product?.id}-${variant?.id}-discount-value`, '')
                                }
                                else {
                                    setFieldValue(`campaign-${product?.id}-${variant?.id}-promotion_price`, Math.ceil(variant?.price * (1 - value / 100)))
                                    // setFieldValue(`campaign-${product?.id}-${variant?.id}-discount-value`, variant?.price * value / 100)
                                }
                            }}
                            component={InputVertical}
                            placeholder=""
                            required
                            addOnRight={'%'}
                        />
                        {(values[`campaign-${product?.id}-${variant?.id}-discount-percent`] > 20 && values[`campaign-${product?.id}-${variant?.id}-discount-percent`] <= 50) && <p style={{ color: '#9EA02D' }}>Mức khuyến mãi đang lớn hơn 20% so với giá bán</p>}
                        {(values[`campaign-${product?.id}-${variant?.id}-discount-percent`] > 50 && values[`campaign-${product?.id}-${variant?.id}-discount-percent`] <= 80) && <p style={{ color: '#FE5629' }}>Mức khuyến mãi đang lớn hơn 50% so với giá bán</p>}
                        {(values[`campaign-${product?.id}-${variant?.id}-discount-percent`] > 80 && values[`campaign-${product?.id}-${variant?.id}-discount-percent`] < 100) && <p style={{ color: '#F12020' }}>Mức khuyến mãi đang lớn hơn 80% so với giá bán</p>}
                    </td>}
                {_TYPE_DISCOUNT_PACKAGE_DEAL &&
                    <td style={{ fontSize: '14px', textAlign: 'center', borderTop: 'none', borderBottom: 'none' }}>
                        <Field
                            style={{ fontSize: '14px', textAlign: 'center' }}
                            type='number'
                            isCampaign
                            name={`campaign-${product?.id}-${variant?.id}-promotion_price`}
                            onFocusChangeValue={(value) => {
                                // setFieldValue(`campaign-${product?.id}-${variant?.id}-discount-value`, variant?.price - value)
                                if (value == '' || value < 1 || value >= variant?.price) {
                                    setFieldValue(`campaign-${product?.id}-${variant?.id}-discount-percent`, '')
                                    // setFieldValue(`campaign-${product?.id}-${variant?.id}-discount-value`, '')
                                }
                                else {
                                    setFieldValue(`campaign-${product?.id}-${variant?.id}-discount-percent`, Math.ceil(((variant?.price - value) / variant?.price) * 100))
                                }
                            }}
                            disabled={_isActionView}
                            component={InputVertical}
                            placeholder=""
                            required
                            addOnRight={'đ'}
                        />
                        {!!(values[`campaign-${product?.id}-${variant?.id}-promotion_price`] &&
                            variant?.price_minimum &&
                            (values[`campaign-${product?.id}-${variant?.id}-promotion_price`] < Number(variant?.price_minimum || 0))) &&
                            <p style={{ color: '#F12020' }}>{formatMessage({ defaultMessage: 'Giá sau giảm nhỏ hơn giá tối thiểu' })}</p>}
                    </td>}
                <td style={{ fontSize: '14px', textAlign: 'center', borderTop: 'none', borderBottom: 'none' }}>
                    <span>{variant?.sellable_stock}</span>
                </td>
                {(_TYPE_ADD_ON_DEAL || _TYPE_DISCOUNT_BULK_DEAL || _TYPE_DISCOUNT_PROMOTION_COMBO) && <td className="text-center" style={{ borderTop: 'none', borderBottom: 'none' }}></td>}
                {(_TYPE_ADD_ON_DEAL || _TYPE_DISCOUNT_BULK_DEAL || _TYPE_DISCOUNT_PROMOTION_COMBO) &&
                    <td className="text-center" style={{ borderTop: 'none', borderBottom: 'none' }}>
                        <span className="switch d-flex justify-content-center" style={{ transform: 'scale(0.9)' }}>
                            <label>
                                <input
                                    type={'checkbox'}
                                    style={{ background: '#F7F7FA', border: 'none' }}
                                    disabled={(values[`campaign-${product?.id}-${variant?.id}-active`] && isDisabledSwitch) || isActionView || variant?.sellable_stock == 0}
                                    onChange={() => {
                                        setFieldValue(`campaign-${product?.id}-${variant?.id}-active`, !values[`campaign-${product?.id}-${variant?.id}-active`]);
                                    }}
                                    checked={values[`campaign-${product?.id}-${variant?.id}-active`]}
                                />
                                <span></span>
                            </label>
                        </span>
                    </td>
                }
                <td className="text-center" style={{ borderTop: 'none', borderBottom: 'none' }}></td>
            </Fragment>
        )
    }

    const dataTable = useMemo(() => {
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
            })?.slice((page - 1) * limit, page * limit)
        } else {
            data = campaignItems?.slice((page - 1) * limit, page * limit)
        }

        return data?.filter(item => item?.name?.includes(search) || item?.sku?.includes(search) || item?.productVariants?.some(vr => vr?.sku?.includes(search)))
    }, [campaignItems, page, limit, paramsQuery, search]);

    const existOneActive = useMemo(() => {
        const existOneActive = dataTable?.filter(product => values[`campaign-${product?.id}-active`])?.length == 1
        return existOneActive
    }, [values, dataTable]);

    return (
        <div className="mx-4">
            <LoadingDialog show={loading} />
            <table className="table table-borderless product-list table-vertical-center fixed">
                <thead
                    style={{
                        position: 'sticky',
                        top: stickyTop,
                        zIndex: 1,
                        background: '#F3F6F9',
                        fontWeight: 'bold',
                        fontSize: '14px',
                        borderBottom: '1px solid gray',
                        borderLeft: '1px solid #d9d9d9',
                    }}
                >
                    <tr className="font-size-lg">
                        <th style={{ fontSize: '14px' }}>
                            <Checkbox
                                inputProps={{
                                    'aria-label': 'checkbox',
                                }}
                                isSelected={isSelectedAll}
                                onChange={handleSelectAll}
                            />
                        </th>
                        <th
                            style={{ fontSize: '14px', textAlign: 'left' }}
                            width={`40%`}
                        >
                            <span className="mx-4">
                                {values?.typeItem == 2 ? formatMessage({ defaultMessage: 'Hàng hoá' }) : formatMessage({ defaultMessage: 'Sản phẩm' })}
                            </span>
                        </th>
                        <th
                            style={{ fontSize: '14px', textAlign: 'center' }}
                            width={`15%`}
                        >
                            {formatMessage({ defaultMessage: 'Giá niêm yết' })}
                        </th>
                        {_TYPE_DISCOUNT_PACKAGE_DEAL && <th
                            style={{ fontSize: '14px', textAlign: 'center' }}
                            width="10%"
                        >
                            {formatMessage({ defaultMessage: 'Giảm giá' })}
                        </th>}
                        {_TYPE_DISCOUNT_PACKAGE_DEAL && <th
                            style={{ fontSize: '14px', textAlign: 'center' }}
                            width="15%"
                        >
                            {formatMessage({ defaultMessage: 'Giá sau giảm' })}
                        </th>}
                        <th
                            style={{ fontSize: '14px', textAlign: 'center' }}
                            width={`10%`}
                        >
                            {formatMessage({ defaultMessage: 'Có sẵn' })}
                        </th>
                        {(_TYPE_ADD_ON_DEAL || _TYPE_DISCOUNT_BULK_DEAL || _TYPE_DISCOUNT_PROMOTION_COMBO) && <th
                            style={{ fontSize: '14px', textAlign: 'center' }}
                            width={`15%`}
                        >
                            {formatMessage({ defaultMessage: 'Vận chuyển' })}
                        </th>}
                        {(_TYPE_ADD_ON_DEAL || _TYPE_DISCOUNT_BULK_DEAL || _TYPE_DISCOUNT_PROMOTION_COMBO) && <th
                            style={{ fontSize: '14px', textAlign: 'center' }}
                            width={`15%`}
                        >
                            {formatMessage({ defaultMessage: 'Trạng thái' })}
                        </th>}
                        <th
                            style={{ fontSize: '14px', textAlign: 'center' }}
                            width={_TYPE_ADD_ON_DEAL ? "15%" : "10%"}
                        >
                            {formatMessage({ defaultMessage: 'Thao tác' })}
                        </th>
                    </tr>
                </thead>
                <tbody style={{ borderBottom: '0.5px solid #cbced4' }}>
                    {false && <div
                        className="text-center w-100 mt-4"
                        style={{ position: 'absolute' }}
                    >
                        <span className="ml-3 spinner spinner-primary"></span>
                    </div>}
                    {dataTable?.map(
                        (product, index) => {
                            const isSelected = productSelect?.map(_product => _product?.id).includes(product?.id)
                            const priceMinVariant = minBy(product?.productVariants, 'price')?.price;
                            const totalSellableStockVariant = sumBy(product?.productVariants, 'sellable_stock'); // tổng tồn

                            const campaignVariants = product?.productVariants?.filter(variant => {
                                if (paramsQuery?.type) {
                                    if (paramsQuery?.type == 1) return !!variant?.sync_error_message
                                    if (paramsQuery?.type == 2) return !variant?.sync_error_message && variant?.sync_status == 2
                                    if (paramsQuery?.type == 3) return variant?.sync_status == 1
                                }
                                return true
                            })

                            const errorMessageProduct = values?.typeItem == 1
                                ? product?.sync_error_message
                                : product?.productVariants?.find(variant => !!variant?.sync_error_message)?.sync_error_message;
                            const imgOrigin = (product?.productAssets || []).find(_asset => _asset.type == 4)
                            const imgProduct = !!imgOrigin?.template_image_url ? imgOrigin : (product?.productAssets || []).find(_asset => _asset.type == 1);

                            const logistics = logisticsChannel
                                ?.filter(lg => product?.ref_logistic_channel_id?.some(id => id == lg?.value))
                                ?.map(lg => lg?.label);
                            const isExpand = expands?.some(id => id == product?.id);
                            return (
                                <>
                                    <tr>
                                        <td style={{ verticalAlign: 'top' }} rowSpan={values?.typeItem == 2 ? campaignVariants?.length + 1 : 1}>
                                            <Checkbox
                                                isSelected={isSelected}
                                                inputProps={{
                                                    'aria-label': 'checkbox',
                                                }}
                                                onChange={(e) => {
                                                    if (e.target.checked) {
                                                        setProductSelect(prevState => ([...prevState, product]))
                                                    } else {
                                                        setProductSelect(prevState => prevState.filter(_state => _state.id !== product?.id))
                                                    }
                                                }}
                                            />
                                        </td>
                                        <td style={{ fontSize: '14px', borderBottom: values?.typeItem == 2 ? 'none' : 'unset' }}>
                                            <div style={{ verticalAlign: 'top', display: 'flex', flexDirection: 'row' }}>
                                                <div style={{
                                                    backgroundColor: '#F7F7FA',
                                                    width: 68, height: 68,
                                                    borderRadius: 8,
                                                    overflow: 'hidden',
                                                    minWidth: 68
                                                }} className='mr-6' >
                                                    {!!imgProduct && <HoverImage
                                                        placement="right"
                                                        defaultSize={{ width: 68, height: 68 }}
                                                        size={{ width: 320, height: 320 }}
                                                        url={imgProduct?.sme_url}
                                                    />}
                                                </div>
                                                <div className='w-100'>
                                                    <InfoProduct
                                                        name={product?.name}
                                                        short={true}
                                                        sku={product?.sku}
                                                        url={`/product-stores/edit/${product?.id}`}
                                                    />
                                                </div>
                                            </div>
                                        </td>
                                        <td style={{ fontSize: '14px', textAlign: 'center', borderBottom: values?.typeItem == 2 ? 'none' : 'unset' }}>
                                            {values?.typeItem == 1 && (_TYPE_ADD_ON_DEAL || _TYPE_DISCOUNT_BULK_DEAL || _TYPE_DISCOUNT_PROMOTION_COMBO) && <>
                                                {product?.productVariants?.length == 1 && <span>{formatNumberToCurrency(priceMinVariant)}đ</span>}
                                                {product?.productVariants?.length > 1 && <div className="d-flex justify-content-center">
                                                    <div className="d-flex flex-column align-items-start justify-content-center">
                                                        <span>{formatNumberToCurrency(minBy(product?.productVariants, 'price')?.price)}đ -</span>
                                                        <span>{formatNumberToCurrency(maxBy(product?.productVariants, 'price')?.price)}đ</span>
                                                    </div></div>}
                                                    {variantsPriceChanged?.filter(item => item?.sc_variant_id == product?.productVariants?.[0]?.id)?.length > 0 &&
                                                        <OverlayTrigger
                                                        trigger={["hover"]}
                                                        placement="top"
                                                        overlay={<Tooltip id="tool_tip_warning_price">Việc này có thể vi phạm <a href="https://banhang.shopee.vn/edu/article/2310" target="_blank" style={{ textDecoration: 'underline' }}>Quy định Giá Ảo</a>
                                                        </Tooltip>}
                                                        rootClose
                                                        delay={{ show: 250, hide: 1200}}
                                                    >
                                                        <i className="fs-14 mx-1 fas fa-info-circle" style={{color: "#f1ae46"}}></i>
                                                    </OverlayTrigger>}
                                            </>}
                                        </td>
                                        <td style={{ fontSize: '14px', textAlign: 'center', borderBottom: values?.typeItem == 2 ? 'none' : 'unset' }}>
                                            {values?.typeItem == 1 && (_TYPE_ADD_ON_DEAL || _TYPE_DISCOUNT_BULK_DEAL || _TYPE_DISCOUNT_PROMOTION_COMBO) && <>{totalSellableStockVariant}</>}
                                        </td>
                                        <td style={{ fontSize: '14px', textAlign: 'center', borderBottom: values?.typeItem == 2 ? 'none' : 'unset' }}>
                                            {(_TYPE_ADD_ON_DEAL || _TYPE_DISCOUNT_BULK_DEAL || _TYPE_DISCOUNT_PROMOTION_COMBO) &&
                                                <div className="d-flex justify-content-center align-items-center">
                                                    {!logistics?.length && "--"}
                                                    <span>{logistics?.slice(0, isExpand ? logistics?.length : 2)?.join(', ')} {logistics?.length > 2 && <span className="text-info ml-1 cursor-pointer" onClick={() => {
                                                        setExpands(prev => isExpand ? prev?.filter(id => id != product?.id) : prev.concat(product?.id))
                                                    }}>
                                                        {isExpand ? formatMessage({ defaultMessage: 'Thu gọn' }) : formatMessage({ defaultMessage: 'Xem thêm' })}
                                                    </span>}</span>
                                                </div>}
                                        </td>
                                        <td style={{ fontSize: '14px', textAlign: 'center', borderBottom: values?.typeItem == 2 ? 'none' : 'unset' }}>
                                            {values?.typeItem == 1 && (_TYPE_ADD_ON_DEAL || _TYPE_DISCOUNT_BULK_DEAL || _TYPE_DISCOUNT_PROMOTION_COMBO) && <>
                                                <span className="switch d-flex justify-content-center" style={{ transform: 'scale(0.9)' }}>
                                                    <label>
                                                        <input
                                                            type={'checkbox'}
                                                            style={{ background: '#F7F7FA', border: 'none' }}
                                                            disabled={(values[`campaign-${product?.id}-active`] && existOneActive) || isActionView || product?.sum_sellable_stock == 0}
                                                            onChange={() => {
                                                                setFieldValue(`campaign-${product?.id}-active`, !values[`campaign-${product?.id}-active`]);
                                                            }}
                                                            checked={values[`campaign-${product?.id}-active`]}
                                                        />
                                                        <span></span>
                                                    </label>
                                                </span>
                                            </>}
                                        </td>
                                        <td style={{ fontSize: '14px', textAlign: 'center', borderBottom: values?.typeItem == 2 ? 'none' : 'unset' }}>
                                            <button disabled={isActionView} style={{ backgroundColor: 'transparent' }} onClick={(e) => {
                                                e.preventDefault()
                                                setProductSelect(prev => prev.filter(item => item?.id != product?.id || item?.campaign_item_id != product?.campaign_item_id));
                                                setCampaignItems(prev => prev.filter(item => item?.id != product?.id || item?.campaign_item_id != product?.campaign_item_id));
                                            }}>
                                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-trash-fill cursor-pointer text-danger" viewBox="0 0 16 16">
                                                    <path d="M2.5 1a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1H3v9a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V4h.5a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1H10a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1zm3 4a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 .5-.5M8 5a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7A.5.5 0 0 1 8 5m3 .5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 1 0" />
                                                </svg>
                                            </button>
                                        </td>
                                    </tr>
                                    {(!_TYPE_DISCOUNT_BULK_DEAL && !_TYPE_DISCOUNT_PROMOTION_COMBO && !_TYPE_ADD_ON_DEAL) && campaignVariants?.map(variant => <tr>{buildProductVariants(variant, product)}</tr>)}
                                    {errorMessageProduct && paramsQuery?.type == 1 && <tr>
                                        <td colSpan={9} style={{ position: 'relative', padding: '10px', backgroundColor: 'rgba(254, 86, 41, 0.51)' }}>
                                            <div style={{
                                                paddingTop: 0, paddingBottom: 0, paddingLeft: 0, paddingRight: 0,
                                                display: 'flex',
                                                flexDirection: 'column',
                                                justifyContent: 'center'
                                            }} >
                                                <p className="mt-0 mb-0"><span>{errorMessageProduct}</span></p>
                                            </div>
                                        </td>
                                    </tr>}
                                </>
                            );
                        }
                    )}
                </tbody>
            </table>
        </div>
    )
}

export default memo(TableCampaignActions2);