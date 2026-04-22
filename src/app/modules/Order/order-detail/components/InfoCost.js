import React, { Fragment, memo, useEffect, useMemo, useRef, useState } from 'react';
import { useIntl } from 'react-intl';
import { formatNumberToCurrency } from '../../../../../utils';
import { sum } from 'lodash';
import { SOURCE } from '../../source';
import { LoyaltyView } from '../../order-v2/sections/section-info-product/LoyaltyUnit';
import query_lsCustomerOrder from '../../../../../graphql/query_lsCustomerOrder';
import { useLazyQuery } from '@apollo/client';
import query_lsLoyaltyProgram from '../../../../../graphql/query_lsLoyaltyProgram';

const InfoCost = ({ dataOrderPackage, orderDetail }) => {
    const [showLoyalty, setShowLoyalty] = useState(false)
    const [loyaltyRedeem, setLoyaltyRedeem] = useState(null)
    const { formatMessage } = useIntl();
    const [totalQuantityVariant, totalPriceVariant, totalDiscountVariant] = useMemo(() => {
        const totalVariant = sum(dataOrderPackage?.map(order => sum(order?.data?.map(item => item?.quantity_purchased))))
        const totalPrice = sum(dataOrderPackage?.map(order => sum(order?.data?.map(item => item?.original_price))))
        const totalDiscount = sum(dataOrderPackage?.map(order => sum(order?.data?.map(item => item?.discount_seller_amount))))

        return [totalVariant, totalPrice, totalDiscount]
    }, [dataOrderPackage]);
    const ref = useRef(null);
    const areaRef = useRef(null);
    const toggleRef = useRef(null);
    const isManual = orderDetail?.source == SOURCE.MANUAL

    const [getCustomerPoint, { data: customerPointData, loading: loadingCustomerPoint }] = useLazyQuery(query_lsCustomerOrder)

    useEffect(() => {
        onGetCustomerPoint(orderDetail?.customer?.ref_id)
    }, [orderDetail?.customer?.ref_id])

    const [getLoyaltyProgram] = useLazyQuery(query_lsLoyaltyProgram)
    const onGetCustomerPoint = (refCustomerId) => {
        if (!!refCustomerId) {
            getCustomerPoint({ variables: { refCustomerId }, fetchPolicy: "no-cache" })
        }
    }
    const pointAvailable = customerPointData?.lsCustomerOrder?.data?.pointAvailable || 0;
    const openLoyalty = async (event) => {
        if (!showLoyalty) {
            setShowLoyalty(true);
            if (!loyaltyRedeem) {
                const { data: __ } = await getLoyaltyProgram({ variables: { id: orderDetail?.loyalty_id } })
                setLoyaltyRedeem({
                    point: orderDetail?.loyalty_point,
                    discount: orderDetail?.loyalty_price,
                    name: __?.lsLoyaltyProgram?.data?.name
                })
            }
        }
        else close();
        event.stopPropagation()
        event.preventDefault()
    }

    useEffect(() => {
        const clickEvent = (e) => {
            if (e.target) {
                if (!areaRef.current?.contains(e.target) && !toggleRef.current?.contains(e.target))
                    close();
            }
        };

        if (showLoyalty)
            window.addEventListener("mousedown", clickEvent);
        return () => {
            window.removeEventListener("mousedown", clickEvent);
        };
    }, [showLoyalty]);

    const close = () => { // đóng popup không clear
        setShowLoyalty(false)
    }

    const priceVariant = isManual ? totalPriceVariant : orderDetail?.original_price
    const tro_gia_sp = isManual ? totalDiscountVariant : (orderDetail?.seller_discount_amount + orderDetail?.platform_discount);
    const ma_giam_gia = isManual ? orderDetail?.promotion_seller_amount : (orderDetail?.promotion_seller_amount + orderDetail?.promotion_platform_amount)
    const discountVariant = tro_gia_sp + ma_giam_gia

    const shipping_config_fee = orderDetail?.shipping_config_fee || 0
    const shipping_fee_gap = orderDetail?.shipping_fee_gap || 0
    const phi_van_chuyen_thuc_te = orderDetail?.shipping_original_fee || 0
    const ho_tro_van_chuyen = isManual ? orderDetail?.shipping_discount_seller_fee : (orderDetail?.shipping_discount_seller_fee + orderDetail?.shipping_discount_platform_fee + orderDetail?.shipping_fee_discount_from_3pl)
    const shippingFee = shipping_config_fee - ho_tro_van_chuyen

    const loyaltyPrice = orderDetail?.loyalty_price || 0
    return (
        <Fragment>
            <div className='d-flex justify-content-end'>
                <strong className='text-right'>{formatMessage({ defaultMessage: 'Tổng chi phí' })}</strong>
            </div>
            <div className="my-4" style={{ height: 1, border: '1px solid #ebedf3' }}></div>
            <div className="row">
                <div className="col-7">
                    <span className="float-right">{formatMessage({ defaultMessage: 'Số lượng hàng hóa' })}:</span>
                </div>
                <div className="col-5">
                    <span className="float-right">{formatNumberToCurrency(totalQuantityVariant)}</span>
                </div>
            </div>
            <div className="row mt-5">
                <div className="col-7">
                    <span className="float-right">{formatMessage({ defaultMessage: 'Tổng tiền sản phẩm' })}:</span>
                </div>
                <div className="col-5">
                    <span className="float-right">{formatNumberToCurrency(priceVariant)}đ</span>
                </div>
            </div>
            <div className="row mt-5">
                <div className="col-7">
                    <span className="float-right">{formatMessage({ defaultMessage: 'Tổng tiền chiết khấu' })}:</span>
                </div>
                <div className="col-5">
                    <span className="float-right">{formatNumberToCurrency(discountVariant)}đ</span>
                </div>
            </div>
            <div className="row mt-5">
                <div className="col-7">
                    <span className="float-right text-secondary-custom">{formatMessage({ defaultMessage: 'Trợ giá sản phẩm' })}:</span>
                </div>
                <div className="col-5">
                    <span className="float-right">{formatNumberToCurrency(tro_gia_sp)}đ</span>
                </div>
            </div>
            <div className="row mt-5 d-flex align-items-center">
                <div className="col-7">
                    <span className="float-right text-secondary-custom">{formatMessage({ defaultMessage: 'Mã giảm giá' })}:</span>
                </div>
                <div className="col-5">
                    <span className="float-right">{formatNumberToCurrency(ma_giam_gia)}đ</span>
                </div>
            </div>
            <div className="row mt-5">
                <div className="col-7">
                    <span className="float-right">{formatMessage({ defaultMessage: 'Phí vận chuyển phải trả' })}:</span>
                </div>
                <div className="col-5">
                    <span className="float-right">{formatNumberToCurrency(shippingFee)}đ</span>
                </div>
            </div>
            <div className="row mt-5">
                <div className="col-7">
                    <span className="float-right text-secondary-custom">{formatMessage({ defaultMessage: 'Phí vận chuyển báo khách' })}:</span>
                </div>
                <div className="col-5">
                    <span className="float-right">{formatNumberToCurrency(shipping_config_fee)}đ</span>
                </div>
            </div>
            <div className="row mt-5">
                <div className="col-7">
                    <span className="float-right text-secondary-custom">{formatMessage({ defaultMessage: 'Phí vận chuyển ĐVVC' })}:</span>
                </div>
                <div className="col-5">
                    <span className="float-right">{formatNumberToCurrency(phi_van_chuyen_thuc_te)}đ</span>
                </div>
            </div>
            <div className="row mt-5">
                <div className="col-7">
                    <span className="float-right text-secondary-custom">{formatMessage({ defaultMessage: 'Chênh lệch phí vận chuyển' })}:</span>
                </div>
                <div className="col-5">
                    <span className="float-right">{formatNumberToCurrency(shipping_fee_gap)}đ</span>
                </div>
            </div>

            <div className="row mt-5 d-flex align-items-center">
                <div className="col-7">
                    <span className="float-right text-secondary-custom">{formatMessage({ defaultMessage: 'Hỗ trợ vận chuyển' })}:</span>
                </div>
                <div className="col-5"><span className="float-right"> {formatNumberToCurrency(ho_tro_van_chuyen)}đ</span>
                </div>
            </div>

            <div className="row mt-5">
                <div className="col-7">
                    <span className="float-right">{formatMessage({ defaultMessage: 'Điểm khách hàng thân thiết' })}:</span>
                </div>
                <div className="col-5">
                    <span className="float-right">{formatNumberToCurrency(loyaltyPrice)}đ</span>
                </div>
            </div>
            <div className="row mt-5">
                <div className="col-7" ref={ref}>
                    <span className="float-right text-primary cursor-pointer" onClick={openLoyalty}>{formatMessage({ defaultMessage: 'Điểm quy đổi' })}:</span>
                    <LoyaltyView
                        _ref={ref}
                        areaRef={areaRef}
                        loadingCustomerPoint={loadingCustomerPoint}
                        onGetCustomerPoint={() => { onGetCustomerPoint(orderDetail?.customer?.ref_id) }}
                        pointAvailable={pointAvailable}
                        showLoyalty={showLoyalty}
                        toggleRef={toggleRef}
                        loyaltyRedeem={loyaltyRedeem}
                    />
                </div>
                <div className="col-5">
                    <span className="float-right">{orderDetail?.loyalty_point}&nbsp;({formatNumberToCurrency(loyaltyPrice)}đ)</span>
                </div>
            </div>
            <div className="row mt-5 d-flex align-items-center">
                <div className="col-7">
                    <span className="float-right text-secondary-custom">{formatMessage({ defaultMessage: 'Điểm tích luỹ' })}:</span>
                </div>
                <div className="col-5">
                    <span className="float-right">
                        +{formatNumberToCurrency(orderDetail?.loyalty_point_earn || 0)}
                    </span>
                </div>
            </div>

            <div className="my-4" style={{ height: 1, border: '1px solid #ebedf3' }}></div>
            <div className="row mt-5">
                <div className="col-7">
                    <span className="float-right">{formatMessage({ defaultMessage: 'Tổng tiền đơn hàng' })}:</span>
                </div>
                <div className="col-5">
                    <span className="float-right">
                        {formatNumberToCurrency(priceVariant - discountVariant + shippingFee - loyaltyPrice)}đ
                    </span>
                </div>
            </div>
        </Fragment>
    )
};

export default memo(InfoCost);