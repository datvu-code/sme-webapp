import React, { useEffect, useState, useRef } from 'react';
import { Modal } from 'react-bootstrap';
import { useIntl } from 'react-intl';
// import AddCustomerByAssign from './AddCustomerByAssign';
// import AddCustomerByTag from './AddCustomerByTag';
import { ASSIGN, TAG } from '../scripts';
import { CloseIcon } from '../../../Order/order-v2/Icon';
import AddCustomerByFilter from './AddCustomerByFilter';
import AddCustomerByAssign, { normalizeCustomers } from './AddCustomerByAssign';

const DEFAULT_CONDITION = { field: "", value: "" };
const getDefaultConditions = () => [{ ...DEFAULT_CONDITION }];

const AddCustomerModal = ({ show, onHide, customer_data, tab }) => {
    const { formatMessage } = useIntl()
    const [currentTab, setCurrentTab] = useState(ASSIGN)
    const [listCustomerSelected, setListCustomerSelected] = useState([]);
    const [listTagSelected, setListTagSelected] = useState([]);
    const [draftTagConditions, setDraftTagConditions] = useState(getDefaultConditions);
    const addCustomerByFilterRef = useRef(null);

    const TABS = [
        { key: ASSIGN, title: formatMessage({ defaultMessage: 'Theo chỉ định' }) },
        { key: TAG, title: formatMessage({ defaultMessage: 'Theo điều kiện động' }) },
    ]

    useEffect(() => {
        if (!show) return;
        setCurrentTab(tab)
        if (tab === ASSIGN) {
            setListCustomerSelected(normalizeCustomers(customer_data || []));
            setListTagSelected([]);
            setDraftTagConditions(getDefaultConditions());
        }
        if (tab === TAG) {
            setListTagSelected(customer_data || []);
            setListCustomerSelected([]);
            const initialConditions = (customer_data || [])
                .map(item => ({
                    field: item.field || item.id || "",
                    value: item.value || ""
                }))
                .filter(item => item.field);
            setDraftTagConditions(initialConditions.length ? initialConditions : getDefaultConditions());
        }
    }, [customer_data, tab, show])

    const handleApply = () => {
        if (currentTab === ASSIGN) {
            setListTagSelected([]);
            setDraftTagConditions(getDefaultConditions());
            onHide(currentTab, listCustomerSelected, []);
            return;
        }

        // Validate conditions before applying
        if (addCustomerByFilterRef.current) {
            const isValid = addCustomerByFilterRef.current.validate();
            if (!isValid) {
                return; // Don't apply if validation fails
            }
        }

        setListCustomerSelected([]);
        onHide(currentTab, [], listTagSelected);
    }

    return (
        <Modal size='xl' show={show} onHide={() => { onHide() }} centered>
            <Modal.Header>
                <Modal.Title>{formatMessage({ defaultMessage: "Chọn khách hàng" })}</Modal.Title> <CloseIcon onClick={() => { onHide() }} />
            </Modal.Header>
            <Modal.Body>
                <ul className="nav nav-tabs" id="myTab" role="tablist" style={{ marginLeft: "-6px", marginRight: "-6px", marginBottom: "11px" }}>
                    {TABS?.map((_status, index) => {
                        return (
                            <li className={`nav-item ${currentTab === _status?.key ? 'active' : ''}`} key={`order-product-connect-${index}`}>
                                <div
                                    className={`nav-link px-2 py-2 ${currentTab === _status?.key ? 'active' : ''}`}
                                    onClick={() => {
                                        setCurrentTab(_status.key)
                                    }}
                                >
                                    {_status?.title}
                                </div>
                            </li>)
                    })}
                </ul>
                {currentTab === ASSIGN && (
                    <AddCustomerByAssign
                        selectedCustomers={listCustomerSelected}
                        setSelectedCustomers={(updater) => {
                            setListCustomerSelected(prev => {
                                const base = typeof updater === 'function' ? updater(prev) : updater;
                                return normalizeCustomers(base);
                            })
                        }}
                    />
                )}
                {currentTab === TAG && (
                    <AddCustomerByFilter
                        ref={addCustomerByFilterRef}
                        setListTagSelected={setListTagSelected}
                        conditions={draftTagConditions}
                        setConditions={setDraftTagConditions}
                    />
                )}
            </Modal.Body>
            <Modal.Footer className='jusitfy-content-end'>
                <button className='btn btn-secondary w-100px' onClick={() => { onHide() }}>{formatMessage({ defaultMessage: "Huỷ" })}</button>
                <button
                    className='btn btn-primary w-100px'
                    onClick={handleApply}
                >
                    {formatMessage({ defaultMessage: "Áp dụng" })}
                </button>
            </Modal.Footer>
        </Modal>
    )
}

export default AddCustomerModal