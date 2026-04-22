import React, { useEffect, useMemo } from 'react'
import { useQuery } from '@apollo/client';
import query_sc_stores_basic from '../../../../graphql/query_sc_stores_basic';

const CURRENT_INVALID_CHANNEL = ['lazada', 'tiktok', 'shopee', 'tiki'];
// const CURRENT_INVALID_CHANNEL = ['lazada', 'tiktok', 'shopee', 'tiki', 'facebook'];

// Hiện tại đang chưa triển khai trên các sàn này, sau này chỉ cần remove các thành phần sẽ triển khai hoặc xoá filter đi.

const useGetStore = (values) => {

    const { data: dataStore, loading: loadingCheck } = useQuery(query_sc_stores_basic, {
        fetchPolicy: 'cache-and-network',
        variables: {
            context: 'order'
        }
    })

    const channels = useMemo(() => {
        const validChannels = dataStore?.op_connector_channels?.map((item) => {
            const { code, name, id, logo_asset_url } = item;

            return {
                value: Number(id),
                label: name,
                code: code,
                logo: logo_asset_url
            }
        }).filter((item) => {
            const isInvalidChannel = CURRENT_INVALID_CHANNEL.some((i) => {
                return i === item.code
            })

            return !isInvalidChannel
        })

        return [...(validChannels || []), {
            value: 'all',
            label: 'Tất cả',
            code: 'all',
            logo: null
        }]

    }, [dataStore])

    // Danh sách store được lấy theo các giá trị channel được chọn

    const stores = useMemo(() => {
        const availableStores = dataStore?.sc_stores
            ?.filter(store => {
                if (!values?.channel) return true;
                const isAvailableStore = values.channel.some((i) => i?.code === store?.connector_channel_code)

                return isAvailableStore
            })
            ?.map((item) => {
                const channel = dataStore?.op_connector_channels?.filter(channel => channel?.code === item?.connector_channel_code)?.[0];
                const { id, name, ref_shop_id, connector_channel_code } = item;

                return {
                    value: id,
                    label: name,
                    logo: channel?.logo_asset_url,
                    channel: connector_channel_code,
                    ref_shop_id: ref_shop_id,
                }
            })

        return availableStores && availableStores.length > 0 ? [...(availableStores), {
            value: 'all',
            label: 'Tất cả',
            code: 'all',
            logo: null,
            channel: null,
            ref_shop_id: null,
        }] : []
    }, [dataStore, values?.channel])

    // Tất cả các store hiện đang khả dụng trên tài khoản này 

    const allStores = useMemo(() => {
        const all = dataStore?.sc_stores
            ?.map((item) => {
                const channel = dataStore?.op_connector_channels?.filter(channel => channel?.code === item?.connector_channel_code)?.[0];
                const { id, name, ref_shop_id, connector_channel_code } = item;

                return {
                    value: id,
                    label: name,
                    logo: channel?.logo_asset_url,
                    channel: connector_channel_code,
                    ref_shop_id: ref_shop_id,
                }
            })

        return all || []
    }, [dataStore])

    return {
        channels,
        stores,
        allStores
    }
}

export default useGetStore
