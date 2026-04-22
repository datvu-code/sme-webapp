import gql from 'graphql-tag';
import { _sme_catalog_product } from './query_sme_catalog_product_v3';

export default gql`
query sme_catalog_product($limit: Int = 1000, $offset: Int = 0, $where: sme_catalog_product_bool_exp = {}, $order_by: [sme_catalog_product_order_by!] = {id: asc}) {
  sme_catalog_product(limit: $limit, offset: $offset, where: $where, order_by: $order_by) {
    ${_sme_catalog_product}
  }
}
`;
