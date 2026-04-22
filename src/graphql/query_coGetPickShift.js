import gql from "graphql-tag";

export default gql`
query coGetPickShift( $system_code: String = "", $length: Int, $height: Int, $width: Int, $goods_value: Int, $receiver: LogisticAddress, $sender: LogisticAddress, $item_value: Int, $weight: Float, $order_items: [LogisticsOrderItem], $shipping_service: String) {
  coGetPickShift(system_code: $system_code, length: $length, height: $height, width: $width, goods_value: $goods_value, receiver: $receiver, sender: $sender, item_value: $item_value, weight: $weight, order_items: $order_items, shipping_service: $shipping_service) {
    id
    title
    pick_work_shift
    date
  }
}`;