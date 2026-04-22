import gql from 'graphql-tag';

export default gql`
    mutation vrUpsertOperationAnalysis($rows: [VrUpsertOperationAnalysisInput!], $dim_report_date_id: Int!, $store_id: Int!) {
        vrUpsertOperationAnalysis(dim_report_date_id: $dim_report_date_id, store_id: $store_id, rows: $rows) {
            message
            success
        }
    }
`