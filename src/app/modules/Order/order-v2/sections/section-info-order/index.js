import { Field, useFormikContext } from 'formik';
import React, { memo, useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import DatePicker from 'rsuite/DatePicker';
import { Card, CardBody, InputVertical } from '../../../../../../_metronic/_partials/controls';
import { RadioGroup } from '../../../../../../_metronic/_partials/controls/forms/RadioGroup';
import { ReSelectVertical } from '../../../../../../_metronic/_partials/controls/forms/ReSelectVertical';
import { Checkbox } from '../../../../../../_metronic/_partials/controls/forms/Checkbox';
import { useOrderContext } from '../../OrderV2Context';
import { useOrderScript } from '../../OrderV2Script';
import { NHAP_TAY } from '../../helpers';
import { ORDER_V2_KEYS, key_voucher_order, key_voucher_product } from '../../scripts';
import useOrderV2 from '../../useOrderV2';
import { InfoIcon } from '../../Icon';

const SectionInfoOrderV2 = memo(() => {
    const { formatMessage } = useIntl()
    const [loadingId, setLoadingId] = useState(false)
    const { values, setFieldValue } = useFormikContext()
    const { scripts } = useOrderScript()
    const { OPTIONS_GEN_ID, queryCheckRepOrderIdExist, verifyPromotion } = useOrderV2()
    const { onGetSubUser, loadingSubUser, optionSubUsers, variantsOrder } = useOrderContext()

    const [script_staff,
        script_marketing_staff,
        script_order_ship_expired_at,
        script_order_at,
        script_utm,
        script_related_order,
        script_gen_id,
        script_ref_id,
        script_is_kol
    ] = useMemo(() => {
        return [
            scripts[ORDER_V2_KEYS.staff],
            scripts[ORDER_V2_KEYS.marketing_staff],
            scripts[ORDER_V2_KEYS.ship_expired_at],
            scripts[ORDER_V2_KEYS.order_at],
            scripts[ORDER_V2_KEYS.utm],
            scripts[ORDER_V2_KEYS.related_order],
            scripts[ORDER_V2_KEYS.gen_id],
            scripts[ORDER_V2_KEYS.ref_id],
            scripts[ORDER_V2_KEYS.is_kol],
        ]
    }, [scripts])

    const dateLocale = useMemo(() => {
        return {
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
        }
    }, [])

    return (
        <Card>
            <CardBody>
                <h5>
                    {formatMessage({ defaultMessage: "Thông tin đơn hàng" })}
                </h5>

                <div className='mt-6'>
                    <div>
                        <Checkbox
                            isSelected={values[ORDER_V2_KEYS.is_kol] == 1}
                            onChange={(e) => {
                                setFieldValue(ORDER_V2_KEYS.is_kol, e.target.checked ? 1 : 0);
                            }}
                            title={formatMessage({ defaultMessage: "Đơn sản phẩm gửi KOC, KOL" })}
                            disabled={script_is_kol?.disable}
                            size='checkbox-md'
                        />
                    </div>
                    <div className=' m-0'>
                        <div className='' style={{}}>
                            <div className="col-form-label">{script_staff.label} <InfoIcon text={formatMessage({ defaultMessage: "Là thông tin nhân viên bán hàng, nếu không nhập hệ thống sẽ tự động ghi nhận theo người tạo đơn." })} /></div>
                            <Field
                                name={script_staff?.name}
                                placeholder={script_staff?.placeholder}
                                isDisabled={script_staff?.disable}
                                component={ReSelectVertical}
                                isLoading={loadingSubUser}
                                style={{ marginBottom: 0 }}
                                customFeedbackLabel={' '}
                                withFeedbackLabel={false}
                                options={optionSubUsers}
                                onFocus={() => { onGetSubUser() }}
                                controlStyle={{ border: "1px solid #e4e6ef", background: "#fff" }}
                            />
                        </div>
                        <div className='pt-3' style={{}}>
                            <Field
                                name={script_marketing_staff?.name}
                                label={script_marketing_staff?.label}
                                placeholder={script_marketing_staff?.placeholder}
                                component={ReSelectVertical}
                                isLoading={loadingSubUser}
                                style={{ marginBottom: 0 }}
                                customFeedbackLabel={' '}
                                withFeedbackLabel={false}
                                onFocus={() => {
                                    if (!optionSubUsers.length) onGetSubUser()
                                }}
                                options={optionSubUsers}
                                controlStyle={{ border: "1px solid #e4e6ef", background: "#fff" }}
                            />
                        </div>
                        <div className='pt-3' style={{}}>
                            <div className="col-form-label">{script_order_at.label} <InfoIcon text={formatMessage({ defaultMessage: "Là ngày phát sinh đơn trên các nền tảng khác, nếu không nhập hệ thống sẽ tự ghi nhận theo ngày tạo đơn." })} /></div>
                            <DatePicker
                                value={values[script_order_at?.name]}
                                character={' - '}
                                className="custome__style__input__date w-100"
                                format={'dd/MM/yyyy HH:mm'}
                                placeholder={script_order_at?.placeholder}
                                onChange={(value) => {
                                    setFieldValue(script_order_at?.name, value);
                                    if (scripts.enable)
                                        verifyPromotion(
                                            variantsOrder,
                                            setFieldValue,
                                            {
                                                ...values,
                                                [script_order_at?.name]: value
                                            },
                                            values[key_voucher_product],
                                            values[key_voucher_order],
                                        )
                                }}
                                disabled={script_order_at.disable}
                                shouldDisableDate={(date) => {
                                    return date.getTime() < Date.now() - 7689600000 // 90 ngày
                                }}
                                locale={dateLocale}
                            />
                        </div>
                        <div className='' style={{}}>
                            <div className="col-form-label">{script_order_ship_expired_at.label}<InfoIcon text={formatMessage({ defaultMessage: "Là ngày kho cần bàn giao cho đvvc theo SLA của nhà bán, nếu không nhập, hệ thống sẽ tính theo tiêu chí cấu hình SLA tương ứng với gian được quy định tại chức năng Cấu hình SLA đơn ngoại sàn" })} /></div>
                            <DatePicker
                                value={values[script_order_ship_expired_at?.name]}
                                character={' - '}
                                className="custome__style__input__date w-100"
                                format={'dd/MM/yyyy HH:mm'}
                                placeholder={script_order_ship_expired_at?.placeholder}
                                onChange={(value) => {
                                    setFieldValue(script_order_ship_expired_at?.name, value)
                                }}
                                disabled={script_order_ship_expired_at.disable}
                                locale={dateLocale}
                            />
                        </div>
                        <div className='pt-3' style={{}}>
                            <Field
                                name={script_utm?.name}
                                component={InputVertical}
                                label={script_utm?.label}
                                placeholder={script_utm?.placeholder}
                                customFeedbackLabel={' '}
                                style={{ background: "#fff" }}
                            />
                        </div>

                        {!!values[script_related_order?.name] && <div className='pt-3' style={{}}>
                            <Field
                                name={script_related_order?.name}
                                component={InputVertical}
                                disabled={script_related_order?.disable}
                                label={script_related_order?.label}
                                placeholder={script_related_order?.placeholder}
                                customFeedbackLabel={' '}
                                style={{ background: "#fff" }}
                            />
                        </div>}

                        <div className='pt-3' style={{}}>
                            <Field
                                name={script_gen_id.name}
                                component={RadioGroup}
                                disabled={script_gen_id.disable}
                                placeholder={script_gen_id?.placeholder}
                                label={script_gen_id?.label}
                                customFeedbackLabel={' '}
                                options={OPTIONS_GEN_ID}
                            />
                            {values[script_gen_id?.name] == NHAP_TAY &&
                                <Field
                                    name={script_ref_id?.name}
                                    component={InputVertical}
                                    placeholder={script_ref_id?.placeholder}
                                    loading={loadingId}
                                    onChangeCapture={e => {
                                        setFieldValue('order_code_boolean_step1', { [script_ref_id?.name]: false })
                                    }}
                                    onBlurChange={async (value) => {
                                        setLoadingId(true);
                                        const checkExistRefOrderId = await queryCheckRepOrderIdExist(value);
                                        setLoadingId(false);
                                        if (checkExistRefOrderId) {
                                            setFieldValue('order_code_boolean_step1', { [script_ref_id?.name]: true })
                                        } else {
                                            setFieldValue('order_code_boolean_step1', { [script_ref_id?.name]: false })
                                        }
                                    }}
                                    disabled={script_ref_id.disable}
                                    label={script_ref_id?.label}
                                    customFeedbackLabel={' '}
                                    style={{ background: "#fff" }}
                                />}
                        </div>
                    </div>
                </div>
            </CardBody>
        </Card>
    )
})

export default SectionInfoOrderV2