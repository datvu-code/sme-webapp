import gql from "graphql-tag";
// đã check
export default gql`
  query crmGetMergeHistory($page: Int!, $per_page: Int!, $search: SearchMergeHistory = {}) {
    crmGetMergeHistory(page: $page, per_page: $per_page, search: $search) {
        histories {
            crmCustomer {
              name
            }
            crm_customer_id
            evidences {
              field
              value
            }
            fromCrmCustomerUnified {
              id
              name
            }
            from_unified_id
            id
            merge_by
            merge_type
            toCrmCustomerUnified {
              id
              name
            }
            status
            to_unified_id
            updated_at
        }
        total
    }
  }
`;
