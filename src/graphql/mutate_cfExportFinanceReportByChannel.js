import gql from "graphql-tag";

export default gql`
    mutation cfExportFinanceReportByChannel($filters: ReportFilterInput!, $template_id: Int!) {
        cfExportFinanceReportByChannel(template_id: $template_id, filters: $filters) {
            message
			success
			link
        }
    }
`;

