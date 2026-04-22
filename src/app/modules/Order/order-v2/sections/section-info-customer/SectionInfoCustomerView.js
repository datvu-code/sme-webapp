import React from 'react'
import { useIntl } from 'react-intl'
import { Card, CardBody } from '../../../../../../_metronic/_partials/controls'
import CustomerUnitView from './CustomerUnitView'

const SectionInfoCustomerView = () => {
    const { formatMessage } = useIntl()

    return (
        <Card>
            <CardBody>
                <h5>
                    {formatMessage({ defaultMessage: "Thông tin khách hàng" })}
                </h5>
                <div className='mt-4'>
                        <CustomerUnitView/>
                </div>
            </CardBody>
        </Card>
    )
}

export default SectionInfoCustomerView