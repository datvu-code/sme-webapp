import dayjs from "dayjs";
import { Field, useFormikContext } from "formik";
import React, { useCallback, useMemo } from 'react';
import { useIntl } from 'react-intl';
import DatePicker from "rsuite/DatePicker";
import { Card, CardBody, InputVertical } from '../../../../../../_metronic/_partials/controls';
import { ReSelectVertical } from "../../../../../../_metronic/_partials/controls/forms/ReSelectVertical";
import { OPTIONS_PAYMENT_METHOD } from "../../../order-manual/OrderManualHelper";
import { ORDER_V2_KEYS } from "../../scripts";
import { useOrderScript } from "../../OrderV2Script";
import { useToasts } from "react-toast-notifications";

const SectionInfoPaymentV2 = () => {
    const { formatMessage } = useIntl()
    const { values, setFieldValue } = useFormikContext();
    const { scripts } = useOrderScript()
    const { addToast } = useToasts();
    const disabledFutureDate = (date, selectDate, selectedDone, target) => {
        const now = dayjs(date).unix() + 60;
        const hourStartNow = dayjs(values[ORDER_V2_KEYS.order_at]).unix() - 86400;
        if (now == hourStartNow && target == 'TOOLBAR_BUTTON_OK') return true;
        return now < hourStartNow;
    }

    const [script_payment_method,
        script_paid_at,
        script_payment_transaction_code,
    ] = useMemo(() => {
        return [
            scripts[ORDER_V2_KEYS.payment_method_step2],
            scripts[ORDER_V2_KEYS.paid_at_step2],
            scripts[ORDER_V2_KEYS.payment_transaction_code_step2],
        ]
    }, [scripts])

    return (
        <Card>
            <CardBody>
                <h5>
                    {formatMessage({ defaultMessage: "Thông tin thanh toán" })}
                </h5>
                <div className='mt-8'>
                    <div className="row mt-2 mb-4">
                        <div className="col-6">
                            <Field
                                name={script_payment_method?.name}
                                component={ReSelectVertical}
                                style={{ marginBottom: 0 }}
                                required={script_payment_method?.required}
                                placeholder={script_payment_method?.placeholder}
                                label={script_payment_method?.label}
                                customFeedbackLabel={' '}
                                options={OPTIONS_PAYMENT_METHOD}
                                isClearable={false}
                                isDisabled={!!script_payment_method.disable}
                            />
                        </div>
                        {values[script_payment_method?.name]?.value != OPTIONS_PAYMENT_METHOD[0].value && (
                            <div className="col-6">
                                <label className="col-form-label">{script_paid_at?.label}</label>
                                <DatePicker
                                    className='date-reserve-options w-100'
                                    format={"yyyy-MM-dd HH:mm"}
                                    placeholder={formatMessage({ defaultMessage: 'Chọn thời gian thanh toán' })}
                                    placement={"bottomStart"}
                                    disabledDate={disabledFutureDate}
                                    cleanable={false}
                                    value={!!values[script_paid_at?.name] ? new Date(values[script_paid_at?.name] * 1000) : null}
                                    onChange={value => {
                                        if (!!value) {
                                            if (dayjs(value).unix() < dayjs(values[ORDER_V2_KEYS.order_at]).unix()) {
                                                addToast(formatMessage({ defaultMessage: 'Thời gian thanh toán phải lớn hơn ngày phát sinh đơn' }), { appearance: 'error' })
                                                return;
                                            }
                                        }
                                        setFieldValue('__changed__', true)
                                        setFieldValue(script_paid_at?.name, !!value ? dayjs(value).unix() : undefined)
                                    }}
                                    disabled={!!script_paid_at.disable}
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
                        )}
                    </div>
                    {values[script_payment_method?.name]?.value != OPTIONS_PAYMENT_METHOD[0].value && (
                        <div className="row mt-2">
                            <div className="col-6">
                                <Field
                                    name={script_payment_transaction_code?.name}
                                    component={InputVertical}
                                    placeholder={script_payment_transaction_code?.placeholder}
                                    label={script_payment_transaction_code?.label}
                                    customFeedbackLabel={' '}
                                    disabled={!!script_payment_transaction_code.disable}
                                    countChar
                                    maxChar={20}
                                    maxLength={20}
                                />
                            </div>
                        </div>
                    )}
                </div>
            </CardBody>
        </Card>
    )
}

export default SectionInfoPaymentV2