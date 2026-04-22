import gql from 'graphql-tag';

export default gql`
    query sme_suppliers(
        $offset: Int
        $limit: Int
        $where: sme_suppliers_bool_exp
        $order_by: [sme_suppliers_order_by!]
    ) {
        sme_suppliers(limit: $limit, offset: $offset, where: $where, order_by: $order_by) {
            address
            code
            created_at
            id
            is_default
            name
            phone
            sme_id
            updated_at
            total_purchase_order
        }
        sme_suppliers_aggregate(where: $where) {
            aggregate {
                count
            }
        }
    }
`;
