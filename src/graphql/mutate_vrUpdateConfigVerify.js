import gql from "graphql-tag";

export default gql`
    mutation vrUpdateConfigVerify($status: Int!) {
        vrUpdateConfigVerify(status: $status) {
            message
            success
        }
    }
`;
