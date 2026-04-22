import gql from "graphql-tag";

export default gql`
    mutation cfUpdateConfigLoadTransaction($status: Int!) {
        cfUpdateConfigLoadTransaction(status: $status) {
            message
            success
        }
    }
`;
