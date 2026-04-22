import { useFormikContext } from "formik";
import { pick } from 'lodash';
import React, { Fragment, memo, useState } from "react";
import { Accordion, useAccordionToggle } from 'react-bootstrap';
import { useIntl } from "react-intl";
import { useHistory } from 'react-router-dom';
import { useToasts } from "react-toast-notifications";
import { Card, CardBody, CardHeader } from "../../../../../_metronic/_partials/controls";
import InfoProduct from "./InfoProduct";
import dayjs from "dayjs";
import { useMutation } from "@apollo/client";
import mutate_createPurchaseOrder from "../../../../../graphql/mutate_createPurchaseOrder";
import queryString from 'querystring'
import LoadingDialog from "../../../FrameImage/LoadingDialog";
import mutate_updateStatusPurchaseOrder from "../../../../../graphql/mutate_updateStatusPurchaseOrder";
import AuthorizationWrapper from "../../../../../components/AuthorizationWrapper";

const SectionProduct = ({variantsOrder, setVariantsOrder}) => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const history = useHistory();
    const {validateForm, values, handleSubmit, setFieldValue} = useFormikContext()

    const [createPurchaseOrder, {loading: loadingCreatePurchaseOrder}] = useMutation(mutate_createPurchaseOrder,{
        awaitRefetchQueries: true,
        refetchQueries: ['sme_purchase_orders', 'sme_purchase_orders_aggregate', 'sme_purchase_order_items']
    })

    const [updateStatusPurchaseOrder, {loading: loadingUpdateStatusPurchaseOrder}] = useMutation(mutate_updateStatusPurchaseOrder, {
        awaitRefetchQueries: true,
        refetchQueries: ['sme_purchase_orders', "sme_purchase_orders_aggregate", 'sme_purchase_order_items']
    })
    return (
        <Fragment>
            <LoadingDialog show={loadingCreatePurchaseOrder || loadingUpdateStatusPurchaseOrder} />
            <Card className="mb-4" style={{ overflow: 'unset' }}>
                <CardHeader  title={formatMessage({defaultMessage: 'SẢN PHẨM ĐẶT HÀNG'})}></CardHeader>
                <CardBody className="px-4 py-4">
                    {/* {item.view} */}
                    <InfoProduct variantsOrder={variantsOrder} setVariantsOrder={setVariantsOrder}/>
                </CardBody>
            </Card>
            <div className='form-group d-flex justify-content-end mt-8 group-button-fixed-bottom pr-10' style={{ zIndex: 9 }}>
                <button
                    className="btn btn-secondary"
                    role="button"
                    type="submit"
                    style={{ width: 150 }}
                    onClick={() => {
                        history.push(`/products/po-bill/list?${queryString.stringify({
                            gt: dayjs().subtract(29, 'day').startOf('day').unix(),
                            lt: dayjs().endOf('day').unix(),
                        })}`)
                    }}
                >
                    {formatMessage({ defaultMessage: 'Huỷ bỏ' })}
                </button>
                <AuthorizationWrapper keys={['po_bill_actions']}>
                    <button
                        className="btn btn-primary ml-4"
                        type="submit"
                        style={{ width: 150 }}
                        onClick={async () => {
                            setFieldValue('__changed__', false)
                            const errors = await validateForm(values);
                            if (Object.values(errors).length > 0) {
                                handleSubmit();
                                addToast(formatMessage({ defaultMessage: 'Vui lòng nhập đầy đủ các trường thông tin đã được khoanh đỏ' }), { appearance: 'error' })
                                return;
                            }

                            if (variantsOrder?.length == 0) {
                                addToast(formatMessage({ defaultMessage: 'Vui lòng thêm ít nhất 1 hàng hóa' }), { appearance: 'error' })
                                return;
                            }

                            if(!values?.expectReceiveTime) {
                                addToast('Vui lòng chọn thời gian nhận dự kiến', {appearance: 'error'})
                                return;
                            }
            
                            const nowTimestamp = dayjs(new Date()).unix()
                            if(!!values?.expectReceiveTime && values?.expectReceiveTime <= nowTimestamp) {
                                addToast('Thời gian nhận dự kiến không hợp lệ', {appearance: 'error'})
                                return;
                            }
                            const {data} = await createPurchaseOrder({
                                variables: {
                                    data: {
                                        brandId: values?.brandId?.value,
                                        discountPrice: values?.promotion_seller_amount,
                                        estimateArrivalAt : new Date(values?.expectReceiveTime*1000),
                                        productStatusCode: values?.productStatusType?.value,
                                        protocol: values?.protocol?.value,
                                        supplierId: values?.supplier?.value,
                                        warehouseId: values?.warehouseId?.value,
                                        note: values?.note,
                                        items: variantsOrder?.map(variant => {
                                            return {
                                                price: `${values[`variant_${variant?.variant_id}_price`]}`,
                                                productId: variant?.product_id,
                                                quantityPlan: values[`variant_${variant?.variant_id}_quantity`],
                                                variantId: variant?.variant_id,
                                                discountPrice: `${values[`variant_${variant?.variant_id}_discount_price`] || 0}`,
                                                vat: values[`variant_${variant?.variant_id}_vat`] || 0,
                                                priority: values[`variant_${variant?.variant_id}_priority`] ? values[`variant_${variant?.variant_id}_priority`]?.value : null
                                            }
                                        })
                                    }
                                }
                            })
                            if (data?.createPurchaseOrder?.success) {
                                addToast(formatMessage({defaultMessage: 'Tạo phiếu đặt hàng thành công'}), {appearance: 'success'})
                                history.push(`/products/po-bill/${data?.createPurchaseOrder?.id}`)
                            } else {
                                addToast(data?.createPurchaseOrder?.message || formatMessage({defaultMessage: 'Tạo phiếu đặt hàng không thành công'}), {appearance: 'error'})
                            }

                        }}
                    >
                        {formatMessage({ defaultMessage: 'Lưu lại' })}
                    </button>
                </AuthorizationWrapper>
                <AuthorizationWrapper keys={['po_bill_approve']}>
                    <button
                        className="btn btn-primary ml-4"
                        type="submit"
                        style={{ width: 150 }}
                        onClick={async () => {
                            setFieldValue('__changed__', false)

                            const errors = await validateForm(values);
                            if (Object.values(errors).length > 0) {
                                handleSubmit();
                                addToast(formatMessage({ defaultMessage: 'Vui lòng nhập đầy đủ các trường thông tin đã được khoanh đỏ' }), { appearance: 'error' })
                                return;
                            }

                            if (variantsOrder?.length == 0) {
                                addToast(formatMessage({ defaultMessage: 'Vui lòng thêm ít nhất 1 hàng hóa' }), { appearance: 'error' })
                                return;
                            }

                            if(!values?.expectReceiveTime) {
                                addToast('Vui lòng chọn thời gian nhận dự kiến', {appearance: 'error'})
                                return;
                            }
            
                            const nowTimestamp = dayjs(new Date()).unix()
                            if(!!values?.expectReceiveTime && values?.expectReceiveTime <= nowTimestamp) {
                                addToast('Thời gian nhận dự kiến không hợp lệ', {appearance: 'error'})
                                return;
                            }
                            const {data} = await createPurchaseOrder({
                                variables: {
                                    data: {
                                        brandId: values?.brandId?.value,
                                        discountPrice: values?.promotion_seller_amount,
                                        estimateArrivalAt : new Date(values?.expectReceiveTime*1000),
                                        productStatusCode: values?.productStatusType?.value,
                                        protocol: values?.protocol?.value,
                                        supplierId: values?.supplier?.value,
                                        warehouseId: values?.warehouseId?.value,
                                        note: values?.note,
                                        items: variantsOrder?.map(variant => {
                                            return {
                                                price: `${values[`variant_${variant?.variant_id}_price`]}`,
                                                productId: variant?.product_id,
                                                quantityPlan: values[`variant_${variant?.variant_id}_quantity`],
                                                variantId: variant?.variant_id,
                                                discountPrice: `${values[`variant_${variant?.variant_id}_discount_price`] || 0}`,
                                                vat: values[`variant_${variant?.variant_id}_vat`] || 0,
                                                priority: values[`variant_${variant?.variant_id}_priority`] ? values[`variant_${variant?.variant_id}_priority`]?.value : null
                                            }
                                        })
                                    }
                                }
                            })
                            if (data?.createPurchaseOrder?.success) {
                                let {data: dataApproved} = await updateStatusPurchaseOrder({
                                    variables: {
                                        id: data?.createPurchaseOrder?.id,
                                        status: 'approved'
                                    }
                                })
                                if(dataApproved?.updateStatusPurchaseOrder?.success) {
                                    addToast(formatMessage({defaultMessage: 'Duyệt phiếu đặt hàng thành công'}), {appearance: 'success'})
                                } else {
                                    addToast(formatMessage({defaultMessage: 'Tạo phiếu đặt hàng thành công'}), {appearance: 'success'})
                                    addToast(formatMessage({defaultMessage: 'Duyệt phiếu đặt hàng không thành công'}), {appearance: 'error'})
                                }
                                setTimeout(() => {
                                    history.push(`/products/po-bill/${data?.createPurchaseOrder?.id}`)
                                }, 50)
                                
                            } else {
                                addToast(data?.createPurchaseOrder?.message || formatMessage({defaultMessage: 'Tạo phiếu đặt hàng không thành công'}), {appearance: 'error'})
                            }

                        }}
                    >
                        {formatMessage({ defaultMessage: 'Duyệt phiếu' })}
                    </button>
                </AuthorizationWrapper>
            </div>
        </Fragment>
    )
};

export default memo(SectionProduct);