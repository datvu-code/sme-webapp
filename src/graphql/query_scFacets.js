import gql from 'graphql-tag';

export default gql`
query scFacets($connector_channel_code: String!, $store_id: Int) {
  scFacets(connector_channel_code: $connector_channel_code, store_id: $store_id) {
    id
    key
    name
    connector_channel_code
    store_id
    sme_id
    created_at
    updated_at
    facetValues (store_id: $store_id) {
      id
      value
      ref_id
      facet_id
    }
  }
}

`;
