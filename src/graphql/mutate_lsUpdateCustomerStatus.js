import gql from "graphql-tag";
export default gql`
    mutation lsUpdateCustomerStatus($ids: [Int!]!, $updateStatusInput: String!) {
        lsUpdateCustomerStatus(ids: $ids, updateStatusInput: {status: $updateStatusInput} ) {
            message
            success
            data {
                updatedCount
            }
        }
    }
`;