import React, { useMemo, memo, useEffect } from "react";
import { useIntl } from "react-intl";
import { Card, CardBody, CardHeader } from "../../../../../_metronic/_partials/controls";
import { formatNumberToCurrency } from "../../../../../utils";
import { toAbsoluteUrl } from "../../../../../_metronic/_helpers";
import { Field, useFormikContext } from "formik";
import { InputSelectAddons } from "../../../../../_metronic/_partials/controls/forms/InputSelectAddons";
const Sticky = require('sticky-js');

const CostSection = ({ loading = false, variantsOrder }) => {
    const { formatMessage } = useIntl();
    const { values, setFieldValue, setValues } = useFormikContext();

    const [totalQuantityVariant, totalPriceBeforeVAT, totalDiscountVariant, totalVATValue, totalPriceAfterVAT] = useMemo(() => {
        const totalQuantity = variantsOrder.reduce((result, variant) => {
            const variantQuantity = values[`variant_${variant?.variant?.id}_quantity`] || 0;
            result += variantQuantity
            return result
        }, 0);

        const totalPriceBF = variantsOrder.reduce((result, variant) => {
            const variantPrice = values[`variant_${variant?.variant?.id}_price`] || 0;
            const variantQuantity = values[`variant_${variant?.variant?.id}_quantity`] || 0;
            result += variantPrice * variantQuantity
            return result
        }, 0);

        const totalDiscount = variantsOrder.reduce((result, variant) => {
            let discounts = values[`variant_${variant?.variant?.id}_discount_price`] || 0;
            result += discounts
            return result
        }, 0);

        const totalVAT = variantsOrder.reduce((result, variant) => {
            let vat = values[`variant_${variant?.variant?.id}_vat_value`] || 0;
            result += vat
            return result
        }, 0);

        const totalPriceAT = variantsOrder.reduce((result, variant) => {
            let vat = values[`variant_${variant?.variant?.id}_total_price_after_vat`] || 0;
            result += vat
            return result
        }, 0);

        return [totalQuantity, totalPriceBF, totalDiscount, totalVAT, totalPriceAT];
    }, [
        ...variantsOrder?.map(variant => values[`variant_${variant?.variant?.id}_quantity`]),
        ...variantsOrder?.map(variant => values[`variant_${variant?.variant?.id}_total_price_before_vat`]),
        ...variantsOrder?.map(variant => values[`variant_${variant?.variant?.id}_discount_price`]),
        ...variantsOrder?.map(variant => values[`variant_${variant?.variant?.id}_vat_value`]),
        ...variantsOrder?.map(variant => values[`variant_${variant?.variant?.id}_total_price_after_vat`]),
        variantsOrder
    ]);

    return (
        <Card style={{ position: 'relative', opacity: loading ? 0.4 : 1 }}>
            {loading && <div style={{ position: 'absolute', top: '50%', left: '50%', zIndex: 99 }}>
                <span className="spinner spinner-primary" />
            </div>}
            <CardHeader
                className="ml-auto"
                title={formatMessage({ defaultMessage: 'Thông tin thanh toán' })}
            />
            <CardBody className="px-4 py-4">
                <div className="row">
                    <div className="col-7">
                        <span className="float-right text-right">{formatMessage({ defaultMessage: 'Số lượng hàng hóa' })}:</span>
                    </div>
                    <div className="col-5">
                        <span style={{ wordBreak: 'break-all' }} className="float-right">{formatNumberToCurrency(totalQuantityVariant)}</span>
                    </div>
                </div>
                <div className="row mt-5">
                    <div className="col-7">
                        <span className="float-right text-right" style={{textAlign: 'right'}}>{formatMessage({ defaultMessage: 'Tổng thành tiền trước chiết khấu (trước thuế)' })}:</span>
                    </div>
                    <div className="col-5">
                        <span style={{ wordBreak: 'break-all' }} className="float-right">{formatNumberToCurrency(totalPriceBeforeVAT)}đ</span>
                    </div>
                </div>
                <div className="row mt-5">
                    <div className="col-7">
                        <span className="float-right text-right">{formatMessage({ defaultMessage: 'Tổng tiền chiết khấu (trước thuế)' })}:</span>
                    </div>
                    <div className="col-5">
                        {/* <span style={{ wordBreak: 'break-all' }} className="float-right">{formatNumberToCurrency(totalDiscountVariant + values[`promotion_seller_amount`])}đ</span> */}
                        <span style={{ wordBreak: 'break-all' }} className="float-right">{formatNumberToCurrency(totalDiscountVariant)}đ</span>
                    </div>
                </div>
                <div className="row mt-5">
                    <div className="col-7">
                        <span className="float-right text-right">{formatMessage({ defaultMessage: 'Tổng tiền thuế' })}:</span>
                    </div>
                    <div className="col-5">
                        <span style={{ wordBreak: 'break-all' }} className="float-right">{formatNumberToCurrency(totalVATValue)}đ</span>
                    </div>
                </div>
                {/* <div className="row mt-5">
                    <div className="col-7">
                        <span className="float-right text-secondary-custom">{formatMessage({ defaultMessage: 'Trợ giá sản phẩm' })}:</span>
                    </div>
                    <div className="col-5">
                        <span style={{ wordBreak: 'break-all' }} className="float-right">{formatNumberToCurrency(totalDiscountVariant)}đ</span>
                    </div>
                </div> */}
                {/* <div className="row mt-5 d-flex align-items-center">
                    <div className="col-7">
                        <span className="float-right text-secondary-custom">{formatMessage({ defaultMessage: 'Giảm giá thêm' })}:</span>
                    </div>
                    <div className="col-5">
                        <span className="float-right">
                            <Field
                                name={`promotion_seller_amount`}
                                component={InputSelectAddons}
                                addOnRight="đ"
                                unitOptions={[]}
                                label={''}
                                required={false}
                                customFeedbackLabel={' '}
                            />
                        </span>
                    </div>
                </div> */}
                <div className="my-4" style={{ height: 1, border: '1px solid #ebedf3' }}></div>
                <div className="row mt-5">
                    <div className="col-7">
                        <span className="float-right text-right">{formatMessage({ defaultMessage: 'Tổng tiền thanh toán sau thuế' })}:</span>
                    </div>
                    <div className="col-5">
                        <span style={{ wordBreak: 'break-all' }} className="float-right">
                            {/* {formatNumberToCurrency(totalPriceVariant - (totalDiscountVariant + values[`promotion_seller_amount`]))}đ */}
                            {formatNumberToCurrency(totalPriceAfterVAT)}đ
                        </span>
                    </div>
                </div>
            </CardBody>
        </Card>
    )
};

export default memo(CostSection);