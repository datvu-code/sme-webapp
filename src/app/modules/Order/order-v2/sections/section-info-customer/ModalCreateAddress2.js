import { useFormikContext } from 'formik'
import React, { useState } from 'react'
import { Modal } from 'react-bootstrap'
import { useIntl } from 'react-intl'
import { CloseIcon } from '../../Icon'
import useOrderV2 from '../../useOrderV2'
import DetailAddress2 from './DetailAddress2'
import { customer_unit } from '../../scripts'

const ModalCreateAddress2 = ({ show, handleClose, customerId, createAddressSuccess }) => {
    const { formatMessage } = useIntl()
    const [districts, setDistricts] = useState({})
    const [provinces, setProvinces] = useState([])
    const { setFieldValue, values } = useFormikContext()
    const { listInfoDetails } = useOrderV2()
    const { clearLogistic } = useOrderV2()
    return <Modal show={!!show} size="lg" centered>
        <Modal.Header className='justify-content-between'>
            <Modal.Title>{formatMessage({ defaultMessage: "Thêm địa chỉ" })}</Modal.Title>
            <div className='d-flex align-items-center cursor-pointer' onClick={() => { handleClose() }}><CloseIcon /></div>
        </Modal.Header>
        <Modal.Body className='py-0'>
            <DetailAddress2
                detail={null}
                listInfoDetails={listInfoDetails}
                provinces={provinces}
                districts={districts}
                setProvinces={setProvinces}
                setDistricts={setDistricts}
                onCancel={(update) => {
                    if (!update) {
                        handleClose()
                    }
                    else {
                        setFieldValue(update.key, update.value)
                        setFieldValue("customer_address_changed", true)
                        clearLogistic(setFieldValue, values)
                        const _customer = values[customer_unit];
                        const crmCustomerRecipientAddress = (_customer?.crmCustomerRecipientAddress || []).filter(addr => addr?.id != update?.value?.id);
                        crmCustomerRecipientAddress.unshift(update?.value)
                        setFieldValue(customer_unit, { ..._customer, crmCustomerRecipientAddress })
                        createAddressSuccess()
                    }
                }}
                customerId={customerId}
            />
        </Modal.Body>
    </Modal>
}

export default ModalCreateAddress2