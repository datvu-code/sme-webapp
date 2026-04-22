import gql from 'graphql-tag';

export default gql`
query scAdsGetAdvertisers( $business_row_id: Int!) {
  scAdsGetAdvertisers( business_row_id: $business_row_id) {
    ref_id
    name
    owner_bc_name
    payload
  }
}
`;

