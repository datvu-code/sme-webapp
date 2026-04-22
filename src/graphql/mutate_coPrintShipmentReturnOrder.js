import { gql } from '@apollo/client';

export default gql`
  mutation coPrintShipmentReturnOrder($id: Int!) {
    coPrintShipmentReturnOrder(id: $id) {
      doc_url
      message
      success
    }
  }
`;

