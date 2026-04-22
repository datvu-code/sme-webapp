import { FormattedMessage } from 'react-intl'

const CREATE_ON_UPS = "a";
const LOADED = "b";
const IMPACT = 'c'

const SOURCE_SHOP = 1;
const SOURCE_CHANNEL = 2;
const DISCOUNT = 'discount';
const FLASH_SALE = 'flash_sale'
const VOUCHER = 'voucher';
const ADD_ON_DEAL = 'add_on_deal'


// trường _type sẽ tương ứng với object_type cũ (ngày xưa có flash_sale, giờ thì không)
const SHOPEE_CAMPAIGN_TYPE = {
    TYPE_ADD_ON_DEAL: { type: 31, note: LOADED, source: SOURCE_SHOP, object_type: DISCOUNT, _type: DISCOUNT },
    TYPE_DISCOUNT_AUCTION_CHAMPIONSHIP: { type: 44, note: CREATE_ON_UPS, source: SOURCE_CHANNEL, object_type: DISCOUNT, _type: DISCOUNT },
    TYPE_DISCOUNT_BAU: { type: 45, note: CREATE_ON_UPS, source: SOURCE_CHANNEL, object_type: DISCOUNT, _type: DISCOUNT }, // cũ là 46 nhưng bỏ
    TYPE_DISCOUNT_BMO: { type: 45, note: CREATE_ON_UPS, source: SOURCE_CHANNEL, object_type: DISCOUNT, _type: DISCOUNT },
    TYPE_DISCOUNT_LIVE: { type: 43, note: CREATE_ON_UPS, source: SOURCE_CHANNEL, object_type: DISCOUNT, _type: DISCOUNT },
    TYPE_DISCOUNT_MINI_CAMP: { type: 45, note: CREATE_ON_UPS, source: SOURCE_CHANNEL, object_type: DISCOUNT, _type: DISCOUNT },  // cũ là 47 nhưng bỏ
    TYPE_DISCOUNT_PROMOTION_COMBO: { type: 29, note: LOADED, source: SOURCE_SHOP, object_type: DISCOUNT, _type: DISCOUNT },
    TYPE_DISCOUNT_SELLER: { type: 42, note: CREATE_ON_UPS, source: SOURCE_CHANNEL, object_type: DISCOUNT, _type: DISCOUNT },
    TYPE_DISCOUNT_SHOPEE: { type: 1, note: IMPACT, source: SOURCE_SHOP, object_type: DISCOUNT, _type: DISCOUNT },
    TYPE_DISOUCNT_PRICE_IN_LIVE: { type: 32, note: CREATE_ON_UPS, source: SOURCE_SHOP, object_type: DISCOUNT, _type: DISCOUNT },
    TYPE_FLASH_SALE_SHOPEE: { type: 3, note: IMPACT, source: SOURCE_SHOP, object_type: DISCOUNT, _type: FLASH_SALE },
    TYPE_VOUCHER_FOLLOW_STORE: { type: 25, note: LOADED, source: SOURCE_SHOP, object_type: VOUCHER, _type: VOUCHER },
    TYPE_VOUCHER_LIVE_STREAM: { type: 21, note: LOADED, source: SOURCE_SHOP, object_type: VOUCHER, _type: VOUCHER },
    TYPE_VOUCHER_NEW_CUSTOMER: { type: 23, note: LOADED, source: SOURCE_SHOP, object_type: VOUCHER, _type: VOUCHER },
    TYPE_VOUCHER_OLD_CUSTOMER: { type: 24, note: LOADED, source: SOURCE_SHOP, object_type: VOUCHER, _type: VOUCHER },
    TYPE_VOUCHER_PRIVATE: { type: 26, note: IMPACT, source: SOURCE_SHOP, object_type: VOUCHER, _type: VOUCHER },
    TYPE_VOUCHER_SHOPEE: { type: 20, note: IMPACT, source: SOURCE_SHOP, object_type: VOUCHER, _type: VOUCHER },
    TYPE_VOUCHER_SHOPEE_VIDEO: { type: 22, note: LOADED, source: SOURCE_SHOP, object_type: VOUCHER, _type: VOUCHER },
    TYPE_ADD_ON_GIFT: { type: 30, note: IMPACT, source: SOURCE_SHOP, object_type: ADD_ON_DEAL, _type: ADD_ON_DEAL }
};

