import React, { useMemo, useCallback, memo, useState } from 'react';
import { useIntl } from "react-intl";
import { Modal } from 'react-bootstrap';
import Table from 'rc-table';
import { useQuery } from '@apollo/client';
import { toAbsoluteUrl } from '../../../../../_metronic/_helpers';
import { formatNumberToCurrency } from '../../../../../utils';
import { groupBy, sum } from 'lodash';
import dayjs from 'dayjs';
import query_warehouse_bills_stock from '../../../../../graphql/query_warehouse_bills_stock';

const WarehouseBillList = ({ onHide, idVariant, currentSmeWarehouse, skuVariant, stockAllocated }) => {
    const { formatMessage } = useIntl();
    const [billItems, setBillItems] = useState([])
    const { data, loading } = useQuery(query_warehouse_bills_stock, {
        fetchPolicy: 'network-only',
        variables: {
            where: {
                warehouse: { 
                    id: {
                        _eq: currentSmeWarehouse?.id
                    }
                },
                status: {
                    _eq: "new"
                },
                type: {
                    _eq: 'out'
                },
                bill_items: {
                    variant_id: { _eq: idVariant},
                    quantity: {_neq: 0}
                }
                // warehouse_reserve_ticket: { status: { _eq: "processing" } }
            }
        },
    });

    const columns = [
        {
            title: formatMessage({ defaultMessage: 'Tên phiếu xuất' }),
            dataIndex: 'name',
            key: 'name',
            align: 'left',
            width: '30%',
            render: (_item, record) => {
                return <span className='cursor-pointer' onClick={() => window.open(`/products/warehouse-bill/out/${record?.id}`, '_blank')}>{record?.code}</span>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Số lượng' }),
            dataIndex: 'quantity',
            key: 'quantity',
            align: 'center',
            width: '15%',
            render: (item, record) => {
                console.log(record?.bill_items)
                const list_item = record?.bill_items?.filter(item => item?.variant_id == idVariant)
                const quantity = sum(list_item?.map(item => item?.quantity) || [])
                return <span>{formatNumberToCurrency(quantity)}</span>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Đơn hàng liên quan' }),
            dataIndex: 'status',
            key: 'status',
            align: 'center',
            width: '20%',
            render: (item, record) => {
                return <>
                    <span>{record?.order_code || '--'}</span>
                </>
            }
        },
    ];

    return (
        <Modal
            show={!!idVariant}
            aria-labelledby="example-modal-sizes-title-sm"
            dialogClassName={'body-dialog-connect modal-info-ticket'}
            centered
            backdrop={true}
        >
            <Modal.Header>
                <Modal.Title>
                    {formatMessage({ defaultMessage: 'Thông tin phiếu tạm giữ tồn' })}
                </Modal.Title>
                <span>
                    <i
                        className="drawer-filter-icon fas fa-times icon-md text-right cursor-pointer"
                        onClick={onHide}
                    ></i>
                </span>
            </Modal.Header>
            <Modal.Body className="overlay overlay-block cursor-default">
                <div className='mb-4 d-flex justify-content-between'>
                    <span>{formatMessage({ defaultMessage: 'Tổng tồn tạm giữ: {name}' }, { name: stockAllocated})}</span>
                    <span>{formatMessage({ defaultMessage: 'Mã SKU hàng hoá: {name}' }, { name: skuVariant })}</span>
                    <span>{formatMessage({ defaultMessage: 'Kho vật lý: {name}' }, { name: currentSmeWarehouse?.name })}</span>
                </div>
                <div style={{ position: 'relative' }}>
                    {loading && (
                        <div style={{ position: 'absolute', top: '50%', left: '50%', zIndex: 99 }}>
                            <span className="spinner spinner-primary" />
                        </div>
                    )}
                    <Table
                        style={loading ? { opacity: 0.4 } : {}}
                        className="upbase-table"
                        columns={columns}
                        data={data?.warehouse_bills || []}
                        emptyText={<div className='d-flex flex-column align-items-center justify-content-center my-10'>
                            <img src={toAbsoluteUrl("/media/empty.png")} alt="image" width={80} />
                            <span className='mt-4'>{formatMessage({ defaultMessage: 'Chưa có phiếu xuất kho nào' })}</span>
                        </div>}
                        tableLayout="auto"
                        scroll={{ y: 350 }}
                        sticky={{ offsetHeader: 0 }}
                    />
                </div>
            </Modal.Body>
        </Modal>
    )
}

export default memo(WarehouseBillList);