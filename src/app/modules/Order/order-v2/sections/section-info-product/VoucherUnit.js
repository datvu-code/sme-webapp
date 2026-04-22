import { useLazyQuery } from '@apollo/client';
import dayjs from 'dayjs';
import { Field, useFormikContext } from 'formik';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useIntl } from 'react-intl';
import { Checkbox } from '../../../../../../_metronic/_partials/controls';
import { InputSelectAddons } from '../../../../../../_metronic/_partials/controls/forms/InputSelectAddons';
import query_mktGetListPromotions from '../../../../../../graphql/query_mktGetListPromotions';
import { formatNumberToCurrency } from '../../../../../../utils';
import { TooltipWrapper } from '../../../../Finance/payment-reconciliation/common/TooltipWrapper';
import { TYPE_ORDER, TYPE_PRODUCT } from '../../../../Marketing/promotion/promotion-helper';
import { OPTIONS_UNIT } from '../../../order-manual/OrderManualHelper';
import { CircleProgress, CloseIcon, WarningIcon } from '../../Icon';
import { useOrderScript } from '../../OrderV2Script';
import { UNUSEABLE, USEABLE, getPayloadPromotion } from '../../helpers';
import { ORDER_V2_KEYS, key_voucher_order, key_voucher_product } from '../../scripts';
import useOrderV2 from '../../useOrderV2';
import { useOrderContext } from '../../OrderV2Context';

