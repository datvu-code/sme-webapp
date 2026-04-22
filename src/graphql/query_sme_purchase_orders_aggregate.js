import gql from 'graphql-tag';

export default gql`
    query sme_purchase_orders_aggregate($where: sme_purchase_orders_bool_exp) {
        sme_purchase_orders_aggregate(where: $where) {
            aggregate {
                count
            }
        }
    }
`;
