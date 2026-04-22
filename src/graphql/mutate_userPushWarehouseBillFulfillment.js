import gql from 'graphql-tag';

export default gql`
    mutation userPushWarehouseBillFulfillment(
        $userPushWarehouseBillFulfillmentInput: UserPushWarehouseBillFulfillmentInput!
    ) {
        userPushWarehouseBillFulfillment(
            userPushWarehouseBillFulfillmentInput: $userPushWarehouseBillFulfillmentInput
        ) {
            message
            success
            errors {
                code
                message
            }
        }
    }
`;
