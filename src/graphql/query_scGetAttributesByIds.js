import gql from 'graphql-tag';

export default gql`
    query scGetAttributesByIds($list_attribute_id: [Int!]!) {
        scGetAttributesByIds(list_attribute_id: $list_attribute_id) {
            category_id
            display_name
            is_mandatory
            input_type
            name
            attribute_type
            unit_options
        }
    }
`;
