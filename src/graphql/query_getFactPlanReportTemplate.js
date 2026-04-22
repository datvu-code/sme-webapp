import gql from "graphql-tag";

export default gql`
    query getFactPlanReportTemplate($month: Int!, $store_id: Int!, $year: Int!) {
        getFactPlanReportTemplate(month: $month, store_id: $store_id, year: $year) {
            link
            message
            success
        }
    }
`;
