import gql from 'graphql-tag';

export default gql`
query warehouseInventoryHistoryDetailStores($inputWarehouseInventoryHistoryDetailStores: InputWarehouseInventoryHistoryDetailStores!) {
  warehouseInventoryHistoryDetailStores(inputWarehouseInventoryHistoryDetailStores: $inputWarehouseInventoryHistoryDetailStores) {
    amountIn
    amountOut
    channelCode
    storeId
    variantId
    type
  }
}
`;
