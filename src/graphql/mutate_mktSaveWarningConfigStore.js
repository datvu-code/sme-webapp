import gql from "graphql-tag";

export default gql`
mutation mktSaveWarningConfigStore($warning_config_store: WarningConfigStoreInput!, $warning_config_variants: [WarningConfigVariantInput]) {
    mktSaveWarningConfigStore(warning_config_store: $warning_config_store, warning_config_variants: $warning_config_variants) {
      message
      success
    }
  }
`;