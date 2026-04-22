import { useMutation, useQuery } from "@apollo/client";
import dayjs from "dayjs";
import { omit } from "lodash";
import queryString from 'querystring';
import React, { Fragment, memo, useEffect, useMemo, useState, useRef } from "react";
import { Modal, OverlayTrigger, Tooltip } from "react-bootstrap";
import SVG from "react-inlinesvg";
import { useIntl } from 'react-intl';
import { useLocation } from "react-router-dom";
import { useToasts } from 'react-toast-notifications';
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import { Checkbox, DropdownWrapper, TableBasic } from "../../../../ui/common";
import AuthorizationWrapper from "../../../../components/AuthorizationWrapper";
import mutate_mktApprovedCampaign from "../../../../graphql/mutate_mktApprovedCampaign";
import mutate_mktApprovedTemplate from "../../../../graphql/mutate_mktApprovedTemplate";
import mutate_mktDeleteTemplate from "../../../../graphql/mutate_mktDeleteTemplate";
import query_mktListCampaignTemplate from "../../../../graphql/query_mktListCampaignTemplate";
import { formatNumberToCurrency } from "../../../../utils";
import LoadingDialog from "../../FrameImage/LoadingDialog";
import { BASE_PATH_CAMPAIGN, BASE_PATH_CAMPAIGN_TEMPLATE } from "../Constants";
import { ADD_ON_DEAL, FLASH_SALE, OPTIONS_TYPE_MARKETING2, SHOPEE_CAMPAIGN_TYPE, TIKTOK_CAMPAIGN_TYPE, VOUCHER } from "../contexts/marketing-constants";
import { create_campaign_template_approve_campaign_action, create_campaign_template_campaign_action, create_campaign_template_campaign_status, get_on_boarding_key } from "../../../../utils/onboardingKey";
import SaleListHeader from "./SaleListHeader";
import Card from "../../../../ui/common/Card";

const NOT_APPROVE = 1;

