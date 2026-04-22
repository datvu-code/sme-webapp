import gql from 'graphql-tag';

export default gql`
    mutation printWarehouseTransfer($id: Int!) {
        printWarehouseTransfer(id: $id) {
            message
            success         
            data   
        }
    }
`