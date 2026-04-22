import gql from 'graphql-tag';

export default gql`
    mutation createSupplier(
        $address: String
        $code: String!
        $name: String!
        $phone: String
    ) {
        createSupplier(
            code: $code
            name: $name
            address: $address
            phone: $phone
        ) {
            id
            message
            success
        }
    }
`;
