import gql from 'graphql-tag';

export default gql`
    query vrGetStatusConfigPlanReport {
        vrGetStatusConfigPlanReport {
            message
            status
            success
        }
    }
`;
