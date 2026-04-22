import React, { memo, useMemo } from 'react';
import { Card, CardBody, CardHeader, CardHeaderToolbar, InputVertical, TextArea } from '../../../../../_metronic/_partials/controls';
import { useLocation, useParams } from "react-router-dom";
import { Field, useFormikContext } from 'formik';
import { ReSelectVertical } from '../../../../../_metronic/_partials/controls/forms/ReSelectVertical';
import { useIntl } from 'react-intl';
import DatePicker from 'rsuite/DatePicker';
import queryString from 'querystring'
import { useToasts } from 'react-toast-notifications';
import { PRODUCT_TYPE_OPTIONS, PROTOCOL_IN } from '../../WarehouseBillsUIHelper';
import dayjs from 'dayjs';

const POBillInfo = ({ dataBrand, dataWarehouse, PRODUCT_STATUS_TYPE, dataSupplier, setVariantsOrder }) => {
    const { formatMessage } = useIntl();
    const {values, setFieldValue} = useFormikContext()
    const params = queryString.parse(useLocation().search.slice(1, 100000));
    const {id} = useParams();
    const {addToast} = useToasts()

    return (
        <Card>
            <CardHeader title={formatMessage({ defaultMessage: 'THÔNG TIN PHIẾU ĐẶT HÀNG' })}>
                <CardHeaderToolbar>
                </CardHeaderToolbar>
            </CardHeader>
            <CardBody className='px-25 py-5"'>
                <div className='row d-flex justify-content-between'>
                    <div className={`col-md-5 d-flex flex-column`}>
                        <Field
                            name="warehouseId"
                            component={ReSelectVertical}
                            onChanged={() => {
                                setFieldValue('__changed__', true)
                                setVariantsOrder([])
                            }}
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
                            onChanged={() => {
                                setFieldValue('__changed__', true)
                            }}
                            placeholder=""
                            label={formatMessage({ defaultMessage: 'Hình thức nhập kho' })}
                            customFeedbackLabel={' '}
                            options={PROTOCOL_IN.filter(__ => __.value != 0 && __.value != 1)}
                            isClearable={false}
                        />
                        <Field
                            name="note"
                            component={TextArea}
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
                            onChanged={() => {
                                setFieldValue('__changed__', true)
                                setVariantsOrder([])
                            }}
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
                            onChanged={() => {
                                setFieldValue('__changed__', true)
                                setVariantsOrder([])
                            }}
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
                            onChanged={() => {
                                setFieldValue('__changed__', true)
                                setVariantsOrder([])
                            }}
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
                            <DatePicker onChange={date => {
                                    setFieldValue(`expectReceiveTime`, date? dayjs(date).startOf('hour').unix() : null)
                                }}
                                format={"dd/MM/yyyy HH:00"}
                                placeholder="Chọn thời gian nhận hàng dự kiến"
                                value={values[`expectReceiveTime`] ? new Date(values[`expectReceiveTime`]*1000): null}
                                className="w-100"
                            />
                        </div>
                    </div>
                    
                </div>
                
            </CardBody>
        </Card>
    )
};

export default memo(POBillInfo);