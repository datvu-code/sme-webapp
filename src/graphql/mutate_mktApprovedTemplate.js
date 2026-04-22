import gql from "graphql-tag";

export default gql`
    mutation mktApprovedTemplate($ids: [Int]) {
        mktApprovedTemplate(ids: $ids) {
            total 
            list_error{
                error
                name
            }
        }
    }
`;