import { Field, useFormikContext } from 'formik'
import React from 'react'
import { Card, CardBody, InputVertical } from '../../../../../../_metronic/_partials/controls'
import { useIntl } from 'react-intl';
import { usePromotionScript } from '../../PromotionScript';
import { PROMOTION_SCRIPT, key_touched_range_time } from '../../promotion-script';
import DateRangePicker from 'rsuite/DateRangePicker';
import dayjs from 'dayjs';
import { MAX_CHAR_CODE, MAX_CHAR_NAME } from '../../promotion-helper';
import { useToasts } from 'react-toast-notifications';

const PromotionBaseInfoSection = () => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts()
    const { values, errors, setFieldValue, setFieldError } = useFormikContext()
    const { scripts } = usePromotionScript()

    const name_script = scripts[PROMOTION_SCRIPT.name]
    const code_script = scripts[PROMOTION_SCRIPT.code]
    const range_time_script = scripts[PROMOTION_SCRIPT.range_time]

    return (
        <Card>
            <CardBody>
                <h3 style={{ fontSize: "16px", lineHeight: "42px", fontWeight: 700 }}>
                    {formatMessage({ defaultMessage: "THÔNG TIN CƠ BẢN", })}
                </h3>
                <div className="row py-2 align-items-center m-0">
                    <div className="col-2 px-0">
                        {name_script.label}
                        {name_script.required && <span style={{ color: 'red' }}>*</span>}
                    </div>
                    <div className='col-6'>
                        <Field
                            name={name_script.name}
                            component={InputVertical}
                            placeholder={name_script.placeholder}
                            customFeedbackLabel={' '}
                            countChar
                            disabled={name_script.disable}
                            maxChar={MAX_CHAR_NAME}
                        />
                    </div>
                </div>
                <div className="row py-2 align-items-center m-0">
                    <div className="col-2 px-0">
                        {code_script.label}
                        {code_script.required && <span style={{ color: 'red' }}>*</span>}
                    </div>
                    <div className='col-4'>
                        <Field
                            name={code_script.name}
                            component={InputVertical}
                            placeholder={code_script.placeholder}
                            customFeedbackLabel={' '}
                            countChar
                            disabled={code_script.disable}
                            maxChar={MAX_CHAR_CODE} 
                        />
                    </div>
                </div>
                <div className="row py-2 align-items-center m-0">
                    <div className="col-2 px-0">
                        {range_time_script.label}
                        {range_time_script.required && <span style={{ color: 'red' }}>*</span>}
                    </div>
                    <div className='col-4'>
                        <DateRangePicker
                            name={range_time_script.name}
                            character={' - '}
                            className="custome__style__input__date"
                            format={'dd/MM/yyyy HH:mm'}
                            style={!!errors?.[PROMOTION_SCRIPT.range_time] ? { border: "1px solid #F5222D", width: "100%" } : { width: "100%" }}
                            onChange={(value) => {
                                if (value[0]?.getTime() < Date.now()) {
                                    setFieldError(PROMOTION_SCRIPT.range_time, formatMessage({ defaultMessage: "Thời gian diễn ra phải lớn hơn hiện tại" }))
                                }
                                setFieldValue(PROMOTION_SCRIPT.range_time, value)
                            }}
                            onBlur={() => { setFieldValue(key_touched_range_time, true) }}
                            shouldDisableDate={(date) => {
                                const unixDate = dayjs(date).unix();
                                const today = dayjs().subtract(1, "day").unix()
                                return unixDate <= today;
                            }}
                            value={values?.[PROMOTION_SCRIPT.range_time]}
                            disabled={range_time_script.disable}
                            cleanable={!range_time_script.disable}
                            placeholder={range_time_script.placeholder}
                            locale={{
                                sunday: "CN",
                                monday: "T2",
                                tuesday: "T3",
                                wednesday: "T4",
                                thursday: "T5",
                                friday: "T6",
                                saturday: "T7",
                                ok: formatMessage({ defaultMessage: "Đồng ý" }),
                                hours: formatMessage({ defaultMessage: "Giờ" }),
                                minutes: formatMessage({ defaultMessage: "Phút" }),
                                seconds: formatMessage({ defaultMessage: "Giây" }),
                                formattedMonthPattern: "MM/yyyy",
                                formattedDayPattern: "dd/MM/yyyy",
                            }}
                        />
                        {!!errors?.[PROMOTION_SCRIPT.range_time] && values[key_touched_range_time] &&
                            <span style={{ fontSize: "11.7px", color: "#F5222D", display: "block" }}>{errors?.[PROMOTION_SCRIPT.range_time]}</span>}
                    </div>
                </div>
                {values?.text_status && <div className="row py-2 align-items-center m-0">
                    <div className="col-2 px-0">
                        {formatMessage({ defaultMessage: "Trạng thái" })}
                    </div>
                    <div className='col-4' style={{ color: values?.color_status }}>
                        {values?.text_status}
                    </div>
                </div>}
            </CardBody>
        </Card>
    )
}

export default PromotionBaseInfoSection