import gql from 'graphql-tag';

export default gql`
    mutation lsCreateLoyaltyProgram($input: CreateLoyaltyProgramInput!) {
    lsCreateLoyaltyProgram(createLoyaltyProgramInput: $input) {
        message
        success
    }
}
`