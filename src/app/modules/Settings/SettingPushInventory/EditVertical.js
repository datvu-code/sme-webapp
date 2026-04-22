import clsx from 'clsx';
import { useFormikContext } from 'formik';
import React, { memo, useEffect, useRef, useState } from 'react';
import { Button, ButtonToolbar, Overlay, Popover } from 'react-bootstrap';
import { useIntl } from 'react-intl';
import NumberFormat from 'react-number-format';
import * as Yup from "yup";

const EditVertical = ({ children, type, title, field, onConfirm, _ref, closeBtnRef, k, typeInput }) => {
    const { formatMessage } = useIntl();
    const [show, setShow] = useState(false);
    const { values } = useFormikContext()
    const [valueRatio, setValueRatio] = useState(0);
    const [error, setError] = useState(null);
    const [valueField, setValueField] = useState(values[field]);
    const target = useRef(null);

    let yupSchema = {}
    if (type == 'push') {
        yupSchema = Yup.object().shape({
            type: Yup.number()
                .typeError(formatMessage({ defaultMessage: "Vui lòng nhập tỷ lệ đẩy" }))
                .max(100, formatMessage({ defaultMessage: "{field} tối đa 100 %" }, { field: formatMessage({ defaultMessage: "Tỷ lệ đẩy" }) }))
        })
            .nullable()
    }
    if (type == 'protection') {
        yupSchema = Yup.object().shape({
            type: Yup.number()
                .typeError(formatMessage({ defaultMessage: "Ngưỡng bảo vệ từ 0 đến 999.999" }))
                .min(0, formatMessage({ defaultMessage: "Ngưỡng bảo vệ từ 0 đến 999.999" }))
                .max(999999, formatMessage({ defaultMessage: "Ngưỡng bảo vệ từ 0 đến 999.999" }))
        })
            .nullable()
    }
    if (type == 'shipping_fee') {
        yupSchema = Yup.object().shape({
            type: Yup.number()
                .typeError(formatMessage({ defaultMessage: "Giá trị phải là số" }))
                .min(0, formatMessage({ defaultMessage: "Phí phải lớn hơn hoặc bằng 0đ" }))
                .max(120000000, formatMessage({ defaultMessage: "Phí phải nhỏ hơn hoặc bằng 120.000.000đ" }))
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
                                <div className="d-flex justify-content-between" style={{ height: '30px' }}>
                                    <NumberFormat
                                        className={clsx(`form-control mr-2`, { ['border border-danger']: !!error })}
                                        style={{ height: '30px' }}
                                        placeholder=""
                                        thousandSeparator={typeInput === 'number'}
                                        decimalScale={0}
                                        fixedDecimalScale={false}
                                        allowNegative={false}
                                        allowLeadingZeros={false}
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
                                        className="mr-2 d-flex justify-content-center align-items-center">
                                        <i className="fas fa-check p-0 icon-nm" />
                                    </Button>
                                    <Button
                                        variant="secondary"
                                        onClick={() => { resetValue() }}
                                        size="sm"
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