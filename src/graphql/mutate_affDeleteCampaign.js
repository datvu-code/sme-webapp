import gql from "graphql-tag";

export default gql`
  mutation affDeleteCampaign($id: ID! ) {
    affDeleteCampaign(id: $id) {
      success
      message
      data
    }
  }
`;
