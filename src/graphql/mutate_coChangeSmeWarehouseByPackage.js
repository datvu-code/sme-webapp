import gql from "graphql-tag";

export default gql`
mutation coChangeSmeWarehouseByPackage($package_id: Int!, $sme_warehouse_id: Int!) {
    coChangeSmeWarehouseByPackage(package_id: $package_id, sme_warehouse_id: $sme_warehouse_id) {
      message
      success
    }
  }
  
`
