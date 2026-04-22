import gql from "graphql-tag";

export default gql`
    query cfGetLastImportCoinHistory {
        cfGetLastImportCoinHistory {
            message
            success
            data {
                import_date
            }
        }
    }
`;
