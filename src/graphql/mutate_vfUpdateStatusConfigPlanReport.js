import gql from 'graphql-tag';

export default gql`
    mutation vfUpdateStatusConfigPlanReport($status: Int!) {
        vfUpdateStatusConfigPlanReport(status: $status) {
            message
            success
        }
    }
`;
