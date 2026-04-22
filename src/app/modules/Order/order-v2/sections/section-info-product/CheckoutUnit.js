import { Field, useFormikContext } from 'formik';
import React, { useEffect, useMemo, useState } from 'react';
import { Accordion } from 'react-bootstrap';
import { useIntl } from 'react-intl';
import { InputSelectAddons } from '../../../../../../_metronic/_partials/controls/forms/InputSelectAddons';
import { formatNumberToCurrency } from '../../../../../../utils';
import { OPTIONS_TYPE_DELIVERY, OPTIONS_UNIT } from '../../../order-manual/OrderManualHelper';
import { ExpandIcon, InfoIcon } from '../../Icon';
import { useOrderContext } from '../../OrderV2Context';
import { useOrderScript } from '../../OrderV2Script';
import { ORDER_V2_KEYS, key_discount, key_price, key_quantity, key_unit, key_voucher_order, key_voucher_product, loyalty_earn, loyalty_redeem } from '../../scripts';
import { SOURCE } from '../../../source';
import NoteAndTag from './NoteAndTag';
import LoyaltyUnit from './LoyaltyUnit';
import VoucherUnit from './VoucherUnit';
import { getTotalDiscount, getTotalPriceVariant } from '../../helpers';
import { TRANSACTION_STATUS } from '../../../OrderUIHelpers';

