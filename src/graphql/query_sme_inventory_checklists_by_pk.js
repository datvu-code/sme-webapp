import gql from "graphql-tag";

export default gql`
query sme_inventory_checklists_by_pk($id: Int!) {
  sme_inventory_checklists_by_pk(id: $id){
      code
      created_at
      id
      sme_id
      sme_warehouse_id
      sme_brand_id
      status
      type
      updated_at
      method
      is_include_expired_stock
      items_aggregate {
        aggregate {
          count
        }
      }
    }
  }
`;
