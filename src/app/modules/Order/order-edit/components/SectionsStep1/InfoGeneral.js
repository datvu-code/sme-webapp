import dayjs from "dayjs";
import { Field, useFormikContext } from "formik";
import React, { memo, useCallback, useState } from "react";
import { useIntl } from "react-intl";
import { useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import makeAnimated from 'react-select/animated';
import DatePicker from "rsuite/DatePicker";
import { InputVertical, TextArea } from "../../../../../../_metronic/_partials/controls";
import { ReSelectConfirmVertical } from "../../../../../../_metronic/_partials/controls/forms/ReSelectConfirmVertical";
import { ReSelectVertical } from "../../../../../../_metronic/_partials/controls/forms/ReSelectVertical";
import client from "../../../../../../apollo";
import mutate_coCheckRepOrderIdExist from "../../../../../../graphql/mutate_coCheckRepOrderIdExist";
import { useOrderManualContext } from "../../OrderManualContext";
import { OPTIONS_CHANNEL } from "../../OrderManualHelper";
import { OPTIONS_ROUTING } from "../../../order-manual/OrderManualHelper";
const animatedComponents = makeAnimated();

export const queryCheckRepOrderIdExist = async (value) => {
    let { data } = await client.mutate({
        mutation: mutate_coCheckRepOrderIdExist,
        fetchPolicy: 'network-only',
        variables: {
            ref_id: value
        }
    })
    return data?.coCheckRepOrderIdExist?.count_exists > 0;
}

const InfoGeneral = ({ loading: loadingOrder = false }) => {
    const { formatMessage } = useIntl();
    const { optionsStore, optionsTypeOrderSale, optionsSmeWarehouse, type, setVariantsOrder, setSmeWarehouseSelected, variantsOrder, isAutoRouting } = useOrderManualContext();
    const { setFieldValue, values, errors, setValues } = useFormikContext();
    const user = useSelector((state) => state.auth.user);
    const [loading, setLoading] = useState(false);
    const location = useLocation()
    const _disabled = values['pack_status'] == "packing" || values['pack_status'] == "packed"
    const disabledFutureDate = useCallback((date, selectDate, selectedDone, target) => {
        return false
        const now = dayjs(date).unix() + 60;
        const hourStartNow = dayjs().unix();

        if (now == hourStartNow && target == 'TOOLBAR_BUTTON_OK') return true;
        return now < hourStartNow;
    }, []);

    return (
        <div style={{ position: 'relative', opacity: loadingOrder ? 0.4 : 1 }}>
            {loadingOrder && <div style={{ position: 'absolute', top: '50%', left: '50%', zIndex: 99 }}>
                <span className="spinner spinner-primary" />
            </div>}
            <div className="row">
                <div className="col-6">
                    <Field
                        name="channel_step1"
                        component={ReSelectVertical}
                        isDisabled={true}
                        style={{ marginBottom: 0 }}
                        onChanged={() => setFieldValue('store_step1', undefined)}
                        placeholder={formatMessage({ defaultMessage: 'Chọn kênh bán' })}
                        label={formatMessage({ defaultMessage: 'Kênh bán' })}
                        customFeedbackLabel={' '}
                        required
                        options={OPTIONS_CHANNEL}
                    />
                </div>
                <div className="col-6">
                    <Field
                        name="store_step1"
                        component={ReSelectVertical}
                        style={{ marginBottom: 0 }}
                        isDisabled={true}
                        placeholder={formatMessage({ defaultMessage: 'Chọn gian hàng' })}
                        label={formatMessage({ defaultMessage: 'Gian hàng' })}
                        customFeedbackLabel={' '}
                        required
                        components={animatedComponents}
                        options={optionsStore?.filter(store => store?.connector_channel_code == values?.channel_step1?.value)}
                        formatOptionLabel={(option, labelMeta) => {
                            return <div className='d-flex align-items-center'>
                                {!!option.logo && <img src={option.logo} style={{ width: 15, height: 15, marginRight: 8 }} />}
                                <span>{option.label}</span>
                            </div>
                        }}
                    />
                </div>
            </div>
            <div className="row mt-2">
                <div className="col-6">
                    <div className="d-flex">
                        <label className={`col-form-label`}>{formatMessage({ defaultMessage: 'Kho xử lý' })}<span className='text-danger' > *</span></label>
                        {//values['store_step1']?.enable_map_multiple_wh == 1 && 
                            OPTIONS_ROUTING?.map(item => (
                                <label key={`item--${item?.value}`} className="radio ml-4">
                                    <input
                                        type="radio"
                                        checked={isAutoRouting == item.value}
                                        disabled
                                    />
                                    <span></span>
                                    &ensp;{item?.label}
                                </label>
                            ))}
                    </div>
                    <Field
                        name="sme_warehouse_step1"
                        isDisabled
                        component={ReSelectConfirmVertical}
                        style={{ marginBottom: 0 }}
                        placeholder={formatMessage({ defaultMessage: 'Chọn kho xử lý' })}
                        label={''}
                        isShowConfirm={variantsOrder?.length > 0}
                        onChanged={value => {
                            const warehouseFinded = optionsSmeWarehouse?.find(wh => wh?.value == value?.value);
                            setSmeWarehouseSelected(warehouseFinded);
                            setVariantsOrder([]);

                            const newValues = { ...values };

                            Object.keys(newValues).forEach(key => {
                                if (key.startsWith('variant')) delete newValues[key]
                            });
                            setValues(newValues);
                        }}
                        customFeedbackLabel={' '}
                        isClearable={false}
                        components={animatedComponents}
                        options={optionsSmeWarehouse}
                        required
                    />
                </div>
                <div className="col-6">
                    <Field
                        name="person_charge_step1"
                        component={InputVertical}
                        placeholder={formatMessage({ defaultMessage: 'Nhập tên người phụ trách' })}
                        label={formatMessage({ defaultMessage: 'Người phụ trách' })}
                        customFeedbackLabel={' '}
                        countChar
                        maxChar={120}
                        maxLength={120}
                        disabled={true}
                    />
                </div>
            </div>
            <div className="row mt-2">
                <div className="col-6">
                    <label className="col-form-label">
                        <span>{formatMessage({ defaultMessage: 'Ngày đặt hàng' })}</span>
                        <span className="text-danger ml-1">*</span>
                    </label>
                    <DatePicker
                        className='date-reserve-options w-100'
                        format={"yyyy-MM-dd HH:mm"}
                        placeholder={formatMessage({ defaultMessage: 'Chọn ngày đặt hàng' })}
                        placement={"bottomStart"}
                        // disabled={values['pack_status'] == null || values['pack_status'] == "pending" || values['pack_status'] == "packing" || values['pack_status'] == "packed"} // chờ duyệt / chờ đóng gói / đang đóng gói / chờ lấy hàng // 3171
                        disabledDate={disabledFutureDate}
                        value={!!values[`order_at_step1`] ? new Date(values[`order_at_step1`] * 1000) : null}
                        onChange={value => {
                            setFieldValue('__changed__', true)
                            setFieldValue(`order_at_step1`, !!value ? dayjs(value).unix() : undefined)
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
                </div>
                <div className="col-6" style={{ position: 'relative' }}>
                    <Field
                        name="order_code_step1"
                        component={InputVertical}
                        disabled={(type == 'edit' && !location?.state?.isSale || _disabled)}
                        placeholder={formatMessage({ defaultMessage: 'Nhập mã đơn hàng' })}
                        label={formatMessage({ defaultMessage: 'Mã đơn hàng' })}
                        onChangeCapture={e => {
                            setFieldValue('order_code_boolean_step1', { order_code_step1: false })
                        }}
                        onBlurChange={async (value) => {
                            // const valueErrorForm = errors?.['order_code_step1'];
                            // if (!!valueErrorForm) return; // return chỗ này sẽ khiến việc copy một mã đã tồn tại vào sẽ bị bỏ qua validate

                            setLoading(true);
                            const checkExistRefOrderId = await queryCheckRepOrderIdExist(value);
                            setLoading(false);
                            if (checkExistRefOrderId) {
                                setFieldValue('order_code_boolean_step1', { order_code_step1: true })
                            } else {
                                setFieldValue('order_code_boolean_step1', { order_code_step1: false })
                            }
                        }}
                        loading={loading}
                        customFeedbackLabel={' '}
                        countChar
                        maxChar={120}
                        maxLength={120}
                        required
                    />
                    <a
                        href="#"
                        className="text-primary"
                        style={{ position: 'absolute', top: '0.8rem', right: '1.1rem', cursor: type == 'edit' && !location?.state?.isSale ? 'not-allowed' : 'pointer' }}
                        onClick={async e => {
                            e.preventDefault();
                            if (_disabled) return;
                            if (type == 'edit' && !location?.state?.isSale) return;

                            let _id = `OR${user?.sme_id}${dayjs().unix()}`;
                            setLoading(true);
                            const checkExistRefOrderId = await queryCheckRepOrderIdExist(_id);
                            setLoading(false);
                            if (!checkExistRefOrderId) {
                                setFieldValue('order_code_step1', _id);
                                setFieldValue('order_code_boolean_step1', { order_code_step1: false })
                            }
                        }}
                    >
                        {formatMessage({ defaultMessage: 'Tự động tạo' })}
                    </a>
                </div>
            </div>
            <div className="row mt-2">
                {(location?.state?.isSale || values['related_order_id']) && (
                    <div className="col-6">
                        <Field
                            name="type_order_sale"
                            component={ReSelectVertical}
                            style={{ marginBottom: 0 }}
                            placeholder={formatMessage({ defaultMessage: 'Chọn loại đơn sau bán' })}
                            label={formatMessage({ defaultMessage: 'Lý do' })}
                            customFeedbackLabel={' '}
                            isClearable={false}
                            components={animatedComponents}
                            options={optionsTypeOrderSale}
                            isDisabled={_disabled}
                        />
                    </div>
                )}
                <div className="col-6">
                    <Field
                        name={`note_step1`}
                        component={TextArea}
                        rows={3}
                        cols={['col-12', 'col-12']}
                        countChar
                        maxChar={500}
                        maxLength={500}
                        label={formatMessage({ defaultMessage: 'Ghi chú' })}
                        placeholder={formatMessage({ defaultMessage: 'Nhập ghi chú' })}
                        nameTxt={"--"}
                        customFeedbackLabel={' '}
                        disabled={_disabled}
                    />
                </div>
            </div>
        </div>
    )
};

export default memo(InfoGeneral);