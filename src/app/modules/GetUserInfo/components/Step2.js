import React from "react";
import { Card, Checkbox, InputVertical } from "../../../../_metronic/_partials/controls";
import { Field, useFormikContext } from "formik";
import { useIntl } from "react-intl";
import { BUSSINESS_TYPE_OPTION, CHANNEL_OPTION, ORDER_COUNT_OPTION } from "../constants";
import mutate_opCollectInforOnboard from "../../../../graphql/mutate_opCollectInforOnboard";
import { useMutation } from "@apollo/client";

export default function Step2({setStep}) {
    const {formatMessage} = useIntl()
    const {values, setFieldValue} = useFormikContext()
    const [opCollectInforOnboard] = useMutation(mutate_opCollectInforOnboard)
    return (
        <>
            <div className="row">
                <div className="col-12">
                    <Field
                        name="name"
                        component={InputVertical}
                        placeholder={formatMessage({ defaultMessage: 'Nhập tên doanh nghiệp' })}
                        label={<strong>{formatMessage({ defaultMessage: 'Tên doanh nghiệp' })}</strong>}
                        customFeedbackLabel={' '}
                    />
                </div>
            </div>
            <div className="row mt-4">
                <div className="col-12">
                    <div className="d-flex" style={{flexDirection: 'column'}}>
                        <p><strong>{formatMessage({defaultMessage: "Loại hình kinh doanh"})}</strong></p>
                        {BUSSINESS_TYPE_OPTION?.map(option => {
                            const isActive = (values?.bussiness_type == option?.value)
                            return <div className="mt-4 cursor-pointer"
                            onClick={() => setFieldValue('bussiness_type', option?.value)}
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
                <div className="col-12">
                    <p><strong>{formatMessage({defaultMessage: "Các kênh đang kinh doanh"})}</strong></p>
                </div>
                <div className="col-12 d-flex justify-content-between" style={{gap: 4, flexWrap:'wrap'}}>
                    {CHANNEL_OPTION?.map(option => {
                        const isActive = (values?.channels?.includes(option?.value))
                        return <div className="mt-2 cursor-pointer d-flex align-items-center justify-content-between"
                        style={{
                            padding: '0.65rem 1rem',
                            height: 'calc(1.5em + 1.3rem + 2px)',
                            borderRadius: '0.42rem',
                            background: 'rgb(247, 247, 250)',
                            flex: '0 0 48%',
                            maxWidth: '48%'
                        }}>
                            <span>{option?.label}</span>
                            <Checkbox
                                inputProps={{ 'aria-label': 'checkbox' }}
                                isSelected={isActive}
                                onChange={(e) => {
                                    if (e.target.checked) {
                                        setFieldValue('channels', [...values.channels, option?.value]);
                                    } else {
                                        const remainingItems = values.channels.filter(p => p != option?.value);
                                        setFieldValue('channels', remainingItems);
                                    }
                                }}
                            />
                        </div>
                    })}
                </div>
            </div>
            <div className="row my-4">
                <div className="col-12 d-flex justify-content-between align-items-center">
                    <div className="d-flex justify-content-end align-items-center cursor-pointer" style={{gap: 4}} onClick={() => setStep(1)}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" class="bi bi-chevron-left" viewBox="0 0 16 16">
                            <path fill-rule="evenodd" d="M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0z" />
                        </svg>
                        <span>Quay lại</span>
                    </div>
                    <div className="d-flex justify-content-end align-items-center cursor-pointer" style={{gap: 4}} onClick={async () => {
                        await opCollectInforOnboard({
                            variables: {
                                payload: JSON.stringify(values),
                                step: 2,
                                is_collected: 1
                            }
                        })
                        setStep(3)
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
            </div>
        </>
    );
}