const TIKTOK_CAMPAIGN_TYPE = {
    TYPE_DISCOUNT_BULK_DEAL: { type: 33, note: CREATE_ON_UPS, source: SOURCE_SHOP, object_type: DISCOUNT, _type: DISCOUNT },
    TYPE_DISCOUNT_JOIN_PORT_PRICE: { type: 48, note: CREATE_ON_UPS, source: SOURCE_CHANNEL, object_type: DISCOUNT, _type: DISCOUNT },
    TYPE_DISCOUNT_PACKAGE_DEAL: { type: 34, note: CREATE_ON_UPS, source: SOURCE_SHOP, object_type: DISCOUNT, _type: DISCOUNT },
    TYPE_DISCOUNT_TAB_TIKTOK_FLASHSALE: { type: 49, note: CREATE_ON_UPS, source: SOURCE_CHANNEL, object_type: DISCOUNT, _type: DISCOUNT },
    TYPE_DISCOUNT_TIKTOK: { type: 2, note: IMPACT, source: SOURCE_SHOP, object_type: DISCOUNT, _type: DISCOUNT },
    TYPE_FLASH_SALE_TIKOK: { type: 4, note: IMPACT, source: SOURCE_SHOP, object_type: DISCOUNT, _type: FLASH_SALE },
    TYPE_VOUCHER_CHAT: { type: 37, note: LOADED, source: SOURCE_SHOP, object_type: VOUCHER, _type: VOUCHER },
    TYPE_VOUCHER_CREATOR: { type: 36, note: LOADED, source: SOURCE_SHOP, object_type: VOUCHER, _type: VOUCHER },
    TYPE_VOUCHER_DISCOUNT_SHIPPING_FEE: { type: 40, note: CREATE_ON_UPS, source: SOURCE_SHOP, object_type: VOUCHER, _type: VOUCHER },
    TYPE_VOUCHER_NEW_CUSTOMER_TIKTOK: { type: 39, note: CREATE_ON_UPS, source: SOURCE_SHOP, object_type: VOUCHER, _type: VOUCHER },
    TYPE_VOUCHER_REGISTRATION_PORTAL: { type: 50, note: CREATE_ON_UPS, source: SOURCE_CHANNEL, object_type: VOUCHER, _type: VOUCHER },
    TYPE_VOUCHER_RETURN_CUSTOMER: { type: 35, note: LOADED, source: SOURCE_SHOP, object_type: VOUCHER, _type: VOUCHER },
    TYPE_VOUCHER: { type: 41, note: LOADED, source: SOURCE_SHOP, object_type: VOUCHER, _type: VOUCHER },
    TYPE_VOUCHER_NORMAL: { type: 56, note: LOADED, source: SOURCE_SHOP, object_type: VOUCHER, _type: VOUCHER },
    TYPE_VOUCHER_LIVE: { type: 57, note: LOADED, source: SOURCE_SHOP, object_type: VOUCHER, _type: VOUCHER },
};

const LAZADA_CAMPAIGN_TYPE = {
    TYPE_VOUCHER_LAZADA: { type: 51, note: IMPACT, source: SOURCE_SHOP, object_type: VOUCHER, _type: VOUCHER },//20
    TYPE_VOUCHER_FOLLOW_STORE_LAZADA: { type: 52, note: IMPACT, source: SOURCE_SHOP, object_type: VOUCHER, _type: VOUCHER },//25
    TYPE_VOUCHER_PRIVATE_LAZADA: { type: 53, note: IMPACT, source: SOURCE_SHOP, object_type: VOUCHER, _type: VOUCHER }, //26
    TYPE_VOUCHER_LIVE_STREAM_LAZADA: { type: 54, note: IMPACT, source: SOURCE_SHOP, object_type: VOUCHER, _type: VOUCHER },//21
    TYPE_VOUCHER_NEW_CUSTOMER_LAZADA: { type: 55, note: IMPACT, source: SOURCE_SHOP, object_type: VOUCHER, _type: VOUCHER },
    TYPE_DEFAULT: { type: LAZADA_SPECIAL_TYPE, note: LOADED, source: SOURCE_SHOP, object_type: null, _type: null }
};

