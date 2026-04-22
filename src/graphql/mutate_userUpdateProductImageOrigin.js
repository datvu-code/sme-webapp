import gql from 'graphql-tag';

export default gql`
    mutation userUpdateProductImageOrigin(
        $userUpdateProductImageOriginInput: [UserUpdateProductImageOriginInput]
    ) {
        userUpdateProductImageOrigin(
            userUpdateProductImageOriginInput: $userUpdateProductImageOriginInput
        ) {
            totalSuccess
            totalError
            total
            success
            message
            errors {
                message
                sku
            }
            itemSuccess {
                id
                sku
            }
        }
    }
`;
