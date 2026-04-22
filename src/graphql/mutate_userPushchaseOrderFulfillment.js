import gql from 'graphql-tag';

export default gql`
    mutation userPushPurchaseOrderFulfillment(
        $userSyncPurchaseOrderFulfillment: UserSyncPurchaseOrderFulfillmentInput!
    ) {
        userPushPurchaseOrderFulfillment(
            userSyncPurchaseOrderFulfillment: $userSyncPurchaseOrderFulfillment
        ) {
            message
            success
            errors {
                code
                message
                purchaseOrderId
            }
        }
    }
`;