const CampaignTemplateTable = memo(({ limit, page, whereCondition, dataStore, dataChannel, setDataResults }) => {
    const params = queryString.parse(useLocation().search.slice(1, 100000));
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const location = useLocation();
    const [currentDeleteId, setCurrentDeleteId] = useState(null);
    const [idsExpand, setIdsExpand] = useState([]);
    const [ids, setIds] = useState([]);
    const headerRef = useRef(null);
    const [headerStickyTop, setHeaderStickyTop] = useState(145);

    useEffect(() => {
        setIds([]);
    }, [params?.type]);

    useEffect(() => {
        if (headerRef?.current) {
            const rect = headerRef.current.getBoundingClientRect();
            if (rect?.height) {
                setHeaderStickyTop(91 + rect.height);
            }
        }
    }, [params?.type, ids?.length]);

    const { data: dataListCampaignTemplate, loading, refetch, error } = useQuery(query_mktListCampaignTemplate, {
        variables: {
            page,
            per_page: limit,
            search: omit(whereCondition, ['list_sub_status']),
            order_by: 'updated_at',
            order_by_type: 'desc'
        },
        fetchPolicy: 'cache-and-network'
    });

    let totalRecord = dataListCampaignTemplate?.mktCampaignTemplateAggregate?.count || 0;
    let totalPage = Math.ceil(totalRecord / limit);

    useMemo(() => setIdsExpand([]), [dataListCampaignTemplate]);

    const dataTemplate = useMemo(() => dataListCampaignTemplate?.mktListCampaignTemplate || [], [dataListCampaignTemplate]);
    const isSelectAll = ids?.length > 0 && (ids?.filter(x => dataTemplate?.some(campaign => campaign.id === x.id))?.length == dataTemplate?.length);

    const [approvedTemplate, { loading: loadingApprovedTemplate }] = useMutation(mutate_mktApprovedTemplate, {
        awaitRefetchQueries: true,
        refetchQueries: ['mktListCampaignTemplate', 'mktCampaignTemplateAggregate']
    });

    const [deleteTemplate, { loading: loadingDeleteTemplate }] = useMutation(mutate_mktDeleteTemplate, {
        awaitRefetchQueries: true,
        refetchQueries: ['mktListCampaignTemplate', 'mktCampaignTemplateAggregate']
    });

    const [approvedCampaign, { loading: loadingApprovedCampaign }] = useMutation(mutate_mktApprovedCampaign, {
        awaitRefetchQueries: true,
        refetchQueries: ['mktListCampaignTemplate', 'mktCampaignTemplateAggregate']
    });

    const onDeleteCampaignTemplate = async () => {
        const { data } = await deleteTemplate({
            variables: { list_template_id: [currentDeleteId] }
        });
        setCurrentDeleteId(null);
        if (!!data?.mktDeleteTemplate?.success) {
            addToast(formatMessage({ defaultMessage: 'Xóa chương trình khuyến mại hàng loạt thành công' }), { appearance: "success" });
        } else {
            addToast(data?.mktDeleteTemplate?.message || formatMessage({ defaultMessage: 'Xóa chương trình khuyến mại hàng loạt thất bại' }), { appearance: "error" });
        }
    };

    const handleApprovedCampaign = async (id, action) => {
        const { data } = await approvedCampaign({
            variables: { list_campaign_id: [+id] }
        });
        if (!!data?.mktApprovedCampaign?.success) {
            if (action == 'sync') {
                addToast(formatMessage({ defaultMessage: 'Đồng bộ chương trình khuyến mại thành công' }), { appearance: "success" });
            } else {
                addToast(formatMessage({ defaultMessage: 'Duyệt chương trình khuyến mại thành công' }), { appearance: "success" });
            }
        } else {
            addToast(data?.mktApprovedCampaign?.message, { appearance: "error" });
        }
    };

    const onApproveTemplate = async (_ids, isAll = false) => {
        if (isAll) { setIds([]); }
        const { data } = await approvedTemplate({ variables: { ids: _ids } });
        if (isAll) {
            if (!!data?.mktApprovedTemplate) {
                setDataResults({
                    total_fail: data?.mktApprovedTemplate?.list_error?.length ?? 0,
                    total: data?.mktApprovedTemplate?.total ?? 0,
                    list_fail: data?.mktApprovedTemplate?.list_error ?? []
                });
            } else {
                addToast("Có lỗi xảy ra, vui lòng thử lại", { appearance: "error" });
            }
        } else {
            if (!!data?.mktApprovedTemplate) {
                if (!data?.mktApprovedTemplate?.list_error?.length)
                    addToast(formatMessage({ defaultMessage: 'Duyệt chương trình khuyến mại hàng loạt thành công' }), { appearance: "success" });
                else {
                    addToast(data?.mktApprovedTemplate?.list_error[0]?.error || formatMessage({ defaultMessage: 'Duyệt chương trình khuyến mại hàng loạt thất bại' }), { appearance: "error" });
                }
            } else {
                addToast(formatMessage({ defaultMessage: 'Duyệt chương trình khuyến mại thất bại.' }), { appearance: "error" });
            }
        }
    };

    const getCampaignLabel = (templateItem) => {
        const { campaign_type, connector_channel_code, source } = templateItem;
        const cp = (OPTIONS_TYPE_MARKETING2[connector_channel_code] || []).find(c => {
            return source == c?.source && c?.type == campaign_type;
        });
        return cp?.label || "--";
    };

    const [list_campaigns, first_index, first_id] = useMemo(() => {
        const _list_campaigns = dataListCampaignTemplate?.mktListCampaignTemplate || [];
        let _first_id = null;
        for (let cp of _list_campaigns) {
            const campaigns = cp?.campaigns || [];
            const campaign = campaigns?.find(c => c?.status != NOT_APPROVE);
            if (!!campaign) { _first_id = campaign?.id; break; }
        }
        let _first_index = _list_campaigns?.findIndex(l => l?.status == NOT_APPROVE);
        return [_list_campaigns, _first_index, _first_id];
    }, [dataListCampaignTemplate?.mktListCampaignTemplate]);

    // ─── columns chỉ dùng để render HEADER ───────────────────────────────────
    const columns = useMemo(() => [
        {
            title: (
                <div className="d-flex align-items-center">
                    <Checkbox
                        size="checkbox-md"
                        className="mr-2"
                        inputProps={{ "aria-label": "checkbox" }}
                        isSelected={isSelectAll}
                        onChange={() => {
                            if (isSelectAll) {
                                setIds(ids.filter((x) => !dataTemplate.some((c) => c.id === x.id)));
                            } else {
                                const tempArray = [...ids];
                                (dataTemplate || []).forEach((c) => {
                                    if (c && !ids.some((item) => item.id === c.id)) tempArray.push(c);
                                });
                                setIds(tempArray);
                            }
                        }}
                    />
                    <span className="mx-4">{formatMessage({ defaultMessage: "Tên chương trình" })}</span>
                </div>
            ),
            key: "name",
            align: "left",
            width: "20%",
        },
        { title: formatMessage({ defaultMessage: "Loại" }), key: "type", width: "12%", align: "left" },
        { title: formatMessage({ defaultMessage: "Số chương trình lẻ" }), key: "total_campaign", width: "12%", align: "left" },
        { title: formatMessage({ defaultMessage: "Sản phẩm" }), key: "product_count", width: "11%", align: "left" },
        { title: formatMessage({ defaultMessage: "Thời gian" }), key: "time", width: "13%", align: "left" },
        { title: formatMessage({ defaultMessage: "Trạng thái" }), key: "status", width: "11%", align: "left" },
        { title: formatMessage({ defaultMessage: "Thông tin đồng bộ" }), key: "sync", width: "13%", align: "left" },
        { title: formatMessage({ defaultMessage: "Thao tác" }), key: "action", width: "16%", align: "center" },
    ], [formatMessage, isSelectAll, ids, dataTemplate]);

    // ─── renderBody: render toàn bộ parent + child rows bằng <tr>/<td> thật ──
    const renderBody = useMemo(() => {
        const tdStyle = { fontSize: 14, verticalAlign: "middle", padding: "10px 8px" };
        const tdCenter = { ...tdStyle, textAlign: "left" };
        const childRowStyle = { background: "#F3F6F9" };
        // td của child row: override border-top để không có đường kẻ giữa các row con
        const childTdStyle = { ...tdStyle, borderTop: "none" };
        const childTdCenter = { ...tdCenter, borderTop: "none" };
        // row error: cùng bg, liền mạch bên dưới child row, không có border-top
        const errorTdStyle = { padding: "0px 8px", borderTop: "none" };

        return (data) => data.map((templateItem, templateIndex) => {
            const store = dataStore?.find((s) => s?.id == templateItem?.store_id);
            const channel = dataChannel?.find((s) => s.code == templateItem?.connector_channel_code);
            const isExpand = idsExpand.includes(templateItem?.id);
            const campaigns = (templateItem?.campaigns || []).slice(0, isExpand ? undefined : 2);
            const hasMore = (templateItem?.campaigns?.length || 0) > 2;

            // ── Parent row ──────────────────────────────────────────────────
            const parentRow = (
                <tr
                    key={`template-${templateItem.id}`}
                    style={{ borderBottom: campaigns.length === 0 ? "1px solid #f0f0f0" : "none" }}
                >
                    {/* Tên chương trình */}
                    <td style={{ ...tdStyle }}>
                        <div className="d-flex align-items-center" style={{ minHeight: "60px" }}>
                            <Checkbox
                                inputProps={{ "aria-label": "checkbox" }}
                                size="checkbox-md"
                                isSelected={ids.some((id) => id.id == templateItem.id)}
                                onChange={() => {
                                    if (ids.some((id) => id.id == templateItem.id)) {
                                        setIds((prev) => prev.filter((id) => id.id != templateItem?.id));
                                    } else {
                                        setIds((prev) => prev.concat([templateItem]));
                                    }
                                }}
                            />
                            <div className="d-flex flex-column ml-4">
                                <div className="d-flex mb-2">
                                    <span>{templateItem.name}</span>
                                    {templateItem?.object_type == VOUCHER && (
                                        <OverlayTrigger
                                            placement="bottom"
                                            overlay={
                                                <Tooltip>
                                                    <div className="d-flex flex-column">
                                                        <div className="d-flex align-items-center mb-2">
                                                            <span>{formatMessage({ defaultMessage: "Giảm giá" })}:</span>
                                                            <span className="ml-2">
                                                                {formatNumberToCurrency(templateItem?.campaignVoucher?.discount_amount)}
                                                                {templateItem?.discount_type == 1 && "đ"}
                                                                {templateItem?.discount_type == 2 && "%"}
                                                                {templateItem?.discount_type == 3 && "% hoàn xu"}
                                                            </span>
                                                        </div>
                                                        <div className="d-flex align-items-center mb-2">
                                                            <span>{formatMessage({ defaultMessage: "Đơn tối thiểu" })}:</span>
                                                            <span className="ml-2">{formatNumberToCurrency(templateItem?.campaignVoucher?.min_order_price)}đ</span>
                                                        </div>
                                                        <div className="d-flex align-items-center">
                                                            <span>{formatMessage({ defaultMessage: "Đã dùng (Đã lưu)" })}:</span>
                                                            <span className="ml-2">{templateItem?.campaignVoucher?.used_quantity || 0}/{templateItem?.campaignVoucher?.usage_quantity}</span>
                                                        </div>
                                                    </div>
                                                </Tooltip>
                                            }
                                        >
                                            <svg style={{ flex: "none", position: "relative", top: 3 }} xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" className="ml-2 bi bi-chevron-down cursor-pointer" viewBox="0 0 16 16">
                                                <path fillRule="evenodd" d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z" />
                                            </svg>
                                        </OverlayTrigger>
                                    )}
                                </div>
                                <div style={{ display: "flex", alignItems: "center" }}>
                                    {!!channel?.logo_asset_url && (
                                        <img src={channel?.logo_asset_url} className="mr-1" style={{ width: 15, height: 15, objectFit: "contain" }} alt="" />
                                    )}
                                    <span>{store?.name}</span>
                                </div>
                            </div>
                        </div>
                    </td>
                    {/* Loại */}
                    <td style={{ ...tdCenter }}>{getCampaignLabel(templateItem)}</td>
                    {/* Số chương trình lẻ */}
                    <td style={{ ...tdCenter }}>{templateItem?.total_campaign}</td>
                    {/* Sản phẩm */}
                    <td style={{ ...tdCenter }}>
                        {templateItem?.item_type == 3 ? formatMessage({ defaultMessage: "Toàn gian hàng" }) : (templateItem?.product_count || 0)}
                    </td>
                    {/* Thời gian */}
                    <td style={{ ...tdCenter }}>
                        {templateItem?.status == 1 ? (
                            <>
                                <p style={{ margin: 0 }}>{`${dayjs.unix(templateItem?.min_time).format("DD/MM/YYYY HH:mm")} -`}</p>
                                <p style={{ margin: 0 }}>{`${dayjs.unix(templateItem?.max_time).format("DD/MM/YYYY HH:mm")}`}</p>
                            </>
                        ) : null}
                    </td>
                    {/* Trạng thái */}
                    <td style={{ ...tdCenter }}>
                        {templateItem?.status == 1 ? <span>{formatMessage({ defaultMessage: "Chưa duyệt" })}</span> : null}
                    </td>
                    {/* Thông tin đồng bộ */}
                    <td style={{ ...tdCenter }} />
                    {/* Thao tác */}
                    <td style={{ ...tdCenter }}>
                        <div className="tw-flex tw-justify-center tw-items-center">
                            <DropdownWrapper
                                toggle={formatMessage({ defaultMessage: "Chọn" })}
                                variant="default"
                                toggleProps={{ id: templateIndex == first_index ? get_on_boarding_key(location.pathname, create_campaign_template_campaign_action) : undefined, style: { width: 'fit-content' } }}
                                options={[
                                    { label: formatMessage({ defaultMessage: "Xóa" }), onClick: () => setCurrentDeleteId(templateItem?.id), authKeys: ["marketing_list_update"] },
                                    {
                                        label: formatMessage({ defaultMessage: "Chỉnh sửa" }),
                                        onClick: () => {
                                            const templateType = templateItem?.campaign_type;
                                            let object_type = templateItem?.object_type;
                                            if ([SHOPEE_CAMPAIGN_TYPE.TYPE_FLASH_SALE_SHOPEE.type, TIKTOK_CAMPAIGN_TYPE.TYPE_FLASH_SALE_TIKOK.type].includes(templateType)) object_type = FLASH_SALE;
                                            const basePath = BASE_PATH_CAMPAIGN_TEMPLATE?.[object_type];
                                            window.open(`${basePath}/${templateItem?.id}?action=edit`, "_blank");
                                        },
                                        condition: templateItem?.status == 1,
                                        authKeys: ["marketing_list_update"],
                                    },
                                    {
                                        label: formatMessage({ defaultMessage: "Sao chép" }),
                                        onClick: () => {
                                            const basePath = templateItem?.object_type == VOUCHER ? "/marketing/voucher-template-create" : templateItem?.object_type == ADD_ON_DEAL ? "/marketing/gift-template-create" : "/marketing/campaign-template-create-new";
                                            window.open(`${basePath}?${queryString.stringify({ channel: templateItem?.connector_channel_code, typeCampaign: templateItem?.campaign_type, action: "copy", source: templateItem?.source, id: templateItem?.id })}`, "_blank");
                                        },
                                        authKeys: ["marketing_list_update"],
                                    },
                                    {
                                        label: formatMessage({ defaultMessage: "Xem chi tiết" }),
                                        onClick: () => {
                                            const templateType = templateItem?.campaign_type;
                                            let object_type = templateItem?.object_type;
                                            if ([SHOPEE_CAMPAIGN_TYPE.TYPE_FLASH_SALE_SHOPEE.type, TIKTOK_CAMPAIGN_TYPE.TYPE_FLASH_SALE_TIKOK.type].includes(templateType)) object_type = FLASH_SALE;
                                            const basePath = BASE_PATH_CAMPAIGN_TEMPLATE?.[object_type];
                                            window.open(`${basePath}/${templateItem?.id}`, "_blank");
                                        },
                                        condition: templateItem?.status == 2 || templateItem?.status == 3,
                                        authKeys: ["marketing_list_view"],
                                    },
                                    {
                                        label: formatMessage({ defaultMessage: "Duyệt" }),
                                        onClick: () => onApproveTemplate([templateItem?.id]),
                                        condition: templateItem?.status == 1,
                                        authKeys: ["marketing_list_approved"],
                                        props: { id: templateIndex == first_index ? get_on_boarding_key(location.pathname, create_campaign_template_approve_campaign_action) : undefined },
                                    },
                                ]}
                            />
                        </div>
                    </td>
                </tr>
            );

            // ── Child rows (campaign con) ────────────────────────────────────
            const childRows = campaigns.map((campaign, index) => {
                const currentDate = new Date().getTime();
                const coming_soon = !!(campaign?.start_time * 1000 > currentDate && campaign?.status != 1);
                const finished = !!(campaign?.end_time * 1000 < currentDate && campaign?.status != 1);
                const happening = !!(campaign?.start_time * 1000 < currentDate && campaign?.end_time * 1000 >= currentDate && campaign?.status != 1);
                const showOnboarding = campaign?.id == first_id && index == 0;

                const openCampaign = () => {
                    const campaignType = campaign?.type;
                    let object_type = campaign?.object_type;
                    if ([SHOPEE_CAMPAIGN_TYPE.TYPE_FLASH_SALE_SHOPEE.type, TIKTOK_CAMPAIGN_TYPE.TYPE_FLASH_SALE_TIKOK.type].includes(campaignType)) object_type = FLASH_SALE;
                    const basePath = BASE_PATH_CAMPAIGN?.[object_type];
                    if (campaign?.text_status == "Đã kết thúc") window.open(`${basePath}/${campaign?.id}?type=2`, "_blank");
                    else window.open(`${basePath}/${campaign?.id}?action=edit&type=2`, "_blank");
                };

                const hasSyncError = ["sync_error", "partial_sync"].includes(campaign?.sync_status_info?.status);

                return (
                    <Fragment key={`campaign-${campaign?.id}`}>
                        <tr style={childRowStyle}>
                            {/* Tên campaign con - thụt vào để phân biệt với parent */}
                            <td style={{ ...childTdStyle }}>
                                <div className="d-flex align-items-center" style={{ minHeight: "60px" }}>
                                    <span className="tw-text-base mr-2" style={{ minWidth: '22px' }}></span>
                                    <span className="cursor-pointer ml-3" onClick={openCampaign}>{campaign.name}</span>
                                    {campaign?.object_type == VOUCHER && (
                                        <OverlayTrigger
                                            placement="bottom"
                                            overlay={
                                                <Tooltip>
                                                    <div className="d-flex flex-column">
                                                        <div className="d-flex align-items-center mb-2">
                                                            <span>{formatMessage({ defaultMessage: "Giảm giá" })}:</span>
                                                            <span className="ml-2">
                                                                {formatNumberToCurrency(campaign?.campaignVoucher?.discount_amount)}
                                                                {campaign?.discount_type == 1 && "đ"}
                                                                {campaign?.discount_type == 2 && "%"}
                                                                {campaign?.discount_type == 3 && "% hoàn xu"}
                                                            </span>
                                                        </div>
                                                        <div className="d-flex align-items-center mb-2">
                                                            <span>{formatMessage({ defaultMessage: "Đơn tối thiểu" })}:</span>
                                                            <span className="ml-2">{formatNumberToCurrency(campaign?.campaignVoucher?.min_order_price)}đ</span>
                                                        </div>
                                                        <div className="d-flex align-items-center">
                                                            <span>{formatMessage({ defaultMessage: "Đã dùng (Đã lưu)" })}:</span>
                                                            <span className="ml-2">{campaign?.campaignVoucher?.used_quantity || 0}/{campaign?.campaignVoucher?.usage_quantity}</span>
                                                        </div>
                                                    </div>
                                                </Tooltip>
                                            }
                                        >
                                            <svg style={{ flex: "none", position: "relative", top: 3 }} xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" className="ml-2 bi bi-chevron-down cursor-pointer" viewBox="0 0 16 16">
                                                <path fillRule="evenodd" d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z" />
                                            </svg>
                                        </OverlayTrigger>
                                    )}
                                </div>
                            </td>
                            {/* Loại - trống */}
                            <td style={{ ...childTdCenter }} />
                            {/* Số chương trình lẻ - trống */}
                            <td style={{ ...childTdCenter }} />
                            {/* Sản phẩm - trống */}
                            <td style={{ ...childTdCenter }} />
                            {/* Thời gian */}
                            <td style={{ ...childTdCenter }}>
                                <p style={{ margin: 0 }}>{`${dayjs.unix(campaign?.start_time).format("DD/MM/YYYY HH:mm")} -`}</p>
                                <p style={{ margin: 0 }}>{`${dayjs.unix(campaign?.end_time).format("DD/MM/YYYY HH:mm")}`}</p>
                            </td>
                            {/* Trạng thái */}
                            <td style={{ ...childTdCenter }}>
                                {campaign.status == NOT_APPROVE && "Chưa duyệt"}
                                {campaign.status != 1 && coming_soon && "Sắp diễn ra"}
                                {campaign.status != 1 && happening && "Đang diễn ra"}
                                {campaign.status != 1 && finished && "Đã kết thúc"}
                            </td>
                            {/* Thông tin đồng bộ */}
                            <td
                                style={{ ...childTdCenter }}
                                id={showOnboarding ? get_on_boarding_key(location.pathname, create_campaign_template_campaign_status) : undefined}
                            >
                                {campaign.status != 1 && (
                                    <>
                                        {!hasSyncError && (
                                            <div>
                                                <p style={{ margin: 0, color: campaign?.sync_status_info?.status_color }}>{campaign?.sync_status_info?.status_text}</p>
                                                {campaign?.synced_at && <p style={{ margin: 0 }}>{dayjs.unix(campaign?.synced_at).format("DD/MM/YYYY HH:mm")}</p>}
                                            </div>
                                        )}
                                        {hasSyncError && (
                                            <div className="tw-flex tw-items-center">
                                                <span style={{ color: campaign?.sync_status_info?.status_color }}>{campaign?.sync_status_info?.status_text}</span>
                                                <AuthorizationWrapper keys={["marketing_list_update"]}>
                                                    <span className="tw-pl-2" onClick={(e) => { e.preventDefault(); handleApprovedCampaign(campaign?.id, "sync"); }}>
                                                        <RetryIcon />
                                                    </span>
                                                </AuthorizationWrapper>
                                            </div>
                                        )}
                                    </>
                                )}
                            </td>
                            {/* Thao tác - trống */}
                            <td style={{ ...childTdCenter }} />
                        </tr>

                        {/* Dòng thông báo lỗi sync: liền mạch bên dưới child row, không có border-top */}
                        {hasSyncError && (
                            <tr style={{ ...childRowStyle, borderTop: "none" }}>
                                <td
                                    colSpan={8}
                                    className="p-0"
                                    style={{ ...errorTdStyle, border: "none", borderTop: "none" }}
                                >
                                    <span
                                        className="tw-bg-alert-error-bg tw-border tw-border-solid tw-border-error"
                                        style={{
                                            display: "block",
                                            marginLeft: "30px",
                                            padding: "8px",
                                            borderRadius: "4px",
                                        }}
                                    >
                                        {campaign?.sync_status_info?.status == "partial_sync" && (
                                            <>
                                                {formatMessage({ defaultMessage: "Đồng bộ sản phẩm lỗi. Nội dung lỗi xem tại màn " })}&nbsp;
                                                <span style={{ color: "#0a5dc2", cursor: "pointer" }} onClick={() => {
                                                    const campaignType = campaign?.type;
                                                    let object_type = campaign?.object_type;
                                                    if ([SHOPEE_CAMPAIGN_TYPE.TYPE_FLASH_SALE_SHOPEE.type, TIKTOK_CAMPAIGN_TYPE.TYPE_FLASH_SALE_TIKOK.type].includes(campaignType)) object_type = FLASH_SALE;
                                                    const basePath = BASE_PATH_CAMPAIGN?.[object_type];
                                                    if (campaign?.text_status == "Đã kết thúc") window.open(`${basePath}/${campaign?.id}?type=2`, "_blank");
                                                    else window.open(`${basePath}/${campaign?.id}?action=edit&type=2`, "_blank");
                                                }}>
                                                    {formatMessage({ defaultMessage: "Chi tiết" })}
                                                </span>
                                            </>
                                        )}
                                        {campaign?.sync_status_info?.status == "sync_error" && (
                                            <>{formatMessage({ defaultMessage: "Đồng bộ chương trình lỗi: " })} {campaign?.sync_status_info?.message}</>
                                        )}
                                    </span>
                                </td>
                            </tr>
                        )}
                    </Fragment>
                );
            });

            // ── Nút "Xem thêm / Thu gọn" ────────────────────────────────────
            const expandToggleRow = hasMore ? (
                <tr key={`expand-${templateItem.id}`} style={childRowStyle}>
                    <td colSpan={8} style={{ padding: "8px 16px", borderBottom: "1px solid #f0f0f0" }}>
                        <div className="d-flex align-items-center">
                            <div style={{ width: isExpand ? 80 : 30, height: 1, background: "#ff5629" }} />
                            <span
                                className="text-primary cursor-pointer mx-2 fs-12"
                                onClick={() => setIdsExpand((prev) => (isExpand ? prev.filter((id) => id !== templateItem.id) : [...prev, templateItem.id]))}
                            >
                                {isExpand
                                    ? formatMessage({ defaultMessage: "Thu gọn" })
                                    : formatMessage({ defaultMessage: "Xem thêm {count} chương trình con" }, { count: (templateItem?.campaigns?.length || 0) - 2 })}
                            </span>
                            <div style={{ width: isExpand ? 80 : 30, height: 1, background: "#ff5629" }} />
                        </div>
                    </td>
                </tr>
            ) : null;

            return (
                <Fragment key={templateItem.id}>
                    {parentRow}
                    {childRows}
                    {expandToggleRow}
                </Fragment>
            );
        });
    }, [
        list_campaigns, ids, idsExpand, dataStore, dataChannel,
        first_index, first_id, formatMessage, location.pathname,
        setCurrentDeleteId, onApproveTemplate, handleApprovedCampaign,
    ]);

    return (
        <Fragment>
            <LoadingDialog show={loadingApprovedTemplate || loadingDeleteTemplate || loadingApprovedCampaign} />
            <Modal
                show={!!currentDeleteId}
                aria-labelledby="example-modal-sizes-title-lg"
                centered
                backdrop={'static'}
            >
                <Modal.Body className="overlay overlay-block cursor-default text-center">
                    <div className="mb-4">Bạn có chắc chắn muốn xóa chương trình khuyến mại hàng loạt ?</div>
                    <div className="form-group mb-0">
                        <button
                            type="button"
                            className="btn btn-light btn-elevate mr-3"
                            style={{ minWidth: 100 }}
                            onClick={() => setCurrentDeleteId(null)}
                        >
                            <span className="font-weight-boldest">Huỷ</span>
                        </button>
                        <button
                            type="button"
                            className={`btn btn-primary font-weight-bold`}
                            style={{ minWidth: 100 }}
                            onClick={onDeleteCampaignTemplate}
                        >
                            <span className="font-weight-boldest">Có, Xóa</span>
                        </button>
                    </div>
                </Modal.Body>
            </Modal>

            <Card isCardInline style={{ position: 'sticky', top: 60, zIndex: 1 }}>
                <div ref={headerRef}>
                    {params?.type == "pending" && (
                        <div className='tw-flex tw-items-center tw-gap-4 tw-pb-4'>
                            <DropdownWrapper
                                toggle={formatMessage({ defaultMessage: "Thao tác" })}
                                variant="secondary"
                                options={[
                                    {
                                        label: formatMessage({ defaultMessage: "Duyệt" }),
                                        onClick: () => onApproveTemplate(ids?.map(_ => _?.id), true),
                                    },
                                ]}
                                toggleProps={{ disabled: !ids.length }}
                            />
                            <span>
                                {formatMessage({ defaultMessage: "Đã chọn" })} :{" "}
                                <span className={ids?.length ? 'tw-text-primary' : ''}>
                                    {ids?.length} {formatMessage({ defaultMessage: "chương trình" })}
                                </span>
                            </span>
                        </div>
                    )}
                    <SaleListHeader whereCondition={whereCondition} />
                </div>
            </Card>

            <TableBasic
                headerSticky={true}
                headerStickyTop={headerStickyTop}
                columns={columns}
                data={list_campaigns || []}
                renderBody={renderBody}
                loading={loading}
                error={error}
                refetch={refetch}
                emptyMessage={formatMessage({ defaultMessage: "Không tìm thấy chương trình khuyến mãi phù hợp" })}
                tableStyle={{ fontSize: 14, tableLayout: "fixed", width: "100%" }}
                tableClassName="campaign-template-table"
                pagination={
                    !error
                        ? {
                            page,
                            totalPage,
                            limit,
                            totalRecord,
                            count: (list_campaigns || [])?.length,
                            loading,
                            basePath: "/marketing/sale-list",
                        }
                        : undefined
                }
            />
        </Fragment>
    );
});

