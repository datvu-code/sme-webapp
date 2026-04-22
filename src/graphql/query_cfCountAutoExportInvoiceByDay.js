import gql from "graphql-tag";

export default gql`
	query cfCountAutoExportInvoiceByDay($from_date: String!, $to_date: String!) {
		cfCountAutoExportInvoiceByDay(from_date: $from_date, to_date: $to_date) {
			data
			message
			success
		}
	}
`;
