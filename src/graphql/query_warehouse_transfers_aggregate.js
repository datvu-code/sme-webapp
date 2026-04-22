import gql from "graphql-tag";

export default gql`
    query warehouse_transfers_aggregate($where: warehouse_transfers_bool_exp) {
        warehouse_transfers_aggregate(where: $where) {
            aggregate {
                count
            }
        }
    }
`;