const UPBASE_CAMPAIGN_TYPE = {
    TYPE_VOUCHER_ORDER_UPBASE: { type: 58, note: IMPACT, source: SOURCE_SHOP, object_type: VOUCHER, _type: VOUCHER },
    TYPE_VOUCHER_THANK_CARD_UPBASE: { type: 59, note: IMPACT, source: SOURCE_SHOP, object_type: VOUCHER, _type: VOUCHER },
    TYPE_VOUCHER_FREE_SHIP_UPBASE: { type: 60, note: IMPACT, source: SOURCE_SHOP, object_type: VOUCHER, _type: VOUCHER },
    TYPE_ADD_ON_GIFT_UPBASE: { type: 61, note: IMPACT, source: SOURCE_SHOP, object_type: ADD_ON_DEAL, _type: ADD_ON_DEAL },
};

const OPTIONS_TYPE_MARKETING2 = {
    lazada: [
        {
            title: <FormattedMessage defaultMessage='Mã giảm giá' />,
            label: 'Mã giảm giá',
            description: <FormattedMessage defaultMessage='Mã giảm giá áp dụng cho tất cả hoặc sản phẩm nhất định trong Shop của bạn' />,
            type: LAZADA_CAMPAIGN_TYPE.TYPE_VOUCHER_LAZADA.type,
            channels: ['lazada'],
            sourceIcon: '/media/menu/ic_voucher.svg',
            basePath: '/marketing/voucher-create',
            basePathTemplate: '/marketing/voucher-template-create',
            source: SOURCE_SHOP,
        },
        {
            title: <FormattedMessage defaultMessage='Mã giảm giá Livestreams' />,
            label: 'Mã giảm giá Livestreams',
            description: <FormattedMessage defaultMessage='Mã giảm giá độc quyền áp dụng các sản phẩm trong livestream của Shop' />,
            type: LAZADA_CAMPAIGN_TYPE.TYPE_VOUCHER_LIVE_STREAM_LAZADA.type,
            channels: ['lazada'],
            sourceIcon: '/media/menu/ic_voucher.svg',
            basePath: '/marketing/voucher-create',
            basePathTemplate: '/marketing/voucher-template-create',
            source: SOURCE_SHOP,
        },
        {
            title: <FormattedMessage defaultMessage='Mã giảm giá theo dõi gian hàng' />,
            label: 'Mã giảm giá theo dõi gian hàng',
            description: <FormattedMessage defaultMessage='Tạo mã giảm giá để tăng số lượng người theo dõi Shop' />,
            type: LAZADA_CAMPAIGN_TYPE.TYPE_VOUCHER_FOLLOW_STORE_LAZADA.type,
            channels: ['lazada'],
            sourceIcon: '/media/menu/ic_voucher.svg',
            basePath: '/marketing/voucher-create',
            basePathTemplate: '/marketing/voucher-template-create',
            source: SOURCE_SHOP,
        },
        {
            title: <FormattedMessage defaultMessage='Mã giảm giá ngoại tuyến' />,
            label: 'Mã giảm giá ngoại tuyến',
            description: <FormattedMessage defaultMessage='Mã giảm giá áp dụng cho nhóm khách hàng' />,
            type: LAZADA_CAMPAIGN_TYPE.TYPE_VOUCHER_PRIVATE_LAZADA.type,
            channels: ['lazada'],
            sourceIcon: '/media/menu/ic_voucher.svg',
            basePath: '/marketing/voucher-create',
            basePathTemplate: '/marketing/voucher-template-create',
            source: SOURCE_SHOP,
        },
        {
            title: <FormattedMessage defaultMessage='Mã giảm giá cho người mua mới' />,
            label: 'Mã giảm giá cho người mua mới',
            type: LAZADA_CAMPAIGN_TYPE.TYPE_VOUCHER_NEW_CUSTOMER_LAZADA.type,
            channels: ['lazada'],
            sourceIcon: '/media/menu/ic_voucher.svg',
            basePath: '/marketing/voucher-create',
            basePathTemplate: '/marketing/voucher-template-create',
            source: SOURCE_SHOP,
        }
    ],
    shopee: [
        {
            title: <FormattedMessage defaultMessage='Chương trình của shop' />,
            label: 'Chương trình của shop',
            type: SHOPEE_CAMPAIGN_TYPE.TYPE_DISCOUNT_SHOPEE.type,
            channels: ['shopee'],
            source: SOURCE_SHOP,
            sourceIcon: '/media/menu/ic_campaign.svg',
            basePath: '/marketing/campaign-create-new',
            basePathTemplate: '/marketing/campaign-template-create-new'
        },
        {
            title: <FormattedMessage defaultMessage='Flash Sale của shop' />,
            label: 'Flash Sale của shop',
            type: SHOPEE_CAMPAIGN_TYPE.TYPE_FLASH_SALE_SHOPEE.type,
            channels: ['shopee'],
            source: SOURCE_SHOP,
            sourceIcon: '/media/menu/ic_campaign.svg',
            basePath: '/marketing/campaign-create-new',
            basePathTemplate: '/marketing/campaign-template-create-new'
        },
        {
            title: <FormattedMessage defaultMessage='Giá trong Live' />,
            label: 'Giá trong Live',
            type: SHOPEE_CAMPAIGN_TYPE.TYPE_DISOUCNT_PRICE_IN_LIVE.type,
            channels: ['shopee'],
            source: SOURCE_SHOP,
            sourceIcon: '/media/menu/ic_campaign.svg',
            basePath: '/marketing/campaign-create-new',
            basePathTemplate: '/marketing/campaign-template-create-new',
            templateOnlyView: true,
            extension: true,
        },
        {
            title: <FormattedMessage defaultMessage='Combo khuyến mãi' />,
            label: 'Combo khuyến mãi',
            type: SHOPEE_CAMPAIGN_TYPE.TYPE_DISCOUNT_PROMOTION_COMBO.type,
            channels: ['shopee'],
            onlyView: true,
            templateOnlyView: true,
            source: SOURCE_SHOP,
            sourceIcon: '/media/menu/ic_campaign.svg',
            basePath: '/marketing/campaign-create-new-v2',
            basePathTemplate: '/marketing/campaign-template-create-new'
        },
        {
            title: <FormattedMessage defaultMessage='Mua kèm deal sốc' />,
            label: 'Mua kèm deal sốc',
            type: SHOPEE_CAMPAIGN_TYPE.TYPE_ADD_ON_DEAL.type,
            channels: ['shopee'],
            source: SOURCE_SHOP,
            sourceIcon: '/media/menu/ic_campaign.svg',
            basePath: '/marketing/campaign-create-new-v2',
            basePathTemplate: '/marketing/campaign-template-create-new',
            onlyView: true,
            templateOnlyView: true
        },
        //////////////
        {
            title: <FormattedMessage defaultMessage='Shopee Flash Sale' />,
            label: 'Shopee Flash Sale',
            type: SHOPEE_CAMPAIGN_TYPE.TYPE_DISCOUNT_SELLER.type,
            channels: ['shopee'],
            source: SOURCE_CHANNEL,
            templateOnlyView: true,
            extension: true,
            sourceIcon: '/media/menu/ic_campaign.svg',
            basePath: '/marketing/campaign-create-new',
            basePathTemplate: '/marketing/campaign-template-create-new'
        },
        {
            title: <FormattedMessage defaultMessage='Shopee live' />,
            label: 'Shopee live',
            type: SHOPEE_CAMPAIGN_TYPE.TYPE_DISCOUNT_LIVE.type,
            channels: ['shopee'],
            source: SOURCE_CHANNEL,
            extension: true,
            sourceIcon: '/media/menu/ic_campaign.svg',
            basePath: '/marketing/campaign-create-new',
            basePathTemplate: '/marketing/campaign-template-create-new',
            templateOnlyView: true,
        },
        {
            title: <FormattedMessage defaultMessage='Rẻ vô địch' />,
            label: 'Rẻ vô địch',
            type: SHOPEE_CAMPAIGN_TYPE.TYPE_DISCOUNT_AUCTION_CHAMPIONSHIP.type,
            channels: ['shopee'],
            extension: true,
            source: SOURCE_CHANNEL,
            sourceIcon: '/media/menu/ic_campaign.svg',
            basePath: '/marketing/campaign-create-new',
            basePathTemplate: '/marketing/campaign-template-create-new',
            templateOnlyView: true,
        },
        {
            title: <FormattedMessage defaultMessage='Đăng ký sản phẩm' />,
            label: 'Đăng ký sản phẩm',
            type: SHOPEE_CAMPAIGN_TYPE.TYPE_DISCOUNT_BMO.type,
            channels: ['shopee'],
            source: SOURCE_CHANNEL,
            extension: true,
            sourceIcon: '/media/menu/ic_campaign.svg',
            basePath: '/marketing/campaign-create-new',
            basePathTemplate: '/marketing/campaign-template-create-new',
            templateOnlyView: true,
        },
        {
            title: <FormattedMessage defaultMessage='BAU' />,
            label: 'BAU',
            type: SHOPEE_CAMPAIGN_TYPE.TYPE_DISCOUNT_BMO.type,
            channels: ['shopee'],
            source: SOURCE_CHANNEL,
            extension: true,
            sourceIcon: '/media/menu/ic_campaign.svg',
            basePath: '/marketing/campaign-create-new',
            basePathTemplate: '/marketing/campaign-template-create-new',
            templateOnlyView: true,
            onlyView: true
        },
        {
            title: <FormattedMessage defaultMessage='Mini Camp' />,
            label: 'Mini Camp',
            type: SHOPEE_CAMPAIGN_TYPE.TYPE_DISCOUNT_BMO.type,
            channels: ['shopee'],
            source: SOURCE_CHANNEL,
            extension: true,
            sourceIcon: '/media/menu/ic_campaign.svg',
            basePath: '/marketing/campaign-create-new',
            basePathTemplate: '/marketing/campaign-template-create-new',
            templateOnlyView: true,
            onlyView: true
        },
        {
            title: <FormattedMessage defaultMessage='Mua để nhận quà' />,
            label: 'Mua để nhận quà',
            type: SHOPEE_CAMPAIGN_TYPE.TYPE_ADD_ON_GIFT.type,
            channels: ['shopee'],
            source: SOURCE_SHOP,
            sourceIcon: '/media/menu/ic_deal.svg',
            basePath: '/marketing/gift-create',
            basePathTemplate: '/marketing/gift-template-create'
        },
        ///////////////////////
        {
            title: <FormattedMessage defaultMessage='Voucher toàn shop/sản phẩm' />,
            label: 'Voucher toàn shop/sản phẩm',
            type: SHOPEE_CAMPAIGN_TYPE.TYPE_VOUCHER_SHOPEE.type,
            source: SOURCE_SHOP,
            channels: ['shopee'],
            sourceIcon: '/media/menu/ic_voucher.svg',
            basePath: '/marketing/voucher-create',
            basePathTemplate: '/marketing/voucher-template-create'
        },
        {
            title: <FormattedMessage defaultMessage='Voucher riêng tư' />,
            label: 'Voucher riêng tư',
            type: SHOPEE_CAMPAIGN_TYPE.TYPE_VOUCHER_PRIVATE.type,
            source: SOURCE_SHOP,
            channels: ['shopee'],
            sourceIcon: '/media/menu/ic_voucher.svg',
            basePath: '/marketing/voucher-create',
            basePathTemplate: '/marketing/voucher-template-create'
        },
        {
            title: <FormattedMessage defaultMessage='Voucher Shopee Live' />,
            label: 'Voucher Shopee Live',
            type: SHOPEE_CAMPAIGN_TYPE.TYPE_VOUCHER_LIVE_STREAM.type,
            source: SOURCE_SHOP,
            channels: ['shopee'],
            sourceIcon: '/media/menu/ic_voucher.svg',
            basePath: '/marketing/voucher-create',
            basePathTemplate: '/marketing/voucher-template-create',
            onlyView: true,
            templateOnlyView: true
        },
        {
            title: <FormattedMessage defaultMessage='Voucher Shopee Video' />,
            label: 'Voucher Shopee Video',
            type: SHOPEE_CAMPAIGN_TYPE.TYPE_VOUCHER_SHOPEE_VIDEO.type,
            source: SOURCE_SHOP,
            channels: ['shopee'],
            sourceIcon: '/media/menu/ic_voucher.svg',
            basePath: '/marketing/voucher-create',
            basePathTemplate: '/marketing/voucher-template-create',
            onlyView: true,
            templateOnlyView: true
        },
        {
            title: <FormattedMessage defaultMessage='Voucher khách hàng mới' />,
            label: 'Voucher khách hàng mới',
            type: SHOPEE_CAMPAIGN_TYPE.TYPE_VOUCHER_NEW_CUSTOMER.type,
            source: SOURCE_SHOP,
            channels: ['shopee'],
            sourceIcon: '/media/menu/ic_voucher.svg',
            basePath: '/marketing/voucher-create',
            basePathTemplate: '/marketing/voucher-template-create',
            onlyView: true,
            templateOnlyView: true
        },
        {
            title: <FormattedMessage defaultMessage='Voucher khách hàng mua lại' />,
            label: 'Voucher khách hàng mua lại',
            type: SHOPEE_CAMPAIGN_TYPE.TYPE_VOUCHER_OLD_CUSTOMER.type,
            source: SOURCE_SHOP,
            channels: ['shopee'],
            sourceIcon: '/media/menu/ic_voucher.svg',
            basePath: '/marketing/voucher-create',
            basePathTemplate: '/marketing/voucher-template-create',
            onlyView: true,
            templateOnlyView: true
        },
        {
            title: <FormattedMessage defaultMessage='Ưu đãi Follower' />,
            label: 'Ưu đãi Follower',
            type: SHOPEE_CAMPAIGN_TYPE.TYPE_VOUCHER_FOLLOW_STORE.type,
            source: SOURCE_SHOP,
            channels: ['shopee'],
            sourceIcon: '/media/menu/ic_voucher.svg',
            basePath: '/marketing/voucher-create',
            basePathTemplate: '/marketing/voucher-template-create',
            onlyView: true,
            templateOnlyView: true
        },
    ],
    tiktok: [
        {
            title: <FormattedMessage defaultMessage='Giảm giá sản phẩm' />,
            label: 'Giảm giá sản phẩm',
            type: TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_TIKTOK.type,
            channels: ['tiktok'],
            source: SOURCE_SHOP,
            sourceIcon: '/media/menu/ic_campaign.svg',
            basePath: '/marketing/campaign-create-new',
            basePathTemplate: '/marketing/campaign-template-create-new'
        },
        {
            title: <FormattedMessage defaultMessage='Flash Sale của shop' />,
            label: 'Flash Sale của shop',
            type: TIKTOK_CAMPAIGN_TYPE.TYPE_FLASH_SALE_TIKOK.type,
            channels: ['tiktok'],
            source: SOURCE_SHOP,
            sourceIcon: '/media/menu/ic_campaign.svg',
            basePath: '/marketing/campaign-create-new',
            basePathTemplate: '/marketing/campaign-template-create-new'
        },
        {
            title: <FormattedMessage defaultMessage='Mua sỉ giá hời' />,
            label: 'Mua sỉ giá hời',
            type: TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_BULK_DEAL.type,
            channels: ['tiktok'],
            source: SOURCE_SHOP,
            sourceIcon: '/media/menu/ic_campaign.svg',
            basePath: '/marketing/campaign-create-new-v2',
            basePathTemplate: '/marketing/campaign-template-create-new',
            templateOnlyView: true,
            extension: true,
        },
        {
            title: <FormattedMessage defaultMessage='Ưu đãi theo gói' />,
            label: 'Ưu đãi theo gói',
            type: TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_PACKAGE_DEAL.type,
            channels: ['tiktok'],
            source: SOURCE_SHOP,
            sourceIcon: '/media/menu/ic_campaign.svg',
            basePath: '/marketing/campaign-create-new-v2',
            basePathTemplate: '/marketing/campaign-template-create-new',
            templateOnlyView: true,
            extension: true
        },
        ///////////
        {
            title: <FormattedMessage defaultMessage='Chiến dịch' />,
            label: 'Chiến dịch',
            type: TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_JOIN_PORT_PRICE.type,
            channels: ['tiktok'],
            source: SOURCE_CHANNEL,
            extension: true,
            sourceIcon: '/media/menu/ic_campaign.svg',
            basePath: '/marketing/campaign-create-new',
            basePathTemplate: '/marketing/campaign-template-create-new',
            templateOnlyView: true,
        },
        {
            title: <FormattedMessage defaultMessage='Ưu đãi chớp nhoáng' />,
            label: 'Ưu đãi chớp nhoáng',
            type: TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_TAB_TIKTOK_FLASHSALE.type,
            channels: ['tiktok'],
            source: SOURCE_CHANNEL,
            extension: true,
            sourceIcon: '/media/menu/ic_campaign.svg',
            basePath: '/marketing/campaign-create-new',
            basePathTemplate: '/marketing/campaign-template-create-new',
            templateOnlyView: true,
        },
        //////////
        {
            title: <FormattedMessage defaultMessage='Voucher cho khách hàng quay lại' />,
            label: 'Voucher cho khách hàng quay lại',
            type: TIKTOK_CAMPAIGN_TYPE.TYPE_VOUCHER_RETURN_CUSTOMER.type,
            channels: ['tiktok'],
            source: SOURCE_SHOP,
            sourceIcon: '/media/menu/ic_voucher.svg',
            basePath: '/marketing/voucher-create',
            basePathTemplate: '/marketing/voucher-template-create',
            templateOnlyView: true,
            onlyView: true,
        },
        {
            title: <FormattedMessage defaultMessage='Voucher độc quyền nhà sáng tạo' />,
            label: 'Voucher độc quyền nhà sáng tạo',
            type: TIKTOK_CAMPAIGN_TYPE.TYPE_VOUCHER_CREATOR.type,
            source: SOURCE_SHOP,
            channels: ['tiktok'],
            sourceIcon: '/media/menu/ic_voucher.svg',
            basePath: '/marketing/voucher-create',
            basePathTemplate: '/marketing/voucher-template-create',
            templateOnlyView: true,
            onlyView: true,
        },
        {
            title: <FormattedMessage defaultMessage='Voucher qua chat' />,
            label: 'Voucher qua chat',
            type: TIKTOK_CAMPAIGN_TYPE.TYPE_VOUCHER_CHAT.type,
            source: SOURCE_SHOP,
            channels: ['tiktok'],
            sourceIcon: '/media/menu/ic_voucher.svg',
            basePath: '/marketing/voucher-create',
            basePathTemplate: '/marketing/voucher-template-create',
            templateOnlyView: true,
            onlyView: true,
        },
        {
            title: <FormattedMessage defaultMessage='Voucher cho khách hàng mới của nhà bán hàng' />,
            label: 'Voucher cho khách hàng mới của nhà bán hàng',
            type: TIKTOK_CAMPAIGN_TYPE.TYPE_VOUCHER_NEW_CUSTOMER_TIKTOK.type,
            source: SOURCE_SHOP,
            channels: ['tiktok'],
            sourceIcon: '/media/menu/ic_voucher.svg',
            basePath: '/marketing/voucher-create',
            basePathTemplate: '/marketing/voucher-template-create',
            templateOnlyView: true,
            extension: true
        },
        {
            title: <FormattedMessage defaultMessage='Giảm phí vận chuyển' />,
            label: 'Giảm phí vận chuyển',
            type: TIKTOK_CAMPAIGN_TYPE.TYPE_VOUCHER_DISCOUNT_SHIPPING_FEE.type,
            source: SOURCE_SHOP,
            channels: ['tiktok'],
            sourceIcon: '/media/menu/ic_voucher.svg',
            basePath: '/marketing/voucher-create',
            basePathTemplate: '/marketing/voucher-template-create',
            templateOnlyView: true,
            extension: true
        },
        {
            title: <FormattedMessage defaultMessage='Mã khuyến mãi' />,
            label: 'Mã khuyến mãi',
            type: TIKTOK_CAMPAIGN_TYPE.TYPE_VOUCHER.type,
            source: SOURCE_SHOP,
            channels: ['tiktok'],
            sourceIcon: '/media/menu/ic_voucher.svg',
            basePath: '/marketing/voucher-create',
            basePathTemplate: '/marketing/voucher-template-create',
            templateOnlyView: true,
            onlyView: true,
        },
        {
            title: <FormattedMessage defaultMessage='Voucher thường' />,
            label: 'Voucher thường',
            type: TIKTOK_CAMPAIGN_TYPE.TYPE_VOUCHER_NORMAL.type,
            source: SOURCE_SHOP,
            channels: ['tiktok'],
            sourceIcon: '/media/menu/ic_voucher.svg',
            basePath: '/marketing/voucher-create',
            basePathTemplate: '/marketing/voucher-template-create',
            onlyView: true,
            templateOnlyView: true,
        },
        {
            title: <FormattedMessage defaultMessage='Voucher live' />,
            label: 'Voucher live',
            type: TIKTOK_CAMPAIGN_TYPE.TYPE_VOUCHER_LIVE.type,
            source: SOURCE_SHOP,
            channels: ['tiktok'],
            sourceIcon: '/media/menu/ic_voucher.svg',
            basePath: '/marketing/voucher-create',
            basePathTemplate: '/marketing/voucher-template-create',
            onlyView: true,
            templateOnlyView: true,
        },
        ////////////
        {
            title: <FormattedMessage defaultMessage='Mốc voucher theo từng Camp/ Cổng đăng ký' />,
            label: 'Mốc voucher theo từng Camp/ Cổng đăng ký',
            type: TIKTOK_CAMPAIGN_TYPE.TYPE_VOUCHER_REGISTRATION_PORTAL.type,
            channels: ['tiktok'],
            source: SOURCE_CHANNEL,
            sourceIcon: '/media/menu/ic_voucher.svg',
            basePath: '/marketing/voucher-create',
            basePathTemplate: '/marketing/voucher-template-create',
            templateOnlyView: true,
            extension: true
        },
    ],
    upbase: [
        {
            title: <FormattedMessage defaultMessage='Quà tặng' />,
            label: 'Quà tặng',
            type: UPBASE_CAMPAIGN_TYPE.TYPE_ADD_ON_GIFT_UPBASE.type,
            channels: ['upbase'],
            source: SOURCE_SHOP,
            sourceIcon: '/media/menu/ic_deal.svg',
            basePath: '/marketing/gift-create',
            basePathTemplate: '/marketing/gift-template-create',
        },
        {
            title: <FormattedMessage defaultMessage='Miễn phí vận chuyển' />,
            label: 'Miễn phí vận chuyển',
            type: UPBASE_CAMPAIGN_TYPE.TYPE_VOUCHER_FREE_SHIP_UPBASE.type,
            channels: ['upbase'],
            source: SOURCE_SHOP,
            sourceIcon: '/media/menu/ic_voucher.svg',
            basePath: '/marketing/voucher-create',
            basePathTemplate: '/marketing/voucher-template-create',
        },
        {
            title: <FormattedMessage defaultMessage='Mã giảm giá đơn hàng' />,
            label: 'Mã giảm giá đơn hàng',
            type: UPBASE_CAMPAIGN_TYPE.TYPE_VOUCHER_ORDER_UPBASE.type,
            channels: ['upbase'],
            source: SOURCE_SHOP,
            sourceIcon: '/media/menu/ic_voucher.svg',
            basePath: '/marketing/voucher-create',
            basePathTemplate: '/marketing/voucher-template-create',
        },
        {
            title: <FormattedMessage defaultMessage='Mã giảm giá thank card' />,
            label: 'Mã giảm giá thank card',
            type: UPBASE_CAMPAIGN_TYPE.TYPE_VOUCHER_THANK_CARD_UPBASE.type,
            channels: ['upbase'],
            source: SOURCE_SHOP,
            sourceIcon: '/media/menu/ic_voucher.svg',
            basePath: '/marketing/voucher-create',
            basePathTemplate: '/marketing/voucher-template-create',
        },
    ]
};

