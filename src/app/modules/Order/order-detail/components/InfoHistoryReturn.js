import React, { memo, useMemo, useState } from "react";
import { useIntl } from "react-intl";
import clsx from "clsx";
import dayjs from "dayjs";
import { Card } from "../../../../../_metronic/_partials/controls";

const InfoHistoryReturn = ({ histories, detail }) => {
  const { formatMessage } = useIntl();
  const [tabHistory, setTabHistory] = useState("order");
  const logisticsTracking = detail?.logisticsTracking || [];

  // Phân loại lịch sử
  const { packHistories, logisticHistories } = useMemo(() => {
    const packHistories =
      histories
        ?.filter((h) => h.type === "RETURN_ORDER")
        ?.map((h, idx, arr) => ({
          event_name: h.event_name,
          updated_time: h.created_at,
          isActiveBar: idx === arr.length - 1,
          isActive: idx === arr.length - 1,
        })) ?? [];

    const logisticHistories =
      logisticsTracking?.map((h, idx, arr) => ({
        description: h.description,
        tracking_update_time: h.tracking_update_time,
        isActiveBar: idx === arr.length - 1,
        isActive: idx === arr.length - 1,
      })) ?? [];

    return { packHistories, logisticHistories };
  }, [histories, logisticsTracking]);

  const TAB_SHIPPING_HISTORY = [
    { key: "order", title: formatMessage({ defaultMessage: "Xử lý đơn" }) },
    { key: "shipping", title: formatMessage({ defaultMessage: "Vận chuyển" }) },
  ];

  return (
    <Card className="p-4" style={{ minHeight: 180 }}>
      <div>
        <div className="pb-4" style={{ fontSize: 14, color: "#000" }}>
          <strong>{formatMessage({ defaultMessage: "Lịch sử" })}</strong>
        </div>

        {/* Tabs */}
        <ul className="nav nav-tabs mb-4" role="tablist">
          {TAB_SHIPPING_HISTORY.map((_status, index) => (
            <li
              key={`order-history-${index}`}
              className={clsx("nav-item", {
                active: tabHistory === _status.key,
              })}
            >
              <a
                className={clsx("nav-link font-weight-normal", {
                  active: tabHistory === _status.key,
                })}
                style={{ fontSize: "1.1rem", padding: 6 }}
                onClick={(e) => {
                  e.preventDefault();
                  setTabHistory(_status.key);
                }}
              >
                {_status?.title}
              </a>
            </li>
          ))}
        </ul>

        {/* Đóng gói */}
        {tabHistory === "order" && (
          <div className="d-flex flex-column">
            <ul className="order-history-wrapper">
              {packHistories.map((item, idx) => (
                <li
                  key={idx}
                  className={clsx("order-history", {
                    active: item.isActive,
                    activeBar: item.isActiveBar,
                  })}
                >
                  <div className="order-history-block d-flex flex-column gap-4">
                    <span className="order-history-title">
                      {item.event_name}
                    </span>
                    {!!item.updated_time && (
                      <span className="order-history-time">
                        {dayjs(item.updated_time).format("HH:mm:ss DD/MM/YYYY")}
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Vận chuyển */}
        {tabHistory === "shipping" && (
          <div className="d-flex flex-column">
            <ul className="order-history-wrapper mt-2">
              {logisticHistories.map((item, idx) => (
                <li
                  key={idx}
                  className={clsx("order-history", {
                    active: item.isActive,
                    activeBar: item.isActiveBar,
                  })}
                >
                  <div className="order-history-block d-flex flex-column gap-4">
                    <span
                      className="order-history-title"
                      dangerouslySetInnerHTML={{ __html: item.description }}
                    />
                    {!!item.tracking_update_time && (
                      <span className="order-history-time">
                        {dayjs
                          .unix(item.tracking_update_time)
                          .format("HH:mm:ss DD/MM/YYYY")}
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Card>
  );
};

export default memo(InfoHistoryReturn);
