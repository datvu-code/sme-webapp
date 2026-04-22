import { useFormikContext } from 'formik'
import React, { useMemo, useState } from 'react'
import { Modal } from 'react-bootstrap'
import { useIntl } from 'react-intl'
import { CloseIcon, EditIcon } from '../../Icon'
import useOrderV2 from '../../useOrderV2'
import DetailAddress2, { DEFAULT_HEIGHT } from './DetailAddress2'
import { customer_unit, customer_recipient_address } from '../../scripts'

const ModalAddressUnit2 = ({ show, handleClose, crmRecipientAddress, onCreateAddress, addressId }) => {
    const { formatMessage } = useIntl()
    const [edit, setEdit] = useState(null)
    const [districts, setDistricts] = useState({})
    const [provinces, setProvinces] = useState([])
    const { setFieldValue, values } = useFormikContext()
    const { listInfoDetails, clearLogistic } = useOrderV2()
    const listAddress = useMemo(() => {
        const addressSelected = crmRecipientAddress?.find(a => a?.id == addressId);
        if (!!addressSelected) return [addressSelected, ...crmRecipientAddress?.filter(_ => _?.id != addressId)];
        return crmRecipientAddress
    }, [crmRecipientAddress, addressId])

    return <Modal show={!!show} size="lg" centered>
        <Modal.Header className='justify-content-between'>
            <Modal.Title>{formatMessage({ defaultMessage: "Thay đổi địa chỉ" })}</Modal.Title>
            <div className='d-flex align-items-center cursor-pointer' onClick={() => { handleClose() }}><CloseIcon /></div>
        </Modal.Header>
        <Modal.Body className='py-0'>
            {!listAddress?.length ? <div className='p-4' style={{ textAlign: "center" }}>{formatMessage({ defaultMessage: 'Chưa có địa chỉ' })}</div> :
                listAddress.map((addr, index) => (
                    <div key={index}
                        style={{ border: addressId == addr?.id ? "1px solid #ff5629" : '1px solid #ddd', borderRadius: "8px" }}
                        className='mt-4'
                    >
                        <div className='d-flex align-items-center justify-content-between py-5 px-7'>
                            <div
                                className=' cursor-pointer'
                                onClick={() => {
                                    handleClose()
                                    setFieldValue(customer_recipient_address, {
                                        address: addr?.address,
                                        district_code: addr?.district_code,
                                        name: addr?.name,
                                        phone: addr?.phone,
                                        province_code: addr?.province_code,
                                        ward_code: addr?.ward_code,
                                        id: addr?.id,
                                        sc_recipient_address_id: addr?.sc_recipient_address_id,
                                        is_new: addr?.is_new
                                    });
                                    setFieldValue("customer_address_changed", true)
                                    clearLogistic(setFieldValue, values)
                                }}
                                style={{ flex: 1 }}
                            >
                                <div>
                                    <strong className=' line-clamp-single' style={{ maxWidth: 400 }}>{addr?.name}</strong>
                                </div>
                                <div className=" line-clamp-single " style={{ marginTop: 4 }}>
                                    {addr?.phone}
                                </div>
                                <div className=" line-clamp-single " style={{ marginTop: 4 }}>
                                    {addr?.address}
                                </div>
                            </div>
                            <div className='p-3 d-flex cursor-pointer' style={{ flex: "none" }} onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation()
                                setEdit(addr)
                            }}>
                                <EditIcon />
                            </div>
                        </div>
                        <div className='' style={{ height: edit?.id == addr?.id ? Math.ceil(listInfoDetails.length / 2) * DEFAULT_HEIGHT + 130 : 0, transition: "0.2s height" }}>
                            {edit?.id == addr?.id &&
                                <DetailAddress2
                                    detail={edit}
                                    listInfoDetails={listInfoDetails}
                                    provinces={provinces}
                                    districts={districts}
                                    setProvinces={setProvinces}
                                    setDistricts={setDistricts}
                                    onCancel={(update) => {
                                        setEdit(null);
                                        if (!!update) {
                                            setFieldValue(update.key, update.value)
                                            clearLogistic(setFieldValue, values)
                                            const _customer = values[customer_unit];
                                            const crmCustomerRecipientAddress = (_customer?.crmCustomerRecipientAddress || []).filter(addr => addr?.id != update?.value?.id);
                                            crmCustomerRecipientAddress.unshift(update?.value)
                                            // setFieldValue("customer_address_changed", true)
                                            setFieldValue(customer_unit, { ..._customer, crmCustomerRecipientAddress })
                                            handleClose()
                                        }
                                    }}
                                />}
                        </div>
                    </div>
                ))}
        </Modal.Body>
        <Modal.Footer style={{ border: "none" }} className='justify-content-center'>
            <button
                className='btn border-primary text-primary'
                style={{ width: "200px" }}
                onClick={onCreateAddress}>
                {formatMessage({ defaultMessage: "Thêm địa chỉ" })}
            </button>
        </Modal.Footer>
    </Modal>
}
export default ModalAddressUnit2