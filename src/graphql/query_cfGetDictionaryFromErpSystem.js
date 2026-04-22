import gql from 'graphql-tag';

export default gql`
    query cfGetDictionaryFromErpSystem($dictionary_type: Int!, $erp_system_code: String!) {
        cfGetDictionaryFromErpSystem(
            dictionary_type: $dictionary_type
            erp_system_code: $erp_system_code
        ) {
            data
            message
            success
        }
    }
`;
