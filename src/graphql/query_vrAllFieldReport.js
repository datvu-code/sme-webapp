import gql from 'graphql-tag';

export default gql`
    query vrAllFieldReport {
        vrAllFieldReport {
            message
            success
            fields {
                calculation_formula
                code
                data_format
                data_type
                name
                tooltip
                old_tooltip
                old_name
            }
        }
    }
`;
