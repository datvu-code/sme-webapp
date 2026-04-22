export const get_on_boarding_key = (pathname, action_key) => {
    return "on_boarding_" + pathname?.replaceAll("/", "_") + "_" + action_key
}

// key onboarding Đánh giá
export const button_add_store = "button_add_store"
export const store_button_action = "store_button_action"
export const store_button_action_reload_products_option = "store_button_action_reload_products_option"
export const create_reply_template = "create_reply_template"
export const create_reply_template_add_new = "create_reply_template_add_new"
export const create_reply_template_active_auto_reply_action = "create_reply_template_active_auto_reply_action"
export const auto_reply_rating_action = "auto_reply_rating_action"
export const create_reply_template_auto_reply_edit_template = "create_reply_template_auto_reply_edit_template"
export const create_reply_template_select_template = "create_reply_template_select_template"

// key onboarding Xử lý đơn
// button_add_store
// store_button_action
export const store_button_action_reload_orders_option = "store_button_action_reload_orders_option"
export const button_prepare_good_by_filter = "button_prepare_good_by_filter"
export const button_ready_to_ship_by_filter = "button_ready_to_ship_by_filter"
export const button_list_batch_print = "button_list_batch_print"
export const filter_tab_packed = "filter_tab_packed"

// key onboarding CTKM
// button_add_store
export const create_campaign_template_option_select_store = "create_campaign_template_option_select_store"
export const create_campaign_template_option_select_time = "create_campaign_template_option_select_time"
export const create_campaign_template_option_time_before_sync = "create_campaign_template_option_time_before_sync"
export const create_campaign_template_button_add_product = "create_campaign_template_button_add_product"
export const create_campaign_template_variant_discount = "create_campaign_template_variant_discount"
export const create_campaign_template_button_create = "create_campaign_template_button_create"
export const create_campaign_template_campaign_action = "create_campaign_template_campaign_action"
export const create_campaign_template_approve_campaign_action = "create_campaign_template_approve_campaign_action"
export const create_campaign_template_campaign_status = "create_campaign_template_campaign_status"
