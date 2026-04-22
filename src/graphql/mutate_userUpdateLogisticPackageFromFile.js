import gql from "graphql-tag";

export default gql`
    mutation userUpdateLogisticPackageFromFile($url: String!, $smeBrandId: Int!) {
        userUpdateLogisticPackageFromFile(url: $url, smeBrandId: $smeBrandId) {
            message
            success
            total
            errors {
                message
                sku
            }
        }
    }
`;
