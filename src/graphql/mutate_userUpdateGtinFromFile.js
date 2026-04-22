import gql from 'graphql-tag';

export default gql`
mutation userUpdateGtinFromFile($url: String!, $smeBrandId: Int!) {
  userUpdateGtinFromFile(url: $url, smeBrandId: $smeBrandId) {
    message
    success
    total
    totalSuccess
    errors {
      message
      sku
    }
  }
}
`