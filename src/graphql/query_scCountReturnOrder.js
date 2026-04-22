import gql from "graphql-tag";

export default gql`
  query scCountReturnOrder($search: SearchReturnOrder = {}) {
    scCountReturnOrder(search: $search) {
        total
        total_accepted
        total_cancelled
        total_completed
        total_judging
        total_processing
        total_refund_paid
        total_requested
        total_logistic_error
    }}
`