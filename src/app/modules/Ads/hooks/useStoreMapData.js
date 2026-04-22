import { useMemo } from 'react';
import { useQuery } from '@apollo/client';
import query_sc_stores_basic from '../../../../graphql/query_sc_stores_basic';

export const useStoreMapData = () => {
    const { data: dataStores } = useQuery(query_sc_stores_basic, {
        fetchPolicy: 'cache-and-network'
    });

    const storeMap = useMemo(() => {
        const stores = dataStores?.sc_stores || [];
        const map = new Map();

        const channels = dataStores?.op_connector_channels || [];
        const channelLogoMap = new Map();
        channels.forEach(ch => {
            if (ch?.code) channelLogoMap.set(ch.code, ch.logo_asset_url);
        });

        stores.forEach(store => {
            const logo = channelLogoMap.get(store.connector_channel_code);
            const storeWithLogo = { ...store, logo_asset_url: logo };

            if (store.ref_shop_id) {
                // Map với cả giá trị gốc và string version để đảm bảo lookup thành công
                map.set(store.ref_shop_id, storeWithLogo);
                map.set(String(store.ref_shop_id), storeWithLogo);
            }
            if (store.id) {
                map.set(store.id, storeWithLogo);
                map.set(String(store.id), storeWithLogo);
            }
            if (store.ref_store_id) {
                // Map với cả giá trị gốc và string version để đảm bảo lookup thành công
                map.set(store.ref_store_id, storeWithLogo);
                map.set(String(store.ref_store_id), storeWithLogo);
            }
        });

        return map;
    }, [dataStores]);

    return storeMap;
};
