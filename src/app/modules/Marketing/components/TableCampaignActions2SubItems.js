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

const TableCampaignActions2SubItems = ({
    productSelect,
    setProductSelect,
    search,
    isSelectedAll,
    handleSelectAll,
    isActionView = false,
    stickyTop = 44,
    loading,
    suffix = "",
    page, limit,
    paramType
}) => {
    const { formatMessage } = useIntl();
    const { values, setFieldValue } = useFormikContext();
    const { campaignSubItems, setCampaignSubItems, paramsQuery, logisticsChannel } = useMarketingContext2();
    const [expands, setExpands] = useState([]);
    const _TYPE_DISCOUNT_PACKAGE_DEAL = ((+values?.type) == TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_PACKAGE_DEAL.type) || ((+paramsQuery?.typeCampaign) == TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_PACKAGE_DEAL.type)
    const _TYPE_ADD_ON_DEAL = ((+values?.type) == SHOPEE_CAMPAIGN_TYPE.TYPE_ADD_ON_DEAL.type) || ((+paramsQuery?.typeCampaign) == SHOPEE_CAMPAIGN_TYPE.TYPE_ADD_ON_DEAL.type)

    const buildProductVariants = (variant, product) => {
        const _isActionView = isActionView
        const isDisabledSwitch = true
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
                </td>
                <td style={{ fontSize: '14px', textAlign: 'center', borderTop: 'none', borderBottom: 'none' }}>
                    {formatNumberToCurrency(variant?.promotion_price) || ''}
                    <span>đ</span>
                </td>
                {_TYPE_DISCOUNT_PACKAGE_DEAL &&
                    <td style={{ fontSize: '14px', textAlign: 'center', borderTop: 'none', borderBottom: 'none' }}>
                        <Field
                            style={{ fontSize: '14px', textAlign: 'center' }}
                            type='number'
                            isCampaign
                            name={`campaign-${product?.id}-${variant?.id}-discount-percent${suffix}`}
                            disabled={_isActionView}
                            onFocusChangeValue={(value) => {
                                if (value == '' || value < 1 || value > 99) {
                                    setFieldValue(`campaign-${product?.id}-${variant?.id}-promotion_price${suffix}`, '')
                                    // setFieldValue(`campaign-${product?.id}-${variant?.id}-discount-value`, '')
                                }
                                else {
                                    setFieldValue(`campaign-${product?.id}-${variant?.id}-promotion_price${suffix}`, Math.ceil(variant?.price * (1 - value / 100)))
                                    // setFieldValue(`campaign-${product?.id}-${variant?.id}-discount-value`, variant?.price * value / 100)
                                }
                            }}
                            component={InputVertical}
                            placeholder=""
                            required
                            addOnRight={'%'}
                        />
                        {(values[`campaign-${product?.id}-${variant?.id}-discount-percent${suffix}`] > 20 && values[`campaign-${product?.id}-${variant?.id}-discount-percent${suffix}`] <= 50) && <p style={{ color: '#9EA02D' }}>Mức khuyến mãi đang lớn hơn 20% so với giá bán</p>}
                        {(values[`campaign-${product?.id}-${variant?.id}-discount-percent${suffix}`] > 50 && values[`campaign-${product?.id}-${variant?.id}-discount-percent${suffix}`] <= 80) && <p style={{ color: '#FE5629' }}>Mức khuyến mãi đang lớn hơn 50% so với giá bán</p>}
                        {(values[`campaign-${product?.id}-${variant?.id}-discount-percent${suffix}`] > 80 && values[`campaign-${product?.id}-${variant?.id}-discount-percent${suffix}`] < 100) && <p style={{ color: '#F12020' }}>Mức khuyến mãi đang lớn hơn 80% so với giá bán</p>}
                    </td>}
                {_TYPE_DISCOUNT_PACKAGE_DEAL &&
                    <td style={{ fontSize: '14px', textAlign: 'center', borderTop: 'none', borderBottom: 'none' }}>
                        <Field
                            style={{ fontSize: '14px', textAlign: 'center' }}
                            type='number'
                            isCampaign
                            name={`campaign-${product?.id}-${variant?.id}-promotion_price${suffix}`}
                            onFocusChangeValue={(value) => {
                                // setFieldValue(`campaign-${product?.id}-${variant?.id}-discount-value`, variant?.price - value)
                                if (value == '' || value < 1 || value >= variant?.price) {
                                    setFieldValue(`campaign-${product?.id}-${variant?.id}-discount-percent${suffix}`, '')
                                    // setFieldValue(`campaign-${product?.id}-${variant?.id}-discount-value`, '')
                                }
                                else {
                                    setFieldValue(`campaign-${product?.id}-${variant?.id}-discount-percent${suffix}`, Math.ceil(((variant?.price - value) / variant?.price) * 100))
                                }
                            }}
                            disabled={_isActionView}
                            component={InputVertical}
                            placeholder=""
                            required
                            addOnRight={'đ'}
                        />
                        {!!(values[`campaign-${product?.id}-${variant?.id}-promotion_price${suffix}`] &&
                            variant?.price_minimum &&
                            (values[`campaign-${product?.id}-${variant?.id}-promotion_price${suffix}`] < Number(variant?.price_minimum || 0))) &&
                            <p style={{ color: '#F12020' }}>{formatMessage({ defaultMessage: 'Giá sau giảm nhỏ hơn giá tối thiểu' })}</p>}
                    </td>}
                <td style={{ fontSize: '14px', textAlign: 'center', borderTop: 'none', borderBottom: 'none' }}>
                    <span>{variant?.sellable_stock}</span>
                </td>
                {_TYPE_ADD_ON_DEAL && <td className="text-center" style={{ borderTop: 'none', borderBottom: 'none' }}></td>}
                {_TYPE_ADD_ON_DEAL &&
                    <td className="text-center" style={{ borderTop: 'none', borderBottom: 'none' }}>
                        <span className="switch d-flex justify-content-center" style={{ transform: 'scale(0.9)' }}>
                            <label>
                                <input
                                    type={'checkbox'}
                                    style={{ background: '#F7F7FA', border: 'none' }}
                                    disabled={(values[`campaign-${product?.id}-${variant?.id}-active${suffix}`] && isDisabledSwitch) || isActionView || variant?.sellable_stock == 0}
                                    onChange={() => {
                                        setFieldValue(`campaign-${product?.id}-${variant?.id}-active${suffix}`, !values[`campaign-${product?.id}-${variant?.id}-active${suffix}`]);
                                    }}
                                    checked={values[`campaign-${product?.id}-${variant?.id}-active${suffix}`]}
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
            })?.slice((page - 1) * limit, page * limit)
        } else {
            data = campaignSubItems?.slice((page - 1) * limit, page * limit)
        }
        return data?.filter(item => item?.name?.includes(search) || item?.sku?.includes(search) || item?.productVariants?.some(vr => vr?.sku?.includes(search)))
    }, [campaignSubItems, page, limit, paramType, search]);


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
                            style={{ fontSize: '14px', textAlign: 'center' }}
                            width={`27%`}
                        >
                            <span className="mx-4">
                                {formatMessage({ defaultMessage: 'Hàng hoá' })}
                            </span>
                        </th>
                        <th
                            style={{ fontSize: '14px', textAlign: 'center' }}
                            width={`14%`}
                        >
                            {formatMessage({ defaultMessage: 'Giá niêm yết' })}
                        </th>
                        <th
                            style={{ fontSize: '14px', textAlign: 'center' }}
                            width={`14%`}
                        >
                            {formatMessage({ defaultMessage: 'Giá khuyến mại' })}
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
                        {_TYPE_ADD_ON_DEAL && <th
                            style={{ fontSize: '14px', textAlign: 'center' }}
                            width={`15%`}
                        >
                            {formatMessage({ defaultMessage: 'Vận chuyển' })}
                        </th>}
                        {_TYPE_ADD_ON_DEAL && <th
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

                            const campaignVariants = product?.productVariants?.filter(variant => {
                                if (paramType) {
                                    if (paramType == 1) return !!variant?.sync_error_message
                                    if (paramType == 2) return !variant?.sync_error_message && variant?.sync_status == 2
                                    if (paramType == 3) return variant?.sync_status == 1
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
                                        <td style={{ verticalAlign: 'top' }} rowSpan={values?.typeItem == 2 || true ? campaignVariants?.length + 1 : 1}>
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
                                        </td>
                                        <td style={{ fontSize: '14px', textAlign: 'center', borderBottom: values?.typeItem == 2 ? 'none' : 'unset' }}>
                                        </td>
                                        <td style={{ fontSize: '14px', textAlign: 'center', borderBottom: values?.typeItem == 2 ? 'none' : 'unset' }}>
                                        </td>
                                        <td style={{ fontSize: '14px', textAlign: 'center', borderBottom: values?.typeItem == 2 ? 'none' : 'unset' }}>
                                            {_TYPE_ADD_ON_DEAL &&
                                                <div className="d-flex justify-content-center align-items-center">
                                                    <span>{logistics?.slice(0, isExpand ? logistics?.length : 2)?.join(', ')} {logistics?.length > 2 && <span className="text-info ml-1 cursor-pointer" onClick={() => {
                                                        setExpands(prev => isExpand ? prev?.filter(id => id != product?.id) : prev.concat(product?.id))
                                                    }}>
                                                        {isExpand ? formatMessage({ defaultMessage: 'Thu gọn' }) : formatMessage({ defaultMessage: 'Xem thêm' })}
                                                    </span>}</span>
                                                </div>}
                                        </td>
                                        <td style={{ fontSize: '14px', textAlign: 'center', borderBottom: values?.typeItem == 2 ? 'none' : 'unset' }}>
                                        </td>
                                        {values?.type == TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_PACKAGE_DEAL.type && <td style={{ fontSize: '14px', textAlign: 'center', borderBottom: values?.typeItem == 2 ? 'none' : 'unset' }}>
                                        </td>}
                                        <td style={{ fontSize: '14px', textAlign: 'center', borderBottom: values?.typeItem == 2 ? 'none' : 'unset' }}>
                                            <button disabled={isActionView} style={{ backgroundColor: 'transparent' }} onClick={(e) => {
                                                e.preventDefault()
                                                setProductSelect(prev => prev.filter(item => item?.id != product?.id || item?.campaign_item_id != product?.campaign_item_id));
                                                setCampaignSubItems(prev => prev.filter(item => item?.id != product?.id || item?.campaign_item_id != product?.campaign_item_id));
                                            }}>
                                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-trash-fill cursor-pointer text-danger" viewBox="0 0 16 16">
                                                    <path d="M2.5 1a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1H3v9a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V4h.5a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1H10a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1zm3 4a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 .5-.5M8 5a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7A.5.5 0 0 1 8 5m3 .5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 1 0" />
                                                </svg>
                                            </button>
                                        </td>
                                    </tr>
                                    {campaignVariants?.map(variant => <tr>{buildProductVariants(variant, product)}</tr>)}
                                    {errorMessageProduct && paramType == 1 && <tr>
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

export default memo(TableCampaignActions2SubItems);