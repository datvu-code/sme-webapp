import React, { Fragment, memo, useState } from "react";
import { useIntl } from "react-intl";
import { useHistory, useLocation } from 'react-router-dom';
import { useToasts } from "react-toast-notifications";
import { Card, CardBody, CardHeader } from "../../../../../_metronic/_partials/controls";
import InfoProduct from "./InfoProduct";
import dayjs from "dayjs";
import queryString from 'querystring'
import { useFormikContext } from "formik";
import { useMutation } from "@apollo/client";
import mutate_updateStatusPurchaseOrder from "../../../../../graphql/mutate_updateStatusPurchaseOrder";
import LoadingDialog from "../../../FrameImage/LoadingDialog";
import ModalConfirm from "../../components/ModalConfirm";
import AuthorizationWrapper from "../../../../../components/AuthorizationWrapper";

const SectionProduct = ({variantsOrder, setVariantsOrder, data}) => {
    const { formatMessage } = useIntl();
    const history = useHistory();
    const {values} = useFormikContext();
    const {addToast} = useToasts()
    const [showConfirm, setShowConfirm] = useState(false)
    const [updateStatusPurchaseOrder, {loading: loadingUpdateStatusPurchaseOrder}] = useMutation(mutate_updateStatusPurchaseOrder, {
        awaitRefetchQueries: true,
        refetchQueries: ['sme_purchase_orders', "sme_purchase_orders_aggregate", 'sme_purchase_orders_by_pk']
    })
    return (
        <Fragment>
            {!!showConfirm && <ModalConfirm
                show={showConfirm}
                onHide={() => {setShowConfirm(false)}}
                title={formatMessage({ defaultMessage: 'Hệ thống sẽ thực hiện hủy phiếu đặt hàng và đồng thời hủy luôn phiếu chờ nhập, bạn có đồng ý tiếp tục?' })}
                onConfirm={async() => {
                    let {data} = await updateStatusPurchaseOrder({
                        variables: {
                            id: values?.id,
                            status: 'canceled'
                        }
                    })
                    if(data?.updateStatusPurchaseOrder?.success) {
                        addToast(formatMessage({defaultMessage: 'Hủy phiếu đặt hàng thành công'}), {appearance: 'success'})
                    } else {
                        addToast(data?.updateStatusPurchaseOrder?.message || formatMessage({defaultMessage: 'Hủy phiếu đặt hàng không thành công'}), {appearance: 'error'})
                    }
                    setShowConfirm(false)
                }}
            />}
            <LoadingDialog show={loadingUpdateStatusPurchaseOrder} />
            <Card className="mb-4" style={{ overflow: 'unset' }}>
                <CardHeader  title={formatMessage({defaultMessage: 'SẢN PHẨM ĐẶT HÀNG'})}></CardHeader>
                <CardBody className="px-4 py-4">
                    <InfoProduct variantsOrder={variantsOrder} setVariantsOrder={setVariantsOrder} data={data}/>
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
                            lt: dayjs()?.endOf('day').unix(),
                        })}`)
                    }}
                >
                    {formatMessage({ defaultMessage: 'Quay lại' })}
                </button>
                {values?.status == 'pending' && 
                <AuthorizationWrapper keys={['po_bill_approve']}>
                    <button
                        className="btn btn-primary ml-4"
                        type="submit"
                        style={{ width: 150 }}
                        onClick={async (e) => {
                            e.preventDefault()
                            let {data} = await updateStatusPurchaseOrder({
                                variables: {
                                    id: values?.id,
                                    status: 'approved'
                                }
                            })
                            if(data?.updateStatusPurchaseOrder?.success) {
                                addToast(formatMessage({defaultMessage: 'Duyệt phiếu đặt hàng thành công'}), {appearance: 'success'})
                            } else {
                                addToast(data?.updateStatusPurchaseOrder?.message || formatMessage({defaultMessage: 'Duyệt phiếu đặt hàng không thành công'}), {appearance: 'error'})
                            }
                        }}
                    >
                        {formatMessage({ defaultMessage: 'Duyệt phiếu' })}
                    </button>
                </AuthorizationWrapper>}
                {values?.status == 'approved' &&                 
                <AuthorizationWrapper keys={['po_bill_actions']}>
                    <button
                        className="btn btn-primary ml-4"
                        type="submit"
                        style={{ width: 150 }}
                        onClick={async (e) => {
                            e.preventDefault()
                            setShowConfirm(true)
                        }}
                    >
                        {formatMessage({ defaultMessage: 'Hủy phiếu' })}
                    </button>
                </AuthorizationWrapper>}
            </div>
        </Fragment>
    )
};

export default memo(SectionProduct);