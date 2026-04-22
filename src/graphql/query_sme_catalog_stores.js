import gql from 'graphql-tag';

export default gql`
query smeWarehouse($limit: Int = 200, $offset: Int = 0, $order_by: SmeWarehouseOrderBy = {}, $where: SmeWarehouseWhere = {status: {_eq: 10}}) {
  smeWarehouse(limit: $limit, offset: $offset, order_by: $order_by, where: $where) {
    data {
      address
      allow_preallocate
      code
      contact_name
      contact_phone
      district_code
      fulfillment_by
      fulfillment_provider_connected_id
      fulfillment_provider_wms_code
      fulfillment_provider_wms_code
      fulfillment_provider_wms_name
      fulfillment_scan_export_mode
      fulfillment_scan_pack_mode
      id
      inbound_prefix
      is_default
      lat
      lng
      max_mio
      max_mixio
      max_sio
      name
      outbound_prefix
      province_code
      sme_id
      status
      ward_code
    }
  }
}
`;
