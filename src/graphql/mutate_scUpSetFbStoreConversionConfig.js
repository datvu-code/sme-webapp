import gql from 'graphql-tag';

export default gql`
    mutation scUpSetFbStoreConversionConfig(
        $store_id: Int!, 
        $fb_on_conversion: Int
        $fb_event_name: String
        $order_status: String
        ) {
        scUpSetFbStoreConversionConfig(
            store_id: $store_id, 
            fb_on_conversion: $fb_on_conversion, 
            fb_event_name: $fb_event_name, 
            order_status: $order_status, 
            ) {
            success
            message
        }
    }
`;