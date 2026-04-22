import gql from "graphql-tag";

export default gql`
query mktPromotionAggregate($search: SearchPromotion = {}) {
  mktPromotionAggregate(search: $search) {
    count_upcoming
    count_ongoing
    count_finished
    total
  }
}
`