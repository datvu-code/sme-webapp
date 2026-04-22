const ADS_PATH = "/ads";

export const ADS_ROUTES = {
  BASE: ADS_PATH,
  EDIT: `${ADS_PATH}/edit/:id`,
  LIST: `${ADS_PATH}/list`,
  BULK_EDIT: `${ADS_PATH}/bulk-edit`,
  DETAIL: `${ADS_PATH}/:id`,
  RULES: `${ADS_PATH}/rules`,
  RULES_CREATE: `${ADS_PATH}/rules/create`,
  RULES_EDIT: `${ADS_PATH}/rules/edit/:id`,
  RULES_COPY: `${ADS_PATH}/rules/copy/:id`,
  HISTORY: `${ADS_PATH}/history`,
  RULES_HISTORY: `${ADS_PATH}/rules/history`,
};
