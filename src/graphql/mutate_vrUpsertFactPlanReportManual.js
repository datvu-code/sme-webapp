import gql from 'graphql-tag';

export default gql`
    mutation vrUpsertFactPlanReportManual($fields: [VrFieldManualInput!]!, $store_id: Int!) {
        vrUpsertFactPlanReportManual(fields: $fields, store_id: $store_id) {
            message
            success
            list_error {
                error_msg
                code
            }
        }
    }

`