import gql from "graphql-tag";

export default gql`
	mutation pRetryExport($job_tracking_export_id: Int) {
		pRetryExport(job_tracking_export_id: $job_tracking_export_id) {
			message
			success
		}
	}
`;
