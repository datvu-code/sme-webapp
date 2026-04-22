import gql from 'graphql-tag';

export default gql`
    query vrAllGroupFieldReport {
        vrAllGroupFieldReport {
            groups
            message
            success
        }
    }
`;
