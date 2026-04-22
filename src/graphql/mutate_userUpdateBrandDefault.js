import gql from 'graphql-tag';

export default gql`
    mutation userUpdateBrandDefault($id: Int!) {
        userUpdateBrandDefault(id: $id) {
            message
            success
        }
    }
`;
