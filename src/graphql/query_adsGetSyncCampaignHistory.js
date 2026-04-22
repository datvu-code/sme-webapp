import gql from "graphql-tag";

export default gql`
  query adsGetSyncCampaignHistory(
    $page: Int
    $per_page: Int
    $search: SearchHistorySyncCampaignInput
  ) {
    adsGetSyncCampaignHistory(
      page: $page
      per_page: $per_page
      search: $search
    ) {
      data {
        id
        ads_advertiser_id
        ads_campaign_id
        ref_campaign_id
        sme_id
        connector_channel_code
        sync_status
        sync_type
        message
        created_at
        updated_at
        updated_by
        sync_error
        changed_data

        campaign {
          id
          name
          ref_store_id
          ref_id
          objective_type
          adsAdvertiser {
            id
            name
          }
          autoConfigRule {
            name
            id
          }
        }


      }
      page
      per_page
      total
    }
  }
`;
