import gql from 'graphql-tag';

export default gql`
  mutation affCheckCampaignNameExists($name: String!) {
    affCheckCampaignNameExists(name: $name) {
      data
      message
      success
    }
  }
`;