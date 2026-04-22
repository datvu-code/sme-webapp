import gql from "graphql-tag";

export default gql`
    query cfGetFinanceReportByChannel($filters: ReportFilterInput!, $template_id: Int!) {
        cfGetFinanceReportByChannel(filters: $filters, template_id: $template_id) {
            message
            success
            data {
                headers
                rows {
                    code
                    description
                    key
                    label
                    parent_key
                    position
                    values
                    children {
                        code
                        description
                        key
                        label
                        parent_key
                        position
                        values
                    }
                }
            }
        }
    }
`