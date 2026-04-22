import gql from "graphql-tag";

export default gql`
query sc_store_sale_type($id: Int!) {
    sc_store(id: $id) {
        id
        sale_type
        name
    }
}
`;
