import React, { memo, useMemo, useState } from "react";
import { useHistory, useLocation } from "react-router-dom";
import { Dropdown } from "react-bootstrap";
import dayjs from 'dayjs';
import _ from "lodash";
import { formatNumberToCurrency } from "../../../../utils";
import { useIntl } from 'react-intl';
import StoreView from "../../../../components/StoreView";
import AuthorizationWrapper from "../../../../components/AuthorizationWrapper";
import LoadingDialog from "../../Products/product-new/LoadingDialog";
import { useMutation } from "@apollo/client";
import { useToasts } from "react-toast-notifications";
import queryString from 'querystring'
import mutate_userPushWarehouseBillFulfillment from "../../../../graphql/mutate_userPushWarehouseBillFulfillment";
import { Checkbox } from '../../../../_metronic/_partials/controls'

const WarehouseBillRowKiotViet = ({ key, wareHouseBill, stores, channels, ids, setIds }) => {
    const { formatMessage } = useIntl();
    const history = useHistory();
    const { addToast } = useToasts();
    const params = queryString.parse(useLocation().search.slice(1, 100000));
    
    const [userPushWarehouseBillFulfillment, {loading: loadingUserPushWarehouseBillFulfillment}] = useMutation(mutate_userPushWarehouseBillFulfillment, {
        awaitRefetchQueries: true,
        refetchQueries: ['userGetCountWarehouseBillSyncFulfillment', 'userGetListWarehouseBillSyncFulfillment']
    })

    const renderAction = useMemo(
        () => {
            return (
                <Dropdown drop='down' >
                    <Dropdown.Toggle className='btn-outline-secondary' >
                        {formatMessage({ defaultMessage: 'Chọn' })}
                    </Dropdown.Toggle>
                    <Dropdown.Menu>
                        <AuthorizationWrapper keys={['warehouse_bill_action_kiotviet']}>
                            {+params?.push_status != 1 && <Dropdown.Item
                                className="mb-1 d-flex"
                                onClick={async e => {
                                    e.preventDefault();
                                    let {data} = await userPushWarehouseBillFulfillment({
                                        variables: {
                                            userPushWarehouseBillFulfillmentInput: {
                                                providerConnectedId: +params?.id,
                                                warehouseBillIds: [+wareHouseBill?.id]
                                            }
                                        }
                                    })
                                    if (data?.userPushWarehouseBillFulfillment?.success && !data?.userPushWarehouseBillFulfillment?.errors?.length) {
                                        addToast(formatMessage({defaultMessage: 'Đẩy đơn thành công'}), {appearance: 'success'})
                                    } else {
                                        addToast(data?.userPushWarehouseBillFulfillment?.message ||data?.userPushWarehouseBillFulfillment?.errors?.[0]?.message || formatMessage({defaultMessage: 'Đẩy đơn thất bại'}), {appearance: 'error'})
                                    }
                                }}>
                                {params?.push_status == 2 ? formatMessage({ defaultMessage: 'Đẩy lại đơn' }) : formatMessage({ defaultMessage: 'Đẩy đơn' })}
                            </Dropdown.Item>}
                        </AuthorizationWrapper>
                        <AuthorizationWrapper keys={['warehouse_bill_view']}>
                            <Dropdown.Item
                                className="mb-1 d-flex"
                                onClick={async e => {
                                    e.preventDefault();

                                    history.push(`/products/warehouse-bill/${wareHouseBill?.type}/${wareHouseBill?.id}?provider_connected_id=${params?.id}`);
                                }}>
                                {formatMessage({ defaultMessage: 'Xem chi tiết' })}
                            </Dropdown.Item>
                        </AuthorizationWrapper>
                    </Dropdown.Menu>
                </Dropdown>
            )
        }, []
    );

    const [_store, _channel] = useMemo(() => {
        let _s = stores?.find?.(__ => __.id == wareHouseBill?.store_id)
        let _c = channels?.find(__ => __.code == _s?.connector_channel_code)
        return [_s, _c]
    }, [wareHouseBill?.store_id, stores, channels])
    const colorText = useMemo(() => {
        if(wareHouseBill?.total_quantity == wareHouseBill?.total_quantity_plan) {
            return '#000'
        } else if (wareHouseBill?.total_quantity > wareHouseBill?.total_quantity_plan) {
            return '#0ADC70'
        } else {
            return '#ff2a2d'
        }
    }, [wareHouseBill])

    const statusText = useMemo(() => {
        if(wareHouseBill?.sync_status == 2) {
            return {
                text:'Đẩy đơn lỗi',
                color: '#ff2a2d'
            }
        } else if (wareHouseBill?.sync_status == 1 || wareHouseBill?.sync_status == 3) {
            return {
                text:'Đẩy đơn thành công',
                color: '#0ADC70'
            }
        } else {
            return {
                text: 'Chưa đẩy đơn',
                color: '#000'
            }
        }
    }, [wareHouseBill])
    const isSelected = ids.some(_id => _id.id == wareHouseBill.id)

    return (
        <>
            <LoadingDialog show={loadingUserPushWarehouseBillFulfillment} />
            <tr key={key} style={{ borderBottom: '1px solid #D9D9D9' }}>
                {params?.push_status != 1 && (
                    <td style={{ verticalAlign: 'top', borderRight: 'none' }}>
                        <Checkbox
                            inputProps={{ 'aria-label': 'checkbox' }}
                            isSelected={isSelected}
                            onChange={(e) => {
                                if (isSelected) {
                                    setIds(prev => prev.filter(_id => _id.id != wareHouseBill.id));
                                } else {
                                    setIds(prev => prev.concat([wareHouseBill]));
                                }
                            }}
                        />
                    </td>
                )}
                <td style={{ verticalAlign: 'top' }}>
                    <div className="d-flex flex-column justify-content-center">
                        <span className='my-0' style={{cursor: 'pointer'}} onClick={() => {history.push(`/products/warehouse-bill/${wareHouseBill?.type}/${wareHouseBill?.id}?provider_connected_id=${params?.id}`)}}>{wareHouseBill?.code || '--'}</span>
                        <span className='text-secondary-custom mt-2'>{formatMessage({ defaultMessage: 'Mã đơn hàng' })}:</span>
                        <span className='my-0'>{wareHouseBill?.order_code || '--'}</span>
                        <span className='text-secondary-custom mt-2'>{formatMessage({ defaultMessage: 'Mã vận đơn' })}:</span>
                        <span className='my-0'>{wareHouseBill?.shipping_code || '--'}</span>
                    </div>
                </td>
                {wareHouseBill?.type != 'in' && <td style={{ verticalAlign: 'center' }}>
                    <div className="d-flex flex-column">
                        <div className="d-flex align-items-center">
                            <span>{formatMessage({ defaultMessage: 'Số lượng hàng hóa' })}:</span>
                            <span className='my-0 ml-2'><strong>{formatNumberToCurrency(wareHouseBill?.total_variant || 0)}</strong></span>
                        </div>
                        <div className="d-flex align-items-center mt-2">
                            <span>
                                {formatMessage({ defaultMessage: 'Số lượng xuất kho' })}:
                            </span>
                            <span className='my-0 ml-2'><strong>{formatNumberToCurrency(_.sumBy(wareHouseBill?.bill_items, (_bill) => _bill?.quantity) || 0)}</strong></span>
                        </div>
                    </div>
                </td>}
                {wareHouseBill?.type == 'in' && <td style={{ verticalAlign: 'center' }}>
                    <div className="d-flex flex-column">
                        <div className="d-flex align-items-center">
                            <span>{formatMessage({ defaultMessage: 'Hàng hóa' })}:</span>
                            <span className='my-0 ml-2'><strong>{formatNumberToCurrency(wareHouseBill?.bill_items?.length || 0)}</strong></span>
                        </div>
                        <div className="d-flex align-items-center mt-2">
                            <span>
                                {formatMessage({ defaultMessage: 'Nhập kho' })}:
                            </span>
                            {wareHouseBill?.status == 'complete'
                            ? <span className='my-0 ml-2'><span style={{color: colorText}}><strong>{formatNumberToCurrency(wareHouseBill?.total_quantity || 0)}</strong></span>/</span>
                            : <></>}
                            <span className='my-0 ml-2'><strong>{formatNumberToCurrency(wareHouseBill?.total_quantity_plan) || 0}</strong></span>
                        </div>
                    </div>
                </td>}
                <td style={{ verticalAlign: 'center' }}>
                    <p style={{ color: '#888484' }} >Gian hàng:</p>
                    <StoreView store={_store} channel={_channel} />
                    <p style={{ color: '#888484' }} >Từ kho:</p>
                    <span>{wareHouseBill?.from_branch || '--'}</span>
                    <p style={{ color: '#888484' }} >Đến kho:</p>
                    <span>{wareHouseBill?.to_branch || '--'}</span>
                </td>
                <td className="text-center" style={{color: statusText?.color}}>
                    {statusText?.text}
                </td>
                <td>
                    <div className="d-flex flex-column">
                        <span className='text-secondary-custom'>{formatMessage({ defaultMessage: 'Thời gian tạo' })}:</span>
                        <span className='my-0'>{dayjs(wareHouseBill?.created_at).format('DD/MM/YYYY HH:mm')}</span>
                        <span className='text-secondary-custom mt-2'>{formatMessage({ defaultMessage: 'Thời gian đẩy đơn' })}:</span>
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

export default memo(WarehouseBillRowKiotViet);