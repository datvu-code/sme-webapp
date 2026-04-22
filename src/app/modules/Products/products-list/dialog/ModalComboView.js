import React, { memo, useEffect, useState } from 'react';
import { Dropdown, Modal } from 'react-bootstrap';
import { useIntl } from 'react-intl';
import { Link } from 'react-router-dom';
import { ExpiryModal } from '../../../Order/order-detail/ExpiryModal';
import AuthorizationWrapper from '../../../../../components/AuthorizationWrapper';
import { useFormikContext } from 'formik';
import { key_quantity } from '../../../Order/order-v2/scripts';

const ModalComboView = ({
    dataCombo,
    onHide,
    smeWarehouseOrder,
    variant,
    orderItemId,
    id,
}) => {
    const { formatMessage } = useIntl()
    const [modalExpiry, setModalExpiry] = useState(null);
    const [comboDataLocal, setComboDataLocal] = useState(dataCombo || []);
    const { values } = useFormikContext()

    useEffect(() => {
        setComboDataLocal(dataCombo || []);
    }, [dataCombo]);

    const openModalExpiry = (data) => {
        setModalExpiry(data);
    };
    const comboQuantity = Number(values[key_quantity(variant?.is_gift, id, orderItemId)] ?? 1) || 1;

    return (
        <>
            <Modal
                show={!!dataCombo}
                aria-labelledby="example-modal-sizes-title-sm"
                centered
                onHide={onHide}
                backdrop={true}
                dialogClassName={'body-dialog-connect'}
            >
                <Modal.Header>
                    <Modal.Title>
                        {formatMessage({ defaultMessage: 'Thông tin combo' })}
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body className="overlay overlay-block cursor-default">
                    <i
                        className="fas fa-times"
                        onClick={onHide}
                        style={{ position: 'absolute', top: -45, right: 20, fontSize: 20, cursor: 'pointer' }}
                    />
                    <div className='row'>
                        <div className='col-12'>
                            <table className="table table-borderless product-list  table-vertical-center fixed">
                                <thead style={{ background: 'rgb(243, 246, 249)', borderRight: '1px solid #d9d9d9', borderLeft: '1px solid #d9d9d9' }}>
                                    <tr className="font-size-lg">
                                        <th style={{ fontSize: '14px' }} width="40%">SKU</th>
                                        <th style={{ fontSize: '14px' }} width="40%">{formatMessage({ defaultMessage: 'Số lượng' })}</th>
                                        <th style={{ fontSize: '14px' }} width="20%">{formatMessage({ defaultMessage: 'Thao tác' })}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {comboDataLocal?.map((data, idx) => {
                                        const comboItem = data?.combo_item;
                                        const is_expired_date = comboItem?.sme_catalog_product?.is_expired_date;
                                        const action_change_inventory_location = !!data?.show_change_inventory_location;
                                        const hasAction = action_change_inventory_location && is_expired_date;
                                        const totalQuantity = (data?.quantity || 0) * comboQuantity;
                                        return (
                                            <tr key={`inventory-row-${idx}`}>
                                                <td>
                                                    <Link style={{ color: '#000000' }} to={`/products/edit/${comboItem?.product_id}`} target="_blank">
                                                        {comboItem?.sku}
                                                    </Link>
                                                </td>
                                                <td>{totalQuantity}</td>
                                                <td>
                                                    {hasAction && (
                                                        <Dropdown drop='down'>
                                                            <Dropdown.Toggle
                                                                variant="link"
                                                                className="dropdown-toggle-no-arrow"
                                                                style={{
                                                                    padding: 0,
                                                                    border: 'none',
                                                                    background: 'transparent',
                                                                    textDecoration: 'none'
                                                                }}
                                                            >
                                                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#000" viewBox="0 0 16 16" style={{ cursor: 'pointer' }}>
                                                                    <path d="M9.5 13a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0m0-5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0m0-5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0" />
                                                                </svg>
                                                            </Dropdown.Toggle>
                                                            <Dropdown.Menu>
                                                                <AuthorizationWrapper keys={['order_detail_update_expiry']}>
                                                                    <Dropdown.Item onClick={(e) => {
                                                                        e.preventDefault();
                                                                        openModalExpiry({
                                                                            variantId: comboItem?.id,
                                                                            warehouseId: smeWarehouseOrder?.id,
                                                                            totalRequired: totalQuantity,
                                                                            item_id: data?.id,
                                                                            is_combo_item: 1,
                                                                            currentData: data?.list_expiry
                                                                        });
                                                                    }}>
                                                                        {formatMessage({ defaultMessage: 'Thay đổi HSD' })}
                                                                    </Dropdown.Item>
                                                                </AuthorizationWrapper>
                                                            </Dropdown.Menu>
                                                        </Dropdown>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </Modal.Body>
                <Modal.Footer className="form" style={{ borderTop: '1px solid #dbdbdb', justifyContent: 'end', paddingTop: 10, paddingBottom: 10 }} >
                </Modal.Footer>
            </Modal>
            {modalExpiry && <ExpiryModal show={modalExpiry} onHide={(res) => {
                if (res?.is_combo_item && res?.item_id && Array.isArray(res?.currentData)) {
                    setComboDataLocal(prev =>
                        (prev || []).map(item =>
                            item?.id == res?.item_id
                                ? { ...item, list_expiry: res?.currentData }
                                : item
                        )
                    );
                }
                setModalExpiry(null)
            }} />}
            <style>{`
                .dropdown-toggle-no-arrow::after {
                    display: none !important;
                }
            `}</style>
        </>
    )
};

export default memo(ModalComboView);