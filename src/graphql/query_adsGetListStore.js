import gql from "graphql-tag";

export default gql`
  query adsGetListStore($connector_channel_code: String!) {
    adsGetListStore(connector_channel_code: $connector_channel_code) {
      success
      message
      data {
        id
        name
        ref_shop_id
        connector_channel_code
        status
      }
    }
  }
`;
