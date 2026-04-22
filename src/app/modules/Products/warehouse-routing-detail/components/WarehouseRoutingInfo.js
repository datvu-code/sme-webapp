import React, { memo, useMemo } from 'react';
import { Card, CardBody, CardHeader, InputVertical, TextArea } from '../../../../../_metronic/_partials/controls';
import { Field, useFormikContext } from 'formik';
import { useIntl } from 'react-intl';
import { ReSelectVertical } from '../../../../../_metronic/_partials/controls/forms/ReSelectVertical';
import { PRODUCT_TYPE_OPTIONS_WH_ROUTING, STATUS_TYPE } from '../../ProductsUIHelpers';

const WarehouseRoutingInfo = ({status}) => {
    const { formatMessage } = useIntl();

    const [statusTitle, statusColor] = useMemo(() => {
        let title = formatMessage({ defaultMessage: 'Đã hủy' })
        if (status == 'completed') {
            title = formatMessage({ defaultMessage: 'Hoàn thành' })
        } else if (status == 'pending') {
            title = formatMessage({ defaultMessage: 'Chờ duyệt' })
        } else if (status == 'approved') {
            title = formatMessage({ defaultMessage: 'Chờ chuyển' })
        } else if (status == 'transferring') {
            title = formatMessage({ defaultMessage: 'Đang chuyển' })
        }
        return [
            title,
            status == 'new' || status == 'canceled' ? '#888484' : '#ff5629',
        ]
    }, [status]);
    return (
        <Card>
            <CardHeader
                title={
                    <span>
                        {formatMessage({ defaultMessage: 'THÔNG TIN PHIẾU CHUYỂN KHO' })}
                        &ensp;&ensp;<span style={{ color: statusColor, fontWeight: 'bold', fontSize: 10 }}>{statusTitle}</span></span>
                        
                }
            />
            <CardBody className='px-15 py-5'>
                <div className='row d-flex justify-content-between'>
                    <div className={`col-md-5`} >
                        <Field
                            name="code"
                            component={InputVertical}
                            placeholder=""
                            disabled={true}
                            onChange={() => { }}
                            label={formatMessage({ defaultMessage: 'Mã phiếu chuyển kho' })}
                            customFeedbackLabel={' '}
                        />
                    </div>
                    <div className={`col-md-5`}>
                        <Field
                            name="productType"
                            component={ReSelectVertical}
                            onChange={() => { }}
                            required
                            placeholder=""
                            label={formatMessage({ defaultMessage: 'Loại sản phẩm' })}
                            customFeedbackLabel={' '}
                            options={PRODUCT_TYPE_OPTIONS_WH_ROUTING}
                            isClearable={false}
                            isDisabled={true}
                        />
                    </div>
                    <div className={`col-md-5`}>
                        <Field
                            name="warehouseIdOut"
                            component={ReSelectVertical}
                            onChange={() => { }}
                            required
                            placeholder=""
                            label={formatMessage({ defaultMessage: 'Kho chuyển' })}
                            customFeedbackLabel={' '}
                            options={[]}
                            isClearable={false}
                            isDisabled={true}
                        />
                    </div>
                    <div className={`col-md-5`}>
                        <Field
                            name="statusType"
                            component={ReSelectVertical}
                            onChange={() => { }}
                            required
                            placeholder=""
                            label={formatMessage({ defaultMessage: 'Trạng thái hàng hoá' })}
                            customFeedbackLabel={' '}
                            options={STATUS_TYPE}
                            isClearable={false}
                            isDisabled={true}
                        />
                    </div>
                    <div className={`col-md-5`}>
                        <Field
                            name="warehouseIdIn"
                            component={ReSelectVertical}
                            onChange={() => { }}
                            required
                            placeholder=""
                            label={formatMessage({ defaultMessage: 'Kho nhận' })}
                            customFeedbackLabel={' '}
                            options={[]}
                            isClearable={false}
                            isDisabled={true}
                        />
                    </div>
                    <div className={`col-md-5`}>
                        <Field
                            name="brandId"
                            component={ReSelectVertical}
                            onChange={() => { }}
                            required
                            placeholder=""
                            label={formatMessage({ defaultMessage: 'Nhãn hàng' })}
                            customFeedbackLabel={' '}
                            options={[]}
                            isClearable={false}
                            isDisabled={true}
                        />
                    </div>
                    <div className={`col-md-5`} >
                        <Field
                            name="note"
                            component={TextArea}
                            placeholder={formatMessage({ defaultMessage: 'Nhập nội dung' })}
                            label={formatMessage({ defaultMessage: 'Nội dung chuyển kho' })}
                            required={false}
                            customFeedbackLabel={' '}
                            disabled={true}
                            cols={['col-12', 'col-12']}
                            countChar
                            rows={4}
                            maxChar={'255'}
                        />
                    </div>
                </div>
            </CardBody>
        </Card >
    )
};

export default memo(WarehouseRoutingInfo);