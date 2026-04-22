import React, { useMemo, useState } from 'react'
import { Card, CardBody } from '../../../../../../_metronic/_partials/controls'
import { InputSelectAddons } from '../../../../../../_metronic/_partials/controls/forms/InputSelectAddons'
import { Accordion } from 'react-bootstrap'
import { useIntl } from 'react-intl'
import { Field, useFormikContext } from 'formik'
import { useOrderReturnedContext } from '../OrderReturnedContext'
import { useOrderReturnedScript } from '../OrderReturnedScript'
import { key_quantity_return, ORDER_RETURNED_SCRIPT } from '../order-returned-script'
import { formatNumberToCurrency } from '../../../../../../utils'
import { OPTIONS_UNIT } from '../../../order-manual/OrderManualHelper'
import { InfoIcon } from '../../../order-v2/Icon'
import { TYPE_RETURN_MONEY_ONLY } from '../order-returned-helper'

const ExpandIcon = ({ style = {} }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-chevron-down" viewBox="0 0 16 16" style={style}>
        <path fillRule="evenodd" d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708" />
    </svg>
)

const InfoCheckoutUnit = () => {
    const { formatMessage } = useIntl()
    const { values, setFieldValue } = useFormikContext()
    const { variantsOrder, variantsGift } = useOrderReturnedContext()
    const { scripts } = useOrderReturnedScript()
    const [expandRefundCustomer, setExpandRefundCustomer] = useState(false)
    const [expandShippingFee, setExpandShippingFee] = useState(false)
    
    const [script_refund_total, script_shipping_discount_seller_fee] = useMemo(() => {
        return [
            scripts[ORDER_RETURNED_SCRIPT.refund_total],
            scripts[ORDER_RETURNED_SCRIPT.shipping_discount_seller_fee]
        ]
    }, [scripts])
    const check_calculate_fee_gap = scripts?.check_calculate_fee_gap;
    const calculations = useMemo(() => {
        const totalQuantity = [...variantsOrder, ...variantsGift]?.reduce((result, item) => {
            const variant = item?.variant
            const variantQuantity = values[key_quantity_return(variant?.is_gift, variant?.id, item?.order_item_id)] || 0;
            result += variantQuantity
            return result
        }, 0);

        // (1) Tổng tiền hoàn gốc của đơn hàng
        const refundTotal = values[ORDER_RETURNED_SCRIPT.refund_total] || 0;
        
        // (2) Người bán hỗ trợ phí VC
        const shippingDiscountSellerFee = values[ORDER_RETURNED_SCRIPT.shipping_discount_seller_fee] || 0;
        
        // (4) Người bán gửi phí ĐVVC = shipping_original_fee
        const paidShippingFee = values[ORDER_RETURNED_SCRIPT.shipping_original_fee] || 0;
        
        // (5) Chênh lệch phí vận chuyển - mặc định = 0
        const shippingFeeGap = values[ORDER_RETURNED_SCRIPT.shipping_fee_gap] || 0;
        
        // (3) Phí VC thực tế ban đầu = (4) - (5)
        const actualInitialShippingFee = check_calculate_fee_gap ? (values[ORDER_RETURNED_SCRIPT.actual_initial_shipping_fee] || 0) : (paidShippingFee - shippingFeeGap);
        setFieldValue(ORDER_RETURNED_SCRIPT.actual_initial_shipping_fee, actualInitialShippingFee);
        
        // Phí VC khách phải trả = (3) - (2)
        const customerShippingFee = actualInitialShippingFee - shippingDiscountSellerFee;
        
        // Tổng tiền người bán phải chịu = (1) + (2) + (5)
        const totalSellerBear = refundTotal + shippingDiscountSellerFee + shippingFeeGap;
        
        // Tổng tiền hoàn trả khách = (1) - (3) + (2)
        const totalRefundCustomer = refundTotal - actualInitialShippingFee + shippingDiscountSellerFee;
        
        return {
            totalQuantity,
            refundTotal, // (1)
            shippingDiscountSellerFee, // (2)
            actualInitialShippingFee, // (3)
            paidShippingFee, // (4)
            shippingFeeGap, // (5)
            customerShippingFee,
            totalSellerBear,
            totalRefundCustomer
        };
    }, [
        variantsOrder,
        variantsGift,
        values,
        check_calculate_fee_gap
    ]);

    return (
        <Card>
            <CardBody className="row" style={{ padding: '20px' }}>
                <div className="col-12" style={{ borderRadius: 6, padding: 0 }}>
                    <table className="table mb-0" style={{ background: "transparent" }}>
                        <tbody>
                            <tr>
                                <td style={{ border: "none", fontWeight: 400 }}>{formatMessage({ defaultMessage: "Tổng số hàng hoá cần hoàn" })}</td>
                                <td style={{ border: "none", textAlign: "right", fontWeight: 500 }}>{calculations.totalQuantity}</td>
                            </tr>
                            <tr>
                                <td style={{ border: "none", fontWeight: 400 }}>{formatMessage({ defaultMessage: "Phí vận chuyển khách phải trả (3) - (2)" })}</td>
                                <td style={{ border: "none", textAlign: "right", fontWeight: 500 }}>{formatNumberToCurrency(calculations.customerShippingFee)}đ</td>
                            </tr>
                            <tr>
                                <td style={{ border: "none", fontWeight: 400 }}>{formatMessage({ defaultMessage: "Tổng tiền người bán phải chịu (1) + (2) + (5)" })}</td>
                                <td style={{ border: "none", textAlign: "right", fontWeight: 500 }}>{formatNumberToCurrency(calculations.totalSellerBear)}đ</td>
                            </tr>
                            <tr>
                                <td colSpan={2} style={{ border: "none", padding: "0 10px" }}>
                                    <Accordion>
                                        <Accordion.Toggle style={{ background: "#fff" }} className='w-100'>
                                            <div className="py-3">
                                                <div className="d-flex align-items-center justify-content-between w-100" style={{ gap: 8 }}>
                                                    <div
                                                        className="d-flex align-items-center flex-shrink-1"
                                                        style={{ minWidth: 0, cursor: 'pointer' }}
                                                        onClick={() => {
                                                            setExpandRefundCustomer(!expandRefundCustomer)
                                                        }}
                                                    >
                                                        <span style={{ fontWeight: 400, whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                                                            {formatMessage({ defaultMessage: "Tổng tiền hoàn trả khách (1) - (3) + (2)" })}
                                                        </span>
                                                        <ExpandIcon style={{ transform: expandRefundCustomer ? "rotate(0)" : "rotate(180deg)", transition: "0.2s all", marginLeft: 8 }} />
                                                    </div>
                                                    <div
                                                        className="text-right flex-shrink-0"
                                                        style={{ fontWeight: 500, minWidth: 'fit-content', whiteSpace: 'nowrap' }}
                                                    >
                                                        {formatNumberToCurrency(calculations.totalRefundCustomer)}đ
                                                    </div>
                                                </div>
                                            </div>
                                        </Accordion.Toggle>
                                        <Accordion.Collapse>
                                            <div className='px-2' style={{ borderLeft: "0.5px solid #0000008C" }}>
                                                <div>
                                                    <div className="row mt-2 d-flex align-items-center mb-3">
                                                        <div className="col-7 float-left text-secondary-custom d-flex align-items-center">
                                                            <span>{formatMessage({ defaultMessage: "Tổng tiền hoàn gốc của đơn hàng (1)" })}</span>
                                                            <span className='ml-2'>
                                                                <InfoIcon text={formatMessage({ defaultMessage: "Số tiền người bán cần hoàn trả cho đơn hàng, không bao gồm phí vận chuyển." })} />
                                                            </span>
                                                        </div>
                                                        <div className="col-5">
                                                            <Field
                                                                name={script_refund_total.name}
                                                                component={InputSelectAddons}
                                                                placeholder={script_refund_total.placeholder}
                                                                label={''}
                                                                disabled={script_refund_total.disable}
                                                                required={script_refund_total.required}
                                                                customFeedbackLabel={' '}
                                                                keepValue
                                                                unitOptions={OPTIONS_UNIT}
                                                                keyUnit={null}
                                                                disableUnit={true}
                                                                allowNegative={true}
                                                                onChangeValue={(value) => {
                                                                    setFieldValue('__changed__', true)
                                                                    if (!value) {
                                                                        setFieldValue(script_refund_total.name, 0)
                                                                    }
                                                                }}
                                                            />
                                                        </div>
                                                    </div>
                                                    <div className="row mt-2 d-flex align-items-center mb-3">
                                                        <div className="col-7 float-left text-secondary-custom">{formatMessage({ defaultMessage: "Phí vận chuyển NBH hỗ trợ (2)" })}:</div>
                                                        <div className="col-5">
                                                            <Field
                                                                name={script_shipping_discount_seller_fee.name}
                                                                component={InputSelectAddons}
                                                                placeholder={script_shipping_discount_seller_fee.placeholder}
                                                                label={''}
                                                                disabled={script_shipping_discount_seller_fee.disable || values[ORDER_RETURNED_SCRIPT.return_type] === TYPE_RETURN_MONEY_ONLY}
                                                                required={script_shipping_discount_seller_fee.required}
                                                                customFeedbackLabel={' '}
                                                                keepValue
                                                                disableUnit={true}
                                                                unitOptions={OPTIONS_UNIT}
                                                                keyUnit={null}
                                                                allowNegative={true}
                                                                onChangeValue={() => {
                                                                    setFieldValue('__changed__', true)
                                                                }}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                                <Accordion className="mt-3">
                                                    <Accordion.Toggle style={{ background: "#fff" }} className='w-100 p-0'>
                                                        <div className="row">
                                                            <div className="col-8 float-left d-flex text-secondary-custom align-items-center"
                                                                onClick={() => {
                                                                    setExpandShippingFee(!expandShippingFee)
                                                                }}>
                                                                {formatMessage({ defaultMessage: "Phí VC thực tế ban đầu " })}
                                                                <br />
                                                                {'(3) = (4) - (5)'}
                                                                <ExpandIcon style={{ transform: expandShippingFee ? "rotate(0)" : "rotate(180deg)", transition: "0.2s all", marginLeft: "8px" }} />
                                                            </div>
                                                            <div className="col-4 text-right text-secondary-custom" style={{ fontSize: "13px" }}>
                                                                {formatNumberToCurrency(calculations.actualInitialShippingFee)}đ
                                                            </div>
                                                        </div>
                                                    </Accordion.Toggle>
                                                    <Accordion.Collapse>
                                                        <div className='pl-2 mt-2' style={{ borderLeft: "0.5px solid #0000008C" }}>
                                                            <div className="row">
                                                                <div className="col-8 float-left text-secondary-custom d-flex align-items-center" style={{ fontSize: "13px" }}>
                                                                    <span>{formatMessage({ defaultMessage: "Người bán gửi phí ĐVVC (4)" })}</span>
                                                                    <span className='ml-2'>
                                                                        <InfoIcon text={formatMessage({ defaultMessage: "Phí vận chuyển người bán đã trả cho ĐVVC." })} />
                                                                    </span>
                                                                </div>
                                                                <div className="col-4 text-right text-secondary-custom" style={{ fontSize: "13px" }}>
                                                                    {formatNumberToCurrency(calculations.paidShippingFee)}đ
                                                                </div>
                                                            </div>
                                                            <div className="row mt-1">
                                                                <div className="col-8 float-left text-secondary-custom d-flex align-items-center" style={{ fontSize: "13px" }}>
                                                                    <span>{formatMessage({ defaultMessage: "Chênh lệch phí vận chuyển (5)" })}</span>
                                                                    <span className='ml-2'>
                                                                        <InfoIcon text={formatMessage({ defaultMessage: "Là phần chênh lệch giữa phí vận chuyển thực tế do ĐVVC trả về và phí vận chuyển đã báo cho khách. Khoản chi phí này sẽ do người bán chịu trách nhiệm thanh toán." })} />
                                                                    </span>
                                                                </div>
                                                                <div className="col-4 text-right text-secondary-custom" style={{ fontSize: "13px" }}>
                                                                    {formatNumberToCurrency(calculations.shippingFeeGap)}đ
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </Accordion.Collapse>
                                                </Accordion>
                                            </div>
                                        </Accordion.Collapse>
                                    </Accordion>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </CardBody>
        </Card>
    )
}

export default InfoCheckoutUnit