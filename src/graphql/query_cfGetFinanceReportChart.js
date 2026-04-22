import gql from "graphql-tag";

export default gql`
	query cfGetFinanceReportChart($filters: ReportFilterInput!, $template_id: Int!) {
		cfGetFinanceReportChart(filters: $filters, template_id: $template_id) {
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
				}
			}
		}
	}
`;
