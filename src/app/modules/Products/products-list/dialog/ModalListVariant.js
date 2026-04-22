import React, { memo, useState, useMemo, useCallback } from 'react';
import { Modal } from 'react-bootstrap';
import { useIntl } from 'react-intl';
import InfoProduct from '../../../../../components/InfoProduct';
import AuthorizationWrapper from '../../../../../components/AuthorizationWrapper';
import query_sme_catalog_product_variant_list from '../../../../../graphql/query_sme_catalog_product_variant_list';
import { useQuery } from '@apollo/client';
import { useSelector } from 'react-redux';
import InfoProductCustom from '../../../../../components/InfoProductCustom';
import { formatNumberToCurrency } from '../../../../../utils';
const ModalListVariant = memo(({ onHide, product_id, onShowProductConnectVariant, setDataCombo }) => {
    const {formatMessage} = useIntl()
    const user = useSelector((state) => state.auth.user);
    const {data} = useQuery(query_sme_catalog_product_variant_list, {
        variables: {
            where: {
                product_id: {_eq: product_id},
                status: { _eq: 10}
            }
        }, 
        fetchPolicy: 'cache-and-network'
    })

    const _attributesWarehouse = (data) => {
        const item_attributes = data.attributes;
        let attributes = [];
        if (item_attributes && item_attributes.length > 0) {
            for (let index = 0; index < item_attributes.length; index++) {
                const element = item_attributes[index];
                attributes.push(`${element.sme_catalog_product_attribute_value?.name}`);

            }
            return attributes.join(' - ');
        }
        return null
    }
    return (
        <Modal
            show={true}
            aria-labelledby="example-modal-sizes-title-lg"
            centered
            backdrop={'static'}
            size='lg'
        >
            <Modal.Header>
                <Modal.Title>
                    {formatMessage({ defaultMessage: 'Hàng hóa' })}
                </Modal.Title>
                <span>
                    <i
                        className="drawer-filter-icon fas fa-times icon-md text-right cursor-pointer"
                        onClick={onHide}
                    ></i>
                </span>
            </Modal.Header>
            <Modal.Body className="overlay overlay-block cursor-default text-center">
                {data?.sme_catalog_product_variant?.filter(item => !item?.product_status_id)?.map((_variant, index) => {
                    console.log(_variant)
                    return <div className='row mt-2 d-flex align-items-start pb-4' style={{ borderBottom: index == data?.sme_catalog_product_variant?.filter(item => !item?.product_status_id)?.length - 1 ? 'none' : '1px solid #c9c9c9'}}>
                        <div className='col-8'>
                            <div style={{ verticalAlign: 'top', display: 'flex', flexDirection: 'row' }}>
                                    <div className='d-flex align-items-start' style={{flexDirection: 'column'}}>
                                        <div className='d-flex align-items-center'>
                                            <InfoProductCustom
                                                name={_variant?.sku}
                                                short={true}
                                                sku={_variant?.variant_full_name}
                                                url={!_variant?.attributes?.length ? `/products/${_variant?.is_combo == 1 ? 'edit-combo' : 'edit'}/${_variant.product_id}` : `/products/stocks/detail/${_variant?.id}`}
                                            />
                                            {
                                                _variant?.is_combo == 1 && (
                                                    <span onClick={() => {
                                                        setDataCombo(_variant.combo_items)
                                                        onHide()
                                                    }} className='text-primary cursor-pointer ml-2'>Combo</span>
                                                )
                                            }
                                        </div>
                                        <p className='font-weight-normal fs-12 text-secondary-custom' >{_attributesWarehouse(_variant)}</p>
                                        <p className='my-0' style={{fontWeight: 'bold'}}>
                                            <span>{formatMessage({defaultMessage: 'Giá bán:'})}</span>
                                            <span className='ml-2'>{formatNumberToCurrency(_variant?.price)} đ</span>
                                        </p>
                                    </div>
                            </div>
                        </div>
                        <div className='col-4'>
                            <AuthorizationWrapper keys={['product_store_connect_view']}>
                                <p
                                    className={`${_variant.sc_variant_linked_aggregate.aggregate.count ? 'text-primary cursor-pointer' : "text-secondary-custom"} ` + 'fs-12 mb-0'}
                                    onClick={() => {
                                        if (user?.is_subuser && !['product_store_connect_view']?.some(key => user?.permissions?.includes(key))) {
                                            return
                                        }
                                        if (_variant.sc_variant_linked_aggregate.aggregate.count == 0) return;
                                        onShowProductConnectVariant(_variant.id);
                                        onHide()
                                    }}
                                >

                                    {_variant.sc_variant_linked_aggregate.aggregate.count || 0} {formatMessage({ defaultMessage: 'liên kết' })}
                                </p>
                            </AuthorizationWrapper>
                        </div>
                    </div>
                })}
                
            </Modal.Body>
        </Modal>
    )
});

export default ModalListVariant;