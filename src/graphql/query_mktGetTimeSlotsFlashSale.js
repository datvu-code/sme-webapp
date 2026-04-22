import gql from 'graphql-tag'

export default gql`
query mktGetTimeSlotsFlashSale($store_id: Int, $start_time: Int, $end_time: Int, $connector_channel_code: String) {
    mktGetTimeSlotsFlashSale(connector_channel_code: $connector_channel_code, end_time: $end_time, start_time: $start_time, store_id: $store_id) {
      end_time
      start_time
      timeslot_id
    }
  }  
`