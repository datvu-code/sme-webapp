import gql from "graphql-tag";

export default gql`
  query cfGetAllErpMappingField($type: Int!, $erp_system_code: String!) {
    cfGetAllErpMappingField(type: $type, erp_system_code: $erp_system_code) {
      data {
        code
        field
      }
      message
      success
    }
  }
`;
