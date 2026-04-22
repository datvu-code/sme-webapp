import gql from "graphql-tag";

export default gql`
    mutation affUpdateCampaign($input: UpdateCampaignInput!) {
        affUpdateCampaign(input: $input) {
            data {
                id
            }
            message
            success
        }
    }
`;