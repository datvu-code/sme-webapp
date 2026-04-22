import gql from "graphql-tag";

export default gql`
	mutation cfExportFinanceReportV2($filters: ReportFilterInput!, $template_id: Int!) {
		cfExportFinanceReportV2(template_id: $template_id, filters: $filters) {
			message
			success
			link
		}
	}
`;