const VoucherUnit = ({ totalDiscountVariant, totalPriceVariant, variantsOrder, totalDiscountVoucher }) => {
    const { formatMessage } = useIntl()
    const { clearLogistic, verifyPromotion } = useOrderV2()
    const { values, setFieldValue } = useFormikContext()
    const { scripts } = useOrderScript()
    const { setIsRecalculateCod } = useOrderContext()
    const [openSelectVoucher, setOpenSelectVoucher] = useState(false)
    const enable = scripts?.enable
    const isView = scripts?.is_view

    const [
        script_promotion_seller_amount,
        script_promotion_seller_amount_percent,
    ] = useMemo(() => {
        return [
            scripts[ORDER_V2_KEYS.promotion_seller_amount],
            scripts[ORDER_V2_KEYS.promotion_seller_amount_percent],
        ]
    }, [scripts])

    const [vo, vp] = useMemo(() => {
        return [values[key_voucher_order], values[key_voucher_product]]
    }, [values[key_voucher_order], values[key_voucher_product]])

    const onOpenSelectVoucher = () => {
        setOpenSelectVoucher(getPayloadPromotion(values, [vo, vp].map(_ => _?.id).filter(Boolean), variantsOrder))
    }

    const onApplyVoucher = (res) => {
        setOpenSelectVoucher(null);
        if (!!res?.cancel) return;
        const voucherProduct = res?.voucherProduct;
        const voucherOrder = res?.voucherOrder;
        const promotion_ids = [voucherProduct, voucherOrder].map(_ => _?.id).filter(Boolean)
        if (promotion_ids.length && scripts.enable) {
            verifyPromotion(
                variantsOrder,
                setFieldValue,
                values,
                voucherProduct,
                voucherOrder,
                false,
            ).then(() => {
                // Đợi voucher được apply xong thì mới tính lại cod
                setIsRecalculateCod(true)
            })
        }
        else {
            setFieldValue(key_voucher_order, null)
            setFieldValue(key_voucher_product, null)
            setFieldValue(ORDER_V2_KEYS.promotion_seller_amount, 0)
            setFieldValue(ORDER_V2_KEYS.promotion_seller_amount_percent, 0)
            setIsRecalculateCod(true)
        }
        clearLogistic(setFieldValue, values)
    }

    return (<>
        <div className="row mt-2 d-flex align-items-center">
            <div
                className={`col-5 float-left text-primary d-flex align-items-center ${isView ? '' : ' cursor-pointer'}`}
                style={isView ? { pointerEvents: 'none', opacity: 0.6 } : {}}
                onClick={isView ? undefined : onOpenSelectVoucher}
            >
                {formatMessage({ defaultMessage: 'Mã giảm giá của shop' })}:
                {(vp?.can_use == UNUSEABLE || vo?.can_use == UNUSEABLE) &&
                    <TooltipWrapper note={vp?.reason || vo?.reason}>
                        <div><WarningIcon fill={"#ff5529"} /></div>
                    </TooltipWrapper>}
            </div>
            {(!!vp || !!vo) ?
                <div className='col-7 text-right'>{formatNumberToCurrency(totalDiscountVoucher)}đ</div> :
                <>
                    <div className="col-2 p-0 text-right float-right text-secondary-custom" style={{ fontStyle: "italic" }}>~
                        {values?.promotion_seller_amount_step2_unit?.value == 0 ?
                            <>{formatNumberToCurrency(values[ORDER_V2_KEYS.promotion_seller_amount_percent])}%</> :
                            <>{formatNumberToCurrency(values[ORDER_V2_KEYS.promotion_seller_amount])}đ</>}
                    </div>
                    <div className="col-5">
                        <span className="float-right">
                            {values?.promotion_seller_amount_step2_unit?.value == OPTIONS_UNIT[0].value && // đ
                                <Field
                                    name={script_promotion_seller_amount.name}
                                    component={InputSelectAddons}
                                    onChangeValue={(v) => {
                                        clearLogistic(setFieldValue, values)
                                        setFieldValue(ORDER_V2_KEYS.promotion_seller_amount_percent, (totalPriceVariant - totalDiscountVariant) == 0 ? 0 : Math.round(v / (totalPriceVariant - totalDiscountVariant) * 100))
                                        setIsRecalculateCod(true)
                                    }}
                                    unitOptions={OPTIONS_UNIT}
                                    keyUnit={`promotion_seller_amount_step2_unit`}
                                    label={''}
                                    keepValue
                                    disabled={script_promotion_seller_amount.disable}
                                    disableUnit={script_promotion_seller_amount.disable}
                                    required={script_promotion_seller_amount.required}
                                    customFeedbackLabel={' '}
                                />}
                            {values?.promotion_seller_amount_step2_unit?.value == OPTIONS_UNIT[1].value && // %
                                <Field
                                    name={script_promotion_seller_amount_percent.name}
                                    component={InputSelectAddons}
                                    onChangeValue={(v) => {
                                        clearLogistic(setFieldValue, values)
                                        setFieldValue(ORDER_V2_KEYS.promotion_seller_amount, Math.round(v / 100 * (totalPriceVariant - totalDiscountVariant)))
                                        setIsRecalculateCod(true)
                                    }}
                                    unitOptions={OPTIONS_UNIT}
                                    keyUnit={`promotion_seller_amount_step2_unit`}
                                    label={''}
                                    keepValue
                                    disabled={script_promotion_seller_amount_percent.disable}
                                    disableUnit={script_promotion_seller_amount_percent.disable}
                                    required={script_promotion_seller_amount_percent.required}
                                    customFeedbackLabel={' '}
                                />}
                        </span>
                    </div>
                </>}
        </div>
        {!!openSelectVoucher && enable && <ModalSelectVoucher
            show={openSelectVoucher}
            onHide={onApplyVoucher}
            _selectedProductVoucher={vp}
            _selectedOrderVoucher={vo}
        />}

        {!!openSelectVoucher && !enable && <ModalViewVoucher
            show={openSelectVoucher}
            onHide={() => { setOpenSelectVoucher(null); }}
            _selectedProductVoucher={vp}
            _selectedOrderVoucher={vo}
        />}
    </>
    )
}

