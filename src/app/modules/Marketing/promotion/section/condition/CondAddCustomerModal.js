import React, { useEffect, useMemo, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useIntl } from 'react-intl';
import { CloseIcon } from '../../../../Order/order-v2/Icon';
import AddCustomerByAssign from './AddCustomerByAssign';
import AddCustomerByTag from './AddCustomerByTag';
import { ASSIGN, TAG } from '../../promotion-helper';

const CondAddCustomerModal = ({ show, onHide, customer_data, tab }) => {
    const { formatMessage } = useIntl()
    const [currentTab, setCurrentTab] = useState(ASSIGN)
    const [listCustomerSelected, setListCustomerSelected] = useState([]);
    const [listTagSelected, setListTagSelected] = useState([]);

    const TABS = [
        { key: ASSIGN, title: formatMessage({ defaultMessage: 'Theo chỉ định' }) },
        { key: TAG, title: formatMessage({ defaultMessage: 'Theo tag' }) },
    ]

    const [assign_customer_data, tag_customer_data] = useMemo(() => {
        setCurrentTab(tab)
        // khi mở lại popup thì cần fill lại các options đã chọn
        let _assign = [];
        let _tag = [];
        if (tab == ASSIGN) { setListCustomerSelected(customer_data); _assign = customer_data }
        if (tab == TAG) { setListTagSelected(customer_data); _tag = customer_data }
        return [_assign, _tag]
    }, [customer_data, tab])

    return (
        <Modal size='lg' show={show} onHide={() => { onHide() }}>
            <Modal.Header>
                <Modal.Title>{formatMessage({ defaultMessage: "Chọn khách hàng" })}</Modal.Title> <CloseIcon onClick={() => { onHide() }} />
            </Modal.Header>
            <Modal.Body>
                <ul className="nav nav-tabs" id="myTab" role="tablist" style={{ marginLeft: "-6px", marginRight: "-6px", marginBottom: "11px" }}>
                    {TABS?.map((_status, index) => {
                        return (
                            <li className={`nav-item ${currentTab === _status?.key ? 'active' : ''}`} key={`order-product-connect-${index}`}>
                                <a className={`nav-link px-2 py-2 ${currentTab === _status?.key ? 'active' : ''}`}
                                    onClick={e => {
                                        setCurrentTab(_status.key)
                                    }}
                                >
                                    {_status?.title}
                                </a>
                            </li>)
                    })}
                </ul>
                <AddCustomerByAssign show={currentTab == ASSIGN} listCustomerSelected={listCustomerSelected} setListCustomerSelected={setListCustomerSelected} customer_data={assign_customer_data} />
                <AddCustomerByTag show={currentTab == TAG} listTagSelected={listTagSelected} setListTagSelected={setListTagSelected} customer_data={tag_customer_data} />
            </Modal.Body>
            <Modal.Footer className='jusitfy-content-end'>
                <button className='btn btn-secondary w-100px' onClick={() => { onHide() }}>{formatMessage({ defaultMessage: "Huỷ" })}</button>
                <button
                    className='btn btn-primary w-100px'
                    onClick={() => {
                        onHide(currentTab, listCustomerSelected, listTagSelected)
                    }}
                >
                    {formatMessage({ defaultMessage: "Áp dụng" })}
                </button>
            </Modal.Footer>
        </Modal>
    )
}

export default CondAddCustomerModal