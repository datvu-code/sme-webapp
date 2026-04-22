import { Field, useFormikContext } from 'formik'
import React, { useMemo } from 'react'
import { useIntl } from 'react-intl'
import { InputVerticalWithIncrease2 } from '../../../../../../_metronic/_partials/controls'
import { formatNumberToCurrency } from '../../../../../../utils'
import { key_price_return, key_quantity_return, ORDER_RETURNED_SCRIPT, key_quantity } from '../order-returned-script'
import { ItemProduct } from './ItemProduct'
import { MESSAGE_OUT_OF_STOCK, TYPE_RETURN_MONEY_ONLY } from '../order-returned-helper'
import { useOrderReturnedScript } from '../OrderReturnedScript'

const sme_product_table_grid_style = {
    display: "grid",
    gridTemplateColumns: "30fr 10fr 10fr 20fr"
}
const ProductTableOffline = ({ variantsOrder, variantsGift }) => {
    const { formatMessage } = useIntl()
    const { values, setFieldValue } = useFormikContext()
    const { scripts } = useOrderReturnedScript()
    const items = useMemo(() => {
        return [...variantsOrder, ...variantsGift]
    }, [variantsOrder, variantsGift])

    const [dataFiltered] = useMemo(() => {
        return [
            items?.map(variant => {
                if (variant?.variant?.is_gift) {
                    return {
                        ...variant,
                        variant: {
                            ...variant.variant,
                            price: 0
                        }
                    }
                }
                return variant
            })
        ]
    }, [items])

    const disableChangeQuantityReturn = useMemo(() => {
        return scripts?.check_disable_change_product_quantity_return
    }, [values[ORDER_RETURNED_SCRIPT.return_type], scripts?.check_disable_change_product_quantity_return])
    return <>
        <div className='' style={{ ...sme_product_table_grid_style, border: "1px solid #ececec" }}>
            <div className='p-3'>
                {formatMessage({ defaultMessage: 'Hàng hóa kho' })}
            </div>
            <div className='p-3 text-center'>
                {formatMessage({ defaultMessage: 'Giá bán' })}
            </div>
            <div className='p-3 text-center' >
                {formatMessage({ defaultMessage: 'Số lượng mua' })}
            </div>
            <div className='p-3 text-center'>
                {formatMessage({ defaultMessage: 'Số lượng hoàn' })}
            </div>
        </div>

        <div style={{ border: "1px solid #ececec", maxHeight: 500, overflow: "scroll" }}>
            {!dataFiltered?.length && <div className='text-center' style={{ lineHeight: "40px" }}>{formatMessage({ defaultMessage: 'Không có sản phẩm' })}</div>}
            {dataFiltered.map((record, index) => {
                const variant = record?.variant
                const _is_gift = variant?.is_gift
                const _id = variant?.id
                const _order_item_id = record?.order_item_id
                const price = !!_is_gift ? 0 : values[key_price_return(false, _id, _order_item_id)]
                const quantity = values[key_quantity(_is_gift, _id, _order_item_id)]

                return <div style={{ ...sme_product_table_grid_style, borderTop: "1px solid #ececec" }} key={index}>
                    <div className='p-3'>
                        <ItemProduct variant={variant} is_gift={_is_gift} isParent={true} />
                    </div>
                    <div className='p-3 text-center' style={{ lineHeight: "40px" }}>
                        <span>{formatNumberToCurrency(Number(price))}đ</span>
                    </div>
                    <div className='p-3 text-center' style={{ lineHeight: "40px" }}>
                        {quantity}
                    </div>
                    <div className='p-3  text-center' style={{ lineHeight: "40px" }}>
                        <Field
                            name={key_quantity_return(_is_gift, _id, _order_item_id)}
                            component={InputVerticalWithIncrease2}
                            label={""}
                            required={false}
                            customFeedbackLabel={" "}
                            cols={["", "col-12"]}
                            countChar
                            disabled={disableChangeQuantityReturn}
                            slashValue={quantity}
                            withFeedbackLabel={false}
                            slash={true}
                            setValueZero={true}
                            rows={4}
                            onChangedValue={() => {
                                setFieldValue('__changed__', true)
                            }}
                        />
                        {(values[key_quantity_return(_is_gift, _id, _order_item_id)] > quantity) ? <div className='text-primary text-center' style={{ fontSize: 12, lineHeight: "15px" }}>{MESSAGE_OUT_OF_STOCK}</div> : <></>}
                    </div>
                </div>
            })}
        </div>
    </>
}

export default ProductTableOffline