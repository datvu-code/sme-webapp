import React, { memo, useMemo, useState } from 'react';
import { Card } from "../../../../../_metronic/_partials/controls";
import { useIntl } from 'react-intl';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css'
import AuthorizationWrapper from '../../../../../components/AuthorizationWrapper';
// đã check

const RECEIVER = 'receiver';
const BUYER = 'buyer';

const InfoUser = ({ orderDetail }) => {
    const { formatMessage } = useIntl();
    const [show, setShow] = useState(false)
    const [currentTab, setCurrentTab] = useState(RECEIVER)
    let { full_name, phone_masked, full_address_masked, full_address, phone } = orderDetail?.findOrderDetail?.customerRecipientAddress || {};
    let { full_name: customer_full_name, phone: customer_phone, phone_masked: customer_phone_masked } = orderDetail?.findOrderDetail?.customer || {}
    const address = useMemo(() => {
        if (show) return full_address
        return full_address_masked
    }, [full_address_masked, show, full_address]);

    const TABS = [
        { key: RECEIVER, title: formatMessage({ defaultMessage: 'Thông tin người nhận hàng' }) },
        { key: BUYER, title: formatMessage({ defaultMessage: 'Thông tin người mua' }) },
    ]
    return (
        <Card className="pb-4 pt-1 px-4" style={{ minHeight: 180 }}>
            <ul className="nav nav-tabs" id="myTab" role="tablist" style={{ marginLeft: "-6px", marginRight: "-6px", marginBottom: "11px" }}>
                {TABS?.map((_status, index) => {
                    return (
                        <li className={`nav-item ${currentTab === _status?.key ? 'active' : ''}`} key={`order-product-connect-${index}`}>
                            <a className={`nav-link px-2 py-2 ${currentTab === _status?.key ? 'active' : ''}`}
                                style={{ fontSize: '1rem', fontWeight: 600 }}
                                onClick={e => {
                                    setCurrentTab(_status.key)
                                }}
                            >
                                {_status?.title}
                                {/* <AuthorizationWrapper keys={['customer_service_show_user_info']}><div className='cursor-pointer ml-2'
                                    onClick={() => {
                                        if (_status.key == RECEIVER)
                                            setShow(!show)
                                        else {
                                            setShow2(!show2)
                                        }
                                    }}
                                >{(_status.key == RECEIVER ? show : show2) ? <Show /> : <Hide />}</div></AuthorizationWrapper> */}
                            </a>
                        </li>
                    )
                })}
                <li className={`nav-item `} key={`order-product-connect-`} style={{ marginLeft: "auto" }}>
                    <a className={`nav-link px-2 py-2`}>
                        <AuthorizationWrapper keys={['customer_service_show_user_info']}><div className='cursor-pointer ml-2'
                            onClick={() => { setShow(!show) }}>
                            {show ? <Show /> : <Hide />}</div>
                        </AuthorizationWrapper>
                    </a>
                </li>
            </ul>
            {/* <div className='d-flex pb-4' style={{ alignItems: "center" }}>
                <strong style={{ fontSize: 14, color: '#000' }}>{formatMessage({ defaultMessage: 'Thông tin người nhận hàng' })}</strong>
                <AuthorizationWrapper keys={['customer_service_show_user_info']}><div className='cursor-pointer ml-2' onClick={() => { setShow(!show) }}>{show ? <Show /> : <Hide />}</div></AuthorizationWrapper>
            </div> */}
            {currentTab == RECEIVER ? <>
                <div className='row pb-4'>
                    {!orderDetail ? <div className='col-6'><Skeleton style={{ width: 170, height: 30, borderRadius: 8 }} count={1} /></div> : (
                        <div className='col-6'>
                            <div className='d-flex flex-column'>
                                <span className='text-muted'>{formatMessage({ defaultMessage: 'Tên khách hàng' })}</span>
                                <span className='line-clamp-single'>{full_name}</span>
                            </div>
                        </div>
                    )}
                    {!orderDetail ? <div className='col-6'><Skeleton style={{ width: 170, height: 30, borderRadius: 8 }} count={1} /></div> : (
                        <div className='col-6'>
                            <div className='d-flex flex-column'>
                                <span className='text-muted'>{formatMessage({ defaultMessage: 'Số điện thoại' })}</span>
                                <span>{show ? phone : phone_masked}</span>
                            </div>
                        </div>)}
                </div>
                {!orderDetail ? <div><Skeleton style={{ width: 300, height: 50, borderRadius: 8 }} count={1} /></div> : (
                    <div className='d-flex flex-column'>
                        <span className='text-muted'>{formatMessage({ defaultMessage: 'Địa chỉ' })}</span>
                        <span className='line-clamp'>{address}</span>
                    </div>)}
            </> : <>
                <div className='row pb-4'>
                    {!orderDetail ? <div className='col-6'><Skeleton style={{ width: 170, height: 30, borderRadius: 8 }} count={1} /></div> : (
                        <div className='col-6'>
                            <div className='d-flex flex-column'>
                                <span className='text-muted'>{formatMessage({ defaultMessage: 'Tên khách hàng' })}</span>
                                <span className='line-clamp-single'>{customer_full_name || "--"}</span>
                            </div>
                        </div>
                    )}
                    {!orderDetail ? <div className='col-6'><Skeleton style={{ width: 170, height: 30, borderRadius: 8 }} count={1} /></div> : (
                        <div className='col-6'>
                            <div className='d-flex flex-column'>
                                <span className='text-muted'>{formatMessage({ defaultMessage: 'Số điện thoại' })}</span>
                                <span>{(show ? customer_phone : customer_phone_masked) || "--"}</span>
                            </div>
                        </div>)}
                </div>
            </>}
        </Card>
    )
};

export default memo(InfoUser);

const Show = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-eye-fill" viewBox="0 0 16 16">
    <path d="M10.5 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0" />
    <path d="M0 8s3-5.5 8-5.5S16 8 16 8s-3 5.5-8 5.5S0 8 0 8m8 3.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7" />
</svg>

const Hide = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-eye-slash-fill" viewBox="0 0 16 16">
    <path d="m10.79 12.912-1.614-1.615a3.5 3.5 0 0 1-4.474-4.474l-2.06-2.06C.938 6.278 0 8 0 8s3 5.5 8 5.5a7 7 0 0 0 2.79-.588M5.21 3.088A7 7 0 0 1 8 2.5c5 0 8 5.5 8 5.5s-.939 1.721-2.641 3.238l-2.062-2.062a3.5 3.5 0 0 0-4.474-4.474z" />
    <path d="M5.525 7.646a2.5 2.5 0 0 0 2.829 2.829zm4.95.708-2.829-2.83a2.5 2.5 0 0 1 2.829 2.829zm3.171 6-12-12 .708-.708 12 12z" />
</svg>