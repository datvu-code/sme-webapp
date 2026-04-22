import React, { useMemo, useState, useCallback } from "react";
import { CAMPAIGN_HISTORY_KEYS } from "../PageHistory/HistoryScript";
import { useHistory } from "react-router-dom";
import { ADS_ROUTES } from "../../../../_metronic/layout/components/aside/routes";
import { Tooltip, OverlayTrigger, Collapse } from "react-bootstrap";
import { useStoreMapData } from "./useStoreMapData";
import { useQuery } from "@apollo/client";
import query_userGetSubUsers from "../../../../graphql/query_userGetSubUsers";
import { useSelector } from "react-redux";
import { formatDateByPattern } from "../utils";

const ChangeDetailsCell = ({ value }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const changeDetails = Array.isArray(value) ? value : value ? [value] : [];
  const hasMultipleItems = changeDetails.length > 1;
  const firstItem = changeDetails[0] || "--";
  const remainingItems = changeDetails.slice(1);

  if (!changeDetails.length) {
    return <span>--</span>;
  }

  return (
    <div className="d-flex flex-column">
      <span
        style={{ maxWidth: 300, wordBreak: "break-word", whiteSpace: "normal" }}
        title={firstItem}
      >
        {firstItem}
      </span>
      {hasMultipleItems && (
        <>
          <Collapse in={isExpanded}>
            <div style={{ marginTop: 8 }}>
              {remainingItems.map((item, index) => (
                <div
                  key={index}
                  style={{
                    maxWidth: 300,
                    marginTop: 4,
                    wordBreak: "break-word",
                    whiteSpace: "normal",
                  }}
                  title={item}
                >
                  {item}
                </div>
              ))}
            </div>
          </Collapse>
          <span
            onClick={() => setIsExpanded(!isExpanded)}
            style={{
              cursor: "pointer",
              color: "#1890ff",
              fontSize: 12,
              marginTop: 4,
            }}
          >
            {isExpanded ? "Thu gọn" : `+${remainingItems.length} thay đổi`}
          </span>
        </>
      )}
    </div>
  );
};

