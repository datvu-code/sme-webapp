import gql from "graphql-tag";

export default gql`
    query vrGetConfigVerify {
        vrGetConfigVerify {
            message
            status
            success
        }
    }
`;
