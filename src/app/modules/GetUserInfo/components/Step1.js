import React from "react";
import { Card, InputVertical } from "../../../../_metronic/_partials/controls";
import { Field, useFormikContext } from "formik";
import { useIntl } from "react-intl";
import { ORDER_COUNT_OPTION } from "../constants";
import { useMutation } from "@apollo/client";
import mutate_opCollectInforOnboard from "../../../../graphql/mutate_opCollectInforOnboard";

export default function Step1({setStep}) {
    const {formatMessage} = useIntl()
    const {values, setFieldValue, validateForm, handleSubmit} = useFormikContext()
    const [opCollectInforOnboard] = useMutation(mutate_opCollectInforOnboard)
    return (
        <>
            <div className="row">
                <div className="col-12">
                    <Field
                        name="phone"
                        component={InputVertical}
                        placeholder={formatMessage({ defaultMessage: 'Nhập số điện thoại' })}
                        label={<strong>{formatMessage({ defaultMessage: 'Số điện thoại' })}</strong>}
                        isPhone={true}
                        type='number'
                        allowLeadingZeros={true}
                        customFeedbackLabel={' '}
                        required
                        thousandSeparator={false}
                        onBlurChange={async (value) => {
                            await opCollectInforOnboard({
                                variables: {
                                    payload: JSON.stringify(values),
                                    step: 1
                                }
                            })
                        }}
                    />
                </div>
            </div>
            <div className="row my-4">
                <div className="col-12">
                    <div className="d-flex" style={{flexDirection: 'column'}}>
                        <p><strong>{formatMessage({defaultMessage: "Số lượng đơn hàng trung bình/tháng"})}</strong></p>
                        {ORDER_COUNT_OPTION?.map(option => {
                            const isActive = (values?.order_count == option?.value)
                            return <div className="mt-4 cursor-pointer"
                            onClick={() => setFieldValue('order_count', option?.value)}
                            style={{
                                padding: '0.65rem 1rem',
                                height: 'calc(1.5em + 1.3rem + 2px)',
                                borderRadius: '0.42rem',
                                background: 'rgb(247, 247, 250)',
                                border: isActive ? '1px solid #ff5629' : 'none'
                            }}>{option?.label}</div>
                        })}
                    </div>
                </div>
            </div>
            <div className="row mt-4">
                <div className="col-12 d-flex justify-content-end align-items-center cursor-pointer" style={{gap: 4}} onClick={async () => {
                    const error = await validateForm()
                    if(Object.keys(error)?.length > 0) {
                        handleSubmit()
                        return
                    }
                    await opCollectInforOnboard({
                        variables: {
                            payload: JSON.stringify(values),
                            step: 1
                        }
                    })
                    setStep(2)
                }}>
                    <span>Tiếp theo</span>
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="14"
                        height="14"
                        fill="currentColor"
                        class="bi bi-chevron-right"
                        viewBox="0 0 16 16"
                    >
                        <path
                            fill-rule="evenodd"
                            d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708z"
                        />
                    </svg>
                </div>
            </div>
        </>
    );
}
