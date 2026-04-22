import gql from "graphql-tag";
// đã check
export default gql`
  query scGetSmeQuota {
    scGetSmeQuota { 
      current_quota
    }        
  }
`;