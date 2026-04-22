import React, { memo, useMemo } from 'react';
import { Card, CardBody, CardHeader, InputVertical, TextArea } from '../../../../_metronic/_partials/controls';
import { useLocation, useParams } from "react-router-dom";
import { Field, useFormikContext } from 'formik';
import { ReSelectVertical } from '../../../../_metronic/_partials/controls/forms/ReSelectVertical';
import { useIntl } from 'react-intl';
import DatePicker from 'rsuite/DatePicker';
import mutate_userPushWarehouseBillFulfillment from '../../../../graphql/mutate_userPushWarehouseBillFulfillment';
import queryString from 'querystring'
import { useMutation } from '@apollo/client';
import LoadingDialog from '../../FrameImage/LoadingDialog';
import { useToasts } from 'react-toast-notifications';
import AuthorizationWrapper from '../../../../components/AuthorizationWrapper';

const WarehouseBillInfo = ({ type, status, order_code, order_id, isKiotViet = false, dataKiotViet }) => {
    const { formatMessage } = useIntl();
    const {values} = useFormikContext()
    const params = queryString.parse(useLocation().search.slice(1, 100000));
    const {id} = useParams();
    const {addToast} = useToasts()
    const [userPushWarehouseBillFulfillment, {loading: loadingUserPushWarehouseBillFulfillment}] = useMutation(mutate_userPushWarehouseBillFulfillment, {
        awaitRefetchQueries: true,
        refetchQueries: ['userGetByPkWarehouseBillSyncFulfillment', 'warehouse_bills_by_pk']
    })

    const [statusTitle, statusColor] = useMemo(() => {
        let title = formatMessage({ defaultMessage: 'Đã hủy' })
        if (status == 'complete') {
            title = type == 'in' ? formatMessage({ defaultMessage: 'Đã nhập' }) : formatMessage({ defaultMessage: 'Đã duyệt' })
        } else if (status == 'new') {
            title = formatMessage({ defaultMessage: 'Chờ duyệt' })
        } else if (status == 'waiting') {
            title = formatMessage({ defaultMessage: 'Chờ nhập' })
        } else if (status == 'end') {
            title = formatMessage({ defaultMessage: 'Hoàn thành' })
        }
        return [
            title,
            status == 'new' ||status == 'cancel' || status == 'waiting' ? '#888484' : '#ff5629',
        ]
    }, [status]);

    return (
        <Card>
            <LoadingDialog show={loadingUserPushWarehouseBillFulfillment} />
            <CardHeader
                title={
                    <span>
                        {type == 'in'
                            ? formatMessage({ defaultMessage: 'THÔNG TIN PHIẾU NHẬP KHO' })
                            : formatMessage({ defaultMessage: 'THÔNG TIN PHIẾU XUẤT KHO' })}
                        &ensp;&ensp;<span style={{ color: statusColor, fontWeight: 'bold', fontSize: 10 }}>{statusTitle}</span></span>
                }
            />
            <CardBody className='px-15 py-5'>
                <div className='row d-flex justify-content-between'>
                    <div className={`col-md-5`}>
                        <Field
                            name="warehouseId"
                            component={ReSelectVertical}
                            onChange={() => { }}
                            required
                            isDisabled={true}
                            placeholder=""
                            label={formatMessage({ defaultMessage: 'Kho' })}
                            customFeedbackLabel={' '}
                            options={[]}
                        />
                    </div>
                    <div className={`col-md-5`} >
                        <Field
                            name="code"
                            component={InputVertical}
                            placeholder=""
                            disabled={true}
                            onChange={() => { }}
                            label={type == 'in' ? formatMessage({ defaultMessage: 'Mã phiếu nhập kho' }) : formatMessage({ defaultMessage: 'Mã phiếu xuất kho' })}
                            customFeedbackLabel={' '}
                        />
                    </div>
                    <div className={`col-md-5`} >
                        <Field
                            name="protocol"
                            required
                            component={ReSelectVertical}
                            onChange={() => { }}
                            placeholder=""
                            label={type == 'in' ? formatMessage({ defaultMessage: 'Hình thức nhập kho' }) : formatMessage({ defaultMessage: 'Hình thức xuất kho' })}
                            customFeedbackLabel={' '}
                            isDisabled={true}
                            options={[]}
                            isClearable={false}
                        />
                        {order_code && (
                            <div className='mt-4'>
                                <span>{formatMessage({ defaultMessage: 'Mã đơn hàng' })}</span>: <a href={`/orders/${order_id}`} style={{ textDecoration: 'underline' }}>{order_code}</a>
                            </div>
                        )}
                    </div>
                    <div className={`col-md-5`}>
                        <Field
                            name="productType"
                            component={ReSelectVertical}
                            onChange={() => { }}
                            required
                            isDisabled={true}
                            placeholder=""
                            label={formatMessage({ defaultMessage: 'Loại sản phẩm' })}
                            customFeedbackLabel={' '}
                            options={[]}
                        />
                    </div>
                    <div className={`col-md-5`}>
                        <Field
                            name="statusType"
                            component={ReSelectVertical}
                            onChange={() => { }}
                            required
                            isDisabled={true}
                            placeholder=""
                            label={formatMessage({ defaultMessage: 'Loại trạng thái' })}
                            customFeedbackLabel={' '}
                            options={[]}
                        />
                    </div>
                    
                    <div className={`col-md-5`}>
                        <Field
                            name="brandId"
                            component={ReSelectVertical}
                            onChange={() => { }}
                            required
                            isDisabled={true}
                            placeholder=""
                            label={formatMessage({ defaultMessage: 'Nhãn hàng' })}
                            customFeedbackLabel={' '}
                            options={[]}
                        />
                    </div>
                    {type == 'in' && <div className={`col-md-5`} >
                        <p>Thời gian nhận hàng dự kiến</p>
                        <DatePicker 
                            format={"dd/MM/yyyy HH:00"}
                            placeholder="Chọn thời gian nhận hàng dự kiến"
                            value={values[`expectReceiveTime`] ? new Date(values[`expectReceiveTime`]*1000): null}
                            className="w-100"
                            disabled={true}
                        />
                    </div>}
                    <div className={`col-md-5`} >
                        <Field
                            name="note"
                            component={TextArea}
                            placeholder={formatMessage({ defaultMessage: 'Nhập ghi chú' })}
                            label={formatMessage({ defaultMessage: 'Ghi chú' })}
                            required={false}
                            disabled={true}
                            customFeedbackLabel={' '}
                            cols={['col-3', 'col-12']}
                            countChar
                            rows={4}
                            maxChar={'255'}
                        />
                    </div>
                    {isKiotViet && <div className={`col-md-5`} >
                        <p>
                            <span className='mr-2'>{formatMessage({defaultMessage: 'Trạng thái:'})}</span>
                            <span>{dataKiotViet?.sync_status == 2 ? 'Đẩy đơn sang KiotViet lỗi' : (dataKiotViet?.sync_status == 1 ? "Đã đẩy đơn sang KiotViet" : 'Chưa đẩy đơn sang KiotViet')}</span>
                        </p>
                        <p className='text-primary mb-4'>
                            <span className='mr-2'>{formatMessage({defaultMessage: 'Kho:'})}</span>
                            <span>{`Chuyển từ kho ${dataKiotViet?.from_branch || '--'} sang kho ${dataKiotViet?.to_branch || '--'}`}</span>
                        </p>
                        {dataKiotViet?.sync_status == 2 && <span className='text-warning mb-4'>Lỗi: {dataKiotViet?.sync_error_msg}</span>}
                        <AuthorizationWrapper keys={['warehouse_bill_action_kiotviet']}>
                            {dataKiotViet?.sync_status != 1 && <div className='d-flex justify-content-end'>
                                <button
                                    className="btn btn-primary mr-2"
                                    style={{ width: 150 }}
                                    onClick={async (e) => {
                                        e.preventDefault();
                                        let {data} = await userPushWarehouseBillFulfillment({
                                            variables: {
                                                userPushWarehouseBillFulfillmentInput: {
                                                    providerConnectedId: +params?.provider_connected_id,
                                                    warehouseBillIds: [+id]
                                                }
                                            }
                                        })
                                        if (data?.userPushWarehouseBillFulfillment?.success && !data?.userPushWarehouseBillFulfillment?.errors?.length) {
                                            addToast(formatMessage({defaultMessage: 'Đẩy đơn thành công'}), {appearance: 'success'})
                                        } else {
                                            addToast(data?.userPushWarehouseBillFulfillment?.message ||data?.userPushWarehouseBillFulfillment?.errors?.[0]?.message || formatMessage({defaultMessage: 'Đẩy đơn thất bại'}), {appearance: 'error'})
                                        }
                                    }}
                                >
                                    {dataKiotViet?.sync_status == 2 ? formatMessage({ defaultMessage: 'Đẩy lại đơn' }) :formatMessage({ defaultMessage: 'Đẩy đơn' })}
                                </button>
                            </div>}
                        </AuthorizationWrapper>
                    </div>}
                </div>
            </CardBody>
        </Card >
    )
};

export default memo(WarehouseBillInfo);