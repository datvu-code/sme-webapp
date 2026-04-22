import gql from "graphql-tag";

export default gql`
mutation adsSaveCampaignViewConfig ($campaign_type: String!, $selected_fields: [String!]!) {
    adsSaveCampaignViewConfig (campaign_type: $campaign_type, selected_fields: $selected_fields) {
        data {
            pinned_fields
            required_fields
            selected_fields
            system_default_fields
        }
        message
        success
    }
}`