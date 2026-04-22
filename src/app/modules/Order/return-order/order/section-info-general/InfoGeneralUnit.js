import React, { useMemo, useState } from 'react'
import { useIntl } from 'react-intl'
import { Card, CardBody, InputVertical } from '../../../../../../_metronic/_partials/controls'
import { useOrderReturnedScript } from '../OrderReturnedScript'
import { ORDER_RETURNED_SCRIPT } from '../order-returned-script'
import DatePicker from 'rsuite/DatePicker';
import { Field, useFormikContext } from 'formik'
import { RadioGroup } from '../../../../../../_metronic/_partials/controls/forms/RadioGroup'
import { OPTIONS_GEN_ID, NHAP_TAY } from '../order-returned-helper'
// import { queryCheckRepOrderIdExist } from '../../../order-edit/components/SectionsStep1/InfoGeneral'
import { ReSelectVertical } from '../../../../../../_metronic/_partials/controls/forms/ReSelectVertical'

const InfoGeneralUnit = () => {
    const { formatMessage } = useIntl()
    const { scripts } = useOrderReturnedScript()
    const { values, setFieldValue } = useFormikContext()
    const [loadingId, setLoadingId] = useState(false)

    const [script_reverse_request_time,
        script_ref_return_id,
        script_created_staff,
        script_utm,
        script_is_auto_gen_ref_id
    ] = useMemo(() => {
        return [
            scripts[ORDER_RETURNED_SCRIPT.reverse_request_time],
            scripts[ORDER_RETURNED_SCRIPT.ref_return_id],
            scripts[ORDER_RETURNED_SCRIPT.created_staff],
            scripts[ORDER_RETURNED_SCRIPT.utm],
            scripts[ORDER_RETURNED_SCRIPT.is_auto_gen_ref_id]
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
            <CardBody className="row">
                <h5 className='col-12'>
                    {formatMessage({ defaultMessage: "Thông tin chung" })}
                </h5>
                <div className='col-12 mb-3'>
                    <div className='' style={{}}>
                        <div className="col-form-label">{script_reverse_request_time.label}</div>
                        <DatePicker
                            value={values[script_reverse_request_time?.name]}
                            character={' - '}
                            className="custome__style__input__date w-100"
                            format={'dd/MM/yyyy HH:mm'}
                            onChange={(value) => {
                                setFieldValue(script_reverse_request_time?.name, value);
                            }}
                            disabled={script_reverse_request_time?.disable}
                            shouldDisableDate={(date) => {
                                return date.getTime() < Date.now() - 7689600000 // 90 ngày
                            }}
                            locale={dateLocale}
                        />
                    </div>
                </div>
                <div className='col-12 mb-3'>
                    <Field
                        name={script_is_auto_gen_ref_id.name}
                        component={RadioGroup}
                        disabled={script_is_auto_gen_ref_id.disable}
                        placeholder={script_is_auto_gen_ref_id?.placeholder}
                        label={script_is_auto_gen_ref_id?.label}
                        customFeedbackLabel={' '}
                        isCenter
                        options={OPTIONS_GEN_ID}
                    />
                    {values[script_is_auto_gen_ref_id?.name] == NHAP_TAY &&
                        <Field
                            name={script_ref_return_id?.name}
                            component={InputVertical}
                            placeholder={script_ref_return_id?.placeholder}
                            loading={loadingId}
                            required={script_ref_return_id.required}
                            onChangeCapture={e => {
                                setFieldValue('order_code_boolean_step1', { [script_ref_return_id?.name]: false })
                            }}
                            // onBlurChange={async (value) => {
                            //     // setLoadingId(true);
                            //     const checkExistRefOrderId = false//await queryCheckRepOrderIdExist(value);
                            //     // setLoadingId(false);
                            //     if (checkExistRefOrderId) {
                            //         setFieldValue('order_code_boolean_step1', { [script_ref_return_id?.name]: true })
                            //     } else {
                            //         setFieldValue('order_code_boolean_step1', { [script_ref_return_id?.name]: false })
                            //     }
                            // }}
                            disabled={script_ref_return_id.disable}
                            label={""}
                            customFeedbackLabel={' '}
                            style={{ background: "#fff" }}
                        />}
                </div>
                <div className='col-12 mb-3'>
                    <Field
                        name={script_created_staff?.name}
                        component={ReSelectVertical}
                        label={script_created_staff?.label}
                        placeholder={script_created_staff?.placeholder}
                        customFeedbackLabel={' '}
                        isDisabled
                        isFormGroup={false}
                        isClearable={false}
                        withFeedbackLabel={false}
                        style={{ marginBottom: 0 }}
                        controlStyle={{ border: "1px solid #e4e6ef", background: "#fff" }}
                    />
                </div>
                <div className='col-12 mb-3'>
                    <Field
                        name={script_utm?.name}
                        component={InputVertical}
                        label={script_utm?.label}
                        placeholder={script_utm?.placeholder}
                        disabled={script_utm?.disable}
                        customFeedbackLabel={' '}
                        style={{ background: "#fff" }}
                    />
                </div>
            </CardBody>
        </Card>
    )
}

export default InfoGeneralUnit