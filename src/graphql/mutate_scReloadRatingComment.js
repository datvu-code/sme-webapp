import gql from 'graphql-tag';

export default gql`
    mutation scReloadRatingComment($range_time: [Int!]!, $store_id: Int!) {
        scReloadRatingComment(store_id: $store_id, range_time: $range_time) {
        message
        success
        }
    }
`;