const CheckoutUnit = () => {
    const { formatMessage } = useIntl()
    const { values, setFieldValue } = useFormikContext()
    const { variantsOrder, variantsGift, transportUnit, isRecalculateCod, setIsRecalculateCod } = useOrderContext()
    const [expand1, setExpand1] = useState(false);
    const [expand2, setExpand2] = useState(false);
    const [expand2_1, setExpand2_1] = useState(false);
    const [expand3, setExpand3] = useState(false);
    const [expandProductDiscount, setExpandProductDiscount] = useState(false);
    const [expandVoucher, setExpandVoucher] = useState(false);
    const { scripts } = useOrderScript()
    const { is_view: isView } = scripts || {}

    const [totalQuantityVariant, totalPriceVariant, totalDiscountVariant] = useMemo(() => {
        const totalQuantity = [...variantsOrder, ...variantsGift]?.reduce((result, item) => {
            const variant = item?.variant
            const orderItemId = item?.id;
            const variantQuantity = values[key_quantity(variant?.is_gift, variant?.id, orderItemId)] || 0;
            result += variantQuantity
            return result
        }, 0);

        const totalPrice = getTotalPriceVariant(variantsOrder, values)
        const totalDiscount = getTotalDiscount(variantsOrder, values)

        variantsOrder?.reduce((result, item) => {
            const variant = item?.variant
            const [variantDiscountUnit, variantPrice, variantQuantity, variantDiscount] = [
                values[key_unit(false, variant?.id)] || 0,
                values[key_price(false, variant?.id)],
                values[key_quantity(false, variant?.id)] || 1,
                values[key_discount(false, variant?.id)] || 0,
            ]
            let discounts;
            if (variantDiscountUnit?.value) {
                discounts = variantQuantity * Math.round((variantDiscount * variantPrice) / 100)
            } else {
                discounts = variantQuantity * variantDiscount
            };
            result += discounts
            return result
        }, 0);

        return [totalQuantity, totalPrice, totalDiscount];
    }, [
        variantsOrder?.map(item => values[key_quantity(false, item?.variant?.id, item?.id)]),
        variantsOrder?.map(item => values[key_price(false, item?.variant?.id, item?.id)]),
        variantsOrder?.map(item => values[key_discount(false, item?.variant?.id, item?.id)]),
        variantsOrder?.map(item => values[key_unit(false, item?.variant?.id, item?.id)]),
        variantsOrder, variantsGift
    ]);

    useEffect(() => {
        if (isView || !isRecalculateCod) {
            return;
        }

        const isApplyVoucher = values[key_voucher_order] || values[key_voucher_product] ? true : false;
        const loyaltyRedeem = values[ORDER_V2_KEYS.loyalty_redeem] || {};
        const redeemDiscount = loyaltyRedeem?.discount || 0;
        const totalDiscountVoucher = isApplyVoucher ? (values[key_voucher_order]?.discount_price || 0) + (values[key_voucher_product]?.discount_price || 0) : 0;

        // Giảm giá sản phẩm (bởi shop + bởi sàn)
        const isManual = values[ORDER_V2_KEYS.source] === SOURCE.MANUAL;
        const platformDiscount = isManual ? 0 : (values[ORDER_V2_KEYS.platform_discount] || 0);
        const totalProductDiscount = totalDiscountVariant + platformDiscount;

        // Mã giảm giá (của shop + của sàn)
        const promotionPlatformAmount = isManual ? 0 : (values[ORDER_V2_KEYS.promotion_platform_amount] || 0);
        const totalVoucherDiscount = (isApplyVoucher ? totalDiscountVoucher : (values[ORDER_V2_KEYS.promotion_seller_amount] || 0)) + promotionPlatformAmount;

        // Tổng giảm giá = Giảm giá sản phẩm + Mã giảm giá
        const totalDiscount = totalProductDiscount + totalVoucherDiscount;

        const paid_shipping_fee = get_paid_shipping_fee(values, shipping_config_fee);
        const paid_price = totalPriceVariant - redeemDiscount - totalDiscount + paid_shipping_fee;
        const totalPaymentAmount = (values[ORDER_V2_KEYS.payment_transaction] || [])
            .filter(transaction =>
                transaction?.status !== TRANSACTION_STATUS.FAIL &&
                transaction?.status !== TRANSACTION_STATUS.CANCEL
            )            
            .reduce(
                (sum, transaction) => sum + (Number(transaction?.amount) || 0), 0
            );
        if (
            typeof paid_price === 'number' &&
            !Number.isNaN(paid_price)
        ) {
            const cod = totalPaymentAmount > paid_price ? 0 : paid_price - totalPaymentAmount;
            setFieldValue(ORDER_V2_KEYS.cod, cod);
            setFieldValue(ORDER_V2_KEYS.paid_price, paid_price);
        } else {
            setFieldValue(ORDER_V2_KEYS.cod, 0);
        }
        setIsRecalculateCod(false);
    }, [isRecalculateCod]);


    useEffect(() => {
        if (values?.promotion_seller_amount_step2_unit?.value == OPTIONS_UNIT[1].value) { // case đang hiện % thì phải tính lại đ nếu các giá trị hàng hoá bị thay đổi
            const per = values?.promotion_seller_amount_percent || 0
            setFieldValue(ORDER_V2_KEYS.promotion_seller_amount, Math.round(per / 100 * (totalPriceVariant - totalDiscountVariant)))
        }
        else {
            const vnd = values[ORDER_V2_KEYS.promotion_seller_amount] || 0
            setFieldValue('promotion_seller_amount_percent', totalPriceVariant - totalDiscountVariant == 0 ? 0 : Math.round(vnd / (totalPriceVariant - totalDiscountVariant) * 100))
        }
    }, [totalPriceVariant, totalDiscountVariant])

    // Phí vận chuyển gốc (original) từ ĐVVC hoặc tự giao
    const shipping_original_fee = useMemo(() => {

        let _shipping_original_fee = 0;

        if (values?.shipping_type == OPTIONS_TYPE_DELIVERY[1].value) {
            _shipping_original_fee = values[ORDER_V2_KEYS.logistic_shipping_fee]
        }
        else if (values?.shipping_type == OPTIONS_TYPE_DELIVERY[0].value) {
            _shipping_original_fee = values[ORDER_V2_KEYS.self_shipping_fee]
        }
        return _shipping_original_fee
    }, [
        values?.shipping_type, // hình thức giao hàng: tự giao(1) / đvvc (2)
        values[ORDER_V2_KEYS.logistic_shipping_fee], // phí vc (đvvc)
        values[ORDER_V2_KEYS.self_shipping_fee], // phí vc (tự giao)
    ])

    // Phí vận chuyển báo khách
    const shipping_config_fee = values[ORDER_V2_KEYS.shipping_config_fee] || 0

    // Chênh lệch phí vận chuyển
    const shipping_fee_gap = useMemo(() => {
        return shipping_original_fee - shipping_config_fee;
    }, [shipping_original_fee, shipping_config_fee])

    // Tự động sync % và VNĐ cho phí hỗ trợ
    useEffect(() => {
        if (values?.fixed_shipping_fee_value === undefined) {
            if (values?.shipping_discount_seller_fee_step2_unit?.value == OPTIONS_UNIT[0].value) {// case đang hiện % thì phải tính lại đ nếu các giá trị hàng hoá bị thay đổi
                const v = values[ORDER_V2_KEYS.shipping_discount_seller_fee]
                setFieldValue(ORDER_V2_KEYS.shipping_discount_seller_fee_percent, shipping_config_fee == 0 ? 0 : Math.round(v / shipping_config_fee * 100))
            }
            else {
                const v = values?.shipping_discount_seller_fee_percent
                const vnd = Math.round(v / 100 * shipping_config_fee)
                setFieldValue(ORDER_V2_KEYS.shipping_discount_seller_fee, vnd)
            }
        }
    }, [shipping_config_fee, values?.shipping_discount_seller_fee_step2_unit?.value])

    const paid_shipping_fee = get_paid_shipping_fee(values, shipping_config_fee)

    const [
        script_shipping_discount_seller_fee,
        script_shipping_discount_seller_fee_percent,
        check_shipping_config_fee_editable
    ] = useMemo(() => {
        return [
            scripts[ORDER_V2_KEYS.shipping_discount_seller_fee],
            scripts[ORDER_V2_KEYS.shipping_discount_seller_fee_percent],
            scripts.check_shipping_config_fee_editable
        ]
    }, [scripts])

    const [vp, vo] = useMemo(() => {
        return [values[key_voucher_order], values[key_voucher_product]]
    }, [values[key_voucher_order], values[key_voucher_product]])

    const isApplyVoucher = !!vp || !!vo;
    const loyaltyRedeem = values[loyalty_redeem] || {}
    const redeemDiscount = loyaltyRedeem?.discount || 0
    const totalDiscountVoucher = (vp?.discount_price || 0) + (vo?.discount_price || 0)

    // Giảm giá sản phẩm (bởi shop + bởi sàn)
    const isManual = values[ORDER_V2_KEYS.source] === SOURCE.MANUAL;
    const platformDiscount = isManual ? 0 : (values[ORDER_V2_KEYS.platform_discount] || 0);
    const totalProductDiscount = totalDiscountVariant + platformDiscount;

    // Mã giảm giá (của shop + của sàn)
    const promotionPlatformAmount = isManual ? 0 : (values[ORDER_V2_KEYS.promotion_platform_amount] || 0);
    const totalVoucherDiscount = (isApplyVoucher ? totalDiscountVoucher : values[ORDER_V2_KEYS.promotion_seller_amount]) + promotionPlatformAmount;

    // Tổng giảm giá = Giảm giá sản phẩm + Mã giảm giá
    const totalDiscount = totalProductDiscount + totalVoucherDiscount;
    const paid_price = totalPriceVariant - redeemDiscount - totalDiscount + paid_shipping_fee

    return (
        <div className='mt-4 pt-5 row w-100 mx-0 justify-content-between' style={{ borderTop: "1px solid  #00000026" }}>
            <div className='col-5'>
                <NoteAndTag />
            </div>
            <div className='col-6'>
                <div className="row">
                    <div className="col-7 text-left">{formatMessage({ defaultMessage: 'Số lượng hàng hoá' })}:</div>
                    <div className="col-5 text-right">{formatNumberToCurrency(totalQuantityVariant)}</div>
                </div>
                <div className="row mt-4">
                    <div className="col-7 text-left">{formatMessage({ defaultMessage: 'Tổng tiền hàng hoá' })}: </div>
                    <div className="col-5 text-right">{formatNumberToCurrency(totalPriceVariant)}đ</div>
                </div>
                <Accordion>
                    <Accordion.Toggle style={{ background: "#fff" }} className='w-100'>
                        <div className="row mt-3 py-2">
                            <div className="col-7 float-left d-flex"
                                onClick={() => {
                                    setExpand1(!expand1)
                                }}>
                                {formatMessage({ defaultMessage: 'Tổng giảm giá' })}:<ExpandIcon style={{ transform: expand1 ? "rotate(0)" : "rotate(180deg)", transition: "0.2s all" }} />
                            </div>
                            <div className="col-5 text-right">{formatNumberToCurrency(totalDiscount)}đ</div>
                        </div>
                    </Accordion.Toggle>
                    <Accordion.Collapse>
                        <div className='pl-2' style={{ borderLeft: "0.5px solid #0000008C" }} id='__expand_1'>
                            {/* Giảm giá sản phẩm */}
                            <Accordion className="mt-2">
                                <Accordion.Toggle style={{ background: "#fff" }} className='w-100 p-0'>
                                    <div className="row py-2"
                                        onClick={() => {
                                            setExpandProductDiscount(!expandProductDiscount)
                                        }}>
                                        <div className="col-7 float-left d-flex text-secondary-custom">
                                            {formatMessage({ defaultMessage: 'Giảm giá sản phẩm' })}:
                                            <ExpandIcon style={{ transform: expandProductDiscount ? "rotate(0)" : "rotate(180deg)", transition: "0.2s all", width: '12px' }} />
                                        </div>
                                        <div className="col-5 text-right">{formatNumberToCurrency(totalProductDiscount)}đ</div>
                                    </div>
                                </Accordion.Toggle>
                                <Accordion.Collapse>
                                    <div className='pl-2 mt-2' style={{ borderLeft: "0.5px solid #0000008C" }}>
                                        {/* Giảm giá sản phẩm bởi shop */}
                                        <div className="row">
                                            <div className="col-7 float-left text-secondary-custom" style={{ fontSize: "0.95em" }}>
                                                {formatMessage({ defaultMessage: 'Giảm giá sản phẩm bởi shop' })}:
                                            </div>
                                            <div className="col-5 text-right text-secondary-custom" style={{ fontSize: "0.95em" }}>
                                                {formatNumberToCurrency(totalDiscountVariant)}đ
                                            </div>
                                        </div>
                                        {/* Giảm giá bởi sàn */}
                                        <div className="row mt-1">
                                            <div className="col-7 float-left text-secondary-custom d-flex align-items-center" style={{ fontSize: "0.95em" }}>
                                                {formatMessage({ defaultMessage: 'Giảm giá bởi sàn' })}:
                                            </div>
                                            <div className="col-5 text-right text-secondary-custom" style={{ fontSize: "0.95em" }}>
                                                {isManual ? '--' : `${formatNumberToCurrency(platformDiscount)}đ`}
                                            </div>
                                        </div>
                                    </div>
                                </Accordion.Collapse>
                            </Accordion>
                            {/* Mã giảm giá */}
                            <Accordion className="mt-2">
                                <Accordion.Toggle style={{ background: "#fff" }} className='w-100 p-0'>
                                    <div className="row py-2"
                                        onClick={() => {
                                            setExpandVoucher(!expandVoucher)
                                        }}>
                                        <div className="col-7 float-left d-flex text-secondary-custom">
                                            {formatMessage({ defaultMessage: 'Mã giảm giá' })}:
                                            <ExpandIcon style={{ transform: expandVoucher ? "rotate(0)" : "rotate(180deg)", transition: "0.2s all", width: '12px' }} />
                                        </div>
                                        <div className="col-5 text-right">{formatNumberToCurrency(totalVoucherDiscount)}đ</div>
                                    </div>
                                </Accordion.Toggle>
                                <Accordion.Collapse>
                                    <div className='pl-2 mt-2' style={{ borderLeft: "0.5px solid #0000008C" }}>
                                        {/* Mã giảm giá của shop - VoucherUnit */}
                                        <VoucherUnit
                                            totalDiscountVariant={totalDiscountVariant}
                                            totalDiscountVoucher={totalDiscountVoucher}
                                            totalPriceVariant={totalPriceVariant}
                                            variantsOrder={variantsOrder}
                                        />
                                        {/* Mã giảm giá của sàn */}
                                        <div className="row mt-2">
                                            <div className="col-7 float-left text-secondary-custom d-flex align-items-center" style={{ fontSize: "0.95em" }}>
                                                {formatMessage({ defaultMessage: 'Mã giảm giá của sàn' })}:
                                            </div>
                                            <div className="col-5 text-right text-secondary-custom" style={{ fontSize: "0.95em" }}>
                                                 {isManual ? '--' : `${formatNumberToCurrency(promotionPlatformAmount)}đ`}
                                            </div>
                                        </div>
                                    </div>
                                </Accordion.Collapse>
                            </Accordion>
                        </div>
                    </Accordion.Collapse>
                </Accordion>
                <Accordion>
                    <Accordion.Toggle style={{ background: "#fff" }} className='w-100'>
                        <div className="row mt-3 py-2">
                            <div className="col-7 float-left d-flex"
                                onClick={() => {
                                    setExpand2(!expand2)
                                }}>
                                {formatMessage({ defaultMessage: 'Phí vận chuyển phải trả' })}:
                                <ExpandIcon style={{ transform: expand2 ? "rotate(0)" : "rotate(180deg)", transition: "0.2s all" }} />
                            </div>
                            <div className="col-5 text-right">
                                {formatNumberToCurrency(paid_shipping_fee)}đ
                            </div>
                        </div>
                    </Accordion.Toggle>
                    <Accordion.Collapse>
                        <div className='pl-2' id='__expand_2' style={{ borderLeft: "0.5px solid #0000008C" }}>
                            {/* Phí vận chuyển NBH hỗ trợ */}
                            <div className="row mt-2 d-flex align-items-center">
                                <div className="col-5 float-left text-secondary-custom">{formatMessage({ defaultMessage: 'Phí vận chuyển NBH hỗ trợ' })}:</div>
                                <div className="col-2 p-0 text-right text-secondary-custom" style={{ fontStyle: "italic" }}>~
                                    {values?.shipping_discount_seller_fee_step2_unit?.value == OPTIONS_UNIT[0].value ?
                                        <>{formatNumberToCurrency(values?.shipping_discount_seller_fee_percent)}%</> :
                                        <>{formatNumberToCurrency(values[ORDER_V2_KEYS.shipping_discount_seller_fee])}đ</>}
                                </div>
                                <div className="col-5">
                                    <span className="float-right">
                                        {values?.shipping_discount_seller_fee_step2_unit?.value == OPTIONS_UNIT[0].value &&
                                            <Field
                                                name={script_shipping_discount_seller_fee.name}
                                                component={InputSelectAddons}
                                                onChangeValue={(value) => {
                                                    if (values?.fixed_shipping_fee_value === undefined) {
                                                        setFieldValue('shipping_discount_seller_fee_percent', shipping_config_fee == 0 ? 0 : Math.round(value / shipping_config_fee * 100))
                                                    }
                                                    setIsRecalculateCod(true)
                                                }}
                                                keepValue
                                                unitOptions={OPTIONS_UNIT}
                                                keyUnit={`shipping_discount_seller_fee_step2_unit`}
                                                label={''}
                                                disabled={script_shipping_discount_seller_fee.disable}
                                                disableUnit={script_shipping_discount_seller_fee.disable}
                                                required={script_shipping_discount_seller_fee.required}
                                                customFeedbackLabel={' '}
                                                allowNegative={true}
                                            />}
                                        {values?.shipping_discount_seller_fee_step2_unit?.value == OPTIONS_UNIT[1].value &&
                                            <Field
                                                name={script_shipping_discount_seller_fee_percent.name}
                                                component={InputSelectAddons}
                                                onChangeValue={(value) => {
                                                    if (values?.fixed_shipping_fee_value === undefined) {
                                                        const vnd = Math.round(value / 100 * shipping_config_fee)
                                                        setFieldValue(ORDER_V2_KEYS.shipping_discount_seller_fee, vnd)
                                                    }
                                                    setIsRecalculateCod(true)
                                                }}
                                                keepValue
                                                unitOptions={OPTIONS_UNIT}
                                                keyUnit={`shipping_discount_seller_fee_step2_unit`}
                                                label={''}
                                                disabled={script_shipping_discount_seller_fee_percent.disable}
                                                disableUnit={script_shipping_discount_seller_fee_percent.disable}
                                                required={script_shipping_discount_seller_fee_percent.required}
                                                customFeedbackLabel={' '}
                                                allowNegative={true}
                                            />}
                                    </span>
                                </div>
                            </div>
                            {/* Phí vận chuyển báo khách */}
                            <Accordion className="mt-2">
                                <Accordion.Toggle style={{ background: "#fff" }} className='w-100 p-0'>
                                    <div className="row">
                                        <div className="col-5 float-left d-flex text-secondary-custom align-items-center text-left"
                                            onClick={() => {
                                                setExpand2_1(!expand2_1)
                                            }}>
                                            {formatMessage({ defaultMessage: 'Phí vận chuyển báo khách' })}:
                                            <InfoIcon text={formatMessage({ defaultMessage: "Là mức phí vận chuyển mà người bán thông báo cho khách hàng tại thời điểm đặt hàng" })} />
                                            <ExpandIcon style={{ transform: expand2_1 ? "rotate(0)" : "rotate(180deg)", transition: "0.2s all" }} />
                                        </div>
                                        <div className="col-2 p-0 text-right">
                                        </div> {/* thêm khoảng trống để tương đồng về độ rộng với các phần tử input khác */}
                                        <div className="col-5">
                                            <span className="float-right">
                                                {values?.fixed_shipping_fee_value === undefined ? (
                                                    <div onClick={(e) => e.stopPropagation()}>
                                                        <Field
                                                            name={ORDER_V2_KEYS.shipping_config_fee}
                                                            component={InputSelectAddons}
                                                            onChangeValue={(value) => {                                                                
                                                                // Nếu không thêm vận chuyển (transportUnit = false) thì luôn update 2 trường logistic_shipping_fee và self_shipping_fee
                                                                if (!transportUnit && values?.[ORDER_V2_KEYS.has_shipping_config_fee] == 1) {
                                                                    setFieldValue(ORDER_V2_KEYS.logistic_shipping_fee, value)
                                                                    setFieldValue(ORDER_V2_KEYS.self_shipping_fee, value)
                                                                }
                                                                // Nếu thêm vận chuyển (transportUnit = true) và (type = ĐVVC) và (has_shipping_config_fee = 1) và (chưa chọn đơn vị vận chuyển/logistic)
                                                                else if (
                                                                    transportUnit &&
                                                                    values[ORDER_V2_KEYS.shipping_type] == OPTIONS_TYPE_DELIVERY[1].value &&
                                                                    values?.[ORDER_V2_KEYS.has_shipping_config_fee] == 1 &&
                                                                    !values['service_logistic']?.code
                                                                ) {
                                                                    setFieldValue(ORDER_V2_KEYS.logistic_shipping_fee, value)
                                                                    setFieldValue(ORDER_V2_KEYS.self_shipping_fee, value)
                                                                }
                                                                setFieldValue(ORDER_V2_KEYS.shipping_config_fee, value)
                                                                setIsRecalculateCod(true)
                                                            }}
                                                            keepValue
                                                            unitOptions={OPTIONS_UNIT}
                                                            keyUnit={null}
                                                            label={''}
                                                            disabled={check_shipping_config_fee_editable}
                                                            disableUnit={true}
                                                            required={false}
                                                            customFeedbackLabel={' '}
                                                            allowNegative={true}
                                                        />
                                                    </div>
                                                ) : (
                                                    <span>{formatNumberToCurrency(shipping_config_fee)}đ</span>
                                                )}
                                            </span>
                                        </div>
                                    </div>
                                </Accordion.Toggle>
                                <Accordion.Collapse>
                                    <div className='pl-2 mt-2' style={{ borderLeft: "0.5px solid #0000008C" }}>
                                        <div className="row">
                                            <div className="col-7 float-left text-secondary-custom" style={{ fontSize: "0.95em" }}>
                                                {formatMessage({ defaultMessage: 'Phí vận chuyển ĐVVC' })}:
                                            </div>
                                            <div className="col-5 text-right text-secondary-custom" style={{ fontSize: "0.95em" }}>
                                                {formatNumberToCurrency(shipping_original_fee)}đ
                                            </div>
                                        </div>
                                        <div className="row mt-1">
                                            <div className="col-7 float-left text-secondary-custom d-flex align-items-center" style={{ fontSize: "0.95em" }}>
                                                {formatMessage({ defaultMessage: 'Chênh lệch phí vận chuyển' })}:
                                                <InfoIcon text={formatMessage({ defaultMessage: "Là phần chênh lệch giữa phí vận chuyển thực tế do ĐVVC trả về và phí vận chuyển đã báo cho khách. Khoản chi phí này sẽ do người bán chịu trách nhiệm thanh toán." })} />
                                            </div>
                                            <div className="col-5 text-right text-secondary-custom" style={{ fontSize: "0.95em" }}>
                                                {formatNumberToCurrency(shipping_fee_gap)}đ
                                            </div>
                                        </div>
                                    </div>
                                </Accordion.Collapse>
                            </Accordion>
                        </div>
                    </Accordion.Collapse>
                </Accordion>
                <div className="row mt-4">
                    <div className="col-7 text-left">{formatMessage({ defaultMessage: 'Xu đã sử dụng' })}: </div>
                    <div className="col-5 text-right">{formatNumberToCurrency(values[ORDER_V2_KEYS.seller_coin_cash_back])}đ</div>
                </div>
                <Accordion>
                    <Accordion.Toggle style={{ background: "#fff" }} className='w-100'>
                        <div className="row mt-3 py-2">
                            <div className="col-7 float-left d-flex"
                                onClick={() => {
                                    setExpand3(!expand3)
                                }}>
                                {formatMessage({ defaultMessage: 'Điểm khách hàng thân thiết' })}:
                                <ExpandIcon style={{ transform: expand3 ? "rotate(0)" : "rotate(180deg)", transition: "0.2s all" }} />
                            </div>
                        </div>
                    </Accordion.Toggle>
                    <Accordion.Collapse>
                        <div className='pl-2' id='__expand_3' style={{ borderLeft: "0.5px solid #0000008C" }}>
                            <LoyaltyUnit
                                unifyCustomerLoyaltyId={values?.customer_unit?.id}
                                refCustomerId={values?.customer_unit?.ref_customer_id}
                                paidPrice={paid_price}
                                refStoreId={values[ORDER_V2_KEYS.store]?.ref_shop_id}
                                orderAt={values[ORDER_V2_KEYS.order_at]}
                                setRedeemDiscount={(id, point, discount) => {
                                    setFieldValue(loyalty_redeem, {
                                        id, point, discount
                                    })
                                    setIsRecalculateCod(true)
                                }}
                                loyaltyRedeem={loyaltyRedeem}
                                loyaltyEarn={values[loyalty_earn] || {}}
                            />
                        </div>
                    </Accordion.Collapse>
                </Accordion>
                <div className="row mt-5">
                    <div className="col-7 float-left" style={{ fontWeight: 500 }}>{formatMessage({ defaultMessage: 'Tổng tiền phải trả' })}:</div>
                    <div className="col-5 text-right" style={{ wordBreak: 'break-all', fontWeight: 600 }}>
                        {formatNumberToCurrency(paid_price)}đ
                    </div>
                </div>
            </div>
        </div>
    )
}

/** 
 * Tính phí vc phải trả = Phí vận chuyển báo khách - Phí vận chuyển NBH hỗ trợ
 * @param {Object} values - Formik values
 * @param {Number} shipping_config_fee - Phí vận chuyển báo khách
 * @returns {Number} Phí vận chuyển phải trả
 */
const get_paid_shipping_fee = (values, shipping_config_fee) => {
    let _paid_shipping_fee = 0
    const v = values[ORDER_V2_KEYS.shipping_discount_seller_fee] || 0
    _paid_shipping_fee = shipping_config_fee - v
    return _paid_shipping_fee
}

export default CheckoutUnit