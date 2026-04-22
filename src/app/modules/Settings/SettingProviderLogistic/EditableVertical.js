import clsx from 'clsx';
import React, { memo, useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { Button, ButtonToolbar, Overlay, OverlayTrigger, Popover } from 'react-bootstrap';
import { useIntl } from 'react-intl';
import * as Yup from "yup";
import NumberFormat from 'react-number-format';

const EditableVertical = ({
    text,
    type,
    onConfirm,
    item,
    secondText = ''
    // onChange
}) => {
    const { formatMessage } = useIntl();
    const [show, setShow] = useState(false);
    const [valueRatio, setValueRatio] = useState(secondText || text || '');
    const [error, setError] = useState(null);
    const target = useRef(null);

    const yupSchema = useMemo(() => {
        let schema = {};

        if (type == 'weight') {
            schema = {
                weight: Yup.number().nullable()
                    .moreThan(0, formatMessage({ defaultMessage: "Trọng lượng phải lớn hơn {number}" }, { number: 0 }))
                    .max(100, formatMessage({ defaultMessage: "Trọng lượng phải nhỏ hơn {number}" }, { number: 100 })),
            }
        }

        return Yup.object().shape(schema)
    }, [type]);

    const resetValue = useCallback(() => {
        setValueRatio(secondText || text);
        setError(null);
        setShow(prev => !prev);
    }, [text, secondText]);

    return (
        <div className="d-flex justify-content-start align-items-center">
            <span>
                {text !== null ? text : '--'}
                {type == 'weight' && text !== null ? ' kg' : ''}
            </span>
            <ButtonToolbar>
                <i
                    ref={target}
                    role="button"
                    className="ml-2 text-dark far fa-edit"
                    onClick={resetValue}
                />
                <Overlay
                    rootClose
                    onHide={resetValue}
                    show={show}
                    target={target.current}
                    placement="top"
                >
                    <Popover>
                        <Popover.Title className="p-3" as="h6">{formatMessage({ defaultMessage: "Cập nhật thông tin" })}
                        </Popover.Title>
                        <Popover.Content>
                            <div className="d-flex justify-content-between" style={{ height: '30px' }}>
                                {type == 'weight' && (
                                    <NumberFormat
                                        className={clsx(`form-control mr-2`, { ['border border-danger']: !!error })}
                                        style={{ height: '30px' }}
                                        placeholder=""
                                        thousandSeparator={false}
                                        allowLeadingZeros={true}
                                        value={valueRatio}
                                        onBlur={() => {
                                            yupSchema.validate({
                                                [type]: (valueRatio)
                                            }).then(value => {
                                                setError(null);
                                            }).catch(error => {
                                                setError(error?.message);
                                            })
                                        }}
                                        onValueChange={value => {
                                            setError(null);
                                            setValueRatio(value?.value || null);
                                        }}
                                    />
                                )}
                                <Button
                                    variant="primary"
                                    size="sm"
                                    onClick={() => {
                                        yupSchema.validate({
                                            [type]: valueRatio
                                        }).then(value => {
                                            let value_format = valueRatio ? Number(valueRatio) : valueRatio
                                            !!onConfirm && onConfirm({
                                                [type]: value_format,
                                                id: item?.id,
                                                providers_connected_id: item?.providers_connected_id,

                                            }, () => {
                                                resetValue();
                                            }, type)
                                        }).catch(error => {
                                            setError(error?.message);
                                        })
                                    }}
                                    className="mr-2 d-flex justify-content-center align-items-center">
                                    <i className="fas fa-check p-0 icon-nm" />
                                </Button>
                                <Button
                                    variant="secondary"
                                    onClick={resetValue}
                                    size="sm"
                                    className="d-flex justify-content-center align-items-center">
                                    <i className="fas fa-times p-0 icon-nm" />
                                </Button>
                            </div>
                            {!!error && (
                                <span className='text-danger mt-2 d-block' style={{ maxWidth: '75%' }}>{error}</span>
                            )}
                        </Popover.Content>
                    </Popover>
                </Overlay>
            </ButtonToolbar>
        </div>
    )
};

export default memo(EditableVertical);