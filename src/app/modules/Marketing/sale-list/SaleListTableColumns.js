import React from "react";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import SVG from "react-inlinesvg";
import queryString from "querystring";
import AuthorizationWrapper from "../../../../components/AuthorizationWrapper";
import { Checkbox, DropdownWrapper } from "../../../../ui/common";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import { formatNumberToCurrency } from "../../../../utils";
import { ADD_ON_DEAL, CREATE_ON_UPS, DISCOUNT, FLASH_SALE, IMPACT, LAZADA_CAMPAIGN_TYPE, LAZADA_SPECIAL_TYPE, LOADED, OPTIONS_TYPE_MARKETING2, SHOPEE_CAMPAIGN_TYPE, TIKTOK_CAMPAIGN_TYPE, UPBASE_CAMPAIGN_TYPE, VOUCHER } from "../contexts/marketing-constants";
import { BASE_PATH_CAMPAIGN } from "../Constants";

export function getCampaignLabel(campaignItem) {
    const { type, connector_channel_code, source } = campaignItem;
    const cp = (OPTIONS_TYPE_MARKETING2[connector_channel_code] || []).find((c) => {
        return source == c?.source && c?.type == type;
    });
    return cp?.label || "--";
}

export function buildSaleListColumns({
    formatMessage,
    showCheckbox,
    isSelectAll,
    ids,
    setIds,
    dataCampaign,
    dataStore,
    dataChannel,
    params,
    addToast,
    history,
    handleRetryCampaign,
    handleApprovedCampaign,
    mktLoadCampaign,
    setOpenModalDelete,
    setDeleteItem,
    setEndModal,
    setEndItem,
    formatTimestamp,
}) {
    return [
        {
            title: (
                <div className="d-flex align-items-center">
                    {showCheckbox && (
                        <Checkbox
                            size="checkbox-md"
                            className="mr-2"
                            inputProps={{
                                "aria-label": "checkbox",
                            }}
                            isSelected={isSelectAll}
                            onChange={(e) => {
                                if (isSelectAll) {
                                    setIds(
                                        ids.filter((x) => {
                                            return !dataCampaign?.some((campaign) => campaign.id === x.id);
                                        })
                                    );
                                } else {
                                    const tempArray = [...ids];
                                    (dataCampaign || []).forEach((campaign) => {
                                        if (campaign && !ids.some((item) => item.id === campaign.id)) {
                                            tempArray.push(campaign);
                                        }
                                    });
                                    setIds(tempArray);
                                }
                            }}
                        />
                    )}
                    <span className="tw-pl-2">{formatMessage({ defaultMessage: "Tên chương trình" })}</span>
                </div>
            ),
            key: "name",
            width: "22%",
            render: (_, campaignItem) => {
                const stores = dataStore || [];
                const channels = dataChannel || [];
                let store = stores.find((_st) => _st.id == campaignItem?.store_id);
                let channel = channels.find((_st) => _st.code == campaignItem?.connector_channel_code);

                return (
                    <div className="d-flex ">
                        {showCheckbox && (
                            <Checkbox
                                inputProps={{
                                    "aria-label": "checkbox",
                                }}
                                size="checkbox-md"
                                className="mr-2"
                                isSelected={ids.some((_id) => _id.id == campaignItem.id)}
                                onChange={(e) => {
                                    if (ids.some((_id) => _id.id == campaignItem.id)) {
                                        setIds((prev) => prev.filter((_id) => _id.id != campaignItem?.id));
                                    } else {
                                        setIds((prev) => prev.concat([campaignItem]));
                                    }
                                }}
                            />
                        )}
                        <div className="d-flex flex-column tw-pl-4">
                            <div className="mb-2 d-flex">
                                <span className="tw-text-base">{campaignItem?.name || "--"}</span>
                                {campaignItem?.object_type == VOUCHER && (
                                    <OverlayTrigger
                                        placement="bottom"
                                        overlay={
                                            <Tooltip>
                                                <div className="d-flex flex-column">
                                                    <div className="d-flex align-items-center mb-2">
                                                        <span className="tw-text-base">{formatMessage({ defaultMessage: "Giảm giá" })}:</span>
                                                        <span className="ml-2 tw-text-base">
                                                            {formatNumberToCurrency(campaignItem?.campaignVoucher?.discount_amount)}
                                                            {campaignItem?.discount_type == 1 && <span>đ</span>}
                                                            {campaignItem?.discount_type == 2 && <span>%</span>}
                                                            {campaignItem?.discount_type == 3 && <span>% hoàn xu</span>}
                                                        </span>
                                                    </div>
                                                    <div className="d-flex align-items-center mb-2">
                                                        <span className="tw-text-base">{formatMessage({ defaultMessage: "Đơn tối thiểu" })}:</span>
                                                        <span className="ml-2 tw-text-base">{formatNumberToCurrency(campaignItem?.campaignVoucher?.min_order_price)}đ</span>
                                                    </div>
                                                    <div className="d-flex align-items-center">
                                                        <span className="tw-text-base">{formatMessage({ defaultMessage: "Đã dùng (Đã lưu)" })}:</span>
                                                        <span className="ml-2 tw-text-base">
                                                            {campaignItem?.campaignVoucher?.used_quantity || 0}/{campaignItem?.campaignVoucher?.usage_quantity}
                                                        </span>
                                                    </div>
                                                </div>
                                            </Tooltip>
                                        }
                                    >
                                        <svg style={{ flex: "none", position: "relative", top: 3 }} xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" className="ml-2 bi bi-chevron-down cursor-pointer" viewBox="0 0 16 16">
                                            <path fillRule="evenodd" d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708" />
                                        </svg>
                                    </OverlayTrigger>
                                )}
                            </div>
                            <div style={{ display: "flex", alignItems: "center" }}>
                                {!!channel?.logo_asset_url && (
                                    <img src={channel?.logo_asset_url} className="mr-1" style={{ width: 15, height: 15, objectFit: "contain" }} alt="" />
                                )}
                                <span className="tw-text-base">{store?.name}</span>
                            </div>
                        </div>
                    </div>
                );
            },
        },
        {
            title: formatMessage({ defaultMessage: "Chương trình" }),
            key: "campaign_type",
            align: "left",
            width: "14%",
            render: (_, campaignItem) => <span className="tw-text-base">{getCampaignLabel(campaignItem)}</span>,
        },
        {
            title: formatMessage({ defaultMessage: "Sản phẩm" }),
            key: "product_count",
            align: "left",
            width: "10%",
            render: (_, campaignItem) => (
                <span className="tw-text-base">
                    {campaignItem?.item_type == 3 ? formatMessage({ defaultMessage: "Toàn gian hàng" }) : (campaignItem?.product_count || 0)}
                </span>
            ),
        },
        {
            title: formatMessage({ defaultMessage: "Thời gian" }),
            key: "time",
            align: "left",
            width: "16%",
            render: (_, campaignItem) => (
                <>
                    <p className="tw-text-base"> {`${formatTimestamp(campaignItem?.start_time)} -`}</p>
                    <p className="tw-text-base">{`${formatTimestamp(campaignItem?.end_time)}`}</p>
                </>
            ),
        },
        {
            title: formatMessage({ defaultMessage: "Trạng thái" }),
            key: "status",
            align: "left",
            width: "12%",
            render: (_, campaignItem) => <span className="tw-text-base">{campaignItem?.text_status}</span>,
        },
        {
            title: formatMessage({ defaultMessage: "Thông tin đồng bộ" }),
            key: "sync_info",
            align: "left",
            width: "15%",
            render: (_, campaignItem) => {
                if (campaignItem?.status == 1) return null;

                return (
                    <div>
                        <p className="tw-text-base">
                            <span className="tw-text-base" style={{ color: campaignItem?.sync_status_info?.status_color }}>
                                {campaignItem?.sync_status_info?.status_text}
                            </span>
                            {["sync_error", "partial_sync"].includes(campaignItem?.sync_status_info?.status) && (
                                <AuthorizationWrapper keys={["marketing_list_update"]}>
                                    <span
                                        onClick={(e) => {
                                            e.preventDefault();
                                            handleRetryCampaign([+campaignItem?.id]);
                                        }}
                                    >
                                        <SVG style={{ cursor: "pointer", marginLeft: "4px", width: "14px", height: "14px" }} src={toAbsoluteUrl("/media/icons/icon-retry.svg")} />
                                    </span>
                                </AuthorizationWrapper>
                            )}
                        </p>
                        {campaignItem?.synced_at && <p className="tw-text-base">{formatTimestamp(campaignItem?.synced_at)} </p>}
                    </div>
                );
            },
        },
        {
            title: formatMessage({ defaultMessage: "Thao tác" }),
            key: "action",
            align: "center",
            width: "11%",
            render: (_, campaignItem) => {
                const isOther = campaignItem?.type == LAZADA_SPECIAL_TYPE;
                const isOtherDeal = campaignItem?.object_type == ADD_ON_DEAL && campaignItem?.type == LAZADA_SPECIAL_TYPE;
                const isOtherVoucher =
                    campaignItem?.object_type == VOUCHER &&
                    ((![LAZADA_CAMPAIGN_TYPE.TYPE_VOUCHER_FOLLOW_STORE_LAZADA.type, LAZADA_CAMPAIGN_TYPE.TYPE_VOUCHER_LAZADA.type, LAZADA_CAMPAIGN_TYPE.TYPE_VOUCHER_LIVE_STREAM_LAZADA.type, LAZADA_CAMPAIGN_TYPE.TYPE_VOUCHER_PRIVATE_LAZADA.type].includes(campaignItem?.type) && campaignItem?.connector_channel_code == "lazada") ||
                        (![SHOPEE_CAMPAIGN_TYPE.TYPE_VOUCHER_SHOPEE.type, SHOPEE_CAMPAIGN_TYPE.TYPE_VOUCHER_PRIVATE.type].includes(campaignItem?.type) && campaignItem?.connector_channel_code == "shopee"));

                const source = campaignItem?.source; // string
                const caseCreateNew = !!Object.values(SHOPEE_CAMPAIGN_TYPE).find((v) => v.type == campaignItem?.type && v.note == CREATE_ON_UPS && v.source == source)
                    || !!Object.values(TIKTOK_CAMPAIGN_TYPE).find((v) => v.type == campaignItem?.type && v.note == CREATE_ON_UPS && v.source == source)
                    || !!Object.values(LAZADA_CAMPAIGN_TYPE).find((v) => v.type == campaignItem?.type && v.note == CREATE_ON_UPS && v.source == source)
                    || !!Object.values(UPBASE_CAMPAIGN_TYPE).find((v) => v.type == campaignItem?.type && v.note == CREATE_ON_UPS && v.source == source);

                const caseExisted = !!Object.values(SHOPEE_CAMPAIGN_TYPE).find((v) => v.type == campaignItem?.type && v.note == IMPACT && v.source == source)
                    || !!Object.values(TIKTOK_CAMPAIGN_TYPE).find((v) => v.type == campaignItem?.type && v.note == IMPACT && v.source == source)
                    || !!Object.values(LAZADA_CAMPAIGN_TYPE).find((v) => v.type == campaignItem?.type && v.note == IMPACT && v.source == source)
                    || !!Object.values(UPBASE_CAMPAIGN_TYPE).find((v) => v.type == campaignItem?.type && v.note == IMPACT && v.source == source);

                const caseCreateNewCampaign = campaignItem?.object_type == DISCOUNT || campaignItem?.object_type == VOUCHER; // chú ý cái này luôn phải đi kèm với caseCreateNew
                const caseLoaded = !!Object.values(SHOPEE_CAMPAIGN_TYPE).find((v) => v.type == campaignItem?.type && v.note == LOADED && v.source == source)
                    || !!Object.values(TIKTOK_CAMPAIGN_TYPE).find((v) => v.type == campaignItem?.type && v.note == LOADED && v.source == source)
                    || !!Object.values(LAZADA_CAMPAIGN_TYPE).find((v) => v.type == campaignItem?.type && v.note == LOADED && v.source == source)
                    || !!Object.values(UPBASE_CAMPAIGN_TYPE).find((v) => v.type == campaignItem?.type && v.note == LOADED && v.source == source);

                const hasDeleteActionNew = (caseCreateNew && (campaignItem?.text_status == "Chưa duyệt" && caseCreateNewCampaign)); // case mới

                const campaign = Object.values({ ...TIKTOK_CAMPAIGN_TYPE, ...SHOPEE_CAMPAIGN_TYPE, ...LAZADA_CAMPAIGN_TYPE, ...UPBASE_CAMPAIGN_TYPE }).find((c) => c.type == campaignItem?.type);
                const hasDeleteAction =
                    caseExisted &&
                    ((!isOther && campaign?._type == DISCOUNT && campaignItem?.text_status != "Đã kết thúc") ||
                        (!isOtherVoucher && campaignItem?.object_type == VOUCHER && campaignItem?.connector_channel_code == "shopee" && (campaignItem?.text_status == "Sắp diễn ra" || campaignItem?.status == 1)) ||
                        (!isOtherDeal && campaignItem?.object_type == ADD_ON_DEAL && (campaignItem?.text_status == "Sắp diễn ra" || campaignItem?.status == 1)) ||
                        ((campaignItem?.text_status == "Sắp diễn ra" || campaignItem?.text_status == "Chưa duyệt") && campaign?._type == FLASH_SALE && campaignItem?.connector_channel_code == "shopee"));

                const hasCopyAction = (!isOther && campaignItem?.object_type == ADD_ON_DEAL) || (caseCreateNew && caseCreateNewCampaign);
                const hasEditAction = (!isOther && campaignItem?.object_type == ADD_ON_DEAL) || (caseCreateNew && caseCreateNewCampaign && (campaignItem?.text_status == "Sắp diễn ra" || campaignItem?.text_status == "Chưa duyệt" || campaignItem?.text_status == "Đang diễn ra"));
                const hasEndAction = campaignItem?.text_status == "Đang diễn ra" && ((!isOther && campaignItem?.object_type == ADD_ON_DEAL) || (caseCreateNew && caseCreateNewCampaign));
                const hasDetailAction = ((campaignItem?.text_status == "Đã kết thúc" || isOther || campaignItem?.text_status == "Đang đồng bộ") && campaignItem?.object_type == ADD_ON_DEAL) || (caseCreateNew && campaignItem?.text_status == "Đã kết thúc" && caseCreateNewCampaign);
                const hasApproveAction = (!isOther && !!(campaignItem?.status == 1));
                const hasReloadAction = ["coming_soon", "happening", "finished", "sync_error"].includes(params?.type) && (campaignItem?.object_type == ADD_ON_DEAL);

                // return (
                //     <Dropdown drop="down">
                //         <Dropdown.Toggle className="btn-outline-secondary">
                //             {formatMessage({ defaultMessage: `Chọn` })}
                //         </Dropdown.Toggle>
                //         {caseExisted && (
                //             <Dropdown.Menu style={{ zIndex: 99 }}>
                //                 <AuthorizationWrapper keys={["marketing_list_update"]}>
                //                     {hasDeleteAction && (
                //                         <Dropdown.Item
                //                             className="mb-1 d-flex"
                //                             onClick={() => {
                //                                 setOpenModalDelete(true);
                //                                 setDeleteItem(campaignItem.id);
                //                             }}
                //                         >
                //                             {formatMessage({ defaultMessage: `Xoá` })}
                //                         </Dropdown.Item>
                //                     )}
                //                     {!isOther &&
                //                         !isOtherVoucher &&
                //                         (campaignItem?.text_status == "Sắp diễn ra" ||
                //                             (campaignItem?.text_status == "Đang diễn ra" && !(campaign?._type == FLASH_SALE && campaignItem?.connector_channel_code == "shopee")) ||
                //                             campaignItem?.status == 1) && (
                //                             <Dropdown.Item
                //                                 className="mb-1 d-flex"
                //                                 onClick={async () => {
                //                                     const campaignType = campaignItem?.type;
                //                                     let object_type = campaignItem?.object_type;
                //                                     if ([SHOPEE_CAMPAIGN_TYPE.TYPE_FLASH_SALE_SHOPEE.type, TIKTOK_CAMPAIGN_TYPE.TYPE_FLASH_SALE_TIKOK.type].includes(campaignType)) {
                //                                         object_type = FLASH_SALE; // update ngày 16/1: chia lại chương trình khuyến mại thành nhiều type => không còn object_type là flash_sale nữa => chỗ này phải xử lý lại, các constant kia là unique
                //                                     }
                //                                     const basePath = BASE_PATH_CAMPAIGN?.[object_type];
                //                                     if (campaignItem?.status != 1) {
                //                                         window.open(
                //                                             `${basePath}/${campaignItem?.id}?${queryString.stringify({
                //                                                 action: "edit",
                //                                                 type: 2,
                //                                                 ...(object_type == ADD_ON_DEAL ? { typeGift: 2 } : {}),
                //                                             })}`,
                //                                             "_blank"
                //                                         );
                //                                     } else {
                //                                         window.open(`${basePath}/${campaignItem?.id}?action=edit`, "_blank");
                //                                     }
                //                                 }}
                //                             >
                //                                 {formatMessage({ defaultMessage: `Chỉnh sửa` })}
                //                             </Dropdown.Item>
                //                         )}
                //                     {!isOther &&
                //                         !isOtherVoucher &&
                //                         campaignItem?.text_status == "Đang diễn ra" &&
                //                         !(campaign?._type == FLASH_SALE && campaignItem?.connector_channel_code == "shopee") && (
                //                             <Dropdown.Item
                //                                 className="mb-1 d-flex"
                //                                 onClick={() => {
                //                                     setEndModal(true);
                //                                     setEndItem(campaignItem?.id);
                //                                 }}
                //                             >
                //                                 {formatMessage({ defaultMessage: `Kết thúc chương trình` })}
                //                             </Dropdown.Item>
                //                         )}
                //                     {!isOther && !isOtherVoucher && (
                //                         <Dropdown.Item
                //                             className="mb-1 d-flex"
                //                             onClick={() => {
                //                                 const basePath =
                //                                     campaignItem?.object_type == VOUCHER
                //                                         ? "/marketing/voucher-create"
                //                                         : (campaign?._type == DISCOUNT || campaign?._type == FLASH_SALE)
                //                                             ? "/marketing/campaign-create-new"
                //                                             : "/marketing/gift-create";
                //                                 window.open(
                //                                     `${basePath}?${queryString.stringify({
                //                                         channel: campaignItem?.connector_channel_code,
                //                                         typeCampaign: campaignItem?.type,
                //                                         action: "copy",
                //                                         source: campaignItem?.source,
                //                                         id: campaignItem?.id,
                //                                     })}`,
                //                                     "_blank"
                //                                 );
                //                             }}
                //                         >
                //                             {formatMessage({ defaultMessage: `Sao chép` })}
                //                         </Dropdown.Item>
                //                     )}
                //                 </AuthorizationWrapper>
                //                 <AuthorizationWrapper keys={["marketing_list_view"]}>
                //                     {(campaignItem?.text_status == "Đã kết thúc" ||
                //                         isOther ||
                //                         isOtherVoucher ||
                //                         campaignItem?.text_status == "Đang đồng bộ" ||
                //                         (campaignItem?.text_status == "Đang diễn ra" && campaign?._type == FLASH_SALE && campaignItem?.connector_channel_code == "shopee")) && (
                //                             <Dropdown.Item
                //                                 className="mb-1 d-flex"
                //                                 onClick={() => {
                //                                     const campaignType = campaignItem?.type;
                //                                     let object_type = campaignItem?.object_type;
                //                                     if ([SHOPEE_CAMPAIGN_TYPE.TYPE_FLASH_SALE_SHOPEE.type, TIKTOK_CAMPAIGN_TYPE.TYPE_FLASH_SALE_TIKOK.type].includes(campaignType)) {
                //                                         object_type = FLASH_SALE;
                //                                     }
                //                                     const basePath = BASE_PATH_CAMPAIGN?.[object_type];
                //                                     window.open(
                //                                         `${basePath}/${campaignItem?.id}?${queryString.stringify({
                //                                             type: 2,
                //                                             ...(object_type == ADD_ON_DEAL ? { typeGift: 2 } : {}),
                //                                         })}`,
                //                                         "_blank"
                //                                     );
                //                                 }}
                //                             >
                //                                 {formatMessage({ defaultMessage: `Xem chi tiết` })}
                //                             </Dropdown.Item>
                //                         )}
                //                 </AuthorizationWrapper>
                //                 <AuthorizationWrapper keys={["marketing_list_approved"]}>
                //                     {!isOther &&
                //                         !!(campaignItem?.status == 1) &&
                //                         (
                //                             <Dropdown.Item
                //                                 className="mb-1 d-flex"
                //                                 onClick={() => {
                //                                     handleApprovedCampaign([+campaignItem?.id], "approve");
                //                                 }}
                //                             >
                //                                 {formatMessage({ defaultMessage: `Duyệt` })}
                //                             </Dropdown.Item>
                //                         )}
                //                 </AuthorizationWrapper>
                //                 {["coming_soon", "happening", "finished", "sync_error"].includes(params?.type) && (
                //                     <Dropdown.Item
                //                         className="mb-1 d-flex"
                //                         onClick={async () => {
                //                             const { data } = await mktLoadCampaign({
                //                                 variables: {
                //                                     id: +campaignItem?.id,
                //                                 },
                //                             });
                //                             if (data?.mktLoadCampaign?.success) {
                //                                 addToast(formatMessage({ defaultMessage: "Tải lại chương trình thành công" }), { appearance: "success" });
                //                             } else {
                //                                 addToast(data?.mktLoadCampaign?.message || formatMessage({ defaultMessage: "Tải lại chương trình thất bại" }), { appearance: "error" });
                //                             }
                //                         }}
                //                     >
                //                         {formatMessage({ defaultMessage: `Tải lại` })}
                //                     </Dropdown.Item>
                //                 )}
                //             </Dropdown.Menu>
                //         )}

                //         {caseLoaded && (
                //             <Dropdown.Menu style={{ zIndex: 99 }}>
                //                 <AuthorizationWrapper keys={["marketing_list_view"]}>
                //                     <Dropdown.Item
                //                         className="mb-1 d-flex"
                //                         onClick={() => {
                //                             const campaignType = campaignItem?.type;
                //                             let object_type = campaignItem?.object_type;
                //                             if ([SHOPEE_CAMPAIGN_TYPE.TYPE_FLASH_SALE_SHOPEE.type, TIKTOK_CAMPAIGN_TYPE.TYPE_FLASH_SALE_TIKOK.type].includes(campaignType)) {
                //                                 object_type = FLASH_SALE;
                //                             }
                //                             const v2 = campaignType == SHOPEE_CAMPAIGN_TYPE.TYPE_ADD_ON_DEAL.type || campaignType == SHOPEE_CAMPAIGN_TYPE.TYPE_DISCOUNT_PROMOTION_COMBO.type;
                //                             const basePath = BASE_PATH_CAMPAIGN?.[object_type] + (v2 ? "-v2" : "");
                //                             window.open(
                //                                 `${basePath}/${campaignItem?.id}?${queryString.stringify({
                //                                     type: 2,
                //                                     ...(object_type == ADD_ON_DEAL ? { typeGift: 2 } : {}),
                //                                 })}`,
                //                                 "_blank"
                //                             );
                //                         }}
                //                     >
                //                         {formatMessage({ defaultMessage: `Xem chi tiết` })}
                //                     </Dropdown.Item>
                //                 </AuthorizationWrapper>
                //             </Dropdown.Menu>
                //         )}

                //         {caseCreateNew && (
                //             <Dropdown.Menu style={{ zIndex: 99 }}>
                //                 <AuthorizationWrapper keys={["marketing_list_update"]}>
                //                     {hasDeleteActionNew && (
                //                         <Dropdown.Item
                //                             className="mb-1 d-flex"
                //                             onClick={() => {
                //                                 setOpenModalDelete(true);
                //                                 setDeleteItem(campaignItem.id);
                //                             }}
                //                         >
                //                             {formatMessage({ defaultMessage: `Xoá` })}
                //                         </Dropdown.Item>
                //                     )}
                //                     {hasEditAction && (
                //                         <Dropdown.Item
                //                             className="mb-1 d-flex"
                //                             onClick={async () => {
                //                                 const campaignType = campaignItem?.type;
                //                                 let object_type = campaignItem?.object_type;
                //                                 if ([SHOPEE_CAMPAIGN_TYPE.TYPE_FLASH_SALE_SHOPEE.type, TIKTOK_CAMPAIGN_TYPE.TYPE_FLASH_SALE_TIKOK.type].includes(campaignType)) {
                //                                     object_type = FLASH_SALE;
                //                                 }
                //                                 const basePath = BASE_PATH_CAMPAIGN?.[object_type] + ([TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_PACKAGE_DEAL.type, TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_BULK_DEAL.type].includes(+campaignType) ? "-v2" : "");
                //                                 if (campaignItem?.status != 1) {
                //                                     window.open(
                //                                         `${basePath}/${campaignItem?.id}?${queryString.stringify({
                //                                             action: "edit",
                //                                             type: 2,
                //                                             ...(object_type == ADD_ON_DEAL ? { typeGift: 2 } : {}),
                //                                         })}`,
                //                                         "_blank"
                //                                     );
                //                                 } else {
                //                                     window.open(`${basePath}/${campaignItem?.id}?action=edit`, "_blank");
                //                                 }
                //                             }}
                //                         >
                //                             {formatMessage({ defaultMessage: `Chỉnh sửa` })}
                //                         </Dropdown.Item>
                //                     )}
                //                     {hasEndAction && (
                //                         <Dropdown.Item
                //                             className="mb-1 d-flex"
                //                             onClick={() => {
                //                                 setEndModal(true);
                //                                 setEndItem(campaignItem?.id);
                //                             }}
                //                         >
                //                             {formatMessage({ defaultMessage: `Kết thúc chương trình` })}
                //                         </Dropdown.Item>
                //                     )}
                //                     {hasCopyAction && (
                //                         <Dropdown.Item
                //                             className="mb-1 d-flex"
                //                             onClick={() => {
                //                                 const campaignType = campaignItem?.type;
                //                                 const basePath =
                //                                     (campaignItem?.object_type == VOUCHER ? "/marketing/voucher-create" : (campaignItem?.object_type == DISCOUNT ? "/marketing/campaign-create-new" : "/marketing/gift-create")) +
                //                                     ([TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_PACKAGE_DEAL.type, TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_BULK_DEAL.type].includes(+campaignType) ? "-v2" : "");
                //                                 window.open(
                //                                     `${basePath}?${queryString.stringify({
                //                                         channel: campaignItem?.connector_channel_code,
                //                                         typeCampaign: campaignItem?.type,
                //                                         action: "copy",
                //                                         source: campaignItem?.source,
                //                                         id: campaignItem?.id,
                //                                     })}`,
                //                                     "_blank"
                //                                 );
                //                             }}
                //                         >
                //                             {formatMessage({ defaultMessage: `Sao chép` })}
                //                         </Dropdown.Item>
                //                     )}
                //                 </AuthorizationWrapper>
                //                 <AuthorizationWrapper keys={["marketing_list_view"]}>
                //                     {hasDetailAction && (
                //                         <Dropdown.Item
                //                             className="mb-1 d-flex"
                //                             onClick={() => {
                //                                 const campaignType = campaignItem?.type;
                //                                 let object_type = campaignItem?.object_type;
                //                                 if ([SHOPEE_CAMPAIGN_TYPE.TYPE_FLASH_SALE_SHOPEE.type, TIKTOK_CAMPAIGN_TYPE.TYPE_FLASH_SALE_TIKOK.type].includes(campaignType)) {
                //                                     object_type = FLASH_SALE;
                //                                 }
                //                                 const basePath = BASE_PATH_CAMPAIGN?.[object_type];
                //                                 window.open(
                //                                     `${basePath}/${campaignItem?.id}?${queryString.stringify({
                //                                         type: 2,
                //                                         ...(object_type == ADD_ON_DEAL ? { typeGift: 2 } : {}),
                //                                     })}`,
                //                                     "_blank"
                //                                 );
                //                             }}
                //                         >
                //                             {formatMessage({ defaultMessage: `Xem chi tiết` })}
                //                         </Dropdown.Item>
                //                     )}
                //                 </AuthorizationWrapper>
                //                 <AuthorizationWrapper keys={["marketing_list_approved"]}>
                //                     {hasApproveAction && (
                //                         <Dropdown.Item
                //                             className="mb-1 d-flex"
                //                             onClick={() => {
                //                                 handleApprovedCampaign([+campaignItem?.id], "approve");
                //                             }}
                //                         >
                //                             {formatMessage({ defaultMessage: `Duyệt` })}
                //                         </Dropdown.Item>
                //                     )}
                //                 </AuthorizationWrapper>
                //                 {hasReloadAction && (
                //                     <Dropdown.Item
                //                         className="mb-1 d-flex"
                //                         onClick={async () => {
                //                             const { data } = await mktLoadCampaign({
                //                                 variables: {
                //                                     id: +campaignItem?.id,
                //                                 },
                //                             });
                //                             if (data?.mktLoadCampaign?.success) {
                //                                 addToast(formatMessage({ defaultMessage: "Tải lại chương trình thành công" }), { appearance: "success" });
                //                             } else {
                //                                 addToast(data?.mktLoadCampaign?.message || formatMessage({ defaultMessage: "Tải lại chương trình thất bại" }), { appearance: "error" });
                //                             }
                //                         }}
                //                     >
                //                         {formatMessage({ defaultMessage: `Tải lại` })}
                //                     </Dropdown.Item>
                //                 )}
                //             </Dropdown.Menu>
                //         )}
                //     </Dropdown>
                // );

                const buildActionOptions = () => {
                    const opts = [];
                    if (caseExisted) {
                        opts.push(
                            { label: formatMessage({ defaultMessage: "Xoá" }), onClick: () => { setOpenModalDelete(true); setDeleteItem(campaignItem.id); }, condition: hasDeleteAction, authKeys: ["marketing_list_update"] },
                            {
                                label: formatMessage({ defaultMessage: "Chỉnh sửa" }), onClick: async () => {
                                    const campaignType = campaignItem?.type;
                                    let object_type = campaignItem?.object_type;
                                    if ([SHOPEE_CAMPAIGN_TYPE.TYPE_FLASH_SALE_SHOPEE.type, TIKTOK_CAMPAIGN_TYPE.TYPE_FLASH_SALE_TIKOK.type].includes(campaignType)) object_type = FLASH_SALE;
                                    const basePath = BASE_PATH_CAMPAIGN?.[object_type];
                                    if (campaignItem?.status != 1) window.open(`${basePath}/${campaignItem?.id}?${queryString.stringify({ action: "edit", type: 2, ...(object_type == ADD_ON_DEAL ? { typeGift: 2 } : {}) })}`, "_blank");
                                    else window.open(`${basePath}/${campaignItem?.id}?action=edit`, "_blank");
                                }, condition: !isOther && !isOtherVoucher && (campaignItem?.text_status == "Sắp diễn ra" || (campaignItem?.text_status == "Đang diễn ra" && !(campaign?._type == FLASH_SALE && campaignItem?.connector_channel_code == "shopee")) || campaignItem?.status == 1), authKeys: ["marketing_list_update"]
                            },
                            { label: formatMessage({ defaultMessage: "Kết thúc chương trình" }), onClick: () => { setEndModal(true); setEndItem(campaignItem?.id); }, condition: !isOther && !isOtherVoucher && campaignItem?.text_status == "Đang diễn ra" && !(campaign?._type == FLASH_SALE && campaignItem?.connector_channel_code == "shopee"), authKeys: ["marketing_list_update"] },
                            {
                                label: formatMessage({ defaultMessage: "Sao chép" }), onClick: () => {
                                    const basePath = campaignItem?.object_type == VOUCHER ? "/marketing/voucher-create" : (campaign?._type == DISCOUNT || campaign?._type == FLASH_SALE) ? "/marketing/campaign-create-new" : "/marketing/gift-create";
                                    window.open(`${basePath}?${queryString.stringify({ channel: campaignItem?.connector_channel_code, typeCampaign: campaignItem?.type, action: "copy", source: campaignItem?.source, id: campaignItem?.id })}`, "_blank");
                                }, condition: !isOther && !isOtherVoucher, authKeys: ["marketing_list_update"]
                            },
                            {
                                label: formatMessage({ defaultMessage: "Xem chi tiết" }), onClick: () => {
                                    const campaignType = campaignItem?.type;
                                    let object_type = campaignItem?.object_type;
                                    if ([SHOPEE_CAMPAIGN_TYPE.TYPE_FLASH_SALE_SHOPEE.type, TIKTOK_CAMPAIGN_TYPE.TYPE_FLASH_SALE_TIKOK.type].includes(campaignType)) object_type = FLASH_SALE;
                                    const basePath = BASE_PATH_CAMPAIGN?.[object_type];
                                    window.open(`${basePath}/${campaignItem?.id}?${queryString.stringify({ type: 2, ...(object_type == ADD_ON_DEAL ? { typeGift: 2 } : {}) })}`, "_blank");
                                }, condition: campaignItem?.text_status == "Đã kết thúc" || isOther || isOtherVoucher || campaignItem?.text_status == "Đang đồng bộ" || (campaignItem?.text_status == "Đang diễn ra" && campaign?._type == FLASH_SALE && campaignItem?.connector_channel_code == "shopee"), authKeys: ["marketing_list_view"]
                            },
                            { label: formatMessage({ defaultMessage: "Duyệt" }), onClick: () => handleApprovedCampaign([+campaignItem?.id], "approve"), condition: !isOther && !!(campaignItem?.status == 1), authKeys: ["marketing_list_approved"] },
                            {
                                label: formatMessage({ defaultMessage: "Tải lại" }), onClick: async () => {
                                    const { data } = await mktLoadCampaign({ variables: { id: +campaignItem?.id } });
                                    if (data?.mktLoadCampaign?.success) addToast(formatMessage({ defaultMessage: "Tải lại chương trình thành công" }), { appearance: "success" });
                                    else addToast(data?.mktLoadCampaign?.message || formatMessage({ defaultMessage: "Tải lại chương trình thất bại" }), { appearance: "error" });
                                }, condition: ["coming_soon", "happening", "finished", "sync_error"].includes(params?.type)
                            }
                        );
                    } else if (caseLoaded) {
                        opts.push({
                            label: formatMessage({ defaultMessage: "Xem chi tiết" }),
                            onClick: () => {
                                const campaignType = campaignItem?.type;
                                let object_type = campaignItem?.object_type;
                                if ([SHOPEE_CAMPAIGN_TYPE.TYPE_FLASH_SALE_SHOPEE.type, TIKTOK_CAMPAIGN_TYPE.TYPE_FLASH_SALE_TIKOK.type].includes(campaignType)) object_type = FLASH_SALE;
                                const v2 = campaignType == SHOPEE_CAMPAIGN_TYPE.TYPE_ADD_ON_DEAL.type || campaignType == SHOPEE_CAMPAIGN_TYPE.TYPE_DISCOUNT_PROMOTION_COMBO.type;
                                const basePath = BASE_PATH_CAMPAIGN?.[object_type] + (v2 ? "-v2" : "");
                                window.open(`${basePath}/${campaignItem?.id}?${queryString.stringify({ type: 2, ...(object_type == ADD_ON_DEAL ? { typeGift: 2 } : {}) })}`, "_blank");
                            },
                            authKeys: ["marketing_list_view"],
                        });
                    } else if (caseCreateNew) {
                        opts.push(
                            { label: formatMessage({ defaultMessage: "Xoá" }), onClick: () => { setOpenModalDelete(true); setDeleteItem(campaignItem.id); }, condition: hasDeleteActionNew, authKeys: ["marketing_list_update"] },
                            {
                                label: formatMessage({ defaultMessage: "Chỉnh sửa" }), onClick: async () => {
                                    const campaignType = campaignItem?.type;
                                    let object_type = campaignItem?.object_type;
                                    if ([SHOPEE_CAMPAIGN_TYPE.TYPE_FLASH_SALE_SHOPEE.type, TIKTOK_CAMPAIGN_TYPE.TYPE_FLASH_SALE_TIKOK.type].includes(campaignType)) object_type = FLASH_SALE;
                                    const basePath = BASE_PATH_CAMPAIGN?.[object_type] + ([TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_PACKAGE_DEAL.type, TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_BULK_DEAL.type].includes(+campaignType) ? "-v2" : "");
                                    if (campaignItem?.status != 1) window.open(`${basePath}/${campaignItem?.id}?${queryString.stringify({ action: "edit", type: 2, ...(object_type == ADD_ON_DEAL ? { typeGift: 2 } : {}) })}`, "_blank");
                                    else window.open(`${basePath}/${campaignItem?.id}?action=edit`, "_blank");
                                }, condition: hasEditAction, authKeys: ["marketing_list_update"]
                            },
                            { label: formatMessage({ defaultMessage: "Kết thúc chương trình" }), onClick: () => { setEndModal(true); setEndItem(campaignItem?.id); }, condition: hasEndAction, authKeys: ["marketing_list_update"] },
                            {
                                label: formatMessage({ defaultMessage: "Sao chép" }), onClick: () => {
                                    const campaignType = campaignItem?.type;
                                    const basePath = (campaignItem?.object_type == VOUCHER ? "/marketing/voucher-create" : (campaignItem?.object_type == DISCOUNT ? "/marketing/campaign-create-new" : "/marketing/gift-create")) + ([TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_PACKAGE_DEAL.type, TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_BULK_DEAL.type].includes(+campaignType) ? "-v2" : "");
                                    window.open(`${basePath}?${queryString.stringify({ channel: campaignItem?.connector_channel_code, typeCampaign: campaignItem?.type, action: "copy", source: campaignItem?.source, id: campaignItem?.id })}`, "_blank");
                                }, condition: hasCopyAction, authKeys: ["marketing_list_update"]
                            },
                            {
                                label: formatMessage({ defaultMessage: "Xem chi tiết" }), onClick: () => {
                                    const campaignType = campaignItem?.type;
                                    let object_type = campaignItem?.object_type;
                                    if ([SHOPEE_CAMPAIGN_TYPE.TYPE_FLASH_SALE_SHOPEE.type, TIKTOK_CAMPAIGN_TYPE.TYPE_FLASH_SALE_TIKOK.type].includes(campaignType)) object_type = FLASH_SALE;
                                    const basePath = BASE_PATH_CAMPAIGN?.[object_type];
                                    window.open(`${basePath}/${campaignItem?.id}?${queryString.stringify({ type: 2, ...(object_type == ADD_ON_DEAL ? { typeGift: 2 } : {}) })}`, "_blank");
                                }, condition: hasDetailAction, authKeys: ["marketing_list_view"]
                            },
                            { label: formatMessage({ defaultMessage: "Duyệt" }), onClick: () => handleApprovedCampaign([+campaignItem?.id], "approve"), condition: hasApproveAction, authKeys: ["marketing_list_approved"] },
                            {
                                label: formatMessage({ defaultMessage: "Tải lại" }), onClick: async () => {
                                    const { data } = await mktLoadCampaign({ variables: { id: +campaignItem?.id } });
                                    if (data?.mktLoadCampaign?.success) addToast(formatMessage({ defaultMessage: "Tải lại chương trình thành công" }), { appearance: "success" });
                                    else addToast(data?.mktLoadCampaign?.message || formatMessage({ defaultMessage: "Tải lại chương trình thất bại" }), { appearance: "error" });
                                }, condition: hasReloadAction
                            }
                        );
                    }
                    return opts;
                };
                const actionOptions = buildActionOptions();
                return actionOptions.length > 0 ? (
                    <div className="tw-w-full tw-flex tw-items-center tw-justify-center">
                        <DropdownWrapper
                            toggle={formatMessage({ defaultMessage: "Chọn" })}
                            options={actionOptions}
                            variant="default"
                            style={{ width: 'fit-content' }}
                        />
                    </div>
                ) : null;
            },
        },
    ];
}

