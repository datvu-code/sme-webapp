import gql from "graphql-tag";

export default gql`
query adsGetTrackingLoadCampaign($id: Int!) {
    adsGetTrackingLoadCampaign(id: $id) {
        failed_job
        id
        processed_job
        sme_id
        store_id
        success_job
        total_job
        type
    }
}
`;