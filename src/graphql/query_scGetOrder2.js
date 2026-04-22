
import gql from "graphql-tag";
// check: đã check
export default gql`
  query findOrderDetail($id: Int!) {
    findOrderDetail(id: $id) {
      logisticsPackages {
        create_doc_status 
        s3_document 
        tracking_number 
      }
    }        
  }
`;