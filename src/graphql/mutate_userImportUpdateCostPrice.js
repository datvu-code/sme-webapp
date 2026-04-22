import gql from 'graphql-tag';

export default gql`
    mutation userImportUpdateCostPrice($url: String!, $smeBrandId: Int!) {
        userImportUpdateCostPrice(url: $url, smeBrandId: $smeBrandId) {
            message
            success
        }
    }   
`