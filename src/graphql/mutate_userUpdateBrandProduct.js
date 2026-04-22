import gql from "graphql-tag";

export default gql`
mutation userUpdateBrandProduct($userUpdateBrandProductInput: UserUpdateBrandProductInput!) {
  userUpdateBrandProduct(userUpdateBrandProductInput: $userUpdateBrandProductInput) {
    message
    success
    total
    errors {
      message
      product_id
    }
  }
}

`