import gql from "graphql-tag";

export default gql`
	mutation pExportTransaction($filters: ExportTransactionFiltersInput!) {
		pExportTransaction(filters: $filters) {
			message
			success
		}
	}
`;