export default memo(CampaignTemplateTable);

const RetryIcon = () => {
    return (
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M13.5181 5.28224C12.6397 4.40722 11.522 3.81175 10.3058 3.57086C9.08958 3.32997 7.82928 3.45444 6.6837 3.92859C5.53811 4.40273 4.55849 5.20534 3.86826 6.23528C3.17804 7.26522 2.8081 8.47641 2.80505 9.71624" stroke="#727272" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" />
            <path d="M13.0125 2.0625L13.6365 4.5915C13.6653 4.70171 13.6714 4.8166 13.6544 4.92923C13.6375 5.04186 13.5979 5.14989 13.538 5.24677C13.4782 5.34366 13.3993 5.4274 13.3061 5.49293C13.2129 5.55845 13.1075 5.6044 12.996 5.628L10.467 6.26025" stroke="#727272" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M4.48206 12.7177C5.36038 13.593 6.47814 14.1887 7.69448 14.4297C8.91081 14.6707 10.1713 14.5463 11.317 14.0722C12.4628 13.598 13.4425 12.7953 14.1328 11.7652C14.823 10.7351 15.1929 9.52367 15.1958 8.28369" stroke="#727272" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" />
            <path d="M4.98759 15.9375L4.36359 13.4085C4.33497 13.2982 4.32899 13.1833 4.34602 13.0707C4.36304 12.9581 4.40272 12.85 4.46265 12.7532C4.52258 12.6563 4.60153 12.5726 4.69471 12.5071C4.7879 12.4416 4.8934 12.3956 5.00484 12.372L7.53309 11.7397" stroke="#727272" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
    );
};