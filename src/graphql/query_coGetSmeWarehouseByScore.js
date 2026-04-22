import gql from 'graphql-tag';

export default gql`   
query coGetSmeWarehouseByScore($order_id: Int) {
    coGetSmeWarehouseByScore(order_id: $order_id) {
      message
      success
      data {
        address
        name
        score
        sme_warehouse_id
        routing_at
      }
    }
  }
  
`