const ModalViewVoucher = ({ show, onHide, _selectedProductVoucher, _selectedOrderVoucher }) => {
    const { formatMessage } = useIntl();
    const selectedProductVoucher = _selectedProductVoucher?.id // id
    const selectedOrderVoucher = _selectedOrderVoucher?.id // id
    const voucher_product = useMemo(() => {
        if (!!_selectedProductVoucher) return [_selectedProductVoucher];
        return []
    }, [_selectedProductVoucher])

    const voucher_order = useMemo(() => {
        if (!!_selectedOrderVoucher) return [_selectedOrderVoucher];
        return []
    }, [_selectedOrderVoucher])

    const resetData = useCallback(() => {
        onHide({ cancel: true });
    }, []);

    const orderDiscount = useMemo(() => {
        return voucher_order.find(v => v?.id == selectedOrderVoucher)?.discount_price || 0
    }, [selectedOrderVoucher, voucher_order])

    const productDuscount = useMemo(() => {
        return voucher_product.find(v => v?.id == selectedProductVoucher)?.discount_price || 0
    }, [selectedProductVoucher, voucher_product])

    return <Modal
        size="md"
        show={show}
        aria-labelledby="example-modal-sizes-title-sm"
        dialogClassName="modal-show-connect-product min-w-750px"
        centered
        backdrop={true}
    >
        <Modal.Header closeButton={true}>
            <Modal.Title className="d-flex justify-content-between w-100 align-items-center">
                {formatMessage({ defaultMessage: 'Chọn mã giảm giá' })}
                <CloseIcon onClick={() => { resetData() }} />
            </Modal.Title>
        </Modal.Header>
        <Modal.Body className="overlay overlay-block cursor-default">
            <div className='d-flex align-items-center p-4 justify-content-between' style={{ borderRadius: "8px", background: "#00000008" }}>
                <span>{formatMessage({ defaultMessage: "Giảm:" })}&nbsp;<strong>{formatNumberToCurrency(orderDiscount)}đ</strong>{formatMessage({ defaultMessage: "(đơn hàng)" })}</span>
                <span>{formatMessage({ defaultMessage: "Giảm:" })}&nbsp;<strong>{formatNumberToCurrency(productDuscount)}đ</strong>{formatMessage({ defaultMessage: "({num} sản phẩm)" }, { num: selectedProductVoucher?.apply_items?.length })}</span>
                <span>{formatMessage({ defaultMessage: "Tổng tiết kiệm:" })}&nbsp;<strong>{formatNumberToCurrency(orderDiscount + productDuscount)}đ</strong></span>
            </div>
            {!!voucher_product.length && <ListVoucher
                title={formatMessage({ defaultMessage: "Mã giảm giá sản phẩm" })}
                listVoucher={voucher_product}
                idSelected={selectedProductVoucher}
                loading={false}
                setSelected={(v) => { }}
            />}
            {!!voucher_order.length && <ListVoucher
                title={formatMessage({ defaultMessage: "Mã giảm giá đơn hàng" })}
                listVoucher={voucher_order}
                idSelected={selectedOrderVoucher}
                loading={false}
                setSelected={(v) => { }}
            />}
        </Modal.Body>
        <Modal.Footer className="form" style={{ borderTop: '1px solid #dbdbdb', justifyContent: 'end', paddingTop: 10, paddingBottom: 10 }} >
            <div className="form-group">
                <button
                    type="button"
                    onClick={resetData}
                    className="btn btn-secondary"
                    style={{ width: 100 }}
                >
                    {formatMessage({ defaultMessage: 'Huỷ' })}
                </button>
            </div>
        </Modal.Footer>
    </Modal>
}

