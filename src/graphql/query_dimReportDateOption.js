import gql from 'graphql-tag';

export default gql`
query dimReportDateOption {
  dimReportDateOption{
    options {
      id
      month
      year
    }
    message
    success
  }
}

`;
