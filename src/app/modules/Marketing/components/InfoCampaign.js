import { Field, useFormikContext } from "formik";
import React, { memo, useMemo } from "react";
import { useIntl } from "react-intl";
import Skeleton from "react-loading-skeleton";
import Select from 'react-select';
import DateRangePicker from 'rsuite/DateRangePicker';
import { Card, InputVertical } from "../../../../_metronic/_partials/controls";
import { RadioGroup } from "../../../../_metronic/_partials/controls/forms/RadioGroup";
import { CRITERIA, OPTIONS_TYPE_DISCOUNT, STATUS_SALE } from "../Constants";
import { useMarketingContext } from "../contexts/MarketingContext";
import ShopeeDatePicker from "./ShopeeDatePicker";
import dayjs from "dayjs";
import { LAZADA_SPECIAL_TYPE, SHOPEE_CAMPAIGN_TYPE, TIKTOK_CAMPAIGN_TYPE, LAZADA_CAMPAIGN_TYPE, DISCOUNT } from "../contexts/marketing-constants";
const MAX_NUMBER_DISCOUNT_CODE = 30;
const InfoCampaign = ({ setShowWarningPrompt, isEdit = false, isActionView = false, channelDetail = null, saleStatus }) => {
    const { channelCampaign, paramsQuery, queryVariables, campaignItems, storeOptions, isFlashSale, discountCodes, setDiscountCodes, setInfoStore } = useMarketingContext();
    const { setFieldValue, errors, touched, values } = useFormikContext();
    const { typeCampaign } = queryVariables;
    const { formatMessage } = useIntl();
    const channel = useMemo(() => {
        return isEdit ? channelDetail : channelCampaign
    }, [isEdit, channelDetail, channelCampaign]);

    const caseCampaignCreateNewShopee = channel?.code == "shopee" && isFlashSale // tạo,sửa,xem chương trình flashsale shopee
    const _TYPE_DISCOUNT_JOIN_PORT_PRICE = typeCampaign == TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_JOIN_PORT_PRICE.type || values?.type == TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_JOIN_PORT_PRICE.type
    const _TYPE_DISCOUNT_TAB_TIKTOK_FLASHSALE = typeCampaign == TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_TAB_TIKTOK_FLASHSALE.type || values?.type == TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_TAB_TIKTOK_FLASHSALE.type
    return (<>
        <Card>
            <div className="d-flex flex-column pb-4 mt-4">
                <strong style={{ fontSize: 14, color: '#000', marginLeft: '12.5px' }}>
                    {formatMessage({ defaultMessage: 'THÔNG TIN CƠ BẢN' })}
                </strong>
            </div>
            {!channel && <div className="row pb-4">
                <div className="col-5">
                    <Skeleton style={{ width: 170, height: 30, borderRadius: 8 }} count={1} />
                </div>
            </div>}
            {!!channel && <div className="row pb-4">
                <div className="col-2">
                    <div className="d-flex">
                        <span className="ml-4">
                            {formatMessage({ defaultMessage: 'Sàn' })}
                        </span>
                        <span style={{ color: 'red' }}>*</span>
                    </div>
                </div>
                <div className='col-3'>
                    {!!channel?.logo_asset_url && (
                        <img
                            src={channel?.logo_asset_url}
                            className="mr-1"
                            style={{ width: 15, height: 15, objectFit: 'contain' }}
                            alt="" />
                    )}
                    <span>{channel?.name}</span>
                </div>
            </div>}
            {!paramsQuery ? (
                <div className="row pb-4">
                    <div className="col-4">
                        <Skeleton style={{ width: 170, height: 30, borderRadius: 8 }} count={1} />
                    </div>
                </div>
            ) : (
                <div className="row pb-4 align-items-center">
                    <div className="col-2">
                        <span className="ml-4">
                            {formatMessage({ defaultMessage: 'Gian hàng' })}
                        </span>
                        <span style={{ color: 'red' }}>*</span>
                    </div>
                    <div className='col-3'>
                        <Select
                            id="store"
                            options={storeOptions?.filter(_ => caseCampaignCreateNewShopee ? _?.status == 1 : true)}
                            onChange={option => {
                                setFieldValue('store', `${option.value}`);
                                setInfoStore({
                                    id: option.value,
                                    channel: option.channel
                                });
                            }}
                            value={storeOptions?.find(option => option.value === values.store)}
                            required
                            placeholder="Chọn gian hàng"
                            isDisabled={paramsQuery?.action == 'copy' || isEdit}
                            formatOptionLabel={(option, labelMeta) => {
                                return (
                                    <div className="d-flex align-items-center">
                                        {!!option.logo && <img
                                            src={option.logo}
                                            style={{ width: 15, height: 15 }}
                                        />}
                                        <span className="ml-2">{option.label}</span>
                                    </div>
                                );
                            }}
                        />
                        {errors.store && touched.store ? (
                            <div className="text-danger">{errors.store}</div>
                        ) : null}
                    </div>
                </div>
            )}
            <div className="row  pb-4 align-items-center">
                <div className="col-2">
                    <span className="ml-4">{formatMessage({ defaultMessage: 'Tên chương trình khuyến mại' })}</span>
                    <span style={{ color: 'red' }}>*</span>
                </div>
                <div className='col-5'>
                    <Field
                        name={`name`}
                        component={InputVertical}
                        placeholder="Nhập tên chương trình khuyến mãi sàn"
                        required
                        countChar
                        maxChar={150}
                        value={values.name}
                        onChange={(e) => {
                            setFieldValue('name', e.target.value)
                        }}
                        disabled={isActionView}
                    />
                </div>
            </div>
            <div className="row  pb-4 align-items-center">
                <div className="col-2 ">
                    <span className="ml-4">Thời gian khuyến mại</span>
                    <span style={{ color: 'red' }}>*</span>
                </div>
                <div className='col-4'>
                    {caseCampaignCreateNewShopee ?
                        <ShopeeDatePicker
                            isActionView={isActionView || saleStatus == "coming_soon"}
                            channelCode={channel?.code}
                            name="timeValue" /> :
                        <DateRangePicker
                            name='timeValue'
                            value={values.timeValue}
                            defaultCalendarValue={[new Date(dayjs().set('hour', 0).set('minute', 0).set('second', 0).toISOString()), new Date(dayjs().set('hour', 23).set('minute', 59).set('second', 59).toISOString())]}
                            character={' - '}
                            className="custome__style__input__date"
                            format={'dd/MM/yyyy HH:mm'}
                            onChange={(value) => {
                                if (isActionView) {
                                    return
                                }
                                let values = !value ? value : [new Date(dayjs(value[0]).set('second', 0).toISOString()), new Date(dayjs(value[1]).set('second', 59).toISOString())]
                                setFieldValue('timeValue', values)
                            }}
                            disabled={isActionView}
                            onClean={() => {
                                if (isActionView) {
                                    return
                                }
                            }}
                            locale={{
                                sunday: "CN",
                                monday: "T2",
                                tuesday: "T3",
                                wednesday: "T4",
                                thursday: "T5",
                                friday: "T6",
                                saturday: "T7",
                                ok: formatMessage({ defaultMessage: "Đồng ý" }),
                                today: formatMessage({ defaultMessage: "Hôm nay" }),
                                yesterday: formatMessage({ defaultMessage: "Hôm qua" }),
                                hours: formatMessage({ defaultMessage: "Giờ" }),
                                minutes: formatMessage({ defaultMessage: "Phút" }),
                                seconds: formatMessage({ defaultMessage: "Giây" }),
                                formattedMonthPattern: "MM/yyyy",
                                formattedDayPattern: "dd/MM/yyyy",
                                last7Days: formatMessage({ defaultMessage: "7 ngày qua" }),
                            }}
                        />
                    }
                    {errors.timeValue ? (
                        <div className="text-danger">{errors.timeValue}</div>
                    ) : null}
                </div>
            </div>
            {isEdit && values?.type == LAZADA_SPECIAL_TYPE && <div className="row  pb-4 align-items-center">
                <div className="col-2 "><span className="ml-4">Loại chương trình</span></div>
                <div className='col-4'> <span>Mặc định</span></div>
            </div>}
            {typeCampaign != LAZADA_SPECIAL_TYPE && values?.type != LAZADA_SPECIAL_TYPE && <div className="row  pb-4">
                <div className="col-2 ">
                    <span className=" ml-4">Loại giảm giá</span>
                    <span style={{ color: 'red' }}>*</span>
                </div>
                <div className='col-4 '>
                    <Field
                        name="typeDiscount"
                        component={RadioGroup}
                        curr
                        disabled={isActionView || (!!Object.values(SHOPEE_CAMPAIGN_TYPE).find(item => (item.type == typeCampaign || values?.type == item.type) && item._type == DISCOUNT))} // chiết khấu cũng disable
                        customFeedbackLabel={' '}
                        options={OPTIONS_TYPE_DISCOUNT}
                        onChangeOption={() => {
                            if (campaignItems.length > 0) {
                                setShowWarningPrompt(true)
                            } else {
                                if (values[`typeDiscount`] == 1) {
                                    setFieldValue('typeDiscount', 2)
                                } else {
                                    setFieldValue('typeDiscount', 1)
                                }
                            }
                        }}
                    />
                </div>
            </div>}

            {isFlashSale && <div className="row">
                <div className="col-2 ">
                    <span className=" ml-4">Tiêu chí sản phẩm</span>
                </div>
                <div className='col-6'>
                    <table className="w-100" style={{ border: '1px solid #ccc', borderRadius: '4px', padding: '10px' }}>
                        <tbody>
                            <td style={{ border: 'none', padding: '10px' }}>
                                {CRITERIA[channel?.code]?.firstCriteria.map((criteria, idx) => {
                                    return <p key={idx}>{criteria}</p>
                                })}
                            </td>
                            <td style={{ border: 'none', padding: '10px' }}>
                                {CRITERIA[channel?.code]?.secondCriteria.map((criteria, idx) => {
                                    return <p key={idx}>{criteria}</p>
                                })}
                            </td>
                        </tbody>
                    </table>
                </div>
            </div>}

            {isEdit && <div className="row py-4">
                <div className="col-2">
                    <span className="ml-4">{formatMessage({ defaultMessage: 'Trạng thái' })}</span>
                </div>
                <div className='col-2'>
                    <span style={{ color: STATUS_SALE[saleStatus]?.color }}>
                        {STATUS_SALE[saleStatus]?.label}
                    </span>
                </div>
            </div>}
        </Card>
        {(_TYPE_DISCOUNT_JOIN_PORT_PRICE || _TYPE_DISCOUNT_TAB_TIKTOK_FLASHSALE) && isEdit && <Card>
            <div className="d-flex flex-column pb-4 mt-4">
                <strong style={{ fontSize: 14, color: '#000', marginLeft: '12.5px' }}>
                    {formatMessage({ defaultMessage: 'MÃ GIẢM GIÁ' })}
                </strong>
            </div>
            <div className='row pb-4 align-items-start'>
                <div className="col-2 ">
                    <span className="ml-4" style={{ lineHeight: "38px" }}>{formatMessage({ defaultMessage: 'Điều kiện' })}</span>
                </div>
                <div className='col-8'>
                    {discountCodes?.map((bundle, idx) => {
                        const key1 = `discount_code_percent_${bundle}`;
                        const key2 = `discount_code_max_value_${bundle}`;
                        const key3 = `discount_code_value_by_seller_${bundle}`;
                        return <div key={idx} className="px-4 py-2 mb-2" style={{ border: "1px solid #c9c9c9", borderRadius: "4px" }}>
                            <div className="d-flex align-items-center">
                                <span style={{ flex: "none", width: "32px" }}>{formatMessage({ defaultMessage: "Giảm" })}</span>
                                <div style={{ width: "120px", flex: "none" }} className="ml-4">
                                    <Field
                                        name={key1}
                                        disabled={isActionView || true}
                                        component={InputVertical}
                                        withFeedbackLabel={false}
                                        type='number'
                                        placeholder=""
                                        style={{ padding: '0 10px' }}
                                        addOnRight={'%'}
                                    />
                                </div>
                                <span className="ml-4" style={{ flex: "none", width: "105px" }}>{formatMessage({ defaultMessage: "Người bán tài trợ" })}</span>
                                <div style={{ width: "120px", flex: "none" }} className="ml-4">
                                    <Field
                                        name={key3}
                                        disabled={isActionView || true}
                                        component={InputVertical}
                                        withFeedbackLabel={false}
                                        type='number'
                                        placeholder=""
                                        style={{ padding: '0 10px' }}
                                        addOnRight={'%'}
                                    />
                                </div>
                                <span className="ml-4" style={{ flex: "none" }}>{formatMessage({ defaultMessage: " Mức tài trợ tối đa từ NBH" })}</span>
                                <div style={{ width: "160px", flex: "none" }} className="ml-4">
                                    <Field
                                        name={key2}
                                        disabled={isActionView || true}
                                        component={InputVertical}
                                        withFeedbackLabel={false}
                                        type='number'
                                        placeholder=""
                                        style={{ padding: '0 10px' }}
                                        addOnRight={'đ'}
                                    />
                                </div>
                                {/* {!isActionView && <button style={{ backgroundColor: 'transparent', flex: "none" }}
                                    className="ml-4"
                                    onClick={(e) => {
                                        e.preventDefault()
                                        setDiscountCodes(discountCodes.filter(_ => _ != bundle));

                                    }}>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-trash-fill cursor-pointer" viewBox="0 0 16 16">
                                        <path d="M2.5 1a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1H3v9a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V4h.5a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1H10a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1zm3 4a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 .5-.5M8 5a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7A.5.5 0 0 1 8 5m3 .5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 1 0" />
                                    </svg>
                                </button>} */}
                            </div>
                            <div className="text-primary">
                                {[errors[key1], errors[key2], errors[key3]].filter(_ => !!_).join(", ")}
                            </div>
                        </div>
                    })}
                    {/* {!isActionView && (discountCodes?.length < MAX_NUMBER_DISCOUNT_CODE) && <div className="d-flex" style={{ color: '#0a5dc2', cursor: "pointer", textDecoration: "underline", width: "fit-content" }}
                        onClick={() => {
                            const __key = Date.now();
                            if (discountCodes?.length < MAX_NUMBER_DISCOUNT_CODE)
                                setDiscountCodes([...discountCodes, __key])
                        }}>
                        + {formatMessage({ defaultMessage: "Thêm điều kiện" })}
                    </div>} */}
                </div>
            </div>
        </Card>}
    </>)
}

export default memo(InfoCampaign);