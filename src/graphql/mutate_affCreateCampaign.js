import gql from 'graphql-tag';

export default gql`
    mutation affCreateCampaign($input: CreateCampaignInput!) {
    affCreateCampaign(input: $input) {
      data {
        id
      }
      message
      success
    }
  }
`;