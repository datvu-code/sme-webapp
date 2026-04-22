import gql from 'graphql-tag';

export default gql`
query vrGetWeekOfMonthOption($dim_report_date_id: Int!) {
  vrGetWeekOfMonthOption(dim_report_date_id: $dim_report_date_id) {
    message
    success
    options {
      id
      name
    }
  }
}

`;
