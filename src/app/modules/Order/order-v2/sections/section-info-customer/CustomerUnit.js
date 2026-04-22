import dayjs from 'dayjs'
import { useFormikContext } from 'formik'
import React, { useState } from 'react'
import { useIntl } from 'react-intl'
import { BirthdayIcon, ClockIcon, CloseIcon, CopyIcon, ExpandIcon, FemailIcon, InfoIcon, MaleIcon, PhoneIcon } from '../../Icon'
import ModalAddressUnit from './ModalAddressUnit'
import ModalCreateAddress from './ModalCreateAddress'
import ModalHistoryUnit from './ModalHistoryUnit'
import { OverlayTrigger, Tooltip } from 'react-bootstrap'
import { customer_unit, customer_recipient_address } from '../../scripts'
import { TooltipWrapper } from '../../../../Finance/payment-reconciliation/common/TooltipWrapper'
// import { useOrderScript } from '../../OrderV2Script'
// import useOrderV2 from '../../useOrderV2'
// import { useOrderContext } from '../../OrderV2Context'

const __customer_info = "__customer_info"
const CustomerUnit = ({ onClearCustomer, disableCustomerUnit = false, disableCustomerRecipientAddress = false, inReturned = false }) => {
    const { setFieldValue, values } = useFormikContext()
    const { formatMessage } = useIntl()
    const [isCopied, setIsCopied] = useState(false);
    const [showHistory, setShowHistory] = useState(null)
    const [showAddress, setShowAddress] = useState(null)
    const [createAddress, openCreateAddress] = useState(false);
    const customer = values[customer_unit];
    const customerRecipientAddress = values[customer_recipient_address];
    // const { scripts } = useOrderScript()
    // const { variantsOrder } = useOrderContext()
    // const { clearLogistic, verifyPromotion } = useOrderV2()

    const onCopyToClipBoard = async (text) => {
        await navigator.clipboard.writeText(text);
        setIsCopied(true);
        setTimeout(
            () => {
                setIsCopied(false);
            }, 1500
        )
    };

    const infoUnits = [
        {
            label: formatMessage({ defaultMessage: "Mã khách hàng" }),
            name: "customer_code"
        },
        // {
        //     label: formatMessage({ defaultMessage: "Số điện thoại" }),
        //     name: "phone",
        //     allowCopy: true
        // },
        {
            label: formatMessage({ defaultMessage: "Email" }),
            name: "email"
        },
        {
            label: formatMessage({ defaultMessage: "Mã tham chiếu" }),
            name: "ref_customer_id"
        }
    ]

    return (
        <>
            <div style={{ borderBottom: "1px solid #00000026" }} className='pb-4'>
                <div className='d-flex align-items-center justify-content-between'>
                    <div className='d-flex align-items-center' style={{ width: "fit-content" }}>
                        <span className='text-primary cursor-pointer, line-clamp-single' style={{ fontSize: 16, maxWidth: "400px" }} onClick={() => {
                            window.open("/customer-service/customer-info/" + customer?.id, "_blank")
                        }}>{customer?.name}</span>
                        <div className='d-flex align-items-center cursor-pointer mx-4 '>
                            {customer?.sex == 1 && <><MaleIcon />:&nbsp; {formatMessage({ defaultMessage: "Nam" })}</>}
                            {customer?.sex == 2 && <><FemailIcon />:&nbsp; {formatMessage({ defaultMessage: "Nữ" })}</>}
                            {customer?.sex != 1 && customer?.sex != 2 && "--"}
                        </div>
                        <div className='d-flex align-items-center cursor-pointer mx-4 '>
                            <BirthdayIcon />:&nbsp; {!!customer?.birthday ? dayjs(customer?.birthday).format("DD/MM/YYYY") : "--"}
                        </div>
                        <div className='d-flex align-items-center cursor-pointer mx-4 '>
                            <PhoneIcon />  &nbsp;
                            <div className='line-clamp-single ' style={{ color: "#000" }}>{customer?.phone || "--"}
                                {!!customer?.phone && <OverlayTrigger
                                    overlay={
                                        <Tooltip title='#1234443241434'>
                                            <span>
                                                {isCopied ? `Copied!` : `Copy to clipboard`}
                                            </span>
                                        </Tooltip>
                                    }>
                                    <span style={{ cursor: 'pointer' }} onClick={() => onCopyToClipBoard(customer?.phone)} className='ml-2'><CopyIcon /></span>
                                </OverlayTrigger>}</div>
                        </div>
                        <div className='d-flex align-items-center cursor-pointer mx-4 ' onClick={() => {
                            const __ = document.getElementById(__customer_info);
                            if (!!__) {
                                if (__.style.height == "0px") __.style.height = "56px"
                                else __.style.height = "0px"
                            }
                        }}>
                            <ExpandIcon />
                        </div>
                    </div>
                    {!disableCustomerUnit && <div className='d-flex align-items-center cursor-pointer'
                        onClick={() => {
                            onClearCustomer(values, setFieldValue)
                            // setFieldValue(customer_unit, null);
                            // setFieldValue(customer_recipient_address, null)
                            // setFieldValue(loyalty_redeem, null)
                            // if (scripts.enable)
                            //     verifyPromotion(
                            //         variantsOrder,
                            //         setFieldValue,
                            //         {
                            //             ...values,
                            //             [customer_unit]: null
                            //         },
                            //         values[key_voucher_product],
                            //         values[key_voucher_order],
                            //     )
                            // clearLogistic(setFieldValue, values)
                        }}>
                        <CloseIcon />
                    </div>}
                </div>
                <div className='row' id={__customer_info} style={{ overflow: "hidden", height: 0, transition: "all 0.2s" }}>
                    {infoUnits.map((unit, index) => {
                        let text = customer[unit.name] || "--"
                        return <div className='col-3 pt-4' key={index}>
                            <div className='text-muted'>{unit.label}</div>
                            <div className='line-clamp-single ' style={{ color: "#000" }}>{text}
                                {!!unit?.allowCopy && !!text && <OverlayTrigger
                                    overlay={
                                        <Tooltip title='#1234443241434'>
                                            <span>
                                                {isCopied ? `Copied!` : `Copy to clipboard`}
                                            </span>
                                        </Tooltip>
                                    }>
                                    <span style={{ cursor: 'pointer' }} onClick={() => onCopyToClipBoard(text)} className='ml-2'><CopyIcon /></span>
                                </OverlayTrigger>}</div>
                        </div>
                    })}
                </div>
            </div>
            <div className='row'>
                <div className='col-6 pr-10' style={{ borderRight: "1px solid #00000026" }}>
                    <div className='d-flex align-items-center justify-content-between' style={{ lineHeight: "36px" }}>
                        <strong className=' '>{formatMessage({ defaultMessage: "Địa chỉ giao hàng" })}
                            {inReturned && <InfoIcon text={formatMessage({ defaultMessage: "Địa chỉ đến lấy hàng hoàn kho" })} />}
                        </strong>
                        {!disableCustomerRecipientAddress && <span className='text-primary  cursor-pointer'
                            onClick={() => {
                                setShowAddress(true)
                            }}>{formatMessage({ defaultMessage: "Thay đổi" })}</span>}
                    </div>
                    <div className='line-clamp-single ' style={{ lineHeight: "24px" }}>
                        {customerRecipientAddress?.name || ""}
                    </div>
                    <div className='line-clamp-single ' style={{ lineHeight: "24px" }}>
                        {customerRecipientAddress?.phone || ""}
                    </div>
                    <div className='line-clamp-single ' style={{ lineHeight: "24px" }}>
                        {customerRecipientAddress?.address || ""}
                    </div>
                </div>
                <div className='col-6 pl-10'>
                    <strong className='' style={{ lineHeight: "36px" }}>{formatMessage({ defaultMessage: "Thông tin khác" })}</strong>
                    <div
                        className='py-2 d-flex align-items-center cursor-pointer'
                        onClick={() => {
                            setShowHistory(customer?.id)
                        }}>
                        <ClockIcon />&nbsp; {formatMessage({ defaultMessage: "Lịch sử mua hàng" })}
                    </div>
                    {!inReturned && <div className='p-4 d-flex align-items-center justify-content-between mt-4' style={{ border: "1px dashed #ddd", borderRadius: 12 }}>
                        {formatMessage({ defaultMessage: "Tổng điểm tích luỹ đang có:" })} <strong>{values?.available_point || 0}</strong>
                    </div>}
                </div>
            </div>
            {!!showHistory && <ModalHistoryUnit show={showHistory} handleClose={() => setShowHistory(null)} />}
            {!!showAddress &&
                <ModalAddressUnit
                    show={showAddress}
                    handleClose={() => setShowAddress(null)}
                    crmRecipientAddress={customer?.crmCustomerRecipientAddress || []}
                    customerId={customer?.id}
                    addressId={customerRecipientAddress?.id}
                    onCreateAddress={() => {
                        openCreateAddress(true);
                        setShowAddress(false)
                    }}
                />}
            {!!createAddress &&
                <ModalCreateAddress
                    show={createAddress}
                    handleClose={() => { openCreateAddress(false); setShowAddress(true) }}
                    customerId={customer?.id}
                    createAddressSuccess={() => {
                        openCreateAddress(false);
                        setShowAddress(false)
                    }}
                />}
        </>)
}

export default CustomerUnit