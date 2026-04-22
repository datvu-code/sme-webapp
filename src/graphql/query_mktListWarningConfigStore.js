import gql from 'graphql-tag';

export default gql`    
query mktListWarningConfigStore {
  mktListWarningConfigStore {
    updated_at
    store_id
    variant_count
    status
    warningConfigVariants {
      sc_variant_id
      id
    }
  }
}`