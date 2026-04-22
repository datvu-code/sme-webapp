import gql from 'graphql-tag';

export default gql`    
    query MktCheckVariantPriceChanged ($connector_channel_code: String, $current_time: String, $list_variant: [WarningPriceVariantChanged], $store_id: Int) {
        MktCheckVariantPriceChanged(connector_channel_code: $connector_channel_code, current_time: $current_time, list_variant: $list_variant, store_id: $store_id) {
            sc_variant_id
        }
    }
`;