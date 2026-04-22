import gql from "graphql-tag";
// đã check
export default gql`
  query findOrderDetail($id: Int!, $context: String) {
    findOrderDetail(id: $id) { 
        orderItems { 
          discount_seller_amount
          id
          is_gift
          original_price
          quantity_purchased
          ref_id
          sc_product_id
          sc_variant_id
          sme_product_id
          sme_variant_id
        }
    }        
  }
`;