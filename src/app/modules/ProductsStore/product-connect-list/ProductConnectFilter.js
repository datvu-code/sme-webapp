import { useQuery } from "@apollo/client";
import _ from 'lodash';
import queryString from 'querystring';
import React, { memo, useEffect, useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import { useHistory, useLocation } from "react-router-dom";
import op_connector_channels from "../../../../graphql/op_connector_channels";
import query_scStatisticScProducts from "../../../../graphql/query_scStatisticScProducts";
import query_scStatisticSmeVariants from '../../../../graphql/query_scStatisticSmeVariants';
import query_sc_stores_basic from "../../../../graphql/query_sc_stores_basic";
import ProductCount from "./ProductCount";
import ProductStockCount from "./ProductStockCount";
import { Card, CardBody } from "../../../../_metronic/_partials/controls";
import { Input, ReSelectStandalone, RadioButtonGroup } from "@/ui/common";

const ProductConnectFilter = ({ product_type }) => {
    const { formatMessage } = useIntl();
    const history = useHistory()
    // const { addToast } = useToasts();
    const location = useLocation();

    const OPTIONS_STATUS_PRODUCT = [
        { label: formatMessage({ defaultMessage: 'Hoạt động' }), value: 10 },
        { label: formatMessage({ defaultMessage: 'Đã ẩn' }), value: 0 },
        { label: formatMessage({ defaultMessage: 'Vi phạm' }), value: 4 },
    ];

    const [search, setSearch] = useState('');

    const params = queryString.parse(location.search.slice(1, 100000))
    let currentChannel = params?.channel || 'shopee';
    const currentType = params?.type || 'product';
    const currentStore = params?.store;

    // const [currentCategory, setCurrentCategory] = useState([]);
    const { data: dataStore, loading } = useQuery(query_sc_stores_basic, {
        fetchPolicy: 'cache-and-network'
    })

    const { data } = useQuery(op_connector_channels, {
        variables: {
            context: 'product'
        },
        fetchPolicy: 'cache-and-network'
    })

    // const { data: dataCategories } = useQuery(op_sale_channel_categories, {
    //     variables: {
    //         connector_channel_code: currentChannel
    //     },
    //     // fetchPolicy: 'cache-and-network'
    // });
    useEffect(() => {
        setSearch(params?.name ?? '');
    }, [params?.name]);


    const [options,] = useMemo(() => {
        let _options = dataStore?.sc_stores?.filter(_store => _store.status == 1 && (_store.connector_channel_code == currentChannel)).map(_store => {
            let _channel = dataStore?.op_connector_channels?.find(_ccc => _ccc.code == _store.connector_channel_code)
            return {
                label: _store.name,
                value: _store.id,
                logo: _channel?.logo_asset_url,
                connector_channel_code: _store.connector_channel_code,
                connector_channel_name: _channel.name
            }
        }) || [];

        return [_options];
    }, [dataStore, currentChannel]);

    let store_id = useMemo(() => {
        try {
            let store = !!params?.store ? parseInt(params?.store) : null
            if (!store || Number.isNaN(store)) {
                return null
            }
            return store
        } catch (error) {
            return null
        }
    }, [params.store]);

    let filter_map_sme = useMemo(() => {
        let filter_map_sme = Number(params?.filter_map_sme);
        if (!isNaN(filter_map_sme)) {
            return filter_map_sme
        }
        return null
    }, [params?.filter_map_sme]);

    const { data: dataStatis, error, loading: loadingStatics } = useQuery(query_scStatisticScProducts, {
        fetchPolicy: 'cache-and-network',
        variables: {
            store_id: store_id,
            q: !!params.name ? params.name : '',
            filter_map_sme,
            product_type
        }
    });

    const { data: dataStaticsVariant, loading: loadingStaticsVariant } = useQuery(query_scStatisticSmeVariants, {
        fetchPolicy: 'cache-and-network',
        variables: {
            store_id: store_id,
            q: !!params.name ? params.name : '',
        }
    });

    const channelRadioOptions = useMemo(() => {
        if (!data?.op_connector_channels) return [];
        return data.op_connector_channels.map(_channel => {
            let totalProduct;
            if (product_type == 1) {
                const statics = dataStatis?.scStatisticScProducts?.find(_static => _static.connector_channel_code == _channel.code);
                totalProduct = statics?.total_product;
            } else {
                const staticsVariant = dataStaticsVariant?.scStatisticSmeVariants?.find(_static => _static.connector_channel_code == _channel.code);
                if (filter_map_sme === 1) {
                    totalProduct = staticsVariant?.group?.count_linked;
                } else if (filter_map_sme === 0) {
                    totalProduct = staticsVariant?.group?.count_not_link;
                } else {
                    totalProduct = staticsVariant?.group?.total;
                }
            }
            return {
                value: _channel.code,
                label: _channel.name,
                icon: _channel.logo_asset_url,
                secondaryLabel: totalProduct != null ? `${totalProduct}` : '--',
            };
        });
    }, [data?.op_connector_channels, product_type, dataStatis, dataStaticsVariant, filter_map_sme]);

    return (
        <Card className="tw-mb-0">
            <CardBody className="tw-p-4">
                {!!data && channelRadioOptions.length > 0 && (
                    <div className="tw-mb-4">
                        <RadioButtonGroup
                            name="connect-channel"
                            options={channelRadioOptions}
                            value={currentChannel}
                            onChange={(code) => {
                                history.push(`/product-stores/connect?${queryString.stringify(_.omit({
                                    ...params,
                                    page: 1,
                                    channel: code,
                                }, 'store'))}`);
                            }}
                            direction="row"
                            gap="10px"
                        />
                    </div>
                )}
                <div className="tw-flex tw-flex-wrap tw-items-end tw-gap-x-4 tw-gap-y-3 tw-mb-0">
                    <div className="tw-flex-1 tw-min-w-[140px]" style={{ zIndex: 22 }}>
                        <Input
                            value={search ?? ''}
                            onChange={(e) => setSearch(e.target.value)}
                            onBlurChange={(val) => {
                                history.push(`/product-stores/connect?${queryString.stringify({
                                    ...params,
                                    page: 1,
                                    name: val ?? '',
                                })}`);
                            }}
                            onKeyDown={(e) => {
                                if (e.keyCode === 13) {
                                    history.push(`/product-stores/connect?${queryString.stringify({
                                        ...params,
                                        page: 1,
                                        name: e.target.value ?? '',
                                    })}`);
                                }
                            }}
                            placeholder={formatMessage({ defaultMessage: "Tên sản phẩm/SKU" })}
                            rightIcon={<i className="flaticon2-search-1 icon-md tw-text-text-secondary" />}
                        />
                    </div>
                    <div className="tw-flex-1 tw-min-w-[140px]" style={{ zIndex: 21 }}>
                        <label className="tw-block tw-text-sm tw-font-medium tw-text-gray-700 tw-mb-1">
                            {formatMessage({ defaultMessage: 'Gian hàng' })}
                        </label>
                        <ReSelectStandalone
                            value={options.find(__ => __.value == currentStore) || null}
                            options={options}
                            placeholder={formatMessage({ defaultMessage: 'Tất cả' })}
                            isClearable
                            isLoading={loading}
                            onChange={(value) => {
                                if (value) {
                                    history.push(`/product-stores/connect?${queryString.stringify({
                                        ...params,
                                        page: 1,
                                        store: value.value,
                                    })}`);
                                } else {
                                    history.push(`/product-stores/connect?${queryString.stringify(_.omit({
                                        ...params,
                                        page: 1,
                                    }, 'store'))}`);
                                }
                            }}
                            formatOptionLabel={(option) => (
                                <div className="d-flex align-items-center">
                                    {option?.logo && <img src={option.logo} alt="" style={{ width: 15, height: 15, marginRight: 4 }} />}
                                    <span>{option?.label}</span>
                                </div>
                            )}
                        />
                    </div>
                    <div className="tw-flex-1 tw-min-w-[140px]" style={{ zIndex: 20 }}>
                        <label className="tw-block tw-text-sm tw-font-medium tw-text-gray-700 tw-mb-1">
                            {formatMessage({ defaultMessage: 'Trạng thái của sản phẩm sàn' })}
                        </label>
                        <ReSelectStandalone
                            value={OPTIONS_STATUS_PRODUCT.find(status => status.value == params?.status) || null}
                            options={OPTIONS_STATUS_PRODUCT}
                            placeholder={formatMessage({ defaultMessage: 'Tất cả' })}
                            isClearable
                            onChange={(value) => {
                                if (value) {
                                    history.push(`/product-stores/connect?${queryString.stringify({
                                        ...params,
                                        page: 1,
                                        status: value.value,
                                    })}`);
                                } else {
                                    history.push(`/product-stores/connect?${queryString.stringify(_.omit({
                                        ...params,
                                        page: 1,
                                    }, 'status'))}`);
                                }
                            }}
                        />
                    </div>
                </div>
            </CardBody>
        </Card>
    );
};

export default memo(ProductConnectFilter);