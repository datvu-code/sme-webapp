import gql from "graphql-tag";

export default gql`
  query mktGetTrackingCampaignJob($type: Int!) {
    mktGetTrackingCampaignJob(type: $type) {
        connector_channel_code
        id
        sme_id
        store_id
        sync_error
        total_job_failed
        total_job_load
        total_job_load_processed
        total_job_success
        type
    }
  }
`;
