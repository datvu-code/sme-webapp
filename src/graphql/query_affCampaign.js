import gql from "graphql-tag";

export default gql`
  query affCampaign($id: ID!) {
    affCampaign(id: $id) {
      data {
        campaignType
        channelId
        commissionRate
        description
        endDate
        name
        startDate
        status
        storeId
        id
        name
        campaignItems {
          productCommissionRate
          productPrice
          productName
          id
          campaignId
          productId
          productSku
          productQuantity
          productStockOnHand
          productCommissionRate
          productSku
          productImage
          productRefId
        }
      }
      message
      success
    }
  }
`;
