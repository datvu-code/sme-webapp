import gql from "graphql-tag";

export default gql`
  mutation affGenerateWebLink($campaignId: String!, $productId: String) {
    affGenerateWebLink(campaignId: $campaignId, productId: $productId) {
      data {
        url
      }
      success
      message
    }
  }
`;
