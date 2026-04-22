import { useQuery } from "@apollo/client";
import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import { useIntl } from 'react-intl';
import InfoProduct from '../../../../../components/InfoProduct';
import query_getScProductVariantLinked from '../../../../../graphql/query_getScProductVariantLinked';
import { formatNumberToCurrency } from "../../../../../utils";
// import { countStockAvailable } from "../config";

const PopupProductConnectVariant = ({
    onHide,
    variantId,
    dataStore
}) => {

    const { data: dataVariantLinked, loading } = useQuery(query_getScProductVariantLinked, {
        fetchPolicy: 'network-only',
        variables: {
            list_sme_variant_id: [variantId]
        },
        skip: !variantId
    });
    const ref = useRef(null)
    const { formatMessage } = useIntl()
    const [productVariant, setproductVariant] = useState([]);

    useEffect(() => {
        if (!variantId) {
            setproductVariant([]);
        }
    }, [variantId])

    useEffect(() => {
        const clickEvent = (e) => {
            if (e.target) {
                if (!ref.current?.contains(e.target)) {
                    onHide()
                }
            }
        };
        window.addEventListener("mousedown", clickEvent);
        return () => {
            window.removeEventListener("mousedown", clickEvent);
        };
    }, []);

    useEffect(() => {
        if (!!dataVariantLinked?.scGetProductVariantLinked?.data && dataVariantLinked?.scGetProductVariantLinked?.data.length > 0) {
            setproductVariant(dataVariantLinked?.scGetProductVariantLinked?.data[0].sc_variants);
        } else {
            setproductVariant([]);
        }
    }, [dataVariantLinked]);

    const [optionsStore] = useMemo(
        () => {
            let _options = dataStore?.sc_stores?.map(_store => {
                let _channel = dataStore?.op_connector_channels?.find(_ccc => _ccc.code == _store.connector_channel_code)
                return { label: _store.name, value: _store.id, logo: _channel?.logo_asset_url, connector_channel_code: _store?.connector_channel_code }
            }) || [];

            return [_options];
        }, [dataStore]
    );

    const combinationVariant = (variant) => {
        let combinationVariant = [];

        let _sc_product_attributes_value = variant?.sc_product_attributes_value ? JSON.parse(variant?.sc_product_attributes_value) : []
        let _sc_product_variant_attr = variant?.product?.productVariantAttributes

        let _variantAttributeValue = variant?.product?.variantAttributeValues?.filter(_value => {
            return _sc_product_attributes_value.includes(_value.ref_index)
        })

        _variantAttributeValue.forEach(variant_attr_value => {
            _sc_product_variant_attr.forEach(variant_attr => {
                if (variant_attr_value.sc_variant_attribute_id == variant_attr.id) {
                    combinationVariant.push(variant_attr_value.value)
                }
            });
        });

        return combinationVariant.join(' - ')
    }

    return (
        <div ref={ref}>
            <div>
                {formatMessage({ defaultMessage: 'Hàng hóa' })}
            </div>
            <div className="overlay overlay-block cursor-default pt-4">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-x" viewBox="0 0 16 16" onClick={onHide} style={{ position: 'absolute', top: -20, right: 0, fontSize: 20, cursor: 'pointer' }}>
                    <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708" />
                </svg>
                <div style={{ maxHeight: 316, overflowY: 'auto' }}>
                    {!loading && productVariant?.map(
                        (_variant, index) => {
                            let _store = optionsStore?.find(store => store?.value == _variant?.storeChannel?.id) || {};
                            let _asset = null
                            let _sc_product_attributes_value = null
                            try {
                                let _variantFinded = _variant?.product?.productVariants?.find(__ => __.id == _variant.id);
                                _sc_product_attributes_value = JSON.parse(_variantFinded?.sc_product_attributes_value)
                                let _variantAttributeValue = _variant?.product.variantAttributeValues?.find(_value => {
                                    return _value.scVariantValueAssets?.length > 0 && _sc_product_attributes_value.some(_v => _v == _value.ref_index)
                                })
                                if (!!_variantAttributeValue) {
                                    _asset = _variantAttributeValue.scVariantValueAssets[0]
                                }
                            } catch (error) { }

                            return (
                                <div className="border mb-5 pt-3" key={`-row-variant-${_variant.id}`} >
                                    <div
                                        style={{ padding: '0rem 1rem' }}
                                        key={`choose-connect-${index}`}
                                    >
                                        <div className='row' style={{ padding: '6px 1rem', alignItems: 'center' }}>
                                            <div className='col-12'>
                                                <div style={{ verticalAlign: 'top', display: 'flex', flexDirection: 'row' }}>
                                                    <div style={{
                                                        backgroundColor: '#F7F7FA',
                                                        width: 60, height: 60,
                                                        borderRadius: 2,
                                                        overflow: 'hidden',
                                                        border: 'none',
                                                        minWidth: 60
                                                    }} className='mr-6' >
                                                        <img
                                                            src={_asset?.sme_url}
                                                            alt=''
                                                            style={{ width: 60, height: 60, objectFit: 'contain' }}
                                                            className={'cursor-pointer'}
                                                        />
                                                    </div>
                                                    <div className='w-100'>
                                                        <InfoProduct
                                                            name={_variant?.product?.name}
                                                            sku={_variant?.sku}
                                                        />

                                                        {_sc_product_attributes_value.length > 0 && (
                                                            <p style={{ fontSize: 12 }} className="text-secondary-custom">{combinationVariant(_variant)}</p>
                                                        )}
                                                        <div className="mt-1 d-flex align-items-center justify-content-between" >
                                                            <p>

                                                                <img
                                                                    style={{ width: 10, height: 10 }}
                                                                    alt=''
                                                                    src={_store?.logo}
                                                                    className="mr-2"
                                                                />
                                                                <span >{_store?.label}</span>
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className='d-flex align-items-center p-2 border-top mb-3'>
                                        <b className='mr-4'>{formatMessage({ defaultMessage: 'Tồn kho' })}: {formatNumberToCurrency(_variant?.stock_on_hand || 0)}</b>
                                        <span>{formatMessage({ defaultMessage: 'Giá niêm yết' })}: {formatNumberToCurrency(_variant?.price || 0)}đ</span>
                                    </div>
                                </div>
                            )
                        }
                    )}
                    {!loading && productVariant?.length == 0 &&
                        <p className='text-center'>{formatMessage({ defaultMessage: 'Chưa có hàng hóa' })}</p>
                    }
                    {
                        loading && <div className='text-center w-100' style={{ position: 'absolute' }} >
                            <span className="spinner spinner-primary"></span>
                        </div>
                    }
                </div>
            </div>
        </div>
    )
};

export default memo(PopupProductConnectVariant);