import React, { useMemo, memo, useEffect } from "react";
import { useIntl } from "react-intl";
import { Card, CardBody, CardHeader } from "../../../../../_metronic/_partials/controls";
import { formatNumberToCurrency } from "../../../../../utils";
import { toAbsoluteUrl } from "../../../../../_metronic/_helpers";
import { Field, useFormikContext } from "formik";
import { InputSelectAddons } from "../../../../../_metronic/_partials/controls/forms/InputSelectAddons";
const Sticky = require('sticky-js');

const CostSection = () => {
    const { formatMessage } = useIntl();
    const { values, setFieldValue, setValues } = useFormikContext();

    return (
        <Card style={{ position: 'relative', opacity: 1 }}>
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
                        <span style={{ wordBreak: 'break-all' }} className="float-right">{formatNumberToCurrency(values?.totalQuantityVariant)}</span>
                    </div>
                </div>
                <div className="row mt-5">
                    <div className="col-7">
                        <span className="float-right text-right">{formatMessage({ defaultMessage: 'Tổng thành tiền trước chiết khấu (trước thuế)' })}:</span>
                    </div>
                    <div className="col-5">
                        <span style={{ wordBreak: 'break-all' }} className="float-right">{formatNumberToCurrency(values?.totalPriceBeforeVAT)}đ</span>
                    </div>
                </div>
                <div className="row mt-5">
                    <div className="col-7">
                        <span className="float-right text-right">{formatMessage({ defaultMessage: 'Tổng tiền chiết khấu (trước thuế)' })}:</span>
                    </div>
                    <div className="col-5">
                        <span style={{ wordBreak: 'break-all' }} className="float-right">{formatNumberToCurrency(values?.totalDiscountVariant)}đ</span>
                    </div>
                </div>
                {/* <div className="row mt-5">
                    <div className="col-7">
                        <span className="float-right text-secondary-custom">{formatMessage({ defaultMessage: 'Trợ giá sản phẩm' })}:</span>
                    </div>
                    <div className="col-5">
                        <span style={{ wordBreak: 'break-all' }} className="float-right">{formatNumberToCurrency(values?.total_subsidies_price)}đ</span>
                    </div>
                </div>
                <div className="row mt-5 d-flex align-items-center">
                    <div className="col-7">
                        <span className="float-right text-secondary-custom">{formatMessage({ defaultMessage: 'Giảm giá thêm' })}:</span>
                    </div>
                    <div className="col-5">
                        <span className="float-right">
                            <Field
                                name={`promotion_seller_amount`}
                                component={InputSelectAddons}
                                disabled={true}
                                addOnRight="đ"
                                unitOptions={[]}
                                label={''}
                                required={false}
                                customFeedbackLabel={' '}
                            />
                        </span>
                    </div>
                </div> */}
                <div className="row mt-5">
                    <div className="col-7">
                        <span className="float-right text-right">{formatMessage({ defaultMessage: 'Tổng tiền thuế' })}:</span>
                    </div>
                    <div className="col-5">
                        <span style={{ wordBreak: 'break-all' }} className="float-right">{formatNumberToCurrency(values?.totalVATValue)}đ</span>
                    </div>
                </div>
                <div className="my-4" style={{ height: 1, border: '1px solid #ebedf3' }}></div>
                <div className="row mt-5">
                    <div className="col-7">
                        <span className="float-right text-right">{formatMessage({ defaultMessage: 'Tổng tiền thanh toán sau thuế' })}:</span>
                    </div>
                    <div className="col-5">
                        <span style={{ wordBreak: 'break-all' }} className="float-right">
                            {formatNumberToCurrency(values?.totalPriceAfterVAT)}đ
                        </span>
                    </div>
                </div>
            </CardBody>
        </Card>
    )
};

export default memo(CostSection);