import gql from "graphql-tag";

export default gql`
    mutation coDeleteSettingShippingFee($id: Int!) {
        coDeleteSettingShippingFee(id: $id) {
            message
            success
        }
    }
`;