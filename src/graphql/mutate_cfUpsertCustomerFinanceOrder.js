import gql from "graphql-tag";

export default gql`
    mutation cfUpsertCustomerFinanceOrder($customer: CfUpsertCustomerFinanceOrderInput!, $finance_order_id: Int!) {
        cfUpsertCustomerFinanceOrder(customer: $customer, finance_order_id: $finance_order_id) {
            message
            success
        }
    }
`;
