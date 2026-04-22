import gql from "graphql-tag";

export default gql`
	mutation vrSaveFinalMetricReport($store_id: Int!, $dim_report_id: Int!, $connector_channel_code: String!) {
		vrSaveFinalMetricReport(connector_channel_code: $connector_channel_code, dim_report_id: $dim_report_id, store_id: $store_id) {
			message
			success
		}
	}
`;