const ModalSelectVoucher = ({ show, onHide, _selectedProductVoucher, _selectedOrderVoucher }) => {
    const { formatMessage } = useIntl();
    const [getListPromotion, { loading: loadingPromotion }] = useLazyQuery(query_mktGetListPromotions)
    const [search, setSearch] = useState('');
    const [selectedProductVoucher, setSelectedProductVoucher] = useState(_selectedProductVoucher?.id) // id
    const [selectedOrderVoucher, setSelectedOrderVoucher] = useState(_selectedOrderVoucher?.id) // id
    const [voucher_product, set_voucher_product] = useState([]);
    const [voucher_order, set_voucher_order] = useState([]);
    const [voucher_product_best_choice_id, set_voucher_product_best_choice_id] = useState(null)
    const [voucher_order_best_choice_id, set_voucher_order_best_choice_id] = useState(null)

    const resetData = useCallback(() => {
        onHide({ cancel: true });
    }, []);

    const onGetListPromotion = (payload, isMount = false) => {
        getListPromotion({ variables: payload, fetchPolicy: "no-cache" }).then(({ data }) => {
            let _p = data?.mktGetListPromotions?.voucher_info?.find(_ => _?.type == TYPE_PRODUCT)?.vouchers || []
            const _voucher_product_best_choice_id = _p?.find(_ => _?.can_use == USEABLE)?.id
            if (!!_selectedProductVoucher) {
                const p = _p?.find(_ => _?.id == _selectedProductVoucher?.id)
                if (!p) {
                    // nếu voucher được chọn không được trả về thì cần append vào để hiện ra
                    _p = [_selectedProductVoucher, ..._p]
                }
                // else {
                //     _p = [p, ..._p?.filter(__ => __?.id != p?.id)]
                // if (isMount) {
                // }
                // }
            }
            // else {
            //     // nếu chưa chọn thì mặc định chọn cái đấu tiên
            //     if (isMount && !values?._haveMounted) {
            //         setSelectedProductVoucher(_p?.find(vp => !!vp?.can_use)?.id || null);
            //         setFieldValue("_haveMounted", true)
            //     }
            // }
            let _o = data?.mktGetListPromotions?.voucher_info?.find(_ => _?.type == TYPE_ORDER)?.vouchers || []
            const _voucher_order_best_choice_id = _o?.find(_ => _?.can_use == USEABLE)?.id
            if (!!_selectedOrderVoucher) {
                const o = _o?.find(_ => _?.id == _selectedOrderVoucher?.id)
                if (!o) {
                    // nếu voucher được chọn không được trả về thì cần append vào để hiện ra
                    _o = [_selectedOrderVoucher, ..._o]
                }
                // else {
                //     _o = [o, ..._o?.filter(__ => __?.id != o?.id)]
                // if (isMount) {
                // }
                // }
            }
            // else {
            //     // nếu chưa chọn thì mặc định chọn cái đấu tiên
            //     if (isMount && !values?._haveMounted) {
            //         setSelectedOrderVoucher(_o?.find(vo => !!vo?.can_use)?.id || null)
            //         setFieldValue("_haveMounted", true)
            //     }
            // }
            set_voucher_product(_p)
            set_voucher_order(_o)
            set_voucher_order_best_choice_id(_voucher_order_best_choice_id)
            set_voucher_product_best_choice_id(_voucher_product_best_choice_id)
        })
    }

    useEffect(() => {
        if (!!show)
            onGetListPromotion(show, true)
    }, [show])

    const orderDiscount = useMemo(() => {
        return voucher_order.find(v => v?.id == selectedOrderVoucher)?.discount_price || 0
    }, [selectedOrderVoucher, voucher_order])

    const productDuscount = useMemo(() => {
        return voucher_product.find(v => v?.id == selectedProductVoucher)?.discount_price || 0
    }, [selectedProductVoucher, voucher_product])

    const onApply = () => {
        onHide({
            voucherProduct: voucher_product.find(v => v?.id == selectedProductVoucher),
            voucherOrder: voucher_order.find(v => v?.id == selectedOrderVoucher)
        });
    }

    return <Modal
        size="md"
        show={show}
        aria-labelledby="example-modal-sizes-title-sm"
        dialogClassName="modal-show-connect-product min-w-750px"
        centered
        backdrop={true}
    >
        <Modal.Header closeButton={true}>
            <Modal.Title className="d-flex justify-content-between w-100 align-items-center">
                {formatMessage({ defaultMessage: 'Chọn mã giảm giá' })}
                <CloseIcon onClick={() => { resetData() }} />
            </Modal.Title>
        </Modal.Header>
        <Modal.Body className="overlay overlay-block cursor-default">
            <div className='d-flex align-items-center p-4 justify-content-between' style={{ borderRadius: "8px", background: "#00000008" }}>
                <span>{formatMessage({ defaultMessage: "Giảm:" })}&nbsp;<strong>{formatNumberToCurrency(orderDiscount)}đ</strong>{formatMessage({ defaultMessage: "(đơn hàng)" })}</span>
                <span>{formatMessage({ defaultMessage: "Giảm:" })}&nbsp;<strong>{formatNumberToCurrency(productDuscount)}đ</strong>{formatMessage({ defaultMessage: "({num} sản phẩm)" }, { num: voucher_product.find(v => v?.id == selectedProductVoucher)?.apply_items?.length })}</span>
                <span>{formatMessage({ defaultMessage: "Tổng tiết kiệm:" })}&nbsp;<strong>{formatNumberToCurrency(orderDiscount + productDuscount)}đ</strong></span>
            </div>
            <div className="input-icon mt-4">
                <input
                    type="text"
                    className="form-control"
                    placeholder={formatMessage({ defaultMessage: "Tìm kiếm mã giảm giá" })}
                    style={{ height: 37, borderRadius: 6, paddingLeft: "50px" }}
                    onBlur={(e) => {
                        setSearch(e.target.value?.toLowerCase());
                    }}
                    onKeyDown={(e) => {
                        if (e.keyCode == 13) {
                            setSearch(e.target.value?.toLowerCase());
                        }
                    }}
                />
                <span>
                    <i className="flaticon2-search-1 icon-md ml-6"></i>
                </span>
            </div>
            <ListVoucher
                title={formatMessage({ defaultMessage: "Mã giảm giá sản phẩm" })}
                listVoucher={voucher_product.filter(v => {
                    if (!search) return true;
                    return matchStr(search, v?.code) || matchStr(search, v?.title)
                })}
                idSelected={selectedProductVoucher}
                loading={loadingPromotion}
                setSelected={(v) => {
                    const _id = v?.id
                    setSelectedProductVoucher(_id);
                    onGetListPromotion({
                        ...show,
                        promotion_ids: [selectedOrderVoucher, _id].filter(Boolean),
                        discounted_price: show?.discounted_price
                    })
                }}
                bestChoice={voucher_product_best_choice_id}
            />
            <ListVoucher
                title={formatMessage({ defaultMessage: "Mã giảm giá đơn hàng" })}
                listVoucher={voucher_order.filter(v => {
                    if (!search) return true;
                    return matchStr(search, v?.code) || matchStr(search, v?.title)
                })}
                idSelected={selectedOrderVoucher}
                loading={loadingPromotion}
                setSelected={(v) => {
                    const _id = v?.id
                    setSelectedOrderVoucher(_id);
                    onGetListPromotion({
                        ...show,
                        promotion_ids: [selectedProductVoucher, _id].filter(Boolean),
                        discounted_price: show?.discounted_price
                    })
                }}
                bestChoice={voucher_order_best_choice_id}
            />
        </Modal.Body>
        <Modal.Footer className="form" style={{ borderTop: '1px solid #dbdbdb', justifyContent: 'end', paddingTop: 10, paddingBottom: 10 }} >
            <div className="form-group">
                <button
                    type="button"
                    onClick={resetData}
                    className="btn btn-secondary mr-4"
                    style={{ width: 100 }}
                >
                    {formatMessage({ defaultMessage: 'Huỷ' })}
                </button>
                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                        onApply()
                    }}
                    style={{ width: 100 }}
                >
                    {formatMessage({ defaultMessage: 'Áp dụng' })}
                </button>
            </div>
        </Modal.Footer>
    </Modal>
}

