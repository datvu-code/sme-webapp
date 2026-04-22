import gql from "graphql-tag";

export default gql`
  query pListProviderBankAccounts($bank_method_id: Int!, $provider_code: String!) {
    pListProviderBankAccounts(bank_method_id: $bank_method_id, provider_code: $provider_code) {
      message
      success
      provider_status_code
      bank_accounts {
        is_registered_beneficiary
        account_name
        account_number
        bank_code
        bank_logo
        bank_name
        bank_short_name
        is_provider_active
        provider_code
      }
    }
  }
`;