const CAMPAIGN_SOURCE = [
    {
        label: 'CHƯƠNG TRÌNH CỦA SHOP',
        value: 1 // default option
    },
    {
        label: 'CHƯƠNG TRÌNH CỦA SÀN',
        value: 2
    },
    {
        label: 'TẤT CẢ',
        value: 0
    }
]

const LAZADA_SPECIAL_TYPE = 10;

const RULE_TYPE = [
    {
        label: 'Theo số tiền',
        value: 1 // default option
    },
    {
        label: 'Theo phần trăm',
        value: 2
    },
    {
        label: 'Giảm giá đặc biệt',
        value: 3
    }
]

export {
    OPTIONS_TYPE_MARKETING2,
    SHOPEE_CAMPAIGN_TYPE,
    TIKTOK_CAMPAIGN_TYPE,
    LAZADA_SPECIAL_TYPE,
    LAZADA_CAMPAIGN_TYPE,
    CAMPAIGN_SOURCE,
    SOURCE_SHOP,
    SOURCE_CHANNEL,
    CREATE_ON_UPS, LOADED,
    DISCOUNT, VOUCHER, ADD_ON_DEAL,
    FLASH_SALE,
    IMPACT,
    RULE_TYPE,
    UPBASE_CAMPAIGN_TYPE
}