import gql from "graphql-tag";

export default gql`
query adsReportCampaignTodayMetrics($search: AdsSearchCampaignInput) {
    adsReportCampaignTodayMetrics(search: $search) {
        data {
            budget
            roi
        }
        message
        success
    }
}
`