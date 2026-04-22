import gql from 'graphql-tag';

export default gql`
    query list_cost_period($first: Int! = 25, $page: Int, $search_time: [String], $cost_label: String) {
        list_cost_period(first: $first, page: $page, search_time: $search_time, cost_label: $cost_label) {
            data {
                cost
                cost_before_vat
                percent_vat
                cost_label
                id
                method
                name
                stores {
                  connector_channel_code
                  id
                }
                time_from
                time_to
                dailyCostPeriod {
                    connector_channel_code
                    cost
                    cost_label
                    id
                    method
                    name
                    report_time
                    store {
                        id
                        name
                    }
                    store_id
                    type_time
                }
            }
            paginatorInfo {
                count
                currentPage
                firstItem
                hasMorePages
                lastItem
                lastPage
                perPage
                total
            }
        }
    }
`;
