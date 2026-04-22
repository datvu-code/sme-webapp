import gql from "graphql-tag";

export default gql`
  query findOrderDetail($id: Int!, $context: String) {
    findOrderDetail(id: $id) {
      id 
      paid_price
      ref_id
      source              
      status
      orderItems { 
        quantity_purchased
        sme_variant_id 
      }
    }        
  }
`;