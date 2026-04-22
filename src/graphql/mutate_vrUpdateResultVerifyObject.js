import gql from 'graphql-tag';

export default gql`
    mutation vrUpdateResultVerifyObject(
        $result: Int!
        $note: String!
        $verify_object_id: Int!
    ) {
        vrUpdateResultVerifyObject(
            note: $note
            result: $result
            verify_object_id: $verify_object_id
        ) {
            message
            success
        }
    }
`;
