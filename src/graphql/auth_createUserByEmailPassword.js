import gql from 'graphql-tag';

export default gql`
mutation createUserByEmailPassword($password: String!, $email: String!, $otp: String!) {
  createUserByEmailPassword(password: $password, email: $email, otp: $otp) {
    message
    success
    user_id
  }
}
`;
