import gql from 'graphql-tag';

export default gql`
    query vrTemplateReport($id: Int!) {
        vrTemplateReport(id: $id) {
            message
            success
            template_export {
                created_at
                id
                name
                sme_id
                stores
                updated_at
                config_column_exports {
                    calculation_formula
                    code
                    group_name
                    is_custom
                    created_at
                    data_format
                    data_type
                    id
                    name
                    position
                    tooltip
                    updated_at
                }
            }
        }
    }
`;
