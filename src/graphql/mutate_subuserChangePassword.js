import gql from "graphql-tag";

export default gql`
    mutation subuserChangePassword($subuserChangePasswordInput: SubuserChangePasswordInput!) {
        subuserChangePassword(subuserChangePasswordInput: $subuserChangePasswordInput) {
            message
            success
        }
    }
`;
