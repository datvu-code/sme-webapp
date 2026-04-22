import gql from 'graphql-tag';

export default gql`
mutation mktChangePriorityPromotion($new_priority: Int!, $promotion_id: Int!) {
  mktChangePriorityPromotion(promotion_id: $promotion_id, new_priority: $new_priority) {
    message
    success
  }
}
`;