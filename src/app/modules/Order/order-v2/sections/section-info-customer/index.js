import { useFormikContext } from 'formik'
import React from 'react'
import { useIntl } from 'react-intl'
import { Card, CardBody } from '../../../../../../_metronic/_partials/controls'
import { customer_unit } from '../../scripts'
import CustomerUnit from './CustomerUnit'
import SearchUnit from './SearchUnit'

const SectionInfoCustomerV2 = ({ onSelectedCustomer, onClearCustomer, disableCustomerUnit = false, disableCustomerRecipientAddress = false, inReturned = false }) => {
    const { formatMessage } = useIntl()
    const { values } = useFormikContext()
    return (
        <Card>
            <CardBody>
                <h5>
                    {formatMessage({ defaultMessage: "Thông tin khách hàng" })}
                </h5>
                <div className='mt-4'>
                    {(!!values[customer_unit]) ?
                        <CustomerUnit
                            onClearCustomer={onClearCustomer}
                            disableCustomerUnit={disableCustomerUnit}
                            disableCustomerRecipientAddress={disableCustomerRecipientAddress}
                            inReturned={inReturned} /> :
                        <SearchUnit onSelectedCustomer={onSelectedCustomer} />}
                </div>
            </CardBody>
        </Card>
    )
}

export default SectionInfoCustomerV2