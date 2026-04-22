import gql from "graphql-tag";

export default gql`
    mutation userImportUpdatePrice($brandId: Int!, $url: String!) {
        userImportUpdatePrice(url: $url, brandId: $brandId) {
            message
            success
            total
            errors {
                error
                sku
            }
        }
    }
`;
