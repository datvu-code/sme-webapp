import gql from 'graphql-tag';

export default gql`
    mutation scUpdateMultiProductImage($products: [UpdateMultiProductImageInput!] = {}) {
        scUpdateMultiProductImage(products: $products) {
            message
            success
            product_errors {
                product_id
                error_message
            }
        }
    }
`;
