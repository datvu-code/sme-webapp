import gql from 'graphql-tag';

export const _sme_catalog_product = `
    id
    name
    sme_id
    status
    sku
    sme_catalog_product_variants (where : {status: {_eq: 10}}){
      id
      attributes { id }
      name
      price
      price_minimum
      cost_price
      product_id
      sku
      sme_id
      status
      product_status_id
      vat_rate
      variant_unit {
        id
      }
      sc_variant_linked {
        id
      }
      sme_catalog_product_variant_assets {
        asset_url
        product_variant_id
      }
      inventories {
        stock_available
      }
    }
    scProductMapping {
      id
      sc_product_id
      sme_product_id
      store_id
    }
`
export default gql`
query sme_catalog_product($limit: Int = 1000, $offset: Int = 0, $where: sme_catalog_product_bool_exp = {}, $order_by: [sme_catalog_product_order_by!] = {id: asc}) {
  sme_catalog_product(limit: $limit, offset: $offset, where: $where, order_by: $order_by) {
    ${_sme_catalog_product}
  }
  sme_catalog_product_aggregate(where: $where) {
    aggregate {
      count
    }
  }
}
`;
