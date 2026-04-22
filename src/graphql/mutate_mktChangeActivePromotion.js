import gql from 'graphql-tag';

export default gql`
mutation mktChangeActivePromotion($new_status: Int!, $promotion_id: Int!) {
  mktChangeActivePromotion(promotion_id: $promotion_id, new_status: $new_status) {
    message
    success
  }
}
`;