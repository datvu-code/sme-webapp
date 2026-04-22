import clsx from 'clsx';
import { useFormikContext } from 'formik';
import React, { memo, useEffect, useRef, useState } from 'react';
import { Button, ButtonToolbar, Overlay, Popover } from 'react-bootstrap';
import { useIntl } from 'react-intl';
import NumberFormat from 'react-number-format';
import * as Yup from "yup";
import Select from "react-select";

const EditVertical = ({ children, type, title, field, onConfirm, _ref, closeBtnRef }) => {
    const { formatMessage } = useIntl();
    const [show, setShow] = useState(false);
    const { values, setFieldValue } = useFormikContext()
    const [valueRatio, setValueRatio] = useState(0);
    const [error, setError] = useState(null);
    const [valueField, setValueField] = useState(values[field]);
    const OPT = [{ label: "đ", value: 1 }, { label: "%", value: 0 }]
    const target = useRef(null);
    let yupSchema = {}
    if (type == 'discount') {
        if (values[`variant-discount-type`] == 0) {
            yupSchema = Yup.object().shape({
                type: Yup.number()
                    .typeError(formatMessage({ defaultMessage: "Vui lòng nhập giảm giá" }))
                    .min(0, formatMessage({ defaultMessage: "Giảm giá tối thiểu 0%" }))
                    .max(100, formatMessage({ defaultMessage: "Giảm giá tối đa 100%" }))
            })
                .nullable()
        }
        else if (values[`variant-discount-type`] == 1) {
            yupSchema = Yup.object().shape({
                type: Yup.number()
                    .typeError(formatMessage({ defaultMessage: "Vui lòng nhập giảm giá" }))
                    .min(0, formatMessage({ defaultMessage: "Giảm giá tối thiểu 0đ" }))
                    .max(120000000, formatMessage({ defaultMessage: "Giảm giá tối đa 120.000.000đ" }))
            })
                .nullable()
        }

    }
    if (type == 'min_price') {
        yupSchema = Yup.object().shape({
            type: Yup.number()
                .typeError(formatMessage({ defaultMessage: "Giá tối thiểu từ 0 đến 120.000.000đ" }))
                .min(0, formatMessage({ defaultMessage: "Giá tối thiểu từ 0 đến 120.000.000đ" }))
                .max(120000000, formatMessage({ defaultMessage: "Giá tối thiểu từ 0 đến 120.000.000đ" }))
        })
            .nullable()
    }

    useEffect(() => {
        setValueField(values[field])
    }, [values[field]])

    const resetValue = (hide) => {
        setValueField(values[field])
        setValueRatio(0);
        setError(null);
        if (!!hide) setShow(false)
        else
            setShow(prev => !prev);
    }

    useEffect(() => {
        yupSchema.validate({
            type: valueRatio
        }).then(value => {
            setError(null);
        }).catch(error => {
            setError(error?.message);
        })
    }, [values[`variant-discount-type`]])

    return (
        <div className="d-flex justify-content-start align-items-center">
            <div style={{ display: "none" }} onClick={() => {
                resetValue(true)
            }} ref={closeBtnRef} />
            <ButtonToolbar>
                <div className='cursor-pointer' onClick={() => { resetValue() }} ref={target}>
                    {children}
                    {!children && <i role="button" className="ml-2 far fa-edit" />}
                </div>

                <Overlay rootClose onHide={() => { resetValue(true); }} show={show} target={target.current} placement="right">
                    <Popover>
                        <div ref={_ref}>
                            <Popover.Title className="p-3" as="h6">{title}</Popover.Title>
                            <Popover.Content>
                                <div className="d-flex justify-content-between" style={{ height: 30 }}>
                                    <NumberFormat
                                        className={clsx(`form-control`, { ['border border-danger']: !!error })}
                                        placeholder=""
                                        style={{ height: 30, marginRight: type == "min_price" ? 8 : 0 }}
                                        thousandSeparator={false}
                                        allowLeadingZeros={false}
                                        allowNegative={false}
                                        value={valueField ? valueField : valueRatio}
                                        onBlur={() => {
                                            yupSchema.validate({
                                                type: valueRatio
                                            }).then(value => {
                                                setError(null);
                                            }).catch(error => {
                                                setError(error?.message);
                                            })
                                        }}
                                        onValueChange={value => {
                                            setError(null);
                                            setValueField(0)
                                            if (value?.value === '') {
                                                setValueRatio(null);
                                                return
                                            }
                                            setValueRatio(+value?.value);
                                        }}
                                    />
                                    {type == "discount" && <Select
                                        options={OPT}
                                        styles={{
                                            padding: 0,
                                            indicatorSeparator: () => null,
                                            control: () => ({
                                                display: "flex",
                                                border: "1px solid #e4e6ef",
                                                borderRadius: "0.42rem",
                                                marginRight: "8px"
                                            }),
                                            dropdownIndicator: () => ({ padding: 5 })
                                            // container: (baseStyles, state) => ({
                                            //     ...baseStyles,
                                            //     background: "rgb(247, 247, 250)"
                                            // })
                                        }}
                                        value={OPT.find(_ => _.value == values[`variant-discount-type`])}
                                        onChange={(value) => {
                                            setFieldValue(`variant-discount-type`, +value.value);
                                        }}
                                    />}
                                    <Button
                                        variant="primary"
                                        size="sm"
                                        disabled={error || valueRatio?.length == 0 || (!valueRatio && valueRatio !== 0)}
                                        onClick={() => {
                                            yupSchema.validate({ type: valueRatio }).then(value => {
                                                onConfirm(value?.type || valueField)
                                                resetValue()
                                            }).catch(error => {
                                                setError(error?.message);
                                            })
                                        }}
                                        style={{ width: "38px" }}
                                        className="mr-2 d-flex justify-content-center align-items-center">
                                        <i className="fas fa-check p-0 icon-nm" />
                                    </Button>
                                    <Button
                                        variant="secondary"
                                        onClick={() => { resetValue() }}
                                        size="sm"
                                        style={{ width: "38px" }}
                                        className="d-flex justify-content-center align-items-center">
                                        <i className="fas fa-times p-0 icon-nm" />
                                    </Button>
                                </div>
                                {!!error && (<span className='text-danger mt-2 d-block' style={{ maxWidth: '75%' }}>{error}</span>)}
                            </Popover.Content>
                        </div>
                    </Popover>
                </Overlay>
            </ButtonToolbar>
        </div>
    )
};

export default memo(EditVertical);