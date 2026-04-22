import * as Yup from "yup";
import { CONFIG_SHIPPING_SCRIPT } from "./setting-shipping-script";

export const format_shipping_config_fee = (shipping_config_fee) => {
    if (shipping_config_fee == null || isNaN(shipping_config_fee)) return '0 đ';
    return `${Number(shipping_config_fee).toLocaleString('vi-VN')} đ`;
};

export const makeFieldName = (id, name) => `${id}_${name}`;
// export const extractFieldName = (fullName, name) =>
//     fullName.replace(new RegExp(`^\\d+_`), ""); // nếu cần lấy tên gốc

export const buildDynamicSchema = (listConfigs, schema) => {
    const schemaShape = {};

    listConfigs.forEach(cfg => {
        for (const key in schema) {
            schemaShape[makeFieldName(cfg.id, key)] = schema[key];
        }
    });

    return Yup.object().shape(schemaShape);
};

export const getInitialShippingValues = (listConfig, dataStore, op_connector_channels, scripts) => {
    const values = {};
    const [script_shipping_config_fee, script_list_store_id, script_id] = [scripts?.[CONFIG_SHIPPING_SCRIPT.shipping_config_fee], scripts?.[CONFIG_SHIPPING_SCRIPT.list_store_id], scripts?.[CONFIG_SHIPPING_SCRIPT.id]];

    if (!script_list_store_id || !script_shipping_config_fee) return values;

    const stores = dataStore?.sc_stores || [];
    const channels = op_connector_channels || [];

    // Map channel code -> logo
    const mapChannel = {};
    channels.forEach(ch => {
        mapChannel[ch?.code] = ch?.logo_asset_url;
    });

    // Map store id -> store
    const mapStore = {};
    stores.forEach(s => {
        mapStore[s?.id] = s;
    });

    listConfig?.forEach(config => {
        // Gán dữ liệu có sẵn cho các field list_store_id
        const storeFieldName = makeFieldName(config?.id, script_list_store_id?.name);
        const list_store_ids = config?.list_store_id || [];

        values[storeFieldName] = list_store_ids
            .map(storeId => {
                const store = mapStore[storeId];
                if (store) {
                    const channelLogo = mapChannel[store?.connector_channel_code];
                    return {
                        label: store?.name,
                        value: store?.id,
                        logo: channelLogo,
                        connector_channel_code: store?.connector_channel_code,
                    };
                }
                return null;
            })
            .filter(Boolean);

        // Gán dữ liệu có sẵn cho các field shipping_config_fee
        const feeFieldName = makeFieldName(config?.id, script_shipping_config_fee?.name);
        values[feeFieldName] = config?.shipping_config_fee ?? '';

        const idFieldName = makeFieldName(config?.id, script_id?.name);
        values[idFieldName] = config?.id ?? '';
    });

    console.log('Initial values:', values);
    return values;
};

export const transformData = (input) => {
    const result = [];
    const processedIds = new Set();

    // Duyệt qua tất cả các key trong object
    for (const key in input) {
        // Bỏ qua các key không liên quan
        if (key === '__changed__') continue;

        // Xác định id từ key
        let id = null;
        let isNew = false;

        if (key.startsWith('new_')) {
            isNew = true;
            // Lấy id từ phần sau new_, trước dấu _
            const idMatch = key.match(/^new_(\d+)_/);
            if (idMatch) {
                id = parseInt(idMatch[1]);
            }
        } else {
            const idMatch = key.match(/^(\d+)_/);
            if (idMatch) {
                id = parseInt(idMatch[1]);
            }
        }

        // Nếu đã xử lý id này rồi thì bỏ qua
        if (id !== null && processedIds.has(id)) continue;

        // Tìm tất cả các key liên quan đến id này
        const listStoreIdKey = isNew ? `new_${id}_list_store_id` : `${id}_list_store_id`;
        const shippingConfigFeeKey = isNew ? `new_${id}_shipping_config_fee` : `${id}_shipping_config_fee`;

        // Kiểm tra xem các key có tồn tại không
        if (input[listStoreIdKey] && input[shippingConfigFeeKey] !== undefined) {
            const listStoreId = Array.isArray(input[listStoreIdKey])
                ? input[listStoreIdKey].map(store => store.value)
                : [];

            const transformedItem = {
                id: isNew ? null : id,
                list_store_id: listStoreId,
                shipping_config_fee: input[shippingConfigFeeKey]
            };

            result.push(transformedItem);

            if (id !== null) {
                processedIds.add(id);
            }
        }
    }

    return result;
}
