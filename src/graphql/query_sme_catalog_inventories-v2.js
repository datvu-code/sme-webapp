import gql from 'graphql-tag';

export default gql`
query sme_catalog_inventories($limit: Int = 100, $offset: Int = 0, $where: sme_catalog_inventories_bool_exp = {}, $order_by: [sme_catalog_inventories_order_by!] = {updated_at: desc}) {
  sme_catalog_inventories(limit: $limit, offset: $offset, where: $where, order_by: $order_by) {
    product_id
    variant_id
    variant {
      id
      gtin
      sku
      is_combo
      attributes {
        sme_catalog_product_attribute_value {
          name
        }
      }
      sme_catalog_product {
        name
      }
      sme_catalog_product_variant_assets {
        asset_url
      }
      unit
    }
  }
}
`;
