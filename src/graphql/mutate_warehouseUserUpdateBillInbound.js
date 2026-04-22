import gql from 'graphql-tag';

export default gql`
mutation warehouseUserUpdateBillInbound($id: Int!, $items: [IsWarehouseBillItemUpdateInput]) {
  warehouseUserUpdateBillInbound(warehouseUserUpdateBillInboundInput: {id: $id, items: $items}) {
    message
    success
  }
}
`;