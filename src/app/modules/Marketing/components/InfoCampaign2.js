import dayjs from "dayjs";
import { Field, useFormikContext } from "formik";
import React, { memo, useCallback, useMemo, useState } from "react";
import { useIntl } from "react-intl";
import Skeleton from "react-loading-skeleton";
import Select from 'react-select';
import DateRangePicker from 'rsuite/DateRangePicker';
import { Card, InputVertical } from "../../../../_metronic/_partials/controls";
import { OPTIONS_TYPE_LIMIT, STATUS_SALE } from "../Constants";
import { useMarketingContext2 } from "../contexts/MarketingContext2";
import { RULE_TYPE, SHOPEE_CAMPAIGN_TYPE, TIKTOK_CAMPAIGN_TYPE } from "../contexts/marketing-constants";
// import { Modal } from "react-bootstrap";

const InfoCampaign2 = ({ isEdit = false, isActionView = false, channelDetail = null, saleStatus }) => {
    const { channelCampaign, paramsQuery, storeOptions, bundleDealRule,
        setBundleDealRule, getLogisticByChannel, ruleType, setRuleType, setInfoStore } = useMarketingContext2();
    const { setFieldValue, errors, touched, values, } = useFormikContext();
    const { formatMessage } = useIntl();
    // const [alert, showAlert] = useState(false);
    const channel = useMemo(() => {
        return isEdit ? channelDetail : channelCampaign
    }, [isEdit, channelDetail, channelCampaign]);

    const _TYPE_DISCOUNT_BULK_DEAL = ((+values?.type) == TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_BULK_DEAL.type) || ((+paramsQuery?.typeCampaign) == TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_BULK_DEAL.type)
    const _TYPE_DISCOUNT_PROMOTION_COMBO = ((+values?.type) == SHOPEE_CAMPAIGN_TYPE.TYPE_DISCOUNT_PROMOTION_COMBO.type) || ((+paramsQuery?.typeCampaign) == SHOPEE_CAMPAIGN_TYPE.TYPE_DISCOUNT_PROMOTION_COMBO.type)

    return (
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
                <div className="col-3">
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
                    <div className="col-3">
                        <span className="ml-4">
                            {formatMessage({ defaultMessage: 'Gian hàng' })}
                        </span>
                        <span style={{ color: 'red' }}>*</span>
                    </div>
                    <div className='col-3'>
                        <Select
                            id="store"
                            options={storeOptions}
                            onChange={option => {
                                setFieldValue('store', `${option.value}`)
                                getLogisticByChannel({
                                    variables: {
                                        connector_channel_code: channel?.code,
                                        store_id: option?.value
                                    }
                                })
                                setInfoStore({
                                    id: option.value,
                                    channel: option.channel
                                });
                            }}
                            value={storeOptions?.find(option => {
                                return option.value === values.store
                            })}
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
                <div className="col-3">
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
                <div className="col-3 ">
                    <span className="ml-4">Thời gian khuyến mại</span>
                    <span style={{ color: 'red' }}>*</span>
                </div>
                <div className='col-4'>
                    <DateRangePicker
                        name='timeValue'
                        value={values.timeValue}
                        defaultCalendarValue={[new Date(dayjs().add(1, 'day').set('hour', 0).set('minute', 0).set('second', 0).toISOString()), new Date(dayjs().add(1, 'day').set('hour', 23).set('minute', 59).set('second', 59).toISOString())]}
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
                        // disabledDate={disabledDate}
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
                    {errors.timeValue ? (
                        <div className="text-danger">{errors.timeValue}</div>
                    ) : null}
                </div>
            </div>
            {(_TYPE_DISCOUNT_BULK_DEAL || _TYPE_DISCOUNT_PROMOTION_COMBO) && <>
                <div className="row pb-4 align-items-center">
                    <div className="col-3 ">
                        <span className="ml-4">Loại giảm giá</span>
                    </div>
                    <div className="d-flex col-6">
                        {RULE_TYPE?.map(item => {
                            const _disable = isActionView || item?.value != 2
                            return (
                                <label key={`item--${item?.value}`} className="radio mr-4" style={{ cursor: _disable ? "not-allowed" : "pointer" }}>
                                    <input
                                        type="radio"
                                        checked={ruleType == item?.value}
                                        onChange={async (e) => {
                                            // showAlert(true)
                                            setRuleType(item.value);
                                        }}
                                        disabled={_disable}
                                    />
                                    <span></span>
                                    &ensp;{item?.label}
                                </label>
                            )
                        })}</div>
                </div>
            </>}
            <div className='row pb-4 align-items-start'>
                <div className="col-3 ">
                    <span className="ml-4" style={{ lineHeight: "38px" }}>{(_TYPE_DISCOUNT_BULK_DEAL || _TYPE_DISCOUNT_PROMOTION_COMBO) ? formatMessage({ defaultMessage: 'Giới hạn đặt hàng' }) : formatMessage({ defaultMessage: 'Giới hạn sản phẩm mua kèm' })}</span>
                </div>
                <div className='col-3'>
                    <Select
                        type='number'
                        id="quantity"
                        style={{ zIndex: 10 }}
                        options={OPTIONS_TYPE_LIMIT}
                        value={values?.quantity}
                        styles={{
                            container: (styles) => ({
                                ...styles,
                                zIndex: 10
                            }),
                        }}
                        isDisabled={isActionView}
                        onChange={(value) => {
                            setFieldValue('quantity', value)
                        }}
                    />
                </div>
                {values.quantity.value == 2 &&
                    <div className="col-1">
                        <Field
                            type='number'
                            name={'purchase_limit'}
                            component={InputVertical}
                            disabled={isActionView}
                            placeholder=""
                            value={values.purchase_limit}
                        />
                    </div>
                }
            </div>

            {(_TYPE_DISCOUNT_BULK_DEAL || _TYPE_DISCOUNT_PROMOTION_COMBO) && <div className='row pb-4 align-items-start'>
                <div className="col-3 ">
                    <span className="ml-4" style={{ lineHeight: "38px" }}>{formatMessage({ defaultMessage: 'Cấp độ' })}</span>
                </div>
                <div className='col-8'>
                    {bundleDealRule?.map((bundle, idx) => {
                        const key1 = `bundle_rule_${bundle}`;
                        const key2 = `bundle_rule_${bundle}_value`;
                        return <div key={idx} className="d-flex align-items-center px-4 py-2 mb-2" style={{ border: "1px solid #c9c9c9", borderRadius: "4px" }}>
                            <span style={{ flex: "none" }}>{formatMessage({ defaultMessage: "Mua" })}</span>
                            <div style={{ width: "100px", flex: "none" }} className="ml-4">
                                <Field
                                    type='number'
                                    name={key1}
                                    component={InputVertical}
                                    disabled={isActionView}
                                    withFeedbackLabel={false}
                                    decimalScale={1}
                                    placeholder=""
                                />
                            </div>
                            <span className="ml-4" style={{ flex: "none" }}>{ruleType == 3 ? formatMessage({ defaultMessage: "sản phẩm để được giá" }) : formatMessage({ defaultMessage: "sản phẩm để được giảm" })}</span>
                            <div style={{ width: "160px", flex: "none" }} className="ml-4">
                                <Field
                                    name={key2}
                                    disabled={isActionView}
                                    component={InputVertical}
                                    withFeedbackLabel={false}
                                    type='number'
                                    placeholder=""
                                    style={{ padding: '0 10px' }}
                                    addOnRight={ruleType == 2 ? '%' : "đ"}
                                />
                            </div>
                            {!isActionView && <button style={{ backgroundColor: 'transparent', flex: "none" }}
                                className="ml-4"
                                onClick={(e) => {
                                    e.preventDefault()
                                    setBundleDealRule(bundleDealRule.filter(_ => _ != bundle));

                                }}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-trash-fill cursor-pointer" viewBox="0 0 16 16">
                                    <path d="M2.5 1a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1H3v9a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V4h.5a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1H10a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1zm3 4a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 .5-.5M8 5a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7A.5.5 0 0 1 8 5m3 .5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 1 0" />
                                </svg>
                            </button>}
                            <div className="text-primary ml-4">
                                {[errors[key1], errors[key2]].filter(_ => !!_).join(", ")}
                            </div>
                        </div>
                    })}
                    {!isActionView && <div className="d-flex" style={{ color: '#0a5dc2', cursor: "pointer", textDecoration: "underline", width: "fit-content" }}
                        onClick={() => {
                            const __key = Date.now();
                            setBundleDealRule([...bundleDealRule, __key])
                        }}>
                        + Thêm mức ưu đãi
                    </div>}
                </div>
            </div>}
            {isEdit && <div className="row py-4">
                <div className="col-3">
                    <span className="ml-4">{formatMessage({ defaultMessage: 'Trạng thái' })}</span>
                </div>
                <div className='col-2'>
                    <span style={{ color: STATUS_SALE[saleStatus]?.color }}>
                        {STATUS_SALE[saleStatus]?.label}
                    </span>
                </div>
            </div>}
        </Card>
    )
}

// const ModalAlertChangeRuleType = ({alert, showAlert}) => {
//     const { formatMessage } = useIntl();
//     return <Modal
//         aria-labelledby="example-modal-sizes-title-lg"
//         centered
//         show={!!alert}
//         onHide={() => showAlert(false)}
//     >
//         <Modal.Body className="overlay overlay-block cursor-default text-center">
//             <div className="mb-6">
//                 {formatMessage({ defaultMessage: 'Việc thay đổi tự động điều phối sẽ làm xóa thông tin hàng hoá bạn đã chọn bên dưới. Bạn vẫn muốn tiếp tục?' })}
//             </div>
//             <div>
//                 <button
//                     className="btn btn-secondary mr-4"
//                     style={{ width: 150 }}
//                     onClick={() => showAlert(false)}
//                 >
//                     {formatMessage({ defaultMessage: "Đóng" })}
//                 </button>
//                 <button
//                     className="btn btn-primary"
//                     style={{ width: 150 }}
//                     onClick={() => {

//                         showAlert(false);
//                     }}
//                 >
//                     {formatMessage({ defaultMessage: "Xác nhận" })}
//                 </button>

//             </div>
//         </Modal.Body>
//     </Modal>
// }

export default memo(InfoCampaign2);