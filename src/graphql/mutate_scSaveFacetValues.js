import gql from 'graphql-tag';

export default gql`
mutation scSaveFacetValues($connector_channel_code: String, $facet_value: String, $facet_key: String, $store_id: Int) {
    scSaveFacetValues(connector_channel_code: $connector_channel_code, facet_value: $facet_value, store_id: $store_id, facet_key: $facet_key) {
      id
      facet_id
      value
    }
  }
`