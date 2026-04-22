import React, { Fragment } from 'react'
import { Card, CardBody, CardHeader, InputVertical } from '../../../../_metronic/_partials/controls'
import { useIntl } from 'react-intl';
import LabelField from './LabelField';
import { Field } from 'formik';

const ProgramConditions = ({ values, isViewOnly }) => {

    const { formatMessage } = useIntl();

    return <Card>
        <CardHeader title={formatMessage({ defaultMessage: 'Điều kiện đơn hàng' })} />
        <CardBody>
            <div className='d-flex flex-column' style={{ gap: '16px' }}>
                <div>
                    <div className="my-2">
                        <LabelField>
                            {formatMessage({ defaultMessage: 'Giá trị đơn hàng tối thiểu' })}
                        </LabelField>
                    </div>
                    <div style={{ maxWidth: '423px' }}>
                        <Field
                            name="minimumValue"
                            component={InputVertical}
                            placeholder={formatMessage({ defaultMessage: 'VD: 100.000' })}
                            tooltip="Nếu không có giá trị thì mặc định sẽ là 0"
                            disabled={isViewOnly}
                            addOnRight="VND"
                            type="number"
                            style={{ background: 'transparent' }}
                        />
                    </div>
                </div>

                <div>
                    <div className="my-2">
                        <LabelField>
                            {formatMessage({ defaultMessage: 'Giá trị quy đổi tối đa so với giá trị đơn hàng' })}
                        </LabelField>
                    </div>
                    <div style={{ maxWidth: '423px' }}>
                        <Field
                            name="exchangePercentage"
                            component={InputVertical}
                            placeholder={formatMessage({ defaultMessage: 'VD: 50' })}
                            disabled={isViewOnly}
                            addOnRight="%"
                            type="number"
                            style={{ background: 'transparent' }}
                        />
                    </div>
                </div>
            </div>
        </CardBody>
    </Card>
}

export default ProgramConditions
