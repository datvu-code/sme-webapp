export const HISTORY_SCRIPT = {
  channel: "connector_channel_codes",
  advertiser: "ads_advertiser_ids",
  campaign: "objective_types",
  status: "sync_status",
  created_at: "time_range",
  search: "q",
  updated_by: "updated_by",
};

export const CAMPAIGN_HISTORY_KEYS = {
  object_type: "object_type",
  object: "campaign.name",
  object_id: "campaign.ref_id",
  campaign_type: "campaign.objective_type",
  platform_account: "campaign.adsAdvertiser.name",
  store: "campaign.adsAdvertiser.connector_channel_code",
  change_details: "changed_data",
  updated_at: "updated_at",
  changed_by: "updated_by",
  status: "sync_status",
  error_status: "error_status",
};