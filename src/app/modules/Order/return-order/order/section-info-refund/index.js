import React, { useMemo } from 'react'
import { Card, CardBody, InputVertical } from '../../../../../../_metronic/_partials/controls'
import { useIntl } from 'react-intl'
import { useOrderReturnedScript } from '../OrderReturnedScript'
import { ORDER_RETURNED_SCRIPT } from '../order-returned-script'
import { Field, useFormikContext } from 'formik'
const SectionInfoRefund = () => {
    const { formatMessage } = useIntl()
    const { scripts } = useOrderReturnedScript()
    const { setFieldValue } = useFormikContext()
    const [script_refund_total, script_loyalty_point] = useMemo(() => {
        return [
            scripts[ORDER_RETURNED_SCRIPT.refund_total],
            scripts[ORDER_RETURNED_SCRIPT.loyalty_point]
        ]
    }, [scripts])

    return (
        <Card>
            <CardBody>
                <h5>{formatMessage({ defaultMessage: "Hoàn tiền" })}</h5>
                <div className='mt-4 pb-1 row' >
                    <div className='col-6'>
                        <Field
                            name={script_refund_total.name}
                            component={InputVertical}
                            placeholder={script_refund_total.placeholder}
                            label={script_refund_total.label}
                            type="number"
                            disabled={script_refund_total.disable}
                            nametxt={"--"}
                            onBlurChange={(value) => {
                                setFieldValue('__changed__', true)
                                console.log('value', value)
                                if (!value) {
                                    setFieldValue(script_refund_total.name, 0)
                                }
                            }}
                            required={script_refund_total.required}
                            customFeedbackLabel={' '}
                            addOnRight={'đ'}
                        />
                    </div>
                    {/* <div className='col-6'>
                        <Field
                            name={script_loyalty_point.name}
                            component={InputVertical}
                            placeholder={script_loyalty_point.placeholder}
                            label={script_loyalty_point.label}
                            type="number"
                            disabled={script_loyalty_point.disable}
                            nametxt={"--"}
                            required={script_loyalty_point.required}
                            customFeedbackLabel={' '}
                            addOnRight={formatMessage({ defaultMessage: 'điểm' })}
                        />
                    </div> */}
                </div>
            </CardBody>
        </Card>
    )
}

export default SectionInfoRefund