import gql from "graphql-tag";

export default gql`
    query cfGetConfigLoadTransaction {
        cfGetConfigLoadTransaction {
            message
            status
            success
        }
    }
`;