const useCampaignHistoryColumn = () => {
  const history = useHistory();
  const storeMap = useStoreMapData();
  const user = useSelector((state) => state.auth.user);
  const { data: userList } = useQuery(query_userGetSubUsers, {
    variables: {
      page: 1,
      pageSize: 10000,
    },
    fetchPolicy: "cache-and-network",
  });

  const getDetailStatus = (id, tooltip) => {
    switch (Number(id)) {
      case 2:
        const errorText = (
          <span
            style={{
              color: "#F80D0D",
              cursor: tooltip ? "pointer" : "default",
            }}
          >
            Đồng bộ lỗi
          </span>
        );

        if (tooltip) {
          return (
            <OverlayTrigger
              placement="top"
              overlay={<Tooltip id="sync-error-tooltip">{tooltip}</Tooltip>}
            >
              {errorText}
            </OverlayTrigger>
          );
        }

        return errorText;

      case 1:
        return <span style={{ color: "#3DA153" }}>Đã đồng bộ</span>;

      default:
        return <span>--</span>;
    }
  };

  const getUserEmail = useCallback(
    (userId) => {
      if (userId === null || userId === undefined) return "--";

      const isSubUser = user?.is_subuser === 1;
      const items = userList?.userGetSubUsers?.items || [];

      if (isSubUser) {
        const matchedUser = items.find(
          (u) => u.id === userId || String(u.id) === String(userId),
        );

        if (matchedUser) {
          return matchedUser?.email || matchedUser?.name || "--";
        }

        return "Tài khoản chính";
      }

      const isCurrentUser =
        userId === user?.id || String(userId) === String(user?.id);

      if (isCurrentUser) {
        return user?.email || user?.name || "--";
      }

      const matchedUser = items.find(
        (u) => u.id === userId || String(u.id) === String(userId),
      );

      return matchedUser?.email || matchedUser?.name || "--";
    },
    [userList, user],
  );

  const columns = useMemo(() => {
    return [
      {
        title: "Loại đối tượng",
        key: CAMPAIGN_HISTORY_KEYS.object_type,
        width: 150,
        dataIndex: CAMPAIGN_HISTORY_KEYS.object_type,
        align: "left",
        render: () => {
          return <span>{"Chiến dịch"}</span>;
        },
      },
      {
        title: "Đối tượng",
        key: CAMPAIGN_HISTORY_KEYS.object,
        width: 200,
        align: "left",
        render: (_, record) => {
          const { name, ref_id, id } = record?.campaign || {};

          const handleClick = () => {
            if (!id) return;
            history.push(ADS_ROUTES.DETAIL.replace(":id", id));
          };

          return (
            <div
              className="line-clamp-single-line d-flex flex-column"
              style={{ maxWidth: 200 }}
            >
              <span
                style={{ cursor: "pointer" }}
                onClick={handleClick}
                title={name}
              >
                {name || "--"}
              </span>
              <span className="text-muted">{ref_id || "--"}</span>
            </div>
          );
        },
      },
      {
        title: "Loại chiến dịch",
        key: CAMPAIGN_HISTORY_KEYS.campaign_type,
        width: 150,
        align: "left",
        render: (_, record) => {
          const { objective_type } = record?.campaign || {};
          return <span>{objective_type || "--"}</span>;
        },
      },
      {
        title: "Tài khoản quảng cáo",
        key: CAMPAIGN_HISTORY_KEYS.platform_account,
        width: 150,
        align: "left",
        render: (_, record) => {
          const { adsAdvertiser } = record?.campaign || {};
          return (
            <span title={adsAdvertiser?.name}>
              {adsAdvertiser?.name || "--"}
            </span>
          );
        },
      },
      {
        title: "Gian hàng",
        key: CAMPAIGN_HISTORY_KEYS.store,
        width: 150,
        align: "left",
        render: (_, record) => {
          const refStoreId = record?.campaign?.ref_store_id
            ? String(record.campaign.ref_store_id)
            : "";
          const store =
            storeMap && storeMap instanceof Map
              ? storeMap.get(refStoreId)
              : undefined;

          return (
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              {store?.logo_asset_url && (
                <img
                  src={store.logo_asset_url}
                  alt=""
                  style={{ width: 16, height: 16, objectFit: "cover" }}
                />
              )}
              <span style={{ fontSize: 12 }}>{store?.name || "--"}</span>
            </div>
          );
        },
      },
      {
        title: "Chi tiết thay đổi",
        dataIndex: CAMPAIGN_HISTORY_KEYS.change_details,
        key: CAMPAIGN_HISTORY_KEYS.change_details,
        width: 400,
        align: "left",
        render: (value) => {
          return <ChangeDetailsCell value={value} />;
        },
      },
      {
        title: "Thời gian cập nhật",
        dataIndex: CAMPAIGN_HISTORY_KEYS.updated_at,
        key: CAMPAIGN_HISTORY_KEYS.updated_at,
        width: 180,
        align: "left",
        render: (value) => {
          return (
            <span>
              {formatDateByPattern(value, "DD/MM/YYYY HH:mm") || "--"}
            </span>
          );
        },
      },
      {
        title: "Thay đổi bởi",
        dataIndex: CAMPAIGN_HISTORY_KEYS.changed_by,
        key: CAMPAIGN_HISTORY_KEYS.changed_by,
        width: 120,
        align: "left",
        render: (value, record) => {
          if (value === null) return <span>--</span>;

          const isSystem = value === "system";
          const autoConfigRule = record?.campaign?.autoConfigRule;

          const userName = isSystem
            ? autoConfigRule
              ? autoConfigRule.name || "--"
              : "Quy tắc đã bị xoá"
            : getUserEmail(value);

          const typeLabel = isSystem ? "Tự động" : "Thủ công";

          return (
            <div className="d-flex flex-column">
              <span>{typeLabel}</span>
              <span className="text-muted" style={{ fontSize: 12 }}>
                {userName}
              </span>
            </div>
          );
        },
      },
      {
        title: "Trạng thái",
        dataIndex: CAMPAIGN_HISTORY_KEYS.status,
        key: CAMPAIGN_HISTORY_KEYS.status,
        width: 150,
        align: "center",
        render: (value, record) => {
          return getDetailStatus(value, record?.sync_error ?? "");
        },
      },
    ];
  }, [history, storeMap, getUserEmail, user]);

  return { columns };
};

export { useCampaignHistoryColumn };
