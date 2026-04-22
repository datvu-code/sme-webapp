import gql from "graphql-tag";

export default gql`
  query coDeliveryAppointment($system_code: String = "", $length: Int, $height: Int, $width: Int, $goods_value: Int, $receiver: LogisticAddress, $sender: LogisticAddress, $item_value: Int, $weight: Float, $order_items: [LogisticsOrderItem], $shipping_service: String,  $pick_date: String, $pick_time_slot_id: Int, $pick_work_shift: Int) {
    coDeliveryAppointment(system_code: $system_code, length: $length, height: $height, width: $width, goods_value: $goods_value, receiver: $receiver, sender: $sender, item_value: $item_value, weight: $weight, order_items: $order_items, shipping_service: $shipping_service, pick_date: $pick_date, pick_time_slot_id: $pick_time_slot_id, pick_work_shift: $pick_work_shift) {
        date
        delivery_work_shift
        from_time
        id
        title
        to_time
    }
  }
`;
