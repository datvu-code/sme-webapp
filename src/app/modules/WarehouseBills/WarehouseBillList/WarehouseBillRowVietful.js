import React, { memo, useMemo, useState } from "react";
import { useHistory, useLocation } from "react-router-dom";
import { Dropdown } from "react-bootstrap";
import dayjs from 'dayjs';
import _ from "lodash";
import { formatNumberToCurrency } from "../../../../utils";
import { useIntl } from 'react-intl';
import LoadingDialog from "../../Products/product-new/LoadingDialog";
import { useMutation } from "@apollo/client";
import { useToasts } from "react-toast-notifications";
import queryString from 'querystring'
import { Checkbox } from '@/ui/common'
import mutate_userPushchaseOrderFulfillment from "../../../../graphql/mutate_userPushchaseOrderFulfillment";

const WarehouseBillRowVietful = ({ key, wareHouseBill, ids, setIds, dataWarehouse }) => {
    const { formatMessage } = useIntl();
    const history = useHistory();
    const { addToast } = useToasts();
    const params = queryString.parse(useLocation().search.slice(1, 100000));
    
    const [userPushPushchaseOrderFulfillment, {loading: loadingUserPushPushchaseOrderFulfillment}] = useMutation(mutate_userPushchaseOrderFulfillment, {
        awaitRefetchQueries: true,
        refetchQueries: ['userGetCountPushchaseOrderSyncFulfillment', 'userGetListPushchaseOrderSyncFulfillment']
    })

    const renderAction = useMemo(
        () => {
            return (
                <Dropdown drop='down' >
                    <Dropdown.Toggle className='btn-outline-secondary' >
                        {formatMessage({ defaultMessage: 'Chọn' })}
                    </Dropdown.Toggle>
                    <Dropdown.Menu>
                            {+params?.push_status != 1 && !!params?.push_status && wareHouseBill?.status != 'canceled' && <Dropdown.Item
                                className="mb-1 d-flex"
                                onClick={async e => {
                                    e.preventDefault();
                                    let {data} = await userPushPushchaseOrderFulfillment({
                                        variables: {
                                            userSyncPurchaseOrderFulfillment: {
                                                purchaseOrderIds: [+wareHouseBill?.id]
                                            }
                                        }
                                    })
                                    if (data?.userPushPurchaseOrderFulfillment?.success && !data?.userPushPurchaseOrderFulfillment?.errors?.length) {
                                        addToast(formatMessage({defaultMessage: 'Đẩy phiếu thành công'}), {appearance: 'success'})
                                    } else {
                                        addToast(data?.userPushPurchaseOrderFulfillment?.errors?.[0]?.message || formatMessage({defaultMessage: 'Đẩy phiếu thất bại'}), {appearance: 'error'})
                                    }
                                }}>
                                {formatMessage({ defaultMessage: 'Đẩy phiếu' })}
                            </Dropdown.Item>}
                            <Dropdown.Item
                                className="mb-1 d-flex"
                                onClick={async e => {
                                    e.preventDefault();
                                    history.push(`/products/po-bill/${wareHouseBill?.id}`);
                                }}>
                                {formatMessage({ defaultMessage: 'Xem chi tiết' })}
                            </Dropdown.Item>
                    </Dropdown.Menu>
                </Dropdown>
            )
        }, [wareHouseBill, params?.push_status]
    );

    const colorText = useMemo(() => {
        if(wareHouseBill?.total_quantity == wareHouseBill?.total_quantity_plan) {
            return '#000'
        } else if (wareHouseBill?.total_quantity > wareHouseBill?.total_quantity_plan) {
            return '#0ADC70'
        } else {
            return '#ff2a2d'
        }
    }, [wareHouseBill])

    const warehouse = useMemo(() => {
        if (!dataWarehouse?.smeWarehouse?.data?.length) return '--'
        return dataWarehouse?.smeWarehouse?.data?.find(item => item?.id == wareHouseBill?.warehouse_id)
    }, [dataWarehouse, wareHouseBill])
    const isSelected = ids.some(_id => _id.id == wareHouseBill.id)

    return (
        <>
            <LoadingDialog show={loadingUserPushPushchaseOrderFulfillment} />
            <tr key={key} style={{ borderBottom: '1px solid #D9D9D9' }}>
                <td style={{ verticalAlign: 'top', borderRight: 'none' }}>
                    <Checkbox
                        isSelected={isSelected}
                        onChange={() => {
                            if (isSelected) {
                                setIds(prev => prev.filter(_id => _id.id != wareHouseBill.id))
                            } else {
                                setIds(prev => prev.concat([wareHouseBill]))
                            }
                        }}
                    />
                </td>
                <td style={{ verticalAlign: 'top' }}>
                    <div className="d-flex flex-column justify-content-center">
                        <span className='text-secondary-custom'>{formatMessage({ defaultMessage: 'Mã phiếu PO' })}:</span>
                        <span className='my-0  cursor-pointer' onClick={async e => {
                            e.preventDefault();
                            history.push(`/products/po-bill/${wareHouseBill?.id}`);
                        }}>{wareHouseBill?.code || '--'}</span>
                        <span className='text-secondary-custom mt-2'>{formatMessage({ defaultMessage: 'Mã IR' })}:</span>
                        <span className='my-0'>{wareHouseBill?.provider_ref_code || '--'}</span>
                    </div>
                    {wareHouseBill?.status == 'canceled' && <p className="text-warning text-right" style={{fontWeight: 'bold'}}>{formatMessage({defaultMessage: 'Đã hủy'})}</p>}
                </td>
                <td style={{ verticalAlign: 'center' }}>
                    <div className="d-flex flex-column">
                        <div className="d-flex align-items-center">
                            <span>{formatMessage({ defaultMessage: 'Số lượng hàng hóa' })}:</span>
                            <span className='my-0 ml-2'><strong>{formatNumberToCurrency(wareHouseBill?.total_variant || 0)}</strong></span>
                        </div>
                        <div className="d-flex align-items-center mt-2">
                            <span>
                                {formatMessage({ defaultMessage: 'Số lượng nhập kho' })}:
                            </span>
                            {wareHouseBill?.status == 'completed'
                            ? <span className='my-0 ml-2'><span style={{color: colorText}}><strong>{formatNumberToCurrency(wareHouseBill?.total_quantity || 0)}</strong></span>/</span>
                            : <></>}
                            <span className='my-0 ml-2'><strong>{formatNumberToCurrency(wareHouseBill?.total_quantity_plan) || 0}</strong></span>
                        </div>
                    </div>
                </td>
                <td style={{ verticalAlign: 'center' }}>
                    {warehouse?.name}
                </td>
                <td style={{ verticalAlign: 'center' }}>
                    <div className="d-flex flex-column">
                        <span className='text-secondary-custom'>{formatMessage({ defaultMessage: 'Thời gian tạo' })}:</span>
                        <span className='my-0'>{dayjs(wareHouseBill?.created_at).format('DD/MM/YYYY HH:mm')}</span>
                        <span className='text-secondary-custom mt-2'>{formatMessage({ defaultMessage: 'Thời gian đẩy phiếu' })}:</span>
                        <span className='my-0'>{wareHouseBill?.sync_at ? dayjs(wareHouseBill?.sync_at).format('DD/MM/YYYY HH:mm') : '--'}</span>
                    </div>
                </td>
                <td style={{ verticalAlign: 'center', textAlign:'center' }}>
                    {renderAction}
                </td>
            </tr>
            {wareHouseBill?.sync_status == 2 && <tr>
                <td colSpan={7} style={{ padding: '7px', color: '#F80D0D', background: 'rgba(254, 86, 41, 0.31)' }}>
                    {wareHouseBill?.sync_error_msg}
                </td>
            </tr>}
        </>
    )
};

export default memo(WarehouseBillRowVietful);