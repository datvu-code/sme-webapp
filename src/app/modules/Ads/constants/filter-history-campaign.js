import { HISTORY_SCRIPT } from "../PageHistory/HistoryScript";
import { todayRange } from "../utils";
const DEFAULT_CHANNEL_CODE = "tiktok";

export const INITIAL_VALUES_HISTORY_CAMPAIGN = {
  [HISTORY_SCRIPT.created_at]: todayRange(),
  [HISTORY_SCRIPT.channel]: [DEFAULT_CHANNEL_CODE],
};