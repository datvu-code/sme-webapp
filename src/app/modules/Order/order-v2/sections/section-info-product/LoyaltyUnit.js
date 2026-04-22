import { useLazyQuery } from '@apollo/client';
import dayjs from 'dayjs';
import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Overlay } from 'react-bootstrap';
import { useIntl } from 'react-intl';
import NumberFormat from 'react-number-format';
import query_lsCustomerOrder from '../../../../../../graphql/query_lsCustomerOrder';
import query_lsOrderEstimate from '../../../../../../graphql/query_lsOrderEstimate';
import { formatNumberToCurrency } from '../../../../../../utils';
import { InfoIcon, RealoadIcon } from '../../Icon';
import { useOrderScript } from '../../OrderV2Script';
import { useFormikContext } from 'formik';
import { loyalty_earn, loyalty_redeem } from '../../scripts';

const LoyaltyUnit = memo(({
    unifyCustomerLoyaltyId,
    refCustomerId,
    paidPrice = 0,
    refStoreId,
    orderAt,
    setRedeemDiscount,
    loyaltyRedeem,
    loyaltyEarn
}) => {
    const { formatMessage } = useIntl()
    const { scripts } = useOrderScript()
    const { setFieldValue } = useFormikContext()
    const enableTrigger = scripts?.enable
    const isView = scripts?.is_view
    const ref = useRef(null);
    const areaRef = useRef(null);
    const toggleRef = useRef(null);
    const refPayoad = useRef(null)
    const [showLoyalty, setShowLoyalty] = useState(false)
    const [getCustomerPoint, { data: customerPointData, loading: loadingCustomerPoint }] = useLazyQuery(query_lsCustomerOrder)
    const [getOrderEstimate, { data: orderEstimate, loading: loadingOrderEstimate }] = useLazyQuery(query_lsOrderEstimate)

    const [tempRedeemPoint, setTempRedeemPoint] = useState(0)
    const pointAvailable = customerPointData?.lsCustomerOrder?.data?.pointAvailable || 0;
    const redeemDiscount = loyaltyRedeem?.discount || 0
    const currentRedeemPoint = loyaltyRedeem?.point || 0

    useEffect(() => {
        onGetCustomerPoint(refCustomerId, unifyCustomerLoyaltyId)
    }, [refCustomerId, unifyCustomerLoyaltyId])

    useEffect(() => { if (showLoyalty) setTempRedeemPoint(currentRedeemPoint) }, [showLoyalty])

    const onEstimate = (input) => {
        getOrderEstimate({
            variables: { input },
            fetchPolicy: "no-cache"
        }).then(({ data }) => {
            if (!data?.lsOrderEstimate?.data?.redeemEstimate?.maxRedeemPoints)
                setFieldValue(loyalty_redeem, null)
        })
    }

    useEffect(() => {
        if (!!refStoreId && !!orderAt) {
            if (enableTrigger)
                refPayoad.current = {
                    amountEarn: paidPrice,
                    amountRedeem: paidPrice + redeemDiscount,
                    orderAt: dayjs(orderAt).unix(),
                    refCustomerId: refCustomerId ? String(refCustomerId) : null,
                    unifyCustomerLoyaltyId: unifyCustomerLoyaltyId ? String(unifyCustomerLoyaltyId) : null,
                    refStoreId: refStoreId
                }
            else refPayoad.current = null
        }
    }, [paidPrice, refCustomerId, refStoreId, orderAt, redeemDiscount])

    useEffect(() => {
        const itv = setInterval(() => {
            let input = refPayoad.current;
            if (!!input) {
                onEstimate(input)
                refPayoad.current = null;
            }
        }, 1000);
        return () => clearInterval(itv)
    }, [])

    const onGetCustomerPoint = (refCustomerId, unifyCustomerLoyaltyId) => {
        const processedRefCustomerId = refCustomerId ? String(refCustomerId) : null;
        const processedUnifyCustomerLoyaltyId = unifyCustomerLoyaltyId ? String(unifyCustomerLoyaltyId) : null;

        const variables = {};
        if (!!processedRefCustomerId) variables.refCustomerId = processedRefCustomerId;
        if (!!processedUnifyCustomerLoyaltyId) variables.unifyCustomerLoyaltyId = processedUnifyCustomerLoyaltyId;

        if (Object.keys(variables).length > 0) {
            getCustomerPoint({ variables, fetchPolicy: "no-cache" }).then(({ data }) => {
                setFieldValue('available_point', data?.lsCustomerOrder?.data?.pointAvailable || 0)
            })
        } else {
            setFieldValue('available_point', 0)
        }
    }

    const openLoyalty = (event) => {
        if (!showLoyalty) setShowLoyalty(true)
        else close();
        event.stopPropagation()
        event.preventDefault()
    }
    const close = () => { // đóng popup không clear
        setShowLoyalty(false)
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

    const { redeem } = useMemo(() => {
        const earnEstimate = orderEstimate?.lsOrderEstimate?.data?.earnEstimate
        const redeemEstimate = orderEstimate?.lsOrderEstimate?.data?.redeemEstimate;
        let _redeem = new Redeem()
        if (!!redeemEstimate?.applicablePrograms?.length) {
            _redeem = new Redeem({
                id: redeemEstimate?.applicablePrograms[0]?.id,
                name: redeemEstimate?.applicablePrograms[0]?.name,
                conversionRate: redeemEstimate?.conversionRate,
                maxRedeemPoints: redeemEstimate?.maxRedeemPoints
            })
        }
        // if (!!earnEstimate?.isHasEarnPrograms) {
        setFieldValue(loyalty_earn, { point_earn: earnEstimate?.totalPointsToEarn || 0 })
        // }
        return {
            redeem: _redeem,
        }
    }, [orderEstimate])

    const greaterThanAvailable = currentRedeemPoint > pointAvailable
    const greaterThanMax = currentRedeemPoint > redeem.maxRedeemPoints
    const invalidRedeemPoint = enableTrigger && (greaterThanMax || greaterThanAvailable)

    return <>
        <div className="row">
            <div className='col-7' ref={ref}>
                <div
                    ref={toggleRef}
                    onClick={isView ? undefined : openLoyalty}
                    className={`text-left text-secondary-custom text-primary d-flex align-items-center${isView ? '' : ' cursor-pointer'}`}
                    style={isView ? { pointerEvents: 'none', opacity: 0.6 } : {}}
                >
                    {formatMessage({ defaultMessage: 'Điểm quy đổi' })}: {loadingOrderEstimate && <Loading />} {invalidRedeemPoint && <span className='text-primary'><InfoIcon text={formatMessage({ defaultMessage: "Số điểm quy đổi vượt quá số điểm tối đa. Vui lòng nhập lại." })} /></span>}
                </div>
                {enableTrigger ?
                    <LoyaltyEditable
                        _ref={ref}
                        areaRef={areaRef}
                        loadingCustomerPoint={loadingCustomerPoint}
                        onGetCustomerPoint={() => { onGetCustomerPoint(refCustomerId, unifyCustomerLoyaltyId) }}
                        pointAvailable={pointAvailable}
                        redeem={redeem}
                        setRedeemDiscount={setRedeemDiscount}
                        setShowLoyalty={setShowLoyalty}
                        setTempRedeemPoint={setTempRedeemPoint}
                        showLoyalty={showLoyalty}
                        tempRedeemPoint={tempRedeemPoint}
                        toggleRef={toggleRef}
                    /> :
                    <LoyaltyView
                        _ref={ref}
                        areaRef={areaRef}
                        loadingCustomerPoint={loadingCustomerPoint}
                        onGetCustomerPoint={() => { onGetCustomerPoint(refCustomerId, unifyCustomerLoyaltyId) }}
                        pointAvailable={pointAvailable}
                        showLoyalty={showLoyalty}
                        toggleRef={toggleRef}
                        loyaltyRedeem={loyaltyRedeem}
                    />
                }
            </div>
            <div className="col-5 text-right">{`${formatNumberToCurrency(currentRedeemPoint)}`}&nbsp;({`${formatNumberToCurrency(redeemDiscount)}đ`})</div>
        </div>
        <div className="row mt-2 d-flex align-items-center">
            <div className="col-7 float-left text-secondary-custom d-flex align-items-center">{formatMessage({ defaultMessage: 'Điểm tích luỹ' })}:{loadingOrderEstimate && <Loading />}</div>
            <div className="col-5">
                <span className="float-right">+{loyaltyEarn?.point_earn || 0}</span>
            </div>
        </div>
    </>
}, (prev, next) => {
    return prev.refCustomerId == next.refCustomerId &&
        prev.paidPrice == next.paidPrice &&
        prev.refStoreId == next.refStoreId &&
        prev.orderAt == next.orderAt &&
        prev.enableTrigger == next.enableTrigger &&
        JSON.stringify(prev.loyaltyRedeem).localeCompare(JSON.stringify(next.loyaltyRedeem)) == 0 &&
        JSON.stringify(prev.loyaltyEarn).localeCompare(JSON.stringify(next.loyaltyEarn)) == 0
})

const LoyaltyEditable = ({
    _ref,
    areaRef,
    loadingCustomerPoint,
    onGetCustomerPoint,
    pointAvailable,
    redeem,
    setRedeemDiscount,
    setShowLoyalty,
    setTempRedeemPoint,
    showLoyalty,
    tempRedeemPoint,
    toggleRef,
}) => {

    const { formatMessage } = useIntl()

    const greaterThanAvailable = tempRedeemPoint > pointAvailable
    const greaterThanMax = tempRedeemPoint > redeem.maxRedeemPoints
    const invalidRedeemPoint = greaterThanMax || greaterThanAvailable

    return <Overlay
        target={toggleRef.current}
        show={showLoyalty}
        placement="bottom-start"
        container={_ref}
        containerPadding={20}>
        {(props) => (
            <div {...props}
                ref={areaRef}
                style={{ background: "#fff", width: 400, position: "absolute", padding: "16px", zIndex: 10, borderRadius: 10, boxShadow: "0px 0px 30px 0px rgba(82, 63, 105, 0.05)", overflow: "hidden" }}
            >
                <div style={{
                    lineHeight: "36px",
                    borderRadius: 4,
                    border: "1px dashed #212121"
                }} className='px-4 d-flex align-items-center'>
                    {formatMessage({ defaultMessage: "Tổng điểm tích luỹ đang có: " })}&nbsp;<strong>{pointAvailable}</strong>{loadingCustomerPoint ? <Loading /> : <RealoadIcon onClick={() => { onGetCustomerPoint() }} />}
                </div>

                <label className="col-form-label">{formatMessage({ defaultMessage: "Tên chương trình" })}</label>
                <div style={{ lineHeight: "36px", borderRadius: 4, background: "#F4F4F4" }} className='px-4'>{redeem.name || "--"}</div>

                <label className="col-form-label">{formatMessage({ defaultMessage: "Số điểm quy đổi/Số điểm tối đa" })}</label>
                <div style={{ lineHeight: "36px" }}>
                    <NumberFormat
                        className={"form-control text-left"}
                        thousandSeparator={true}
                        value={tempRedeemPoint}
                        disabled={false}
                        onValueChange={values => {
                            if (!!values) {
                                const p = values.floatValue || 0
                                setTempRedeemPoint(p)
                            }
                        }}
                        suffix={` / ${redeem.maxRedeemPoints}`}
                        style={{ background: '#F7F7FA', border: 'none', textAlign: 'center' }}
                        placeholder={`0 / ${redeem.maxRedeemPoints}`}
                        decimalScale={0}
                        allowNegative={false}
                    />
                </div>

                <div className='mt-4'><InfoIcon text={formatMessage({ defaultMessage: "Tỷ lệ quy đổi điểm của chương trình (config ở Cấu hình)." })} />{formatMessage({ defaultMessage: "1 điểm = {conversionRate} VNĐ" }, { conversionRate: formatNumberToCurrency(redeem.conversionRate) })}</div>

                {invalidRedeemPoint ?
                    greaterThanMax ?
                        <div className='text-danger mt-4'>{formatMessage({ defaultMessage: "Bạn đã nhập điểm vượt mức điểm tối đa có thể tiêu cho đơn hàng." })}</div> :
                        (greaterThanAvailable ? <div className='text-danger mt-4'>{formatMessage({ defaultMessage: "Bạn đã nhập số điểm vượt quá số điểm tích lũy hiện có. Vui lòng tải lại để cập nhật tổng điểm." })}</div> : <></>) :
                    <></>}

                <button className='btn btn-primary w-100 mt-4' disabled={invalidRedeemPoint} onClick={() => {
                    if (!invalidRedeemPoint) {
                        setRedeemDiscount(redeem.id, tempRedeemPoint, redeem.conversionRate * tempRedeemPoint)
                        setShowLoyalty(false)
                    }
                }}>XÁC NHẬN</button>
            </div>
        )}
    </Overlay>
}

export const LoyaltyView = ({
    _ref,
    areaRef,
    loadingCustomerPoint,
    onGetCustomerPoint,
    pointAvailable,
    showLoyalty,
    toggleRef,
    loyaltyRedeem
}) => {
    const { formatMessage } = useIntl()
    return <Overlay
        target={toggleRef.current}
        show={showLoyalty}
        placement="bottom-start"
        container={_ref}
        containerPadding={20}>
        {(props) => (
            <div {...props}
                ref={areaRef}
                style={{ background: "#fff", width: 400, position: "absolute", padding: "16px", zIndex: 10, borderRadius: 10, boxShadow: "0px 0px 30px 0px rgba(82, 63, 105, 0.05)", overflow: "hidden" }}
            >
                <div style={{
                    lineHeight: "36px",
                    borderRadius: 4,
                    border: "1px dashed #212121"
                }} className='px-4 d-flex align-items-center'>
                    {formatMessage({ defaultMessage: "Tổng điểm tích luỹ đang có: " })}&nbsp;<strong>{pointAvailable}</strong>{loadingCustomerPoint ? <Loading /> : <RealoadIcon onClick={() => { onGetCustomerPoint() }} />}
                </div>

                <label className="col-form-label">{formatMessage({ defaultMessage: "Tên chương trình" })}</label>
                <div style={{ lineHeight: "36px", borderRadius: 4, background: "#F4F4F4" }} className='px-4'>{loyaltyRedeem?.name || "--"}</div>

                <label className="col-form-label">{formatMessage({ defaultMessage: "Số điểm quy đổi" })}</label>
                <div style={{ lineHeight: "36px" }}>
                    <NumberFormat
                        className={"form-control text-left"}
                        thousandSeparator={true}
                        value={loyaltyRedeem?.point || 0}
                        disabled={true}
                        style={{ background: '#F7F7FA', border: 'none', textAlign: 'center' }}
                        decimalScale={0}
                        allowNegative={false}
                    />
                </div>
                <div className='mt-4'><InfoIcon text={formatMessage({ defaultMessage: "Tỷ lệ quy đổi điểm của chương trình (config ở Cấu hình)." })} />{formatMessage({ defaultMessage: "1 điểm = {conversionRate} VNĐ" }, { conversionRate: formatNumberToCurrency((loyaltyRedeem?.discount || 0) / (loyaltyRedeem?.point || 1), 0) })}</div>
            </div>
        )}
    </Overlay>
}

const Loading = () => <div className="circle-progress"><div className="rotate-ifinite" style={{ width: "14px", height: "14px" }} /></div>

class Redeem {
    constructor(args) {
        this.id = args?.id || null;
        this.name = args?.name || "--";
        this.conversionRate = args?.conversionRate || 0;
        this.maxRedeemPoints = args?.maxRedeemPoints || 0
    }
}

export default LoyaltyUnit