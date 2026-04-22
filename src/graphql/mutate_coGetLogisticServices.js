import gql from "graphql-tag";

export default gql`
  mutation coGetLogisticServices(
    $goods_value: Int, 
    $height: Int, 
    $item_value: Int, 
    $length: Int, 
    $logistics_provider_id: Int
    $order_items: [LogisticsOrderItem], 
    $receiver: LogisticAddress, 
    $ref_order_id: String
    $sender: LogisticAddress, 
    $weight: Float, 
    $width: Int, 
    ) {
    coGetLogisticServices(
        goods_value: $goods_value, 
        height: $height, 
        item_value: $item_value, 
        length: $length, 
        logistics_provider_id: $logistics_provider_id
        order_items: $order_items, 
        receiver: $receiver, 
        ref_order_id: $ref_order_id
        sender: $sender, 
        weight: $weight, 
        width: $width, 
        ) {
        logistics {
            logistic_shops {
                id
                logistic_services {
                    code
                    name
                    delivery_time
                    price
                    service_adds {
                        code
                        name
                        price
                        total_price
                    }
                }
                name
                shop_id
                status
                weight
            }
            provider {
                auth_type
                code
                description
                email
                id
                logo
                system_code
                name
                website
                providerConnected {
                    category_code
                    id
                    last_connected_at
                    last_disconnected_at
                    provider_id
                    provider_name
                    settings
                    sme_id
                    status
                    system_code
                }
            }            
        }
        message
        success
    }
  }
`;
