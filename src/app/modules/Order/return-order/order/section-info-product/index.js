import React, { useMemo } from 'react'
import { useIntl } from 'react-intl'
import { Card, CardBody } from '../../../../../../_metronic/_partials/controls'
import { Field, useFormikContext } from 'formik'
import { ReSelectVertical } from '../../../../../../_metronic/_partials/controls/forms/ReSelectVertical'
import { useOrderReturnedScript } from '../OrderReturnedScript'
import { ORDER_RETURNED_SCRIPT } from '../order-returned-script'
import { useOrderReturnedContext } from '../OrderReturnedContext'
import { STORE_OFFLINE, STORE_ONLINE } from '../../../order-v2/scripts'
import ProductTableOnline from './ProductTableOnline'
import ProductTableOffline from './ProductTableOffline'

const SectionInfoProductOrderReturned = () => {
    const { formatMessage } = useIntl()
    const { scripts } = useOrderReturnedScript()
    const { values, setValues, setFieldValue } = useFormikContext()
    const { optionsSmeWarehouse, variantsOrder, variantsGift, onRefetchProduct } = useOrderReturnedContext()
    const [script_warehouse, script_channel, script_store] = useMemo(() => {
        return [scripts[ORDER_RETURNED_SCRIPT.sme_warehouse_id],
        scripts[ORDER_RETURNED_SCRIPT.connector_channel_code],
        scripts[ORDER_RETURNED_SCRIPT.store_id]]
    }, [scripts])

    return (
        <Card>
            <CardBody>
                <h5>{formatMessage({ defaultMessage: "Thông tin sản phẩm" })}</h5>
                <div className='mt-4 pb-1 row' >
                    <div className='col-3'>
                        <Field
                            name={script_warehouse?.name}
                            isDisabled={script_warehouse.disable}
                            component={ReSelectVertical}
                            style={{ marginBottom: 0 }}
                            placeholder={script_warehouse?.placeholder}
                            label={script_warehouse?.label}
                            isShowConfirm={false}
                            customFeedbackLabel={' '}
                            isClearable={false}
                            options={optionsSmeWarehouse}
                            required={script_warehouse.required}
                        />
                    </div>
                    <div className='col-3'>
                        <Field
                            name={script_channel?.name}
                            label={script_channel?.label}
                            placeholder={script_channel?.placeholder}
                            component={ReSelectVertical}
                            style={{ marginBottom: 0 }}
                            customFeedbackLabel={' '}
                            options={[]}
                            isDisabled
                            formatOptionLabel={(option, labelMeta) => {
                                return <div className='d-flex align-items-center'>
                                    {!!option.logo && <img src={option.logo} style={{ width: 15, height: 15, marginRight: 8 }} />}
                                    <span>{option.label}</span>
                                </div>
                            }}
                        />
                    </div>
                    <div className='col-3'>
                        <Field
                            name={script_store?.name}
                            label={script_store?.label}
                            placeholder={script_store?.placeholder}
                            component={ReSelectVertical}
                            required={script_store.required}
                            style={{ marginBottom: 0 }}
                            isDisabled
                            customFeedbackLabel={' '}
                            options={[]}
                            formatOptionLabel={(option, labelMeta) => {
                                return <div className='d-flex align-items-center'>
                                    {!!option.logo && <img src={option.logo} style={{ width: 15, height: 15, marginRight: 8 }} />}
                                    <span>{option.label}</span>
                                </div>
                            }}
                        />
                    </div>
                    <div className='col-3 d-flex flex-column align-items-end'>
                        <label class="col-form-label" style={{ visibility: "hidden" }}>.</label>
                        {(!scripts?.check_disable_change_product_quantity_return && scripts.isEdit) &&
                            <div className='btn btn-secondary cursor-pointer' style={{ height: "fit-content" }}
                                onClick={() => {
                                    onRefetchProduct(values?.order_id, setValues, values, setFieldValue)
                                }}
                            >
                                {formatMessage({ defaultMessage: "Tải lại sản phẩm" })}
                            </div>}
                    </div>
                </div>
                {values?.sale_type == STORE_OFFLINE &&
                    <ProductTableOffline
                        variantsOrder={variantsOrder}
                        variantsGift={variantsGift}
                    />}
                {values?.sale_type == STORE_ONLINE &&
                    <ProductTableOnline
                        variantsOrder={variantsOrder}
                        variantsGift={variantsGift}
                    />
                }
            </CardBody>
        </Card>
    )
}

export default SectionInfoProductOrderReturned