const swapArray = (arr = [], id) => {
    return [...arr?.filter(_ => _?.id == id), ...arr?.filter(_ => _?.id != id)]
}
const matchStr = (str1, str2) => {
    let _1 = str1?.toLowerCase()
    let _2 = str2?.toLowerCase()
    return _1?.includes(_2) || _2?.includes(_1);
}

const LIMIT = 2
const ListVoucher = ({ title, idSelected, setSelected, listVoucher, loading, bestChoice }) => {
    const { formatMessage } = useIntl();
    const [expand, setExpand] = useState(false)

    const onClick = (voucher) => {
        if (voucher?.id == idSelected) setSelected(null)
        else
            setSelected(voucher)
    }

    return <div>
        <div className='mt-4 d-flex align-items-center' style={{ fontWeight: 600 }}>{title} {loading && <CircleProgress />}</div>
        {!listVoucher?.length && <div className='py-4'>{formatMessage({ defaultMessage: "Không có mã giảm giá nào" })}</div>}
        {swapArray(listVoucher, idSelected)?.filter((_, index) => expand ? true : index < LIMIT)?.map((voucher, index) => {
            const isDisable = !voucher?.can_use || loading
            const isSelected = voucher?.id == idSelected
            const isBestChoice = voucher?.id == bestChoice;
            return <div>
                <div
                    className='p-4 d-flex mt-4 cursor-pointer'
                    key={index}
                    style={{ border: isSelected && !isDisable ? "1px solid #ff5529" : "1px solid #0000000e", borderRadius: 8, opacity: isDisable ? 0.4 : 1, position: "relative" }}
                    onClick={(e) => {
                        e.stopPropagation();
                        e.preventDefault()
                        if (!isDisable)
                            onClick(voucher)
                    }}
                >
                    <div className='p-3 text-primary d-flex align-items-center justify-content-center' style={{ width: "90px", borderRadius: "6px", background: "#FF562908", fontWeight: 600, textAlign: "center", flex: "none", textWrap: "wrap" }}>
                        {formatMessage({ defaultMessage: "Giảm {discount}" }, { discount: voucher?.discount_value })}
                    </div>
                    <div className='pl-4' style={{ flex: 1 }}>
                        <strong>{voucher?.code}</strong>
                        <p className='m-0'>{voucher?.title}</p>
                        <p className='m-0' style={{ color: "#00000080" }}>{formatMessage({ defaultMessage: "HSD" })}: {dayjs.unix(voucher?.end_date).format("DD.MM.YYYY")}</p>
                    </div>
                    {isBestChoice && <div style={{ position: "absolute", top: "-8px", right: "-6px" }}>
                        <BestChoiceTag />
                    </div>}
                    <Checkbox size='checkbox-sm' radio isSelected={isSelected}
                        onChange={(e) => {
                            e.stopPropagation();
                            e.preventDefault()
                        }} />
                </div>
                {!voucher?.can_use && <span className='text-primary' style={{ fontSize: 12 }}>{voucher?.reason}</span>}
            </div>
        })}
        {listVoucher?.length > 2 && !expand &&
            <a style={{ margin: "16px auto", display: "block", width: "fit-content", textDecoration: "underline", color: "#00000080" }}
                onClick={() => {
                    setExpand(true)
                }}>
                {formatMessage({ defaultMessage: "Xem thêm" })}
            </a>}
    </div>
}

const BestChoiceTag = () => {
    const { formatMessage } = useIntl();
    return <div className='d-flex' style={{ flexDirection: "column", alignItems: "end" }}>
        <div style={{ color: "#fff", background: "#ff5529", borderTopLeftRadius: 100, borderBottomLeftRadius: 100, borderTopRightRadius: 100, padding: "2px 8px", fontSize: "10px" }}>
            {formatMessage({ defaultMessage: "Lựa chọn tốt nhất" })}
        </div>
        <div style={{
            width: 0,
            height: 0,
            borderStyle: "solid",
            borderWidth: "6px 6px 0 0",
            borderColor: "#FF4532 transparent transparent transparent",
            transform: "rotate(0deg)"
        }}>
        </div>
    </div>
}
export default VoucherUnit