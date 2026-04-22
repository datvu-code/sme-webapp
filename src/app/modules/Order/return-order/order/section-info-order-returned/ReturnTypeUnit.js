import React, { useMemo, useState } from 'react'
import { RETURN_TYPE_OPTIONS, TYPE_RETURN_MONEY_ONLY } from '../order-returned-helper'
import { useFormikContext } from 'formik'
import { useOrderReturnedScript } from '../OrderReturnedScript'
import { have_transport, key_quantity, key_quantity_return, ORDER_RETURNED_SCRIPT } from '../order-returned-script'
import { ChangeReturnTypeAlert } from './ModalAlert'
import { useOrderReturnedContext } from '../OrderReturnedContext'

const ReturnTypeUnit = ({ disable }) => {
    const [alertChangeReturnType, showAlertChangeReturnType] = useState(null);
    const { values, setFieldValue } = useFormikContext()
    const { variantsOrder, variantsGift } = useOrderReturnedContext()
    const { scripts } = useOrderReturnedScript()
    const [script_return_type] = useMemo(() => {
        return [scripts[ORDER_RETURNED_SCRIPT.return_type]]
    }, [scripts])

    return (
        <div className="mb-3">
            <label className={`col-form-label`}>{script_return_type.label}</label>
            <div className='d-flex align-items-center'>
                {RETURN_TYPE_OPTIONS?.map(item => {
                    return (
                        <label key={`item--${item?.value}`} className="radio mr-4" style={{ opacity: disable ? 0.6 : 1, cursor: disable ? "not-allowed" : "pointer" }}>
                            <input
                                type="radio"
                                checked={item?.value == values[script_return_type.name]}
                                onChange={async (e) => {
                                    if (e.target.checked) {
                                        if (!!values[ORDER_RETURNED_SCRIPT.order_id]) {
                                            showAlertChangeReturnType({
                                                label: "đơn hàng phát sinh",
                                                callbackCanceled: () => { },
                                                callbackConfirmed: () => {
                                                    setFieldValue(script_return_type.name, item?.value);
                                                    if (item?.value == TYPE_RETURN_MONEY_ONLY) {
                                                        const items = [...(variantsOrder || []), ...(variantsGift || [])]
                                                        items.forEach(item => {
                                                            const variant = item?.variant
                                                            const isSc = !!item?.is_sc
                                                            const sme_variant = isSc ? item?._sme_variant_linked : variant; // quà là hàng hoá kho, đang merge cùng hàng hoá sàn (có chứa _sme_variant_linked là hàng hoá kho tương ứng) nên cần làm như này
                                                            const _is_gift = sme_variant?.is_gift
                                                            const _id = variant?.id
                                                            const _order_item_id = item?.order_item_id
                                                            const quantity = values[key_quantity(_is_gift, _id, _order_item_id)] || 0
                                                            setFieldValue(key_quantity_return(_is_gift, _id, _order_item_id), quantity)
                                                        })
                                                    }
                                                    setFieldValue(have_transport, false)
                                                    setFieldValue(ORDER_RETURNED_SCRIPT.refund_total, 0)
                                                }
                                            })
                                        }
                                        else {
                                            setFieldValue(script_return_type.name, item?.value);
                                        }
                                    }
                                }}
                                disabled={script_return_type.disable}
                            />
                            <span></span>
                            &ensp;{item?.label}
                        </label>)
                })}
            </div>
            {!!alertChangeReturnType && <ChangeReturnTypeAlert
                isAlert={alertChangeReturnType}
                showAlert={showAlertChangeReturnType}
                callbackConfirmed={() => {
                    if (!!alertChangeReturnType?.callbackConfirmed) {
                        alertChangeReturnType.callbackConfirmed();
                    }
                }}
                callbackCanceled={() => {
                    !!alertChangeReturnType?.callbackCanceled && alertChangeReturnType.callbackCanceled()
                }}
            />}
        </div>
    )
}

export default ReturnTypeUnit