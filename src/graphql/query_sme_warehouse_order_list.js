import gql from 'graphql-tag';

export default gql`
query smeWarehouse($limit: Int = 200, $offset: Int = 0, $order_by: SmeWarehouseOrderBy = {}, $where: SmeWarehouseWhere = {status: {_eq: 10}}) {
  smeWarehouse(limit: $limit, offset: $offset, order_by: $order_by, where: $where) {
    data {
      id
      name
      is_default
    }
  }
}
`;
