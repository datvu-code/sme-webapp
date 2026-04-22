import dayjs from 'dayjs'
import { useFormikContext } from 'formik'
import React, { useState } from 'react'
import { useIntl } from 'react-intl'
import { BirthdayIcon, ClockIcon, CopyIcon, ExpandIcon, FemailIcon, MaleIcon, PhoneIcon } from '../../Icon'
import { OverlayTrigger, Tooltip } from 'react-bootstrap'
import { customer_unit, customer_recipient_address } from '../../scripts'

const __customer_info = "__customer_info"
const CustomerUnitView = () => {
    const {  values } = useFormikContext()
    const { formatMessage } = useIntl()
    const [isCopied, setIsCopied] = useState(false);
    const customer = values[customer_unit] || {};
    const customerRecipientAddress = values[customer_recipient_address] || {};
    const customerName = customer?.full_name || customer?.name || '--';
    const customerPhone = customer?.phone || customer?.mobile || customer?.phone_number || '';
    const customerEmail = customer?.email || '--';
    const customerCode = customer?.customer_code || '--';
    const customerReference = customer?.ref_id || '--';
    const customerBirthday = customer?.birthdate || customer?.birthday;
    const recipientName = customerRecipientAddress?.full_name || customerRecipientAddress?.name || '';
    const recipientPhone = customerRecipientAddress?.phone || customerRecipientAddress?.mobile || '';
    const recipientAddress = customerRecipientAddress?.full_address || customerRecipientAddress?.address || '';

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
            value: customerCode,
            allowCopy: !!customerCode && customerCode !== '--'
        },
        {
            label: formatMessage({ defaultMessage: "Email" }),
            value: customerEmail
        },
        {
            label: formatMessage({ defaultMessage: "Mã tham chiếu" }),
            value: customerReference,
            allowCopy: !!customerReference && customerReference !== '--'
        }
    ]

    return (
        <>
            <div style={{ borderBottom: "1px solid #00000026" }} className='pb-4'>
                <div className='d-flex align-items-center justify-content-between'>
                    <div className='d-flex align-items-center' style={{ width: "fit-content" }}>
                        <span className='text-primary cursor-pointer, line-clamp-single' style={{ fontSize: 16, maxWidth: "400px" }} onClick={() => {
                            window.open("/customer-service/customer-info/" + customer?.id, "_blank")
                        }}>{customerName}</span>
                        <div className='d-flex align-items-center cursor-pointer mx-4 '>
                            {customer?.sex == 1 && <><MaleIcon />:&nbsp; {formatMessage({ defaultMessage: "Nam" })}</>}
                            {customer?.sex == 2 && <><FemailIcon />:&nbsp; {formatMessage({ defaultMessage: "Nữ" })}</>}
                            {customer?.sex != 1 && customer?.sex != 2 && "--"}
                        </div>
                        <div className='d-flex align-items-center cursor-pointer mx-4 '>
                            <BirthdayIcon />:&nbsp; {customerBirthday ? dayjs(customerBirthday).format("DD/MM/YYYY") : "--"}
                        </div>
                        <div className='d-flex align-items-center cursor-pointer mx-4 '>
                            <PhoneIcon />  &nbsp;
                            <div className='line-clamp-single ' style={{ color: "#000" }}>{customerPhone || "--"}
                                {!!customerPhone && <OverlayTrigger
                                    overlay={
                                        <Tooltip title='#1234443241434'>
                                            <span>
                                                {isCopied ? `Copied!` : `Copy to clipboard`}
                                            </span>
                                        </Tooltip>
                                    }>
                                    <span style={{ cursor: 'pointer' }} onClick={() => onCopyToClipBoard(customerPhone)} className='ml-2'><CopyIcon /></span>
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
                </div>
                <div className='row' id={__customer_info} style={{ overflow: "hidden", height: 0, transition: "all 0.2s" }}>
                    {infoUnits.map((unit, index) => {
                        let text = unit.value ?? customer?.[unit.name] ?? "--"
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
                        </strong>
                    </div>
                    <div className='line-clamp-single ' style={{ lineHeight: "24px" }}>
                        {recipientName}
                    </div>
                    <div className='line-clamp-single ' style={{ lineHeight: "24px" }}>
                        {recipientPhone}
                    </div>
                    <div className='line-clamp-single ' style={{ lineHeight: "24px" }}>
                        {recipientAddress}
                    </div>
                </div>
                <div className='col-6 pl-10'>
                    <strong className='' style={{ lineHeight: "36px" }}>{formatMessage({ defaultMessage: "Thông tin khác" })}</strong>
                    <div
                        className='py-2 d-flex align-items-center cursor-pointer'
                        onClick={() => {
                        }}>
                        <ClockIcon />&nbsp; {formatMessage({ defaultMessage: "Lịch sử mua hàng" })}
                    </div>
                    {<div className='p-4 d-flex align-items-center justify-content-between mt-4' style={{ border: "1px dashed #ddd", borderRadius: 12 }}>
                        {formatMessage({ defaultMessage: "Tổng điểm tích luỹ đang có:" })} <strong>{values?.available_point || 0}</strong>
                    </div>}
                </div>
            </div>
        </>)
}

export default CustomerUnitView