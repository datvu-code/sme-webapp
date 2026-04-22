import gql from 'graphql-tag';

export default gql`
    query prvGetOTPProvider($phone: String, $system_code: String) {
        prvGetOTPProvider(phone: $phone, system_code: $system_code) {
            message
            success
        }
    }`