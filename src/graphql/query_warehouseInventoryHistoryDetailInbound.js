import gql from 'graphql-tag';

export default gql`
query warehouseInventoryHistoryDetailInbound($inputWarehouseInventoryHistoryDetailStores: InputWarehouseInventoryHistoryDetailStores!) {
  warehouseInventoryHistoryDetailInbound(inputWarehouseInventoryHistoryDetailStores: $inputWarehouseInventoryHistoryDetailStores) {
    amountAdjust
    amountManual
    amountPos
    amountNew
    amountReturn
    variantId
  }
}

`;
