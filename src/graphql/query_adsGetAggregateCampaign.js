import gql from 'graphql-tag';

export default gql`
query adsGetAggregateCampaign($search: AdsSearchCampaignInput) {
    adsGetAggregateCampaign(search: $search) {
        count
        message
        success
    }
}
`