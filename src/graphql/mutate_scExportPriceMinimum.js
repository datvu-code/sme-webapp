import gql from "graphql-tag";

export default gql`
  mutation scExportPriceMinimum($variant_ids: [Int]) {
    scExportPriceMinimum(variant_ids: $variant_ids) {
      success
      message
      url
    }
  }
`;
