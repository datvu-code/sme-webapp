import React, { useState } from 'react'
import { Dropdown } from 'react-bootstrap'
import AuthorizationWrapper from '../../../../../../components/AuthorizationWrapper'
import { ORDER_V2_KEYS } from '../../scripts'
import { useIntl } from 'react-intl';
import { useMutation } from '@apollo/client';
import mutate_coDeleteItemGiftOrder from '../../../../../../graphql/mutate_coDeleteItemGiftOrder';
import { useToasts } from 'react-toast-notifications';
import { useFormikContext } from 'formik';
import DeleteProductOrder from '../../../dialog/DeleteProductOrder';
import { ExpiryModal } from '../../../order-detail/ExpiryModal';
import OrderProductVariantDialog from '../../../dialog/OrderProductVariantDialog';

const ActionColumn = ({ record }) => {
    const { formatMessage } = useIntl()
    const { addToast } = useToasts()
    const { values } = useFormikContext()
    const [currentOrderItemId, setCurrentOrderItemId] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [modalExpiry, setModalExpiry] = useState(null);
    const [showConnectModal, setShowConnectModal] = useState(false);
    const [scCurrentVariantSku, setScCurrentVariantSku] = useState(null);
    const [currentLstExist, setCurrentLstExist] = useState(null);
    const [currentComboItemId, setCurrentComboItemId] = useState(false);

    const smeWarehouseOrder = values[ORDER_V2_KEYS.sme_warehouse_step1]
    const recordData = record
    const variant = recordData?.variant
    const isSc = !!recordData?.is_sc
    const sme_variant = isSc ? recordData?._sme_variant_linked : variant; // quà là hàng hoá kho, đang merge cùng hàng hoá sàn (có chứa _sme_variant_linked là hàng hoá kho tương ứng) nên cần làm như này
    const _is_gift = sme_variant?.is_gift
    const order_id = values.order_id
    const variantId = isSc
        ? (variant?.sme_product_variant_id || sme_variant?.id)
        : variant?.id;

    const is_expired_date = !!sme_variant?.sme_catalog_product?.is_expired_date;

    const check_old_order = (detail) => {
        return detail?.is_old_order
    }

    const check_show_unlink = (recordData) => {
        return !check_old_order(recordData) && !!recordData?.show_unlink
    }

    const check_show_link = (recordData) => {
        return !check_old_order(recordData) && !!recordData?.show_link
    }

    const check_show_change_inventory_location = (recordData) => {
        return !!recordData?.show_change_inventory_location
    }
    const action_unlink = check_show_unlink(recordData)
    const action_link = check_show_link(recordData)
    const action_remove_gift = _is_gift
    const action_change_inventory_location = check_show_change_inventory_location(recordData);

    const hasActions = (
        (action_change_inventory_location && is_expired_date) ||
        (action_unlink) ||
        (action_link) ||
        (action_remove_gift)
    );

    const [deleteOrder] = useMutation(mutate_coDeleteItemGiftOrder, {
        awaitRefetchQueries: true,
        refetchQueries: ['findOrderDetail']
    });

    const onDeleteGift = async (orderItemId, orderIdOrder) => {
        try {
            let res = await deleteOrder({
                variables: {
                    list_item_id: [orderItemId],
                    order_id: orderIdOrder
                },
            });
            let deleteOrderStatus = res?.data?.coDeleteItemGiftOrder;
            if (deleteOrderStatus?.success) {
                addToast(formatMessage({ defaultMessage: 'Xóa quà tặng thành công' }), { appearance: 'success' })
            } else {
                addToast(deleteOrderStatus?.message || formatMessage({ defaultMessage: 'Xóa quà tặng thất bại' }), { appearance: 'error' })
            }
        } catch (error) {
            addToast(formatMessage({ defaultMessage: 'Có lỗi xảy ra! Vui lòng thử lại.' }), { appearance: 'error' });
        }
    };

    const onUnLink = (id) => {
        setCurrentOrderItemId(id);
        setShowDeleteModal(true);
    };

    const openModalExpiry = (data) => {
        console.log('🚀 ~ openModalExpiry ~ data:', data)
        setModalExpiry(data);
    };

    const onLinkVariant = (sku, orderItemId, comboItemId, lstExist) => {
        setShowConnectModal(true)
        setScCurrentVariantSku(sku)
        setCurrentOrderItemId(orderItemId)

        if (comboItemId) {
            setCurrentLstExist(lstExist);
            setCurrentComboItemId(comboItemId)
        }
    }
    return (
        <div className='p-3' style={{ display: 'flex', justifyContent: 'center', alignItems: 'start' }}>
            {hasActions && (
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
                    {!!action_change_inventory_location && is_expired_date && (
                            <AuthorizationWrapper keys={['order_detail_update_expiry']}>
                                <Dropdown.Item onClick={(e) => {
                                    e.preventDefault();
                                    openModalExpiry({
                                        variantId: variantId,
                                        warehouseId: smeWarehouseOrder?.id,
                                        totalRequired: recordData?.quantity_purchased,
                                        item_id: recordData?.id,
                                        is_combo_item: 0,
                                        currentData: recordData?.list_expiry
                                    })
                                }}>
                                    {formatMessage({ defaultMessage: 'Thay đổi HSD' })}
                                </Dropdown.Item>
                            </AuthorizationWrapper>
                        )}
                        {!!action_unlink && (
                            <AuthorizationWrapper keys={['order_detail_product_connect_to_order']}>
                                <Dropdown.Item onClick={(e) => {
                                    e.preventDefault();
                                    onUnLink(recordData?.id);
                                }}>
                                    {formatMessage({ defaultMessage: 'Ngắt liên kết' })}
                                </Dropdown.Item>
                            </AuthorizationWrapper>
                        )}
                        {!!action_link && (
                            <AuthorizationWrapper keys={['order_detail_product_connect_to_order']}>
                                <Dropdown.Item onClick={(e) => {
                                    e.preventDefault();
                                    onLinkVariant(sme_variant?.sku, recordData?.id);
                                }}>
                                    {formatMessage({ defaultMessage: 'Liên kết đơn' })}
                                </Dropdown.Item>
                            </AuthorizationWrapper>
                        )}
                        {!!action_remove_gift && (
                            <AuthorizationWrapper keys={['order_detail_add_gift']}>
                                <Dropdown.Item onClick={async (e) => {
                                    e.preventDefault();
                                    await onDeleteGift(sme_variant?.order_item_id, order_id);
                                }}>
                                    {formatMessage({ defaultMessage: 'Xóa sản phẩm' })}
                                </Dropdown.Item>
                            </AuthorizationWrapper>
                        )}
                    </Dropdown.Menu>
                </Dropdown>
            )}

            <OrderProductVariantDialog
                show={showConnectModal}
                comboItemId={currentComboItemId}
                currentLstExist={currentLstExist}
                onHide={() => {
                    setScCurrentVariantSku(null);
                    setCurrentOrderItemId(null);
                    setCurrentLstExist(null);
                    setShowConnectModal(false);
                    setCurrentComboItemId(null)
                }}
                scVariantSku={scCurrentVariantSku}
                order_item_id={currentOrderItemId}
            />
            {modalExpiry && <ExpiryModal show={modalExpiry} onHide={() => setModalExpiry(null)} />}
            {showDeleteModal && <DeleteProductOrder show={showDeleteModal} onHide={() => {
                setShowDeleteModal(false);
                setCurrentOrderItemId(null);
            }} order_item_id={currentOrderItemId} />}
            <style>{`
.dropdown-toggle-no-arrow::after {
    display: none !important;
}
`}</style>
        </div>
    )
}

export default ActionColumn