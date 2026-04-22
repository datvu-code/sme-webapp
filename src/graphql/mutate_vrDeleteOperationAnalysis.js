import gql from 'graphql-tag';

export default gql`
    mutation vrDeleteOperationAnalysis($dim_report_date_id: Int!, $id: Int!, $store_id: Int!) {
        vrDeleteOperationAnalysis(dim_report_date_id: $dim_report_date_id, id: $id, store_id: $store_id) {
            message
            success
        }
    }



`