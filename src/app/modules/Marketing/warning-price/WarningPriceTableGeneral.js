import React, { useEffect, useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import { toAbsoluteUrl } from '../../../../_metronic/_helpers';
import { formatNumberToCurrency } from '../../../../utils';
import queryString from 'query-string';
import { useLocation } from 'react-router-dom';
import InfoProduct from '../../../../components/InfoProduct';
import HoverImage from '../../../../components/HoverImage';
import ModalDetailCampaignPrice from './ModalDetailCampaignPrice';
import { useQuery } from '@apollo/client';
import query_mktListWarningVariant from '../../../../graphql/query_mktListWarningVariant';
import { queryGetScProductVariants3 } from '../Constants';
import _ from 'lodash';
import { TableBasic } from '@/ui/common';

const WarningPriceTableGeneral = ({ dataStoreAndChannel, onPaginationChange }) => {
    const location = useLocation();
    const params = queryString.parse(location.search.slice(1, 100000));
    const { formatMessage } = useIntl();
    const [dataTable, setDataTable] = useState([]);

    const [limit, page] = useMemo(() => {
        return [params?.limit ? Number(params?.limit) : 25, params?.page ? Number(params?.page) : 1]
    }, [params?.limit, params?.page]);

    const channel = useMemo(() => {
        return params?.channel || ""
    }, [params?.channel])

    const name = useMemo(() => {
        return params?.name || ""
    }, [params?.name])

    const storeID = useMemo(() => {
        return (params?.store?.split(",") || [])?.filter(Boolean)?.map(s => Number(s));
    }, [params?.store]);

    const [showModalDetailCampaignPrice, setShowModalDetailCampaignPrice] = useState(null);

    const { data: warningPriceData, loading, error, refetch: refetchWarningPrice } = useQuery(query_mktListWarningVariant, {
        variables: {
            ...(!!channel ? { connector_channel_code: channel } : {}),
            page: page,
            per_page: limit,
            ...(!!name ? { search_keyword: name } : {}),
            ...(!!storeID ? { store_ids: storeID } : {})
        },
    });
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

    const totalRecord = warningPriceData?.mktWarningVariantAggregate?.count || 0;
    const count = warningPriceData?.mktListWarningVariant?.length;

    useEffect(() => {
        const list = warningPriceData?.mktListWarningVariant;
        if (!list?.length) {
            setDataTable([]);
            return;
        }
        const scVariantIds = list.map(v => v?.sc_variant_id);
        (async () => {
            const scVariants = await queryGetScProductVariants3(scVariantIds);
            setDataTable(list.map(v => {
                const variant = scVariants?.find(sv => sv?.id == v?.sc_variant_id);
                if (!variant) return v;
                let _asset = null;
                try {
                    let _sc_product_attributes_value = JSON.parse(variant.sc_product_attributes_value);
                    let _variantAttributeValue = variant?.product?.variantAttributeValues?.find(_value => {
                        return _value.scVariantValueAssets?.length > 0 && _sc_product_attributes_value.some(_v => _v == _value.ref_index);
                    });
                    if (!!_variantAttributeValue) {
                        _asset = _variantAttributeValue.scVariantValueAssets[0];
                    }
                } catch (e) { }
                try {
                    if (!_asset) {
                        let _variantAttributeValue = _.sortBy(variant?.product?.productAssets || [], 'position');
                        if (!!_variantAttributeValue?.length) {
                            _asset = _variantAttributeValue[0];
                        }
                    }
                } catch (e) { }

                return {
                    ...v,
                    variant_asset: _asset?.sme_url,
                    sc_product_id: variant?.sc_product_id,
                    variant_name_attr: combinationVariant(variant),
                };
            }));
        })();
    }, [warningPriceData?.mktListWarningVariant]);

    const columns = useMemo(() => [
        {
            title: formatMessage({ defaultMessage: 'Hàng hoá' }),
            dataIndex: 'name',
            key: 'name',
            align: 'left',
            width: '35%',
            render: (_item, record) => {
                return <div style={{ verticalAlign: 'top', display: 'flex', flexDirection: 'row' }}>
                    <div style={{
                        backgroundColor: '#F7F7FA',
                        width: 40, height: 40,
                        borderRadius: 8,
                        overflow: 'hidden',
                        minWidth: 40
                    }} className='tw-mr-2' >
                        {!!record?.variant_asset && <HoverImage
                            placement="right"
                            defaultSize={{ width: 40, height: 40 }}
                            size={{ width: 320, height: 320 }}
                            url={record?.variant_asset}
                        />}
                    </div>
                    <div>
                        <InfoProduct
                            name={record?.name}
                            short={true}
                            url={`/product-stores/edit/${record?.sc_product_id}`}   
                            sku={record?.sku}
                            // productOrder={true}
                        />
                        <p style={{ fontSize: 12 }} className="text-secondary-custom">{record?.variant_name_attr}</p>

                    </div>
                </div>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Gian hàng' }),
            dataIndex: 'store_id',
            key: 'store',
            align: 'center',
            width: '15%',
            render: (_item, record) => {
                const storeId = record?.store_id;
                const store = dataStoreAndChannel?.sc_stores?.find(item => item?.id == storeId);
                const channel = dataStoreAndChannel?.op_connector_channels?.find(item => item?.code == store?.connector_channel_code);
                return <div className='tw-flex tw-items-center'> <img src={channel?.logo_asset_url} style={{ width: 20, height: 20, marginRight: 8 }} alt="" /> <p> {store?.name} </p></div>;
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Giá niêm yết' }),
            dataIndex: 'price',
            key: 'listed_price',
            align: 'center',
            width: '10%',
            render: (_item, record) => {
                return <span>{formatNumberToCurrency(_item)}đ</span>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Giá tối thiểu' }),
            dataIndex: 'min_price',
            key: 'min_price',
            align: 'center',
            width: '10%',
            render: (_item, record) => {
                return <span>{formatNumberToCurrency(_item)}đ</span>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Giá cuối' }),
            dataIndex: 'min_apply_campaign_price',
            key: 'min_apply_campaign_price',
            align: 'center',
            width: '10%',
            render: (_item, record) => {
                return <span>{formatNumberToCurrency(_item)}đ</span>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Cảnh báo' }),
            dataIndex: 'total_warning_price',
            key: 'total_warning_price',
            align: 'center',
            width: '15%',
            render: (_item, record) => {
                return <span className='text-primary cursor-pointer'
                    onClick={() => {
                        setShowModalDetailCampaignPrice(record)
                    }}>
                    {_item}&nbsp; {formatMessage({ defaultMessage: 'cảnh báo' })}</span>
            }
        },

    ], [dataStoreAndChannel, formatMessage]);

    const pagination = useMemo(() => ({
        page,
        totalPage: Math.ceil(totalRecord / limit) || 0,
        loading,
        limit,
        totalRecord,
        count: count ?? 0,
        basePath: location.pathname,
        showOptions: true,
    }), [page, limit, totalRecord, loading, count, location.pathname]);

    useEffect(() => {
        if (typeof onPaginationChange === 'function') {
            onPaginationChange(pagination);
        }
    }, [onPaginationChange, pagination]);

    return (
        <div className="tw-w-full">
            <TableBasic
                columns={columns}
                data={dataTable}
                rowKey="sc_variant_id"
                tableLayout="auto"
                loading={loading}
                error={!!error}
                refetch={refetchWarningPrice}
                emptyMessage={formatMessage({ defaultMessage: 'Không có hàng hoá nào bị cảnh báo' })}
            />
            {!!showModalDetailCampaignPrice && (
                <ModalDetailCampaignPrice
                    currentVariantData={showModalDetailCampaignPrice}
                    onHide={() => setShowModalDetailCampaignPrice(null)}
                />
            )}
        </div>
    );
}

export default WarningPriceTableGeneral
