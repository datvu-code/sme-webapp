import gql from 'graphql-tag';

export default gql`
mutation userUpdateProductUnitFromFile($url: String!, $smeBrandId: Int!) {
  userUpdateProductUnitFromFile(url: $url, smeBrandId: $smeBrandId) {
    message
    resultFile
    success
    total
    totalSuccess
    errors {
      message
      title
    }
  }
}

`