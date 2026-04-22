import gql from "graphql-tag";

export default gql`
    query query_affCampaignById($id: ID!) {
    affCampaign(id: $id) {
      data {
      id
      name
      commissionRate
      description
      campaignType
      startDate
      endDate
      smeId
      storeId
      channelId
      campaignItems {
        campaignId
        id
        productId
        productName
        productPrice
        productQuantity
        productStockOnHand
        productCommissionRate
      }
    }
    }
  }
`