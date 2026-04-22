import gql from 'graphql-tag';

export default gql`
    mutation VrUpsertConfigTemplateReport(
        $column_config: [VrColumnConfigInput]!
        $name: String!
        $stores: [Int!]!
        $id: Int
    ) {
        vrUpsertConfigTemplateReport(
            name: $name
            stores: $stores
            column_config: $column_config
            id: $id
        ) {
            success
            message
        }
    }
`;
