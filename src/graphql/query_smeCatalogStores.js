import gql from 'graphql-tag';

export default gql`
    query smeWarehouse($limit: Int = 200, $offset: Int = 0, $order_by: SmeWarehouseOrderBy = {}, $where: SmeWarehouseWhere = {status: {_eq: 10}}) {
        smeWarehouse(limit: $limit, offset: $offset, order_by: $order_by, where: $where) {
          data {
            address
            allow_preallocate
            contact_name
            contact_phone
            district_code
            fulfillment_by
            fulfillment_provider_connected_id
            fulfillment_provider_wms_code
            id
            inbound_prefix
            is_default
            max_mio
            max_mixio
            max_sio
            name
            outbound_prefix
            province_code
            sme_id
            ward_code
          }
        }
      }
`;