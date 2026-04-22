import gql from 'graphql-tag';

export default gql`
    mutation userImportWarehouseReserve($path: String!) {
        userImportWarehouseReserve(path: $path) {
            message
            success
            total
            totalSuccess
            errors {
                message
                name
            }
        }
    }
`