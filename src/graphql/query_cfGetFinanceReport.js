import gql from "graphql-tag";

export default gql`
	query cfGetFinanceReport($template_id: Int!, $filters: ReportFilterInput!) {
		cfGetFinanceReport(filters: $filters, template_id: $template_id) {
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
`;
