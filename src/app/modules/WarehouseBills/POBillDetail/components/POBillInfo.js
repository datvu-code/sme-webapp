import React, { memo, useMemo } from 'react';
import { Card, CardBody, CardHeader, CardHeaderToolbar, InputVertical, TextArea } from '../../../../../_metronic/_partials/controls';
import { Field, useFormikContext } from 'formik';
import { ReSelectVertical } from '../../../../../_metronic/_partials/controls/forms/ReSelectVertical';
import { useIntl } from 'react-intl';
import DatePicker from 'rsuite/DatePicker';
import { PROTOCOL_IN } from '../../WarehouseBillsUIHelper';
import {useHistory} from 'react-router-dom'

const POBillInfo = ({ dataBrand, dataWarehouse, PRODUCT_STATUS_TYPE, dataSupplier }) => {
    const { formatMessage } = useIntl();
    const {values} = useFormikContext()
    const history = useHistory()
    const [statusTitle, statusColor] = useMemo(() => {
            let title = formatMessage({ defaultMessage: 'Đã hủy' })
            if (values?.status == 'completed') {
                title = formatMessage({ defaultMessage: 'Hoàn thành' })
            } else if (values?.status == 'pending') {
                title = formatMessage({ defaultMessage: 'Chờ duyệt' })
            } else if (values?.status == 'approved') {
                title = formatMessage({ defaultMessage: 'Đã duyệt' })
            }
            return [
                title,
                values?.status == 'pending' ||values?.status == 'canceled' || values?.status == 'approved' ? '#888484' : '#ff5629',
            ]
        }, [values?.status]);
    return (
        <Card>
            <CardHeader title={<span>{formatMessage({ defaultMessage: 'THÔNG TIN PHIẾU ĐẶT HÀNG' })}
                &ensp;&ensp;<span style={{ color: statusColor, fontWeight: 'bold', fontSize: 10 }}>{statusTitle}</span>
            </span>}>
                <CardHeaderToolbar>
                </CardHeaderToolbar>
            </CardHeader>
            <CardBody className='px-25 py-5"'>
                <div className='row d-flex justify-content-between'>
                    <div className={`col-md-5 d-flex flex-column`}>
                        <Field
                            name="code"
                            component={InputVertical}
                            disabled={true}
                            required
                            placeholder=""
                            label={formatMessage({ defaultMessage: 'Mã phiếu đặt hàng' })}
                            customFeedbackLabel={' '}
                        />
                        <Field
                            name="warehouseId"
                            component={ReSelectVertical}
                            isDisabled={true}
                            required
                            placeholder=""
                            label={formatMessage({ defaultMessage: 'Kho' })}
                            customFeedbackLabel={' '}
                            options={dataWarehouse?.smeWarehouse?.data?.map(__ => {
                                return {
                                    label: __.name,
                                    value: __.id
                                }
                            })}
                            isClearable={false}
                        />
                        <Field
                            name="protocol"
                            required
                            component={ReSelectVertical}
                            isDisabled={true}
                            placeholder=""
                            label={formatMessage({ defaultMessage: 'Hình thức nhập kho' })}
                            customFeedbackLabel={' '}
                            options={PROTOCOL_IN.filter(__ => __.value != 0 && __.value != 1)}
                            isClearable={false}
                        />
                        <Field
                            name="note"
                            component={TextArea}
                            disabled={true}
                            placeholder={formatMessage({ defaultMessage: 'Nhập ghi chú' })}
                            label={formatMessage({ defaultMessage: 'Ghi chú' })}
                            required={false}
                            customFeedbackLabel={' '}
                            cols={['col-3', 'col-12']}
                            countChar
                            rows={4}
                            maxChar={'255'}
                        />
                        
                    </div>
                    <div className={`col-md-5`} >
                        <Field
                            name="productStatusType"
                            component={ReSelectVertical}
                            isDisabled={true}
                            required
                            placeholder=""
                            label={formatMessage({ defaultMessage: 'Trạng thái hàng hóa' })}
                            customFeedbackLabel={' '}
                            options={PRODUCT_STATUS_TYPE}
                            isClearable={false}
                        />
                        <Field
                            name="brandId"
                            component={ReSelectVertical}
                            isDisabled={true}
                            required
                            placeholder=""
                            label={formatMessage({ defaultMessage: 'Nhãn hàng' })}
                            customFeedbackLabel={' '}
                            options={dataBrand?.sme_brands?.map(__ => {
                                return {
                                    label: __.name,
                                    value: __.id
                                }
                            })}
                            isClearable={false}
                        />
                        <Field
                            name="supplier"
                            component={ReSelectVertical}
                            isDisabled={true}
                            required
                            placeholder=""
                            label={formatMessage({ defaultMessage: 'Nhà cung cấp' })}
                            customFeedbackLabel={' '}
                            options={dataSupplier?.sme_suppliers?.map(__ => {
                                return {
                                    label: __.name,
                                    value: __.id
                                }
                            })}
                            isClearable={false}
                        />
                        <div>
                            <p className="mb-4">Thời gian nhận hàng dự kiến<span className="text-danger ml-2">*</span></p>
                            <DatePicker
                                disabled={true}
                                format={"dd/MM/yyyy HH:00"}
                                placeholder="Chọn thời gian nhận hàng dự kiến"
                                value={values[`expectReceiveTime`] ? values[`expectReceiveTime`]: null}
                                className="w-100"
                            />
                        </div>
                    </div>
                    
                </div>
                {['approved', 'completed', 'canceled'].includes(values?.status) &&<div className='row'>
                    <span>{formatMessage({defaultMessage: 'Phiếu nhập kho liên kết:'})}</span>
                    {values?.linkWhBill?.length && values?.linkWhBill?.map((bill, index) => {
                        return <span className='text-primary cursor-pointer ml-2' onClick={() => {
                            history.push(`/products/warehouse-bill/in/${bill?.id}`)
                        }}>{bill?.code}{index != values?.linkWhBill?.length - 1 ? ',' : ''}</span>
                    })
                    }
                </div>}
            </CardBody>
        </Card>
    )
};

export default memo(POBillInfo);