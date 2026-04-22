import dayjs from "dayjs";

export const formatBMK = (num) => {
	// if (Math.abs(num) >= 1_000_000_000) return (num / 1_000_000_000).toFixed(1).replace(/\.0$/, "") + "B";
	// if (Math.abs(num) >= 1_000_000) return (num / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
	// if (Math.abs(num) >= 1_000) return (num / 1_000).toFixed(1).replace(/\.0$/, "") + "K";
	return num.toFixed(0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export const blueRange = [
	"#0050b3", // color-8
	"#1890ff", // color-6
	"#e6f7ff", // color-1
	"#bae7ff", // color-2
	"#91d5ff", // color-3
	"#69c0ff", // color-4
	"#40a9ff", // color-5
	"#096dd9", // color-7
	"#003a8c", // color-9
	"#002766", // color-10
];

export const mappingName = {
	cost_ads: "Chi phí Ads",
	cost_ads_plan: "Chi phí Ads - Kế hoạch",
	cost_ads_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads",
	quantity: "Số lượng",
	quantity_plan: "Số lượng - Kế hoạch",
	quantity_achievement_rate: "Tỷ lệ hoàn thành Số lượng",
	gmv_ads: "Doanh số (GMV) từ Ads",
	gmv_ads_plan: "Doanh số (GMV) từ Ads - Kế hoạch",
	gmv_ads_achievement_rate: "Tỷ lệ hoàn thành kế hoạch GMV từ Ads",
	roas_ads: "ROAS (Hiệu quả đầu tư Ads)",
	roas_ads_plan: "ROAS (Hiệu quả đầu tư Ads) - Kế hoạch",
	cost_community_interaction_reach: "Chi phí Lượt tiếp cận - Community Interaction",
	cost_community_interaction_reach_plan: "Chi phí Lượt tiếp cận - Community Interaction - Kế hoạch",
	cost_community_interaction_reach_achievement_rate: "Chi phí Lượt tiếp cận - Community Interaction - Tỷ lệ hoàn thành",
	traffic_community_interaction_reach: "Lượng tiếp cận -  Community Interaction",
	traffic_community_interaction_reach_plan: "Lượng tiếp cận - Community Interaction - Kế hoạch",
	traffic_community_interaction_reach_achievement_rate: "Lượng tiếp cận - Community Interaction - Tỷ lệ hoàn thành",
	cost_brand_consideration: "Chi phí Ads - Brand Consideration",
	cost_brand_consideration_plan: "Chi phí Ads (Kế hoạch) - Brand Consideration",
	cost_brand_consideration_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Brand Consideration",
	traffic_brand_consideration: "Lượt truy cập - Brand Consideration",
	traffic_brand_consideration_plan: "Lượt truy cập (Kế hoạch) - Brand Consideration",
	cost_traffic_live: "Chi phí Ads - Traffic Live",
	cost_traffic_live_plan: "Chi phí Ads (Kế hoạch) - Traffic Live",
	cost_traffic_live_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Traffic Live",
	traffic_traffic_live: "Lượt truy cập - Traffic Live",
	traffic_traffic_live_plan: "Lượt truy cập (Kế hoạch) - Traffic Live",
	cost_video_views: "Chi phí Ads - Video Views",
	cost_video_views_plan: "Chi phí Ads (Kế hoạch) - Video Views",
	cost_video_views_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Video Views",
	traffic_video_views: "Lượt truy cập - Video Views",
	traffic_video_views_plan: "Lượt truy cập (Kế hoạch) - Video Views",
	cost_community_interaction_follower: "Chi phí Ads - Community Interaction - Người theo dõi",
	cost_community_interaction_follower_plan: "Chi phí Ads (Kế hoạch) - Community Interaction - Người theo dõi",
	cost_community_interaction_follower_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Community Interaction - Người theo dõi",
	traffic_community_interaction_follower: "Lượt truy cập - Community Interaction - Người theo dõi",
	traffic_community_interaction_follower_plan: "Lượt truy cập (Kế hoạch) - Community Interaction - Người theo dõi",
	cost_web_ads_tiktok: "Chi phí Ads - TikTok sang Web",
	cost_web_ads_tiktok_plan: "Chi phí Ads (Kế hoạch) - TikTok sang Web",
	cost_web_ads_tiktok_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - TikTok sang Web",
	gmv_web_ads_tiktok: "Doanh số (GMV) từ Ads - TikTok to Web",
	gmv_web_ads_tiktok_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - TikTok sang Web",
	gmv_web_ads_tiktok_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - TikTok sang Web",
	roas_web_ads_tiktok: "ROAS - TikTok sang Web",
	roas_web_ads_tiktok_plan: "ROAS (Kế hoạch) - TikTok sang Web",
	cost_mes_ads_facebook: "Chi phí Ads - Messenger",
	cost_mes_ads_facebook_plan: "Chi phí Ads (Kế hoạch) - Messenger",
	cost_mes_ads_facebook_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Messenger",
	gmv_mes_ads_facebook: "Doanh số (GMV) từ Ads - Messenger",
	gmv_mes_ads_facebook_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Messenger",
	gmv_mes_ads_facebook_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Messenger",
	roas_mes_ads_facebook: "ROAS - Messenger",
	roas_mes_ads_facebook_plan: "ROAS (Kế hoạch) - Messenger",
	cost_web_ads_facebook: "Chi phí Ads - Facebook sang Web",
	cost_web_ads_facebook_plan: "Chi phí Ads (Kế hoạch) - Facebook sang Web",
	cost_web_ads_facebook_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Facebook sang Web",
	gmv_web_ads_facebook: "Doanh số (GMV) từ Ads - Facebook to Web",
	gmv_web_ads_facebook_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Facebook sang Web",
	gmv_web_ads_facebook_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Facebook sang Web",
	roas_web_ads_facebook: "ROAS - Facebook sang Web",
	roas_web_ads_facebook_plan: "ROAS (Kế hoạch) - Facebook sang Web",
	cost_google_ads: "Chi phí Ads - Google",
	cost_google_ads_plan: "Chi phí Ads (Kế hoạch) - Google",
	cost_google_ads_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Google",
	gmv_google_ads: "Doanh số (GMV) từ Ads - Google",
	gmv_google_ads_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Google",
	gmv_google_ads_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Google",
	roas_google_ads: "ROAS - Google",
	roas_google_ads_plan: "ROAS (Kế hoạch) - Google",
	cost_ads_vsa: "Chi phí Ads - Video Shopping Ads",
	cost_ads_vsa_plan: "Chi phí Ads (Kế hoạch) - Video Shopping Ads",
	cost_ads_vsa_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Video Shopping Ads",
	gmv_ads_vsa: "Doanh số (GMV) từ Ads - Video Shopping Ads",
	gmv_ads_vsa_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Video Shopping Ads",
	gmv_ads_vsa_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Video Shopping Ads",
	roas_ads_vsa: "ROAS - Video Shopping Ads",
	roas_ads_vsa_plan: "ROAS (Kế hoạch) - Video Shopping Ads",
	cost_ads_psa: "Chi phí Ads - Product Shopping Ads",
	cost_ads_psa_plan: "Chi phí Ads (Kế hoạch) - Product Shopping Ads",
	cost_ads_psa_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Product Shopping Ads",
	gmv_ads_psa: "Doanh số (GMV) từ Ads - Product Shopping Ads",
	gmv_ads_psa_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Product Shopping Ads",
	gmv_ads_psa_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Product Shopping Ads",
	roas_ads_psa: "ROAS - Product Shopping Ads",
	roas_ads_psa_plan: "ROAS (Kế hoạch) - Product Shopping Ads",
	cost_ads_lsa: "Chi phí Ads - Livestream Shopping Ads",
	cost_ads_lsa_plan: "Chi phí Ads (Kế hoạch) - Livestream Shopping Ads",
	cost_ads_lsa_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Livestream Shopping Ads",
	gmv_ads_lsa: "Doanh số (GMV) từ Ads - Livestream Shopping Ads",
	gmv_ads_lsa_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Livestream Shopping Ads",
	gmv_ads_lsa_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Livestream Shopping Ads",
	roas_ads_lsa: "ROAS - Livestream Shopping Ads",
	roas_ads_lsa_plan: "ROAS (Kế hoạch) - Livestream Shopping Ads",
	cost_ads_lgm: "Chi phí Ads - Live GMVMax",
	cost_ads_lgm_plan: "Chi phí Ads (Kế hoạch) - Live GMVMax",
	cost_ads_lgm_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Live GMVMax",
	gmv_ads_lgm: "Doanh số (GMV) từ Ads - Live GMVMax",
	gmv_ads_lgm_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Live GMVMax",
	gmv_ads_lgm_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Live GMVMax",
	roas_ads_lgm: "ROAS - Live GMVMax",
	roas_ads_lgm_plan: "ROAS (Kế hoạch) - Live GMVMax",
	cost_ads_pgm: "Chi phí Ads - Product GMVMax",
	cost_ads_pgm_plan: "Chi phí Ads (Kế hoạch) - Product GMVMax",
	cost_ads_pgm_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Product GMVMax",
	gmv_ads_pgm: "Doanh số (GMV) từ Ads - Product GMVMax",
	gmv_ads_pgm_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Product GMVMax",
	gmv_ads_pgm_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Product GMVMax",
	roas_ads_pgm: "ROAS - Product GMVMax",
	roas_ads_pgm_plan: "ROAS (Kế hoạch) - Product GMVMax",
	cost_ads_shop_manual: "Chi phí Ads - Shop Ads Đấu thầu Thủ công",
	cost_ads_shop_manual_plan: "Chi phí Ads (Kế hoạch) - Shop Ads Đấu thầu Thủ công",
	cost_ads_shop_manual_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Shop Ads Đấu thầu Thủ công",
	gmv_ads_shop_manual: "Doanh số (GMV) từ Ads - Shop Ads (Manual Bidding)",
	gmv_ads_shop_manual_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Shop Ads Đấu thầu Thủ công",
	gmv_ads_shop_manual_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Shop Ads Đấu thầu Thủ công",
	roas_ads_shop_manual: "ROAS - Shop Ads Đấu thầu Thủ công",
	roas_ads_shop_manual_plan: "ROAS (Kế hoạch) - Shop Ads Đấu thầu Thủ công",
	cost_ads_shop_auto: "Chi phí Ads - Shop Ads Đấu thầu Tự động",
	cost_ads_shop_auto_plan: "Chi phí Ads (Kế hoạch) - Shop Ads Đấu thầu Tự động",
	cost_ads_shop_auto_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Shop Ads Đấu thầu Tự động",
	gmv_ads_shop_auto: "Doanh số (GMV) từ Ads - Shop Ads (Auto Bidding)",
	gmv_ads_shop_auto_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Shop Ads Đấu thầu Tự động",
	gmv_ads_shop_auto_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Shop Ads Đấu thầu Tự động",
	roas_ads_shop_auto: "ROAS - Shop Ads Đấu thầu Tự động",
	roas_ads_shop_auto_plan: "ROAS (Kế hoạch) - Shop Ads Đấu thầu Tự động",
	cost_ads_roas_max: "Chi phí Ads - Product Ads GMV Max (Tối ưu ROAS bởi Hệ thống)",
	cost_ads_roas_max_plan: "Chi phí Ads (Kế hoạch) - Product Ads GMV Max (Tối ưu ROAS bởi Hệ thống)",
	cost_ads_roas_max_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Product Ads GMV Max (Tối ưu ROAS bởi Hệ thống)",
	gmv_ads_roas_max: "Doanh số (GMV) từ Ads - Product Ads (GMV Max Auto Bidding)",
	gmv_ads_roas_max_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Product Ads GMV Max (Tối ưu ROAS bởi Hệ thống)",
	gmv_ads_roas_max_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Product Ads GMV Max (Tối ưu ROAS bởi Hệ thống)",
	roas_ads_roas_max: "ROAS - Product Ads GMV Max (Tối ưu ROAS bởi Hệ thống)",
	roas_ads_roas_max_plan: "ROAS (Kế hoạch) - Product Ads GMV Max (Tối ưu ROAS bởi Hệ thống)",
	cost_ads_roas_custom: "Chi phí Ads - Product Ads GMV Max (Tùy chỉnh ROAS)",
	cost_ads_roas_custom_plan: "Chi phí Ads (Kế hoạch) - Product Ads GMV Max (Tùy chỉnh ROAS)",
	cost_ads_roas_custom_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Product Ads GMV Max (Tùy chỉnh ROAS)",
	gmv_ads_roas_custom: "Doanh số (GMV) từ Ads - Product Ads (GMV Max Custom ROAS)",
	gmv_ads_roas_custom_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Product Ads GMV Max (Tùy chỉnh ROAS)",
	gmv_ads_roas_custom_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Product Ads GMV Max (Tùy chỉnh ROAS)",
	roas_ads_roas_custom: "ROAS - Product Ads GMV Max (Tùy chỉnh ROAS)",
	roas_ads_roas_custom_plan: "ROAS (Kế hoạch) - Product Ads GMV Max (Tùy chỉnh ROAS)",
	cost_ads_product_search: "Chi phí Ads - Product Ads Tìm kiếm",
	cost_ads_product_search_plan: "Chi phí Ads (Kế hoạch) - Product Ads Tìm kiếm",
	cost_ads_product_search_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Product Ads Tìm kiếm",
	gmv_ads_product_search: "Doanh số (GMV) từ Ads - Product Ads Search",
	gmv_ads_product_search_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Product Ads Tìm kiếm",
	gmv_ads_product_search_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Product Ads Tìm kiếm",
	roas_ads_product_search: "ROAS - Product Ads Tìm kiếm",
	roas_ads_product_search_plan: "ROAS (Kế hoạch) - Product Ads Tìm kiếm",
	cost_ads_product_explore: "Chi phí Ads - Product Ads Khám phá",
	cost_ads_product_explore_plan: "Chi phí Ads (Kế hoạch) - Product Ads Khám phá",
	cost_ads_product_explore_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Product Ads Khám phá",
	gmv_ads_product_explore: "Doanh số (GMV) từ Ads - Product Ads Discovery",
	gmv_ads_product_explore_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Product Ads Khám phá",
	gmv_ads_product_explore_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Product Ads Khám phá",
	roas_ads_product_explore: "ROAS - Product Ads Khám phá",
	roas_ads_product_explore_plan: "ROAS (Kế hoạch) - Product Ads Khám phá",
	cost_ads_product_all: "Chi phí Ads - Product Ads Tìm kiếm & Khám phá",
	cost_ads_product_all_plan: "Chi phí Ads (Kế hoạch) - Product Ads Tìm kiếm & Khám phá",
	cost_ads_product_all_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Product Ads Tìm kiếm & Khám phá",
	gmv_ads_product_all: "Doanh số (GMV) từ Ads - Ads Product Search & Discovery",
	gmv_ads_product_all_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Product Ads Tìm kiếm & Khám phá",
	gmv_ads_product_all_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Product Ads Tìm kiếm & Khám phá",
	roas_ads_product_all: "ROAS - Product Ads Tìm kiếm & Khám phá",
	roas_ads_product_all_plan: "ROAS (Kế hoạch) - Product Ads Tìm kiếm & Khám phá",
	cost_ads_livestream_view: "Chi phí Ads - Live Ads (Tối đa Doanh thu)",
	cost_ads_livestream_view_plan: "Chi phí Ads (Kế hoạch) - Live Ads (Tối đa Doanh thu)",
	cost_ads_livestream_view_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Live Ads (Tối đa Doanh thu)",
	gmv_ads_livestream_view: "Doanh số (GMV) từ Ads - Live Ads (GMV Max)",
	gmv_ads_livestream_view_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Live Ads (Tối đa Doanh thu)",
	gmv_ads_livestream_view_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Live Ads (Tối đa Doanh thu)",
	roas_ads_livestream_view: "ROAS - Live Ads (Tối đa Doanh thu)",
	roas_ads_livestream_view_plan: "ROAS (Kế hoạch) - Live Ads (Tối đa Doanh thu)",
	cost_ads_livestream_gmv: "Chi phí Ads - Live Ads (Tối ưu Lượt xem)",
	cost_ads_livestream_gmv_plan: "Chi phí Ads (Kế hoạch) - Live Ads (Tối ưu Lượt xem)",
	cost_ads_livestream_gmv_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Live Ads (Tối ưu Lượt xem)",
	gmv_ads_livestream_gmv: "Doanh số (GMV) từ Ads - Live Ads (Boost Views)",
	gmv_ads_livestream_gmv_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Live Ads (Tối ưu Lượt xem)",
	gmv_ads_livestream_gmv_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Live Ads (Tối ưu Lượt xem)",
	roas_ads_livestream_gmv: "ROAS - Live Ads (Tối ưu Lượt xem)",
	roas_ads_livestream_gmv_plan: "ROAS (Kế hoạch) - Live Ads (Tối ưu Lượt xem)",
	cost_ads_brand_awareness: "Chi phí Ads - Brand Ads (Tăng hiển thị Thương hiệu)",
	cost_ads_brand_awareness_plan: "Chi phí Ads (Kế hoạch) - Brand Ads (Tăng hiển thị Thương hiệu)",
	cost_ads_brand_awareness_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Brand Ads (Tăng hiển thị Thương hiệu)",
	gmv_ads_brand_awareness: "Doanh số (GMV) từ Ads - Brand Ads (Brand Awareness)",
	gmv_ads_brand_awareness_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Brand Ads (Tăng hiển thị Thương hiệu)",
	gmv_ads_brand_awareness_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Brand Ads (Tăng hiển thị Thương hiệu)",
	roas_ads_brand_awareness: "ROAS - Brand Ads (Tăng hiển thị Thương hiệu)",
	roas_ads_brand_awareness_plan: "ROAS (Kế hoạch) - Brand Ads (Tăng hiển thị Thương hiệu)",
	cost_ads_facebook_engagement: "Chi phí Ads - Facebook Engagement",
	cost_ads_facebook_engagement_plan: "Chi phí Ads (Kế hoạch) - Facebook Engagement",
	cost_ads_facebook_engagement_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Facebook Engagement",
	gmv_ads_facebook_engagement: "Doanh số (GMV) từ Ads - Facebook Engagement",
	gmv_ads_facebook_engagement_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Facebook Engagement",
	gmv_ads_facebook_engagement_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Facebook Engagement",
	roas_ads_facebook_engagement: "ROAS - Facebook Engagement",
	roas_ads_facebook_engagement_plan: "ROAS (Kế hoạch) - Facebook Engagement",
	community_interaction_reach: "Community Interaction (Lượt tiếp cận)",
	brand_consideration: "Brand Consideration",
	traffic_live: "Traffic Live",
	video_views: "Video Views",
	community_interaction_follower: "Community Interaction (Người theo dõi)",
	web_ads_tiktok: "TikTok sang Web",
	mes_ads_facebook: "Messenger",
	web_ads_facebook: "Facebook sang Web",
	google_ads: "Google",
	ads_vsa: "Video Shopping Ads",
	ads_psa: "Product Shopping Ads",
	ads_lsa: "Livestream Shopping Ads",
	ads_lgm: "Live GMVMax",
	ads_pgm: "Product GMVMax",
	ads_shop_manual: "Shop Ads Đấu thầu Thủ công",
	ads_shop_auto: "Shop Ads Đấu thầu Tự động",
	ads_roas_max: "Product Ads GMV Max (Tối ưu ROAS bởi Hệ thống)",
	ads_roas_custom: "Product Ads GMV Max (Tùy chỉnh ROAS)",
	ads_product_search: "Product Ads Tìm kiếm",
	ads_product_explore: "Product Ads Khám phá",
	ads_product_all: "Product Ads Tìm kiếm & Khám phá",
	ads_livestream_view: "Live Ads (Tối đa Doanh thu)",
	ads_livestream_gmv: "Live Ads (Tối ưu Lượt xem)",
	ads_brand_awareness: "Brand Ads (Tăng hiển thị Thương hiệu)",
	ads_facebook_engagement: "Facebook Engagement",
	cost_community_interaction_reach: "Chi phí Ads - Community Interaction (Lượt tiếp cận)",
	cost_brand_consideration: "Chi phí Ads - Brand Consideration",
	cost_traffic_live: "Chi phí Ads - Traffic Live",
	cost_video_views: "Chi phí Ads - Video Views",
	cost_community_interaction_follower: "Chi phí Ads - Community Interaction (Người theo dõi)",
	cost_web_ads_tiktok: "Chi phí Ads - TikTok sang Web",
	cost_mes_ads_facebook: "Chi phí Ads - Messenger",
	cost_web_ads_facebook: "Chi phí Ads - Facebook sang Web",
	cost_google_ads: "Chi phí Ads - Google",
	cost_ads_vsa: "Chi phí Ads - Video Shopping Ads",
	cost_ads_psa: "Chi phí Ads - Product Shopping Ads",
	cost_ads_lsa: "Chi phí Ads - Livestream Shopping Ads",
	cost_ads_lgm: "Chi phí Ads - Live GMVMax",
	cost_ads_pgm: "Chi phí Ads - Product GMVMax",
	cost_ads_shop_manual: "Chi phí Ads - Shop Ads Đấu thầu Thủ công",
	cost_ads_shop_auto: "Chi phí Ads - Shop Ads Đấu thầu Tự động",
	cost_ads_roas_max: "Chi phí Ads - Product Ads GMV Max (Tối ưu ROAS bởi Hệ thống)",
	cost_ads_roas_custom: "Chi phí Ads - Product Ads GMV Max (Tùy chỉnh ROAS)",
	cost_ads_product_search: "Chi phí Ads - Product Ads Tìm kiếm",
	cost_ads_product_explore: "Chi phí Ads - Product Ads Khám phá",
	cost_ads_product_all: "Chi phí Ads - Product Ads Tìm kiếm & Khám phá",
	cost_ads_livestream_view: "Chi phí Ads - Live Ads (Tối đa Doanh thu)",
	cost_ads_livestream_gmv: "Chi phí Ads - Live Ads (Tối ưu Lượt xem)",
	cost_ads_brand_awareness: "Chi phí Ads - Brand Ads (Tăng hiển thị Thương hiệu)",
	cost_ads_facebook_engagement: "Chi phí Ads - Facebook Engagement",
	cost_community_interaction_reach_plan: "Chi phí Ads (Kế hoạch) - Community Interaction (Lượt tiếp cận)",
	cost_brand_consideration_plan: "Chi phí Ads (Kế hoạch) - Brand Consideration",
	cost_traffic_live_plan: "Chi phí Ads (Kế hoạch) - Traffic Live",
	cost_video_views_plan: "Chi phí Ads (Kế hoạch) - Video Views",
	cost_community_interaction_follower_plan: "Chi phí Ads (Kế hoạch) - Community Interaction (Người theo dõi)",
	cost_web_ads_tiktok_plan: "Chi phí Ads (Kế hoạch) - TikTok sang Web",
	cost_mes_ads_facebook_plan: "Chi phí Ads (Kế hoạch) - Messenger",
	cost_web_ads_facebook_plan: "Chi phí Ads (Kế hoạch) - Facebook sang Web",
	cost_google_ads_plan: "Chi phí Ads (Kế hoạch) - Google",
	cost_ads_vsa_plan: "Chi phí Ads (Kế hoạch) - Video Shopping Ads",
	cost_ads_psa_plan: "Chi phí Ads (Kế hoạch) - Product Shopping Ads",
	cost_ads_lsa_plan: "Chi phí Ads (Kế hoạch) - Livestream Shopping Ads",
	cost_ads_lgm_plan: "Chi phí Ads (Kế hoạch) - Live GMVMax",
	cost_ads_pgm_plan: "Chi phí Ads (Kế hoạch) - Product GMVMax",
	cost_ads_shop_manual_plan: "Chi phí Ads (Kế hoạch) - Shop Ads Đấu thầu Thủ công",
	cost_ads_shop_auto_plan: "Chi phí Ads (Kế hoạch) - Shop Ads Đấu thầu Tự động",
	cost_ads_roas_max_plan: "Chi phí Ads (Kế hoạch) - Product Ads GMV Max (Tối ưu ROAS bởi Hệ thống)",
	cost_ads_roas_custom_plan: "Chi phí Ads (Kế hoạch) - Product Ads GMV Max (Tùy chỉnh ROAS)",
	cost_ads_product_search_plan: "Chi phí Ads (Kế hoạch) - Product Ads Tìm kiếm",
	cost_ads_product_explore_plan: "Chi phí Ads (Kế hoạch) - Product Ads Khám phá",
	cost_ads_product_all_plan: "Chi phí Ads (Kế hoạch) - Product Ads Tìm kiếm & Khám phá",
	cost_ads_livestream_view_plan: "Chi phí Ads (Kế hoạch) - Live Ads (Tối đa Doanh thu)",
	cost_ads_livestream_gmv_plan: "Chi phí Ads (Kế hoạch) - Live Ads (Tối ưu Lượt xem)",
	cost_ads_brand_awareness_plan: "Chi phí Ads (Kế hoạch) - Brand Ads (Tăng hiển thị Thương hiệu)",
	cost_ads_facebook_engagement_plan: "Chi phí Ads (Kế hoạch) - Facebook Engagement",
	cost_community_interaction_reach_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Community Interaction (Lượt tiếp cận)",
	cost_brand_consideration_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Brand Consideration",
	cost_traffic_live_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Traffic Live",
	cost_video_views_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Video Views",
	cost_community_interaction_follower_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Community Interaction (Người theo dõi)",
	cost_web_ads_tiktok_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - TikTok sang Web",
	cost_mes_ads_facebook_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Messenger",
	cost_web_ads_facebook_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Facebook sang Web",
	cost_google_ads_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Google",
	cost_ads_vsa_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Video Shopping Ads",
	cost_ads_psa_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Product Shopping Ads",
	cost_ads_lsa_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Livestream Shopping Ads",
	cost_ads_lgm_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Live GMVMax",
	cost_ads_pgm_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Product GMVMax",
	cost_ads_shop_manual_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Shop Ads Đấu thầu Thủ công",
	cost_ads_shop_auto_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Shop Ads Đấu thầu Tự động",
	cost_ads_roas_max_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Product Ads GMV Max (Tối ưu ROAS bởi Hệ thống)",
	cost_ads_roas_custom_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Product Ads GMV Max (Tùy chỉnh ROAS)",
	cost_ads_product_search_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Product Ads Tìm kiếm",
	cost_ads_product_explore_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Product Ads Khám phá",
	cost_ads_product_all_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Product Ads Tìm kiếm & Khám phá",
	cost_ads_livestream_view_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Live Ads (Tối đa Doanh thu)",
	cost_ads_livestream_gmv_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Live Ads (Tối ưu Lượt xem)",
	cost_ads_brand_awareness_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Brand Ads (Tăng hiển thị Thương hiệu)",
	cost_ads_facebook_engagement_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads - Facebook Engagement",
	traffic_community_interaction_reach: "Lượt truy cập - Community Interaction (Lượt tiếp cận)",
	traffic_brand_consideration: "Lượt truy cập - Brand Consideration",
	traffic_traffic_live: "Lượt truy cập - Traffic Live",
	traffic_video_views: "Lượt truy cập - Video Views",
	traffic_community_interaction_follower: "Lượt truy cập - Community Interaction (Người theo dõi)",
	traffic_community_interaction_reach_plan: "Lượt truy cập (Kế hoạch) - Community Interaction (Lượt tiếp cận)",
	traffic_brand_consideration_plan: "Lượt truy cập (Kế hoạch) - Brand Consideration",
	traffic_traffic_live_plan: "Lượt truy cập (Kế hoạch) - Traffic Live",
	traffic_video_views_plan: "Lượt truy cập (Kế hoạch) - Video Views",
	traffic_community_interaction_follower_plan: "Lượt truy cập (Kế hoạch) - Community Interaction (Người theo dõi)",
	traffic_community_interaction_reach_achievement_rate: "Tỷ lệ hoàn thành Lượt truy cập - Community Interaction (Lượt tiếp cận)",
	traffic_brand_consideration_achievement_rate: "Tỷ lệ hoàn thành Lượt truy cập - Brand Consideration",
	traffic_traffic_live_achievement_rate: "Tỷ lệ hoàn thành Lượt truy cập - Traffic Live",
	traffic_video_views_achievement_rate: "Tỷ lệ hoàn thành Lượt truy cập - Video Views",
	traffic_community_interaction_follower_achievement_rate: "Tỷ lệ hoàn thành Lượt truy cập - Community Interaction (Người theo dõi)",
	gmv_web_ads_tiktok: "Doanh số (GMV) từ Ads - TikTok to Web",
	gmv_mes_ads_facebook: "Doanh số (GMV) từ Ads - Messenger",
	gmv_web_ads_facebook: "Doanh số (GMV) từ Ads - Facebook to Web",
	gmv_google_ads: "Doanh số (GMV) từ Ads - Google",
	gmv_ads_vsa: "Doanh số (GMV) từ Ads - Video Shopping Ads",
	gmv_ads_psa: "Doanh số (GMV) từ Ads - Product Shopping Ads",
	gmv_ads_lsa: "Doanh số (GMV) từ Ads - Livestream Shopping Ads",
	gmv_ads_lgm: "Doanh số (GMV) từ Ads - Live GMVMax",
	gmv_ads_pgm: "Doanh số (GMV) từ Ads - Product GMVMax",
	gmv_ads_shop_manual: "Doanh số (GMV) từ Ads - Shop Ads (Manual Bidding)",
	gmv_ads_shop_auto: "Doanh số (GMV) từ Ads - Shop Ads (Auto Bidding)",
	gmv_ads_roas_max: "Doanh số (GMV) từ Ads - Product Ads (GMV Max Auto Bidding)",
	gmv_ads_roas_custom: "Doanh số (GMV) từ Ads - Product Ads (GMV Max Custom ROAS)",
	gmv_ads_product_search: "Doanh số (GMV) từ Ads - Product Ads Search",
	gmv_ads_product_explore: "Doanh số (GMV) từ Ads - Product Ads Discovery",
	gmv_ads_product_all: "Doanh số (GMV) từ Ads - Ads Product Search & Discovery",
	gmv_ads_livestream_view: "Doanh số (GMV) từ Ads - Live Ads (GMV Max)",
	gmv_ads_livestream_gmv: "Doanh số (GMV) từ Ads - Live Ads (Boost Views)",
	gmv_ads_brand_awareness: "Doanh số (GMV) từ Ads - Brand Ads (Brand Awareness)",
	gmv_ads_facebook_engagement: "Doanh số (GMV) từ Ads - Facebook Engagement",
	gmv_web_ads_tiktok_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - TikTok sang Web",
	gmv_mes_ads_facebook_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Messenger",
	gmv_web_ads_facebook_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Facebook sang Web",
	gmv_google_ads_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Google",
	gmv_ads_vsa_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Video Shopping Ads",
	gmv_ads_psa_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Product Shopping Ads",
	gmv_ads_lsa_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Livestream Shopping Ads",
	gmv_ads_lgm_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Live GMVMax",
	gmv_ads_pgm_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Product GMVMax",
	gmv_ads_shop_manual_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Shop Ads Đấu thầu Thủ công",
	gmv_ads_shop_auto_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Shop Ads Đấu thầu Tự động",
	gmv_ads_roas_max_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Product Ads GMV Max (Tối ưu ROAS bởi Hệ thống)",
	gmv_ads_roas_custom_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Product Ads GMV Max (Tùy chỉnh ROAS)",
	gmv_ads_product_search_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Product Ads Tìm kiếm",
	gmv_ads_product_explore_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Product Ads Khám phá",
	gmv_ads_product_all_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Product Ads Tìm kiếm & Khám phá",
	gmv_ads_livestream_view_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Live Ads (Tối đa Doanh thu)",
	gmv_ads_livestream_gmv_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Live Ads (Tối ưu Lượt xem)",
	gmv_ads_brand_awareness_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Brand Ads (Tăng hiển thị Thương hiệu)",
	gmv_ads_facebook_engagement_plan: "Doanh số (GMV) từ Ads (Kế hoạch) - Facebook Engagement",
	gmv_web_ads_tiktok_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - TikTok sang Web",
	gmv_mes_ads_facebook_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Messenger",
	gmv_web_ads_facebook_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Facebook sang Web",
	gmv_google_ads_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Google",
	gmv_ads_vsa_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Video Shopping Ads",
	gmv_ads_psa_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Product Shopping Ads",
	gmv_ads_lsa_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Livestream Shopping Ads",
	gmv_ads_lgm_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Live GMVMax",
	gmv_ads_pgm_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Product GMVMax",
	gmv_ads_shop_manual_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Shop Ads Đấu thầu Thủ công",
	gmv_ads_shop_auto_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Shop Ads Đấu thầu Tự động",
	gmv_ads_roas_max_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Product Ads GMV Max (Tối ưu ROAS bởi Hệ thống)",
	gmv_ads_roas_custom_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Product Ads GMV Max (Tùy chỉnh ROAS)",
	gmv_ads_product_search_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Product Ads Tìm kiếm",
	gmv_ads_product_explore_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Product Ads Khám phá",
	gmv_ads_product_all_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Product Ads Tìm kiếm & Khám phá",
	gmv_ads_livestream_view_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Live Ads (Tối đa Doanh thu)",
	gmv_ads_livestream_gmv_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Live Ads (Tối ưu Lượt xem)",
	gmv_ads_brand_awareness_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Brand Ads (Tăng hiển thị Thương hiệu)",
	gmv_ads_facebook_engagement_achivement_rate: "Tỷ lệ hoàn thành Doanh số từ Ads - Facebook Engagement",
	roas_web_ads_tiktok: "ROAS - TikTok sang Web",
	roas_mes_ads_facebook: "ROAS - Messenger",
	roas_web_ads_facebook: "ROAS - Facebook sang Web",
	roas_google_ads: "ROAS - Google",
	roas_ads_vsa: "ROAS - Video Shopping Ads",
	roas_ads_psa: "ROAS - Product Shopping Ads",
	roas_ads_lsa: "ROAS - Livestream Shopping Ads",
	roas_ads_lgm: "ROAS - Live GMVMax",
	roas_ads_pgm: "ROAS - Product GMVMax",
	roas_ads_shop_manual: "ROAS - Shop Ads Đấu thầu Thủ công",
	roas_ads_shop_auto: "ROAS - Shop Ads Đấu thầu Tự động",
	roas_ads_roas_max: "ROAS - Product Ads GMV Max (Tối ưu ROAS bởi Hệ thống)",
	roas_ads_roas_custom: "ROAS - Product Ads GMV Max (Tùy chỉnh ROAS)",
	roas_ads_product_search: "ROAS - Product Ads Tìm kiếm",
	roas_ads_product_explore: "ROAS - Product Ads Khám phá",
	roas_ads_product_all: "ROAS - Product Ads Tìm kiếm & Khám phá",
	roas_ads_livestream_view: "ROAS - Live Ads (Tối đa Doanh thu)",
	roas_ads_livestream_gmv: "ROAS - Live Ads (Tối ưu Lượt xem)",
	roas_ads_brand_awareness: "ROAS - Brand Ads (Tăng hiển thị Thương hiệu)",
	roas_ads_facebook_engagement: "ROAS - Facebook Engagement",
	roas_web_ads_tiktok_plan: "ROAS (Kế hoạch) - TikTok sang Web",
	roas_mes_ads_facebook_plan: "ROAS (Kế hoạch) - Messenger",
	roas_web_ads_facebook_plan: "ROAS (Kế hoạch) - Facebook sang Web",
	roas_google_ads_plan: "ROAS (Kế hoạch) - Google",
	roas_ads_vsa_plan: "ROAS (Kế hoạch) - Video Shopping Ads",
	roas_ads_psa_plan: "ROAS (Kế hoạch) - Product Shopping Ads",
	roas_ads_lsa_plan: "ROAS (Kế hoạch) - Livestream Shopping Ads",
	roas_ads_lgm_plan: "ROAS (Kế hoạch) - Live GMVMax",
	roas_ads_pgm_plan: "ROAS (Kế hoạch) - Product GMVMax",
	roas_ads_shop_manual_plan: "ROAS (Kế hoạch) - Shop Ads Đấu thầu Thủ công",
	roas_ads_shop_auto_plan: "ROAS (Kế hoạch) - Shop Ads Đấu thầu Tự động",
	roas_ads_roas_max_plan: "ROAS (Kế hoạch) - Product Ads GMV Max (Tối ưu ROAS bởi Hệ thống)",
	roas_ads_roas_custom_plan: "ROAS (Kế hoạch) - Product Ads GMV Max (Tùy chỉnh ROAS)",
	roas_ads_product_search_plan: "ROAS (Kế hoạch) - Product Ads Tìm kiếm",
	roas_ads_product_explore_plan: "ROAS (Kế hoạch) - Product Ads Khám phá",
	roas_ads_product_all_plan: "ROAS (Kế hoạch) - Product Ads Tìm kiếm & Khám phá",
	roas_ads_livestream_view_plan: "ROAS (Kế hoạch) - Live Ads (Tối đa Doanh thu)",
	roas_ads_livestream_gmv_plan: "ROAS (Kế hoạch) - Live Ads (Tối ưu Lượt xem)",
	roas_ads_brand_awareness_plan: "ROAS (Kế hoạch) - Brand Ads (Tăng hiển thị Thương hiệu)",
	roas_ads_facebook_engagement_plan: "ROAS (Kế hoạch) - Facebook Engagement",
	gmv: "Doanh số",
	gmv_plan: "Doanh số (Kế hoạch)",
	gmv_achievement_rate: "Tỷ lệ hoàn thành Doanh số",
	nmv: "Doanh thu",
	nmv_plan: "Doanh thu (Kế hoạch)",
	nmv_achievement_rate: "Tỷ lệ hoàn thành Doanh thu",
	nmv_last_month: "Doanh thu tháng trước",
	nmv_regular_avg: "Doanh thu trung bình",
	order_count: "Số đơn",
	order_count_plan: "Số đơn (Kế hoạch)",
	order_count_achievement_rate: "Tỷ lệ hoàn thành Số đơn",
	net_order_count: "Số đơn hoàn thành",
	net_order_count_plan: "Số đơn hoàn thành (Kế hoạch)",
	net_order_count_achievement_rate: "Tỷ lệ hoàn thành Số đơn hoàn thành",
	aov: "Giá trị đơn hàng trung bình (AOV)",
	aov_plan: "Giá trị đơn hàng trung bình (Kế hoạch)",
	aov_achievement_rate: "Tỷ lệ hoàn thành AOV",
	gmv_mkt: "Doanh số từ Marketing",
	net_cost_mkt: "Chi phí Marketing (Net)",
	gross_cost_mkt: "Chi phí Marketing (Gross)",
	cost_mkt_to_nmv: "Tỷ lệ Chi phí Marketing / Doanh thu",
	roi_mkt: "ROI Marketing",
	cost_ads_to_total_cost_mkt: "Tỷ trọng Chi phí Ads / Tổng chi phí Marketing",
	cost_video_sc_to_total_cost_mkt: "Tỷ trọng Chi phí Video Seller / Tổng chi phí Marketing",
	cost_video_koc_to_total_cost_mkt: "Tỷ trọng Chi phí Video Affiliate / Tổng chi phí Marketing",
	cost_live_koc_to_total_cost_mkt: "Tỷ trọng Chi phí Livestream Affiliate / Tổng chi phí Marketing",
	cost_live_sc_to_total_cost_mkt: "Tỷ trọng Chi phí Livestream Seller / Tổng chi phí Marketing",
	gmv_ads_to_gmv: "Tỷ trọng Doanh số Ads / Tổng Doanh số",
	gmv_video_sc_to_gmv: "Tỷ trọng Doanh số Video Seller / Tổng Doanh số",
	gmv_video_koc_to_gmv: "Tỷ trọng Doanh số Video Affiliate / Tổng Doanh số",
	gmv_live_koc_to_gmv: "Tỷ trọng Doanh số Livestream Affiliate / Tổng Doanh số",
	gmv_live_sc_to_gmv: "Tỷ trọng Doanh số Livestream Seller / Tổng Doanh số",
	cost_ads_to_nmv: "Chi phí Ads / Doanh thu",
	cost_video_sc_to_nmv: "Chi phí Video Seller / Doanh thu",
	cost_video_koc_to_nmv: "Chi phí Video Affiliate / Doanh thu",
	cost_live_koc_to_nmv: "Chi phí Livestream Affiliate / Doanh thu",
	cost_live_sc_to_nmv: "Chi phí Livestream Seller / Doanh thu",
	gmv_ads: "Doanh số Ads",
	gmv_ads_plan: "Doanh số Ads (Kế hoạch)",
	gmv_ads_achievement_rate: "Tỷ lệ hoàn thành Doanh số Ads",
	cost_ads: "Chi phí Ads",
	cost_ads_plan: "Chi phí Ads (Kế hoạch)",
	cost_ads_achievement_rate: "Tỷ lệ hoàn thành Chi phí Ads",
	roas: "ROAS",
	roas_plan: "ROAS (Kế hoạch)",
	gmv_video_sc: "Doanh số Video Seller",
	net_cost_video_sc: "Chi phí Video Seller (Net)",
	gross_cost_video_sc: "Chi phí Video Seller (Gross)",
	roi_video_sc: "ROI Video Seller",
	gmv_video_koc: "Doanh số Video Affiliate",
	net_cost_video_koc: "Chi phí Video Affiliate (Net)",
	gross_cost_video_koc: "Chi phí Video Affiliate (Gross)",
	roi_video_koc: "ROI Video Affiliate",
	gmv_live_koc: "Doanh số Livestream Affiliate",
	net_cost_live_koc: "Chi phí Livestream Affiliate (Net)",
	gross_cost_live_koc: "Chi phí Livestream Affiliate (Gross)",
	roi_live_koc: "ROI Livestream Affiliate",
	gmv_live_sc: "Doanh số Livestream Seller",
	net_cost_live_sc: "Chi phí Livestream Seller (Net)",
	gross_cost_live_sc: "Chi phí Livestream Seller (Gross)",
	roi_live_sc: "ROI Livestream Seller",
	click_ads: "Lượt click Ads",
	click_ads_plan: "Lượt click Ads (Kế hoạch)",
	click_ads_achievement_rate: "Tỷ lệ hoàn thành Click Ads",
	impression: "Lượt hiển thị",
	impression_plan: "Lượt hiển thị (Kế hoạch)",
	impression_achievement_rate: "Tỷ lệ hoàn thành Hiển thị",
	total_order_ads: "Số đơn từ Ads",
	total_order_ads_plan: "Số đơn Ads (Kế hoạch)",
	total_order_ads_achievement_rate: "Tỷ lệ hoàn thành Đơn Ads",
	product_clicks: "Lượt click sản phẩm",
	product_clicks_plan: "Lượt click sản phẩm (Kế hoạch)",
	product_clicks_achievement_rate: "Tỷ lệ hoàn thành Click sản phẩm",
	added_to_cart_product: "Số sản phẩm thêm vào giỏ",
	added_to_cart_product_plan: "Thêm vào giỏ (Kế hoạch)",
	added_to_cart_product_achievement_rate: "Tỷ lệ hoàn thành Thêm giỏ",
	ordered_product: "Số sản phẩm được đặt",
	ordered_product_plan: "Sản phẩm đặt (Kế hoạch)",
	ordered_product_achievement_rate: "Tỷ lệ hoàn thành Sản phẩm đặt",
	traffic: "Lưu lượng truy cập",
	traffic_plan: "Lưu lượng truy cập (Kế hoạch)",
	traffic_achievement_rate: "Tỷ lệ hoàn thành Traffic",
	cr: "Tỷ lệ chuyển đổi",
	cr_plan: "Tỷ lệ chuyển đổi (Kế hoạch)",
	cr_ads: "Tỷ lệ chuyển đổi từ Ads",
	cr_ads_plan: "Tỷ lệ chuyển đổi Ads (Kế hoạch)",
	cancel_rate: "Tỷ lệ huỷ đơn",
	cancel_rate_plan: "Tỷ lệ huỷ đơn (Kế hoạch)",
	gmv_ads_to_gmv_total: "Tỷ trọng Doanh số Ads / Tổng Doanh số",
	revenue_sell_before_vat: "Doanh thu bán hàng",
	revenue_return_before_vat: "Doanh thu hàng bán trả lại",
	net_revenue: "Doanh thu thuần",
	cost_price_before_vat: "Giá vốn hàng bán(Không tính quà tặng)",
	gross_profit: "Lợi nhuận gộp",
	selling_expense: "Chi phí Sales và Marketing",
	marketplace_fee: "Chi phí sàn",
	fixed_fee: "Phí cố định",
	payment_fee: "Phí thanh toán",
	service_fee: "Phí dịch vụ",
	shipping_discount_service_fee: "Phí dịch vụ hỗ trợ ưu đãi vận chuyển (Shopee)",
	mega_live_service_fee: "Phí dịch vụ gói Mega Live (Shopee)",
	voucher_extra_service_manual_fee: "Phí dịch vụ gói Voucher extra (Shopee)",
	content_xtra_service_fee: "Phí dịch vụ gói Content Xtra (Shopee)",
	freeship_xtra_plus_fee: "Phí Freeship Xtra Plus (Shopee)",
	piship_fee: "Phí PiShip (Shopee)",
	voucher_extra_service_fee: "Phí dịch vụ Voucher extra (TikTok)",
	sfp_service_fee: "Phí dịch vụ SFP (TikTok)",
	infrastructure_fee: "Phí hạ tầng",
	infrastructure_fee: "Phí hạ tầng (Shopee)",
	infrastructure_fee: "Phí xử lý đơn hàng (TikTok)",
	other_fee: "Chi phí nội sàn khác",
	shipping_fee_seller: "Phí vận chuyển nhà bán (TikTok)",
	flash_sale_service_fee: "Phí dịch vụ Flash Sale (TikTok)",
	vat_deduction: "Khấu trừ thuế VAT (TikTok)",
	pit_deduction: "Khấu trừ thuế PIT (TikTok)",
	pay_later_fee: "Phí chương trình ví trả sau TikTok (TikTok)",
	campaign_resource_fee: "Phí tài nguyên chiến dịch (TikTok)",
	shipping_fee_refund: "Phí hoàn phí vận chuyển (TikTok)",
	operating_expense: "Chi phí vận hành",
	outsourcing_expense: "Chi phí thuê ngoài",
	store_operation_fee: "Phí vận hành gian hàng đối tác",
	commission_fee: "Hoa hồng đối tác",
	warehouse_fee: "Phí kho bãi đối tác",
	warehouse_labor_expense: "Chi phí nhân công vận hành",
	management_and_administration_expense: "Chi phí quản lý và điều hành",
	warehouse_fee_expense: "Chi phí kho bãi",
	warehouse_rental_fee: "Phí thuê kho bãi",
	material_fee: "Phí vật tư",
	labor_expense: "Chi phí nhân công kho bãi",
	other_expense: "Chi phí kho bãi khác",
	damaged_goods_shipping_expense: "Chi phí hàng hỏng",
	other_operating_expenses: "Chi phí vận hành khác",
	marketing_fee: "Chi phí Marketing",
	booking_koc_kol_expense: "Chi phí booking KOCs/KOLs",
	booking_self_channel_expense: "Chi phí booking Self - channel",
	livestream_koc_kol_expense: "Chi phí livestream KOCs/KOLs",
	livestream_self_channel_expense: "Chi phí livestream Self - channel",
	affiliate_marketing_expense: "Chi phí Tiếp thị liên kết",
	affiliate_marketing_commission_expense: "Chi phí hoa hồng tiếp thị liên kết (Shopee)",
	affiliate_commission_expense: "Chi phí hoa hồng affiliate (TikTok)",
	affiliate_partner_commission_expense: "Chi phí hoa hồng cho đối tác affiliate (TikTok)",
	affiliate_cost_shop_ads: "Chi phí hoa hồng quảng cáo cửa hàng",
	ads_expense: "Chi phí Ads",
	marketing_solution_expense: "Chi phí Marketing Solution",
	marketing_ams_service_fee_shopee: "Phí dịch vụ chương trình AMS (Shopee)",
	marketing_AMS_service_fee_TikTok: "Phí dịch vụ chương trình EAMS (TikTok)",
	coin_expense: "Chi phí xu",
	sample_koc_expense: "Chi phí sample KOL/KOC",
	shipping_expense: "Chi phí ship hàng",
	promotion_expense: "Chi phí khuyến mãi",
	gift_expense: "Chi phí quà tặng",
	sales_discount: "Giảm giá bán hàng",
	other_operation_fee: "Chi phí vận hành nội bộ",
	net_profit: "Lợi nhuận thuần",
	other_cost: "Chi phí khác",
	total_accounting_profit_before_tax: "Tổng lợi nhuận kế toán trước thuế",

	id: "ID record",
	store_id: "Store_id",
	sme_id: "sme_id",
	connector_channel_code: "Kênh bán ",
	report_date: "Ngày",
	store_id_and_name: "Gian hàng",
	sme_id_and_name: "Nhà bán hàng",
	media_pic: "Nhân viên marketing",
	media_team: "Marketing Team ",
	campaign_type: "Ngày campaign",
	gmv: "GMV nhà bán",
	gmv_plan: "GMV nhà bán (Kế hoạch)",
	gmv_achievement_rate: "Tỷ lệ hoàn thành theo GMV nhà bán ",
	nmv: "NMV nhà bán",
	nmv_plan: "NMV (Kế hoạch)",
	nmv_achievement_rate: "Tỷ lệ thành theo NVM nhà bán",
	nmv_last_month: "NMV (Tháng trước)",
	nmv_regular_avg: "NMV trung bình",
	cancelled_gmv: "GMV đơn hủy",
	returned_gmv: "GMV đơn hoàn",
	order_count: "Số đơn hàng",
	order_count_plan: "Số đơn hàng (Kế hoạch)",
	order_count_achievement_rate: "Tỷ lệ hoàn thành theo đơn hàng",
	aff_order_count: "Số đơn hàng affiliate",
	video_koc_order_count: "Số đơn hàng video affiliate",
	live_koc_order_count: "Số đơn hàng live affiliate",
	net_order_count: "Số đơn hàng hiệu quả",
	net_order_count_plan: "Số đơn hàng (Kế hoạch)",
	net_order_count_achievement_rate: "Tỷ lệ hoàn thành theo đơn hàng",
	cancelled_order_count: "Số đơn hủy",
	returned_order_count: "Số đơn hoàn ",
	aov: "Giá trung bình/đơn hàng (AOV)",
	aov_plan: "Giá trị trung bình/ đơn hàng (Kế hoạch)",
	aov_achievement_rate: "Tỷ lệ hoàn thành theo giá trị trung bình/ đơn hàng",
	aov_video_koc: "Giá trị trung bình đơn video affiliate",
	aov_live_koc: "Giá trị trung bình đơn live affiliate",
	num_live_koc: "Số phiên live affiliate",
	num_live_koc_plan: "Số phiên live affiliate (Kế hoạch)",
	num_live_sc: "Số phiên live self channel",
	num_live_sc_plan: "Số phiên live self channel (Kế hoạch)",
	num_video_koc: "Số video affiliate",
	num_video_koc_plan: "Số video affiliate (Kế hoạch)",
	num_video_sc: "Số video self channel",
	num_video_sc_plan: "Số video self channel (Kế hoạch)",
	gmv_mkt: "GMV từ các hoạt động",
	gmv_video: "Doanh thu video",
	gmv_live: "Doanh thu live",
	gmv_product_card: "Doanh thu thẻ sản phẩm",
	gmv_aff: "Doanh thu affiliate",
	gmv_aff_to_gmv_mkt: "Cơ cấu doanh thu affiliate",
	net_cost_mkt: "Tổng chi phí thúc đẩy (Net)",
	net_cost_live_sc: "Chi phí livestream self channel (Net)",
	net_cost_live_koc: "Chi phí booking livestream affiliate (Net)",
	net_cost_video_koc: "Chi phí booking video affiliate (Net)",
	net_cost_video_sc: "Chi phí video self channel (Net)",
	net_cost_video: "Chi phí video (Net)",
	net_cost_live: "Chi phí live (Net)",
	net_cost_aff: "Chi phí affiliate (Net)",
	gross_cost_mkt: "Tổng chi phí thúc đẩy (Gross)",
	gross_cost_live_sc: "Chi phí livestream self channel (Gross)",
	gross_cost_live_koc: "Chi phí booking livestream affiliate (Gross)",
	gross_cost_video_koc: "Chi phí booking video affiliate (Gross)",
	gross_cost_video: "Chi phí video (Gross)",
	gross_cost_live: "Chi phí live (Gross)",
	gross_cost_aff: "Chi phí video (Gross)",
	cost_video_sc_plan: "Chi phí video self channel (Kế hoạch)",
	cost_video_koc_plan: "Chi phí video affiliate (Kế hoạch)",
	cost_live_sc_plan: "Chi phí live self channel (Kế hoạch)",
	cost_live_koc_plan: "Chi phí video affiliate (Kế hoạch)",
	roi_aff: "ROI affiliate",
	roi_video: "ROI video",
	roi_live: "ROI live",
	cost_mkt_to_nmv: "%Chi phí thúc đẩy (Net)/NMV nhà bán",
	roi_live_sc: "ROI livestream self channel",
	roi_mkt: "ROI",
	cost_ads_to_total_cost_mkt: "Cơ cấu chi phí ads (Net)",
	cost_video_sc_to_total_cost_mkt: "Cơ cấu chí phí video self channel (Net)",
	cost_video_koc_to_total_cost_mkt: "Cơ cấu chi phí booking video affilate (Net)",
	cost_live_koc_to_total_cost_mkt: "Cơ cấu chi phí booking livestream affiliate (Net)",
	cost_live_sc_to_total_cost_mkt: "Cơ cấu chi phí livestream self channel (Net)",
	gmv_ads_to_gmv: "Cơ cấu doanh thu ads trên GMV",
	gmv_ads_to_gmv_mkt: "Cơ cấu doanh thu ads trên GMV",
	gmv_video_to_gmv: "Cơ cấu doanh thu video trên GMV",
	gmv_video_sc_to_gmv: "Cơ cấu doanh thu video self channel",
	gmv_video_sc_to_gmv_mkt: "Cơ cấu doanh thu video self channel",
	gmv_video_koc_to_gmv_mkt: "Cơ cấu doanh thu video self channel",
	gmv_video_koc_to_gmv: "Cơ cấu doanh thu video affiliate",
	gmv_live_koc_to_gmv: "Cơ cấu doanh thu live affiliate",
	gmv_live_sc_to_gmv: "Cơ cấu doanh thu livestream self channel",
	gmv_live_sc_to_gmv_mkt: "Cơ cấu doanh thu video self channel",
	gmv_video_koc_to_gmv_aff: "Cơ cấu doanh thu video affiliate",
	gmv_live_koc_to_gmv_aff: "Cơ cấu doanh thu live affiliate",
	gmv_product_card_to_gmv_aff: "Cơ cấu doanh thu thẻ sản phẩm affiliate",
	gmv_live_to_gmv_mkt: "Cơ cấu doanh thu live",
	gmv_video_to_gmv_mkt: "Cơ cấu doanh thu video",
	gmv_live_to_gmv: "Cơ cấu doanh thu live",
	cost_ads_to_nmv: "Cơ cấu chi phí ads (net)",
	cost_video_sc_to_nmv: "Cơ cấu chí phí video self channel (Net)",
	cost_video_koc_to_nmv: "Cơ cấu chi phí booking video affilate (Net)",
	cost_live_koc_to_nmv: "Cơ cấu chi phí booking livestream affiliate (Net)",
	cost_live_sc_to_nmv: "Cơ cấu chi phí livestream self channel (Net)",
	total_cost: "Tổng chi phí thúc đẩy (Net)",
	total_cost_to_nmv: "Tỷ lệ chi phí thúc đẩy (Net)/NMV nhà bán",
	gmv_ads: "Doanh thu ads (GMV)",
	gmv_ads_plan: "Doanh thu GMV_ads (Kế hoạch)",
	gmv_ads_achievement_rate: "Tỷ lệ hoàn thành theo doanh thu ads",
	cost_ads: "Chi phí ads",
	cost_ads_plan: "Chi phí ads (Kế hoạch)",
	cost_ads_achievement_rate: "Tỷ lệ hoàn thành theo chi phí ads ",
	roas: "ROAS ads",
	roas_plan: "ROAS ads (Kế hoạch)",
	gmv_video_sc: "Doanh thu video self channel",
	gmv_video_sc_plan: "Doanh thu video self channel (Kế hoạch)",
	net_cost_video_sc: "Chi phí video self channel (Net)",
	net_cost_video_sc: "Chi phí video self channel (Net)",
	roi_video_sc: "ROI video self channel",
	gmv_video_koc: "Doanh thu video affiliate",
	gmv_video_koc_plan: "Doanh thu video affiliate (Kế hoạch)",
	net_cost_video_koc: "Chi phí booking video affiliate (Net)",
	gross_cost_video_koc: "Chi phí booking video affiliate (Gross)",
	roi_video_koc: "ROI video affiliate",
	gmv_live_koc: "Doanh thu livestream affiliate",
	gmv_live_koc_plan: "Doanh thu livestream affiliate (Kế hoạch)",
	net_cost_live_koc: "Chi phí booking livestream affiliate (Net)",
	roi_live_koc: "ROI livestream affiliate",
	gmv_live_sc: "Doanh thu livestream self channel",
	gmv_live_sc_plan: "Doanh thu livestream self channel (Kế hoạch)",
	gmv_live_sc_achivement_rate: "Tỷ lệ hoàn thành doanh thu live self channel",
	net_cost_live_sc: "Chi phí livestream self channel (Net)",
	gross_cost_live_sc: " Chi phí livestream self channel (Gross)",
	roi_live_sc: "ROI livestream self channel",
	click_ads: "Click ads",
	click_ads_plan: "Click ads (Kế hoạch)",
	click_ads_achievement_rate: "Tỷ lệ hoàn thành theo click ads",
	impression: "Số lượt xem ads",
	impression_plan: "Số lượt xem ads (Kế hoạch)",
	impression_achievement_rate: "Tỷ lệ hoàn thành theo số lượt xem ads",
	total_order_ads: "Số đơn hàng ads",
	total_order_ads_plan: "Số đơn hàng ads (Kế hoạch)",
	total_order_ads_achievement_rate: "Tỷ lệ hoàn thành theo số đơn hàng ads",
	product_clicks: "Lượt nhấp vào sản phẩm",
	product_clicks_plan: "Lượt nhấp vào sản phẩm (Kế hoạch)",
	product_clicks_achievement_rate: "Tỷ lệ hoàn thành theo lượt nhấp vào sản phẩm",
	added_to_cart_product: "Số sản phẩm được thêm vào giỏ",
	added_to_cart_product_plan: "Số sản phẩm được thêm vào giỏ (Kế hoạch)",
	added_to_cart_product_achievement_rate: "Tỷ lệ hoàn thành theo số sản phẩm được thêm vào giỏ",
	ordered_product: "Số sản phẩm được đặt",
	ordered_product_plan: "Số sản phẩm được đặt (Kế hoạch)",
	ordered_product_achievement_rate: "Tỷ lệ hoàn thành theo số sản phẩm được đặt",
	traffic: "Lượt truy cập gian hàng",
	traffic_plan: "Lượt truy cập gian hàng (Kế hoạch)",
	traffic_achievement_rate: "Tỷ lệ hoàn thành theo lượt truy cập theo gian hàng ",
	cpc_ads: "Giá thầu ads CPC",
	cpc_ads_plan: "Giá thầu ads CPC (Kế hoạch)",
	cpm_ads: "Giá thầu ads CPM ",
	cpm_ads_plan: "Giá thầu ads CPM (Kế hoạch)",
	cr: "Tỉ lệ chuyển đổi (CR)",
	cr_plan: "Tỉ lệ chuyển đổi (Kế hoạch)",
	cr_ads: "Tỷ lệ chuyển đổi ads",
	cr_ads_plan: "Tỷ lệ chuyển đổi ads (Kế hoạch)",
	cancel_rate: "Tỷ lệ hủy",
	cancel_rate_plan: "Tỷ lệ hủy đơn (Kế hoạch)",
	ctr: "Tỷ lệ click ads (CTR)",
	aov_ads: "Giá trị trung bình ads",
	gmv_ads_to_gmv_total: "Tỷ trọng doanh thu ads/ GMV nhà bán",
};

export const generateColorRange = (primary, count = 6) => {
	const hexToHsl = (hex) => {
		hex = hex.replace("#", "");
		const r = parseInt(hex.substring(0, 2), 16) / 255;
		const g = parseInt(hex.substring(2, 4), 16) / 255;
		const b = parseInt(hex.substring(4, 6), 16) / 255;

		const max = Math.max(r, g, b);
		const min = Math.min(r, g, b);
		let h = 0,
			s = 0,
			l = (max + min) / 2;

		if (max !== min) {
			const d = max - min;
			s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
			switch (max) {
				case r:
					h = (g - b) / d + (g < b ? 6 : 0);
					break;
				case g:
					h = (b - r) / d + 2;
					break;
				case b:
					h = (r - g) / d + 4;
					break;
			}
			h *= 60;
		}

		return { h, s: s * 100, l: l * 100 };
	};

	const hslToHex = (h, s, l) => {
		s /= 100;
		l /= 100;

		const c = (1 - Math.abs(2 * l - 1)) * s;
		const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
		const m = l - c / 2;

		let r = 0,
			g = 0,
			b = 0;

		if (h < 60) [r, g, b] = [c, x, 0];
		else if (h < 120) [r, g, b] = [x, c, 0];
		else if (h < 180) [r, g, b] = [0, c, x];
		else if (h < 240) [r, g, b] = [0, x, c];
		else if (h < 300) [r, g, b] = [x, 0, c];
		else[r, g, b] = [c, 0, x];

		const toHex = (v) =>
			Math.round((v + m) * 255)
				.toString(16)
				.padStart(2, "0");

		return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
	};

	const base = hexToHsl(primary);
	const colors = [];

	for (let i = 0; i < count; i++) {
		const hueShift = (i - count / 2) * 12; // lệch hue rõ hơn
		const lightnessShift = (i % 2 === 0 ? 1 : -1) * 6;
		const saturationShift = i * 2;

		const h = (base.h + hueShift + 360) % 360;
		const s = Math.min(85, Math.max(45, base.s + saturationShift));
		const l = Math.min(80, Math.max(30, base.l + lightnessShift));

		colors.push(hslToHex(h, s, l));
	}

	return colors;
};

export const lightenColor = (hex, { lightnessDelta = 26, saturationDelta = -18 } = {}) => {
	if (typeof hex !== "string") return hex;
	if (!/^#([0-9A-Fa-f]{6})$/.test(hex)) return hex;

	const hexToHsl = (_hex) => {
		_hex = _hex.replace("#", "");
		const r = parseInt(_hex.substring(0, 2), 16) / 255;
		const g = parseInt(_hex.substring(2, 4), 16) / 255;
		const b = parseInt(_hex.substring(4, 6), 16) / 255;

		const max = Math.max(r, g, b);
		const min = Math.min(r, g, b);
		let h = 0,
			s = 0,
			l = (max + min) / 2;

		if (max !== min) {
			const d = max - min;
			s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
			switch (max) {
				case r:
					h = (g - b) / d + (g < b ? 6 : 0);
					break;
				case g:
					h = (b - r) / d + 2;
					break;
				case b:
					h = (r - g) / d + 4;
					break;
			}
			h *= 60;
		}

		return { h, s: s * 100, l: l * 100 };
	};

	const hslToHex = (h, s, l) => {
		s /= 100;
		l /= 100;

		const c = (1 - Math.abs(2 * l - 1)) * s;
		const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
		const m = l - c / 2;

		let r = 0,
			g = 0,
			b = 0;

		if (h < 60) [r, g, b] = [c, x, 0];
		else if (h < 120) [r, g, b] = [x, c, 0];
		else if (h < 180) [r, g, b] = [0, c, x];
		else if (h < 240) [r, g, b] = [0, x, c];
		else if (h < 300) [r, g, b] = [x, 0, c];
		else[r, g, b] = [c, 0, x];

		const toHex = (v) =>
			Math.round((v + m) * 255)
				.toString(16)
				.padStart(2, "0");

		return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
	};

	const base = hexToHsl(hex);
	const s = Math.min(85, Math.max(30, base.s + saturationDelta));
	const l = Math.min(95, Math.max(20, base.l + lightnessDelta));
	return hslToHex(base.h, s, l);
};


export const formatTimeLabel = (value, granularity) => {
	const d = dayjs(value);
	if (!d.isValid()) return value;

	switch (granularity) {
		case "minute":
			return d.format("HH:mm");
		case "hour":
			return d.format("HH:00");
		case "day":
			return d.format("DD/MM/YYYY");
		case "month":
			return d.format("MM/YYYY");
		case "year":
			return d.format("YYYY");
		default:
			return d.format("DD/MM/YYYY");
	}
};

/** Tháng bắt đầu quý dương lịch (0,3,6,9) — month index 0–11 */
function quarterStartMonth(m) {
	return Math.floor(m / 3) * 3;
}

function startOfCalendarQuarter(d) {
	const sm = quarterStartMonth(d.month());
	return d.clone().month(sm).startOf("month");
}

function endOfCalendarQuarter(d) {
	const sm = quarterStartMonth(d.month());
	return d.clone().month(sm + 2).endOf("month");
}

/** Quý dương lịch liền trước [đầu quý, cuối quý] */
function lastCalendarQuarterDateRangeStrings() {
	const startThisQ = startOfCalendarQuarter(dayjs());
	const lastDayPrevQ = startThisQ.subtract(1, "day");
	const sm = quarterStartMonth(lastDayPrevQ.month());
	const start = lastDayPrevQ.clone().month(sm).startOf("month");
	const end = lastDayPrevQ.clone().month(sm + 2).endOf("month");
	return [start.format("YYYY-MM-DD"), end.format("YYYY-MM-DD")];
}

/** Quý dương lịch liền trước so với quý chứa `anchor` */
function calendarQuarterRangeBefore(anchor) {
	const startQ = startOfCalendarQuarter(anchor);
	const lastDayPrevQ = startQ.subtract(1, "day");
	const sm = quarterStartMonth(lastDayPrevQ.month());
	const start = lastDayPrevQ.clone().month(sm).startOf("month");
	const end = lastDayPrevQ.clone().month(sm + 2).endOf("month");
	return [start.format("YYYY-MM-DD"), end.format("YYYY-MM-DD")];
}

export const getDateRangeByTimeType = (type) => {
	switch (type) {
		case "today":
			return [dayjs().format("YYYY-MM-DD"), dayjs().format("YYYY-MM-DD")];
		case "yesterday":
			return [
				dayjs()
					.subtract(1, "day")
					.format("YYYY-MM-DD"),
				dayjs()
					.subtract(1, "day")
					.format("YYYY-MM-DD"),
			];
		/** [T-7, T-1] — 7 ngày gần nhất, không tính hôm nay */
		case "last_7_days":
			return [
				dayjs()
					.subtract(7, "day")
					.format("YYYY-MM-DD"),
				dayjs()
					.subtract(1, "day")
					.format("YYYY-MM-DD"),
			];
		case "last_14_days":
			return [
				dayjs()
					.subtract(13, "day")
					.format("YYYY-MM-DD"),
				dayjs().format("YYYY-MM-DD"),
			];
		/** [T-30, T-1] — 30 ngày gần nhất, không tính hôm nay */
		case "last_30_days":
			return [
				dayjs()
					.subtract(30, "day")
					.format("YYYY-MM-DD"),
				dayjs()
					.subtract(1, "day")
					.format("YYYY-MM-DD"),
			];
		case "this_week":
			return [
				dayjs()
					.startOf("week")
					.format("YYYY-MM-DD"),
				dayjs()
					.endOf("week")
					.format("YYYY-MM-DD"),
			];
		case "last_week":
			return [
				dayjs()
					.subtract(1, "week")
					.startOf("week")
					.format("YYYY-MM-DD"),
				dayjs()
					.subtract(1, "week")
					.endOf("week")
					.format("YYYY-MM-DD"),
			];
		case "this_month":
			return [
				dayjs()
					.startOf("month")
					.format("YYYY-MM-DD"),
				dayjs()
					.endOf("month")
					.format("YYYY-MM-DD"),
			];
		/** [1/tháng này, T-1]; ngày 1 tháng không có “hôm qua” trong tháng → rỗng */
		case "this_month_mtd": {
			const start = dayjs().startOf("month");
			const end = dayjs().subtract(1, "day");
			if (start.isAfter(end, "day")) return [];
			return [start.format("YYYY-MM-DD"), end.format("YYYY-MM-DD")];
		}
		case "last_month":
			return [
				dayjs()
					.subtract(1, "month")
					.startOf("month")
					.format("YYYY-MM-DD"),
				dayjs()
					.subtract(1, "month")
					.endOf("month")
					.format("YYYY-MM-DD"),
			];
		/** [1/(M-3), cuối (M-1)] — 3 tháng dương lịch đầy đủ gần nhất */
		case "last_3_months":
			return [
				dayjs()
					.subtract(3, "month")
					.startOf("month")
					.format("YYYY-MM-DD"),
				dayjs()
					.subtract(1, "month")
					.endOf("month")
					.format("YYYY-MM-DD"),
			];
		/** [1/(M-6), cuối (M-1)] — 6 tháng dương lịch đầy đủ gần nhất */
		case "last_6_months":
			return [
				dayjs()
					.subtract(6, "month")
					.startOf("month")
					.format("YYYY-MM-DD"),
				dayjs()
					.subtract(1, "month")
					.endOf("month")
					.format("YYYY-MM-DD"),
			];
		case "last_quarter":
			return lastCalendarQuarterDateRangeStrings();
		case "this_quarter":
			return [
				startOfCalendarQuarter(dayjs()).format("YYYY-MM-DD"),
				endOfCalendarQuarter(dayjs()).format("YYYY-MM-DD"),
			];
		case "h1":
			return [
				dayjs()
					.startOf("year")
					.format("YYYY-MM-DD"),
				dayjs()
					.month(5)
					.endOf("month")
					.format("YYYY-MM-DD"),
			];
		case "h2":
			return [
				dayjs()
					.month(6)
					.startOf("month")
					.format("YYYY-MM-DD"),
				dayjs()
					.endOf("year")
					.format("YYYY-MM-DD"),
			];

		case "last_year":
			return [
				dayjs()
					.subtract(1, "year")
					.startOf("year")
					.format("YYYY-MM-DD"),
				dayjs()
					.subtract(1, "year")
					.endOf("year")
					.format("YYYY-MM-DD"),
			];
		case "this_year":
			return [
				dayjs()
					.startOf("year")
					.format("YYYY-MM-DD"),
				dayjs()
					.endOf("year")
					.format("YYYY-MM-DD"),
			];
		case "from_friday_to_yesterday": {
			const end = dayjs().subtract(1, "day").startOf("day");
			const start = end.day() >= 5 ? end.day(5) : end.subtract(1, "week").day(5);
			return [start.format("YYYY-MM-DD"), end.format("YYYY-MM-DD")];
		}
		default:
			return [];
	}
};

export const getLastRangeByTimeType = (type) => {
	switch (type) {
		case "today": {
			const y = dayjs()
				.subtract(1, "day")
				.format("YYYY-MM-DD");
			return [y, y];
		}

		// ===== YESTERDAY =====
		case "yesterday": {
			const d = dayjs()
				.subtract(2, "day")
				.format("YYYY-MM-DD");
			return [d, d];
		}

		// ===== LAST 7 DAYS =====
		case "last_7_days": {
			return [
				dayjs().subtract(14, "day").format("YYYY-MM-DD"),
				dayjs().subtract(8, "day").format("YYYY-MM-DD"),
			];
		}

		case "last_14_days": {
			const end = dayjs()
				.subtract(14, "day")
				.format("YYYY-MM-DD");
			const start = dayjs()
				.subtract(27, "day")
				.format("YYYY-MM-DD");
			return [start, end];
		}

		case "last_30_days": {
			return [
				dayjs().subtract(60, "day").format("YYYY-MM-DD"),
				dayjs().subtract(31, "day").format("YYYY-MM-DD"),
			];
		}

		case "this_week": {
			return [
				dayjs()
					.subtract(1, "week")
					.startOf("week")
					.format("YYYY-MM-DD"),
				dayjs()
					.subtract(1, "week")
					.endOf("week")
					.format("YYYY-MM-DD"),
			];
		}

		// ===== LAST WEEK =====
		case "last_week": {
			return [
				dayjs()
					.subtract(2, "week")
					.startOf("week")
					.format("YYYY-MM-DD"),
				dayjs()
					.subtract(2, "week")
					.endOf("week")
					.format("YYYY-MM-DD"),
			];
		}

		// ===== THIS MONTH =====
		case "this_month": {
			return [
				dayjs()
					.subtract(1, "month")
					.startOf("month")
					.format("YYYY-MM-DD"),
				dayjs()
					.subtract(1, "month")
					.endOf("month")
					.format("YYYY-MM-DD"),
			];
		}
		case "this_month_mtd": {
			const start = dayjs().subtract(1, "month").startOf("month");
			const end = dayjs().subtract(1, "month").endOf("month");
			return [start.format("YYYY-MM-DD"), end.format("YYYY-MM-DD")];
		}
		// ===== LAST MONTH =====
		case "last_month": {
			return [
				dayjs()
					.subtract(2, "month")
					.startOf("month")
					.format("YYYY-MM-DD"),
				dayjs()
					.subtract(2, "month")
					.endOf("month")
					.format("YYYY-MM-DD"),
			];
		}
		case "last_3_months": {
			return [
				dayjs().subtract(6, "month").startOf("month").format("YYYY-MM-DD"),
				dayjs().subtract(4, "month").endOf("month").format("YYYY-MM-DD"),
			];
		}
		case "last_6_months": {
			return [
				dayjs().subtract(12, "month").startOf("month").format("YYYY-MM-DD"),
				dayjs().subtract(7, "month").endOf("month").format("YYYY-MM-DD"),
			];
		}
		case "last_quarter": {
			const [lqStart] = lastCalendarQuarterDateRangeStrings();
			return calendarQuarterRangeBefore(dayjs(lqStart));
		}
		case "this_quarter": {
			return lastCalendarQuarterDateRangeStrings();
		}
		case "h1": {
			return [
				dayjs()
					.subtract(1, "year")
					.month(6)
					.startOf("month")
					.format("YYYY-MM-DD"),
				dayjs()
					.subtract(1, "year")
					.endOf("year")
					.format("YYYY-MM-DD"),
			];
		}
		case "h2": {
			return [
				dayjs()
					.startOf("year")
					.format("YYYY-MM-DD"),
				dayjs()
					.month(5)
					.endOf("month")
					.format("YYYY-MM-DD"),
			];
		}
		case "last_year": {
			return [
				dayjs()
					.subtract(2, "year")
					.startOf("year")
					.format("YYYY-MM-DD"),
				dayjs()
					.subtract(2, "year")
					.endOf("year")
					.format("YYYY-MM-DD"),
			];
		}
		case "this_year": {
			return [
				dayjs()
					.subtract(1, "year")
					.startOf("year")
					.format("YYYY-MM-DD"),
				dayjs()
					.subtract(1, "year")
					.endOf("year")
					.format("YYYY-MM-DD"),
			];
		}

		default:
			return [];
	}
};
