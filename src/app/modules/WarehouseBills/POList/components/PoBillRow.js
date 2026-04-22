import React, { memo, useMemo, useState } from "react";
import dayjs from 'dayjs';
import _ from "lodash";
import { useHistory } from 'react-router-dom';
import { useIntl } from 'react-intl';
import { useMutation } from "@apollo/client";
import { useToasts } from "react-toast-notifications";
import queryString from 'querystring'
import mutate_updateStatusPurchaseOrder from "../../../../../graphql/mutate_updateStatusPurchaseOrder";
import mutate_deletePurchaseOrder from "../../../../../graphql/mutate_deletePurchaseOrder";
import { PROTOCOL_IN } from "../../WarehouseBillsUIHelper";
import ModalConfirm from "../../components/ModalConfirm";
import LoadingDialog from "../../../Products/product-new/LoadingDialog";
import { formatNumberToCurrency } from "../../../../../utils";
import AuthorizationWrapper from "../../../../../components/AuthorizationWrapper";
import { DropdownWrapper } from "@/ui/common/Dropdown";
import ModalDetailEvidence from "../dialogs/ModalDetailEvidence";
import ModalUploadEvidence from "../dialogs/ModalUploadEvidence";

const PoBillRow = ({ key, poBill }) => {
    const { formatMessage } = useIntl();
    const history = useHistory();
    const { addToast } = useToasts();
    const [modalConfirm, setModalConfirm] = useState(false)
    const [showConfirmDelete, setShowConfirmDelete] = useState(false)
    const [showUpload, setShowUpload] = useState({
        show: false,
        dataPOBill: null
    })
    const [showDetailEvidence, setShowDetailEvidence] = useState({
        show: false,
        dataPOBill: null
    })

    const [updateStatusPurchaseOrder, {loading: loadingUpdateStatusPurchaseOrder}] = useMutation(mutate_updateStatusPurchaseOrder, {
        awaitRefetchQueries: true,
        refetchQueries: ['sme_purchase_orders', "sme_purchase_orders_aggregate"]
    })

    const [deletePurchaseOrder, {loading: loadingDeletePurchaseOrder}] = useMutation(mutate_deletePurchaseOrder, {
        awaitRefetchQueries: true,
        refetchQueries: ['sme_purchase_orders', "sme_purchase_orders_aggregate"]
    })
    
    const creator = useMemo(() => {
        switch (poBill?.status) {
            case 'pending':
                return poBill?.created_by?.email;
            case 'completed':
                return poBill?.completed_by?.email;
            case 'approved':
                return poBill?.approved_by?.email;
            default:
                return poBill?.canceled_by?.email;
        }
    }, [poBill?.status])
    const renderAction = useMemo(
        () => {
            const options = [
                ...(poBill?.status === 'pending'
                    ? [
                        {
                            label: formatMessage({ defaultMessage: 'Duyệt phiếu' }),
                            authKeys: ['po_bill_approve'],
                            onClick: async (e) => {
                                e.preventDefault();
                                const { data } = await updateStatusPurchaseOrder({
                                    variables: {
                                        id: poBill?.id,
                                        status: 'approved',
                                    },
                                });
                                if (data?.updateStatusPurchaseOrder?.success) {
                                    addToast(formatMessage({ defaultMessage: 'Duyệt phiếu đặt hàng thành công' }), { appearance: 'success' });
                                } else {
                                    addToast(
                                        data?.updateStatusPurchaseOrder?.message
                                        || formatMessage({ defaultMessage: 'Duyệt phiếu đặt hàng không thành công' }),
                                        { appearance: 'error' },
                                    );
                                }
                            },
                        },
                        {
                            label: formatMessage({ defaultMessage: 'Xem chi tiết' }),
                            authKeys: ['po_bill_detail'],
                            onClick: (e) => {
                                e.preventDefault();
                                history.push(`/products/po-bill/${poBill?.id}`);
                            },
                        },
                        {
                            label: formatMessage({ defaultMessage: 'Xóa' }),
                            authKeys: ['po_bill_actions'],
                            onClick: (e) => {
                                e.preventDefault();
                                setShowConfirmDelete(true);
                            },
                        },
                        {
                            label: formatMessage({ defaultMessage: 'Sao chép' }),
                            authKeys: ['po_bill_actions'],
                            onClick: (e) => {
                                e.preventDefault();
                                history.push(`/products/po-bill/create?${queryString.stringify({
                                    billId: poBill?.id,
                                })}`);
                            },
                        },
                    ]
                    : []),
                ...(poBill?.status === 'approved'
                    ? [
                        {
                            label: formatMessage({ defaultMessage: 'Xem chi tiết' }),
                            authKeys: ['po_bill_detail'],
                            onClick: (e) => {
                                e.preventDefault();
                                history.push(`/products/po-bill/${poBill?.id}`);
                            },
                        },
                        {
                            label: formatMessage({ defaultMessage: 'Hủy phiếu' }),
                            authKeys: ['po_bill_actions'],
                            onClick: (e) => {
                                e.preventDefault();
                                setModalConfirm(true);
                            },
                        },
                        {
                            label: formatMessage({ defaultMessage: 'Sao chép' }),
                            authKeys: ['po_bill_actions'],
                            onClick: (e) => {
                                e.preventDefault();
                                history.push(`/products/po-bill/create?${queryString.stringify({
                                    billId: poBill?.id,
                                })}`);
                            },
                        },
                    ]
                    : []),
                    ...(poBill?.status === 'completed'
                        ? [
                            {
                                label: formatMessage({ defaultMessage: 'Xem chi tiết' }),
                                authKeys: ['po_bill_detail'],
                                onClick: (e) => {
                                    e.preventDefault();
                                    history.push(`/products/po-bill/${poBill?.id}`);
                                },
                            },
                            {
                                label: formatMessage({ defaultMessage: 'Sao chép' }),
                                authKeys: ['po_bill_actions'],
                                onClick: (e) => {
                                    e.preventDefault();
                                    history.push(`/products/po-bill/create?${queryString.stringify({
                                        billId: poBill?.id,
                                    })}`);
                                },
                            },
                            {
                                label: formatMessage({ defaultMessage: 'Thêm chứng từ' }),
                                onClick: () => {
                                    if (poBill?.sme_purchase_order_invoices?.length) {
                                        setShowDetailEvidence({
                                            show: true,
                                            dataPOBill: poBill,
                                        });
                                    } else {
                                        setShowUpload({
                                            show: true,
                                            dataPOBill: poBill,
                                        });
                                    }
                                },
                            },
                        ]
                        : []),
                ...(poBill?.status === 'canceled'
                    ? [
                        {
                            label: formatMessage({ defaultMessage: 'Xem chi tiết' }),
                            authKeys: ['po_bill_detail'],
                            onClick: (e) => {
                                e.preventDefault();
                                history.push(`/products/po-bill/${poBill?.id}`);
                            },
                        },
                        {
                            label: formatMessage({ defaultMessage: 'Sao chép' }),
                            authKeys: ['po_bill_actions'],
                            onClick: (e) => {
                                e.preventDefault();
                                history.push(`/products/po-bill/create?${queryString.stringify({
                                    billId: poBill?.id,
                                })}`);
                            },
                        },
                    ]
                    : []),
            ];

            return (
                <DropdownWrapper
                    toggle={formatMessage({ defaultMessage: 'Chọn' })}
                    options={options}
                    size="default"
                    drop="down"
                />
            );
        },
        [poBill, updateStatusPurchaseOrder, addToast, formatMessage, history],
    );
    const protocolBill = useMemo(
        () => {
            if (!poBill) return '--';
            const parseProtocol = _.find(
                PROTOCOL_IN,
                (_bill) => _bill?.value == poBill?.protocol
            );

            return parseProtocol?.label || '--'
        }, [PROTOCOL_IN, poBill]
    );

    const InboundStatus = useMemo(
        () => {
            const isRelate = poBill?.warehouse_bills?.some(bill => !!bill?.related_warehouse_bill_id)
            if (poBill?.status == 'approved' && isRelate) return 'Nhập bổ sung';
            if (poBill?.status == 'approved' && !isRelate) return 'Chờ nhập';
            if (poBill?.status == 'completed') return 'Đã nhập';
            return ''
        }, [poBill]
    );

    const colorText = useMemo(() => {
        if(poBill?.total_quantity == poBill?.total_quantity_plan) {
            return '#000'
        } else if (poBill?.total_quantity > poBill?.total_quantity_plan) {
            return '#0ADC70'
        } else {
            return '#ff2a2d'
        }
    }, [poBill])

    return (
        <>
                <LoadingDialog show={loadingUpdateStatusPurchaseOrder || loadingDeletePurchaseOrder} />
                {showDetailEvidence?.show && <ModalDetailEvidence 
                    show={showDetailEvidence?.show} 
                    dataPOBill={showDetailEvidence?.dataPOBill}
                    onHide={() => {
                        setShowDetailEvidence({
                            show: false,
                            dataPOBill: null,
                        })
                    }}
                    onEdit={() => {
                        setShowUpload({
                            show: true,
                            dataPOBill: showDetailEvidence?.dataPOBill
                        })
                        setShowDetailEvidence({
                            show: false,
                            dataPOBill: null
                        })
                    }}
                />}
                {showUpload?.show && <ModalUploadEvidence 
                    show={showUpload?.show} 
                    dataPOBill={showUpload?.dataPOBill}
                    onHide={() => {
                        setShowUpload({
                            show: false,
                            dataPOBill: null,
                        })
                    }}
                />}
                {!!modalConfirm && <ModalConfirm 
                    show={modalConfirm}
                    onHide={() => {setModalConfirm(false)}}
                    title={formatMessage({ defaultMessage: 'Hệ thống sẽ thực hiện hủy phiếu đặt hàng và đồng thời hủy luôn phiếu chờ nhập, bạn có đồng ý tiếp tục?' })}
                    onConfirm={async() => {
                        let {data} = await updateStatusPurchaseOrder({
                            variables: {
                                id: poBill?.id,
                                status: 'canceled'
                            }
                        })
                        if(data?.updateStatusPurchaseOrder?.success) {
                            addToast(formatMessage({defaultMessage: 'Hủy phiếu đặt hàng thành công'}), {appearance: 'success'})
                        } else {
                            addToast(data?.updateStatusPurchaseOrder?.message || formatMessage({defaultMessage: 'Hủy phiếu đặt hàng không thành công'}), {appearance: 'error'})
                        }
                        setModalConfirm(false)
                    }}
                />}
                {!!showConfirmDelete && <ModalConfirm 
                    show={showConfirmDelete}
                    onHide={() => {setShowConfirmDelete(false)}}
                    title={formatMessage({ defaultMessage: 'Hệ thống sẽ thực hiện xóa phiếu này, bạn có đồng ý tiếp tục?' })}
                    onConfirm={async() => {
                        let {data} = await deletePurchaseOrder({
                            variables: {
                                ids: [poBill?.id],
                            }
                        })
                        if(data?.deletePurchaseOrder?.success && data?.deletePurchaseOrder?.errors?.length == 0) {
                            addToast(formatMessage({defaultMessage: 'Xóa phiếu đặt hàng thành công'}), {appearance: 'success'})
                        } else {
                            addToast(data?.deletePurchaseOrder?.message || data?.deletePurchaseOrder?.errors[0]?.message || formatMessage({defaultMessage: 'Xóa phiếu đặt hàng không thành công'}), {appearance: 'error'})
                        }
                        setShowConfirmDelete(false)
                    }}
                />}
                <tr key={key} style={{ borderBottom: '1px solid #D9D9D9' }}>
                    <td style={{ verticalAlign: 'top' }}>
                        <div className="d-flex flex-column">
                            <span className='my-0' style={{cursor: 'pointer'}} onClick={() => {history.push(`/products/po-bill/${poBill?.id}`)}}>{poBill?.code || '--'}</span>
                            {!!poBill?.warehouse_bills?.length && (
                                <>
                                    <span className='text-secondary-custom mt-2'>{formatMessage({ defaultMessage: 'Mã phiếu nhập liên quan' })}:</span>
                                    {poBill?.warehouse_bills?.map(bill => {
                                        return <span className='my-0' style={{cursor: 'pointer'}} onClick={() => {history.push(`/products/warehouse-bill/${bill?.type}/${bill?.id}`)}}>{bill?.code || '--'}</span>
                                    })}
                                </>
                            )}
                        </div>
                    </td>
                    <td style={{ verticalAlign: 'top' }}>
                        <div className="d-flex flex-column">
                            <div className="d-flex flex-column" >
                                <p style={{ color: '#888484' }}>{formatMessage({ defaultMessage: 'Hàng hóa' })}:</p>
                                <span className='my-0'><strong>{formatNumberToCurrency(poBill?.sme_purchase_order_items_aggregate?.aggregate?.count || 0)}</strong></span>
                            </div>
                            <div className="d-flex flex-column">
                                <p style={{ color: '#888484' }}>{formatMessage({ defaultMessage: 'Nhập kho' })}:</p>
                                <p>{poBill?.status == 'completed'
                                    ? <span className='my-0'><span style={{color: colorText}}><strong>{formatNumberToCurrency(poBill?.total_quantity || 0)}</strong></span>/</span>
                                    : <></>
                                }
                                <span className='my-0'><strong>{formatNumberToCurrency(poBill?.total_quantity_plan) || 0}</strong></span>
                                </p>
                            </div>
                        </div>
                    </td>
                    <td style={{ verticalAlign: 'top' }}>
                        <p style={{ color: '#888484' }} >Kho:</p>
                        <span>{poBill?.warehouse?.name || '--'}</span>
                        <p style={{ color: '#888484' }} >Nhãn hàng:</p>
                        <span>{poBill?.brand?.name || '--'}</span>
                    </td>
                    <td style={{ verticalAlign: 'top' }}>
                        <span>{protocolBill}</span>
                    </td>
                    <td style={{ verticalAlign: 'top' }}>
                        <div className="d-flex flex-column">
                            <span className='text-secondary-custom'>{formatMessage({ defaultMessage: 'Thời gian tạo' })}:</span>
                            <span className='my-0'>{poBill?.created_at ? dayjs(poBill?.created_at).format('DD/MM/YYYY HH:mm') : '--'}</span>
                            {
                                poBill?.status == 'approved' && <>
                                <span className='text-secondary-custom'>{formatMessage({ defaultMessage: 'Thời gian duyệt phiếu' })}:</span>
                                <span className='my-0'>{poBill?.updated_at ? dayjs(poBill?.updated_at).format('DD/MM/YYYY HH:mm') : '--'}</span>
                            </>
                            }
                            {
                                poBill?.status == 'completed' && <>
                                    <span className='text-secondary-custom mt-2'>{formatMessage({ defaultMessage: 'Thời gian nhập kho' })}:</span>
                                    <span className='my-0'>{poBill?.completed_at ? dayjs(poBill?.completed_at).format('DD/MM/YYYY HH:mm') : '--'}</span>
                                </>
                            }
                            {
                                poBill?.status == 'canceled' && <>
                                    <span className='text-secondary-custom mt-2'>{formatMessage({ defaultMessage: 'Thời gian hủy' })}:</span>
                                    <span className='my-0'>{poBill?.updated_at ? dayjs(poBill?.updated_at).format('DD/MM/YYYY HH:mm') : '--'}</span>
                                </>
                            }
                        </div>
                    </td>
                    <td style={{ verticalAlign: 'top' }}>
                        {InboundStatus}
                    </td>
                    <td style={{ verticalAlign: 'top' }}>
                        {creator || '--'}
                    </td>
                    <td style={{ verticalAlign: 'top' }}>
                        {renderAction}
                    </td>
                </tr>
        </>
    )
};

export default memo(PoBillRow);