import React, { memo, useMemo } from 'react';
import { Card, CardBody, CardHeader, InputVertical, TextArea } from '../../../../../_metronic/_partials/controls';
import { Field, useFormikContext } from 'formik';
import { useIntl } from 'react-intl';
import { ReSelectVertical } from '../../../../../_metronic/_partials/controls/forms/ReSelectVertical';
import { PRODUCT_TYPE_OPTIONS_WH_ROUTING, STATUS_TYPE } from '../../ProductsUIHelpers';

const WarehouseRoutingInfo = ({dataBrand, dataWarehouse}) => {
    const { formatMessage } = useIntl();
    const {values, setFieldValue} = useFormikContext()

    const warehouseOptions = useMemo(() => {
        if (dataWarehouse && dataWarehouse?.smeWarehouse?.data) {
            return dataWarehouse?.smeWarehouse?.data?.filter(wh=> wh?.id != values?.warehouseIdIn?.value && wh?.id != values?.warehouseIdOut?.value).map(item => ({
                label: item.name,
                value: item.id
            }))
        }
        return []
    }
    , [dataWarehouse, values])
    const brandOptions = useMemo(() => {
        if (dataBrand && dataBrand.sme_brands) {
            return dataBrand.sme_brands.map(item => ({
                label: item.name,
                value: item.id
            }))
        }
        return []
    }, [dataBrand])

    return (
        <Card>
            <CardHeader
                title={
                    <span>
                        {formatMessage({ defaultMessage: 'THÔNG TIN PHIẾU CHUYỂN KHO' })}</span>
                }
            />
            <CardBody className='px-15 py-5'>
                <div className='row d-flex justify-content-between'>
                    <div className={`col-md-5`}>
                        <Field
                            name="warehouseIdOut"
                            component={ReSelectVertical}
                            onChange={() => { }}
                            required
                            placeholder=""
                            label={formatMessage({ defaultMessage: 'Kho chuyển' })}
                            customFeedbackLabel={' '}
                            options={warehouseOptions}
                            isClearable={false}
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
                            options={warehouseOptions}
                            isClearable={false}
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
                            options={brandOptions}
                            isClearable={false}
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