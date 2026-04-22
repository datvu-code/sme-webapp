import React, { useState, useMemo, useEffect, use } from 'react';
import { Card, Checkbox, InputVertical, TextArea } from '../../../../_metronic/_partials/controls';
import { Field, Form, Formik } from "formik";
import Select from 'react-select';
import DatePicker from "rsuite/DatePicker";
import { RadioGroup } from '../../../../_metronic/_partials/controls/forms/RadioGroup';
import { useIntl } from 'react-intl';

const CampaignInfoForm = ({ values, errors, setFieldValue, channels, storeList, touched, setFieldTouched, onEdit = false, dataCampaignDetail }) => {
    const { formatMessage } = useIntl();

    return (
        <div>
            <Card>
                <div className="d-flex flex-column pb-4 mt-4">
                    <strong style={{ fontSize: 14, color: '#000', marginLeft: '12.5px' }}>
                        {formatMessage({ defaultMessage: 'THÔNG SỐ CHIẾN DỊCH' })}
                    </strong>
                </div>

                <div className="form-group row mx-4">
                    <div className="col-lg-2 my-2">
                        <label>Chọn sàn<span style={{ color: 'red', fontSize: '14px', marginLeft: '5px' }}>*</span></label>
                    </div>

                    <div className="col-lg-2 my-2">
                        <Field
                            name="channels"
                            component={Select}
                            options={channels}
                            required
                            isDisabled={onEdit}
                            value={
                                values?.channels
                            }
                            onChange={(option) => {
                                setFieldValue("channels", option);
                                setFieldTouched("channels", true, false);
                                setFieldValue("SearchInfo", '');
                            }}
                            onBlur={() => setFieldTouched("channels", true, false)}
                            placeholder="Lựa chọn sàn"
                            isClearable
                            label="Chọn sàn"
                            formatOptionLabel={(option, labelMeta) => {
                                return <div> <img src={option.logo} style={{ width: 20, height: 20, marginRight: 8 }} /> {option.label}</div>
                            }}
                        />

                        {
                            errors?.channels && touched?.channels && (
                                <div className="fv-plugins-message-container">
                                    <div className="fv-help-block">
                                        <span style={{ color: "red" }}>{errors?.channels}</span>
                                    </div>
                                </div>
                            )
                        }
                    </div>
                </div>

                <div className='mx-4 form-group row'>
                    <div className="col-lg-2 my-2">
                        <label>Chọn gian hàng<span style={{ color: 'red', fontSize: '14px', marginLeft: '5px' }}>*</span></label>
                    </div>

                    <div className="col-lg-2 my-2">
                        <Field
                            name="store"
                            component={Select}
                            options={storeList}
                            required
                            value={
                                values?.store
                            }
                            isDisabled={onEdit}
                            onChange={(option) => {
                                setFieldValue("store", option);
                                setFieldTouched("store", true, false);
                            }}
                            onBlur={() => setFieldTouched("store", true, false)}
                            placeholder="Lựa chọn gian hàng"
                            isClearable
                            label="Chọn gian hàng"
                            formatOptionLabel={(option, labelMeta) => {
                                return <div> <img src={option.logo} style={{ width: 20, height: 20, marginRight: 8 }} /> {option.label}</div>
                            }}
                        />

                        {
                            errors?.store && touched?.store && (
                                <div className="fv-plugins-message-container">
                                    <div className="fv-help-block">
                                        <span style={{ color: "red" }}>{errors?.store}</span>
                                    </div>
                                </div>
                            )
                        }
                    </div>
                </div>

                <div className="mx-4 form-group row">
                    <div className="col-lg-2 my-2">
                        <label>Tên chiến dịch<span style={{ color: 'red', fontSize: '14px', marginLeft: '5px' }}>*</span></label>
                    </div>
                    <div className="col-lg-4">
                        <Field
                            name="campaignName"
                            component={InputVertical}
                            // label="Tên chiến dịch"
                            placeholder="Ví dụ: Khuyễn mãi 10/10"
                            required
                            countChar
                            maxChar={50}
                        />
                    </div>
                </div>

                <div className='mx-4 form-group row'>
                    <div className="col-lg-2 my-2">
                        <label>Mức hoa hồng<span style={{ color: 'red', fontSize: '14px', marginLeft: '5px' }}>*</span></label>
                    </div>
                    <div className="col-lg-4">
                        <Field
                            name="commission"
                            component={InputVertical}
                            // label="Mức hoa hồng"
                            type="number"
                            disabled={!!onEdit}
                            decimalScale={2}
                            placeholder="Ví dụ: 8%"
                            required
                        />
                    </div>
                </div>

                <div className="mx-4 form-group row">
                    <div className="col-lg-2 my-2">
                        <label>Mô tả chiến dịch</label>
                    </div>
                    <div className="col-lg-4">
                        <Field name='note'
                            component={TextArea}
                            placeholder={formatMessage({ defaultMessage: "Ví dụ: Chiến dịch hoa hồng 8%", })}
                            // label={"Mô tả chiến dịch"}
                            value={values.note}
                            cols={["col-6", "col-12"]}
                            countChar
                            rows={4}
                            maxChar={"150"}
                        />
                    </div>
                </div>

                <div className="form-group row mx-4">
                    <div className="col-lg-3" style={{ display: "flex", flexDirection: "column" }}>
                        <label>Chọn ngày bắt đầu<span style={{ color: 'red', fontSize: '14px', marginLeft: '5px' }}>*</span></label>
                        <Field
                            name='startTime'
                            format={"dd/MM/yyyy HH:mm"}
                            component={DatePicker}
                            value={values.startTime}
                            required
                            onChange={(value) => {
                                setFieldValue("startTime", value || null);
                                setFieldTouched("startTime", true, false);
                            }}
                            onBlur={() => setFieldTouched("startTime", true, false)}
                            onClean={() => setFieldValue("startTime", null)}
                            // disabledDate={disabledFutureDate}
                            placeholder="Chọn thời gian bắt đầu"
                            className="custome__style__input__date w-full"
                        />

                        {
                            errors?.startTime && touched?.startTime && (
                                <div className="fv-plugins-message-container">
                                    <div className="fv-help-block">
                                        <span style={{ color: "red" }}>{errors?.startTime}</span>
                                    </div>
                                </div>)
                        }

                    </div>

                    <div className="col-lg-3 flex" style={{ display: "flex", flexDirection: "column" }}>
                        <label>Chọn ngày kết thúc<span style={{ color: 'red', fontSize: '14px', marginLeft: '5px' }}>*</span></label>
                        <Field
                            name='endTime'
                            format={"dd/MM/yyyy HH:mm"}
                            value={values.endTime}
                            component={DatePicker}
                            required
                            disabled={values.withoutEndTime}
                            onChange={(value) => {
                                setFieldValue("endTime", value || null);
                                setFieldTouched("endTime", true, false);
                            }}
                            onBlur={() => setFieldTouched("endTime", true, false)}
                            onClean={() => setFieldValue("endTime", null)}
                            placeholder="Chọn thời gian kết thúc"
                            className="custome__style__input__date w-full"
                        />

                        {
                            errors?.endTime && touched?.endTime && !values.withoutEndTime && (
                                <div className="fv-plugins-message-container">
                                    <div className="fv-help-block">
                                        <span style={{ color: "red" }}>{errors?.endTime}</span>
                                    </div>
                                </div>)
                        }

                    </div>

                    <div className="col-lg-2 mb-2 mt-12" style={{ display: "flex", flexDirection: "row", justifyContent: "start", alignItems: "start", height: "fit-content" }}>
                        <Checkbox
                            name='withoutEndTime'
                            inputProps={{
                                "aria-label": "checkbox",
                            }}
                            size="checkbox-md"
                            isSelected={!!values.withoutEndTime}
                            onChange={(e) => {
                                setFieldValue("withoutEndTime", !!e.target.checked)
                                if (e.target.checked) {
                                    setFieldValue("endTime", null)
                                } else {
                                    setFieldValue("endTime", values.endTime)
                                }
                            }}
                        />
                        <span className='' style={{ height: "fit-content" }}>Không có ngày kết thúc</span>
                    </div>
                </div>

                <div className="form-group row mx-4" role="group" aria-labelledby="campaignType">
                    <div className='col-lg-6 mx-4'>
                        <Field
                            name="campaignType"
                            component={RadioGroup}
                            label={formatMessage({ defaultMessage: "Tạo chiến dịch theo" })}
                            customFeedbackLabel={' '}
                            value={values.campaignType}
                            required={true}
                            className="d-flex row justify-content-between"
                            options={[
                                {
                                    label: formatMessage({ defaultMessage: "Toàn gian hàng" }),
                                    value: "1"
                                },
                                {
                                    label: formatMessage({ defaultMessage: "Sản phẩm nhất định" }),
                                    value: "0"
                                },
                            ]}
                        />
                    </div>
                </div>
            </Card>
        </div>
    )
}

export default CampaignInfoForm
