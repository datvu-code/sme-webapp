import gql from "graphql-tag";

export default gql`
query warehouse_inventory_transaction_export_histories(
    $limit: Int
    $offset: Int
    $order_by: [warehouse_inventory_transaction_export_histories_order_by!], 
    $where: warehouse_inventory_transaction_export_histories_bool_exp) 
    {warehouse_inventory_transaction_export_histories(limit: $limit, offset: $offset, order_by: $order_by, where: $where) {
        updated_at
        total
        status
        sme_id
        path_download
        id
        filter
        created_at
    }
    warehouse_inventory_transaction_export_histories_aggregate (where: $where){
        aggregate {
            count
        }
    }
}

`;
