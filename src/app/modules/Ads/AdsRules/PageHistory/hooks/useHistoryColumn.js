import React, { useMemo, useState } from "react";
import { useIntl } from "react-intl";
import { Collapse } from "react-bootstrap";
import { formatDateByPattern } from "../../../utils/dateUtils";
import { ViewIcon } from "../../../icons/view";
import { APPLY_STATUS_TYPE } from "../constants/historyConstant";
import { LOGO_MAP } from "../../../constants";

const normalizeToItems = (value) => {
  if (Array.isArray(value)) return value;
  if (value != null && value !== "") return [value];
  return [];
};

const ExpandableListCell = ({
  value,
  moreLabelSuffix,
  isConditionFail = false,
  textClassName = "",
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  if (isConditionFail) {
    return <span>--</span>;
  }

  const items = normalizeToItems(value);
  if (!items.length) {
    return <span>--</span>;
  }

  const hasMultipleItems = items.length > 2;

  const visibleItems = items.slice(0, 2); 
  const remainingItems = items.slice(2);

  const lineClass = [
    "tw-max-w-[300px] tw-break-words tw-whitespace-normal",
    textClassName,
  ]
    .filter(Boolean)
    .join(" ");

  const toggle = () => setIsExpanded((prev) => !prev);

  return (
    <div className="tw-flex tw-flex-col">
      {visibleItems.map((item, index) => (
        <span key={index} className={lineClass} title={item}>
          {item}
        </span>
      ))}

      {hasMultipleItems && (
        <>
          <Collapse in={isExpanded}>
            <div className="tw-mt-1">
              {remainingItems.map((item, index) => (
                <div key={index} className={lineClass} title={item}>
                  {item}
                </div>
              ))}
            </div>
          </Collapse>

          <span
            role="button"
            tabIndex={0}
            onClick={toggle}
            style={{ color: "#1890ff" }}
            className="tw-mt-1 tw-cursor-pointer tw-text-xs"
          >
            {isExpanded
              ? "Thu gọn"
              : `+${remainingItems.length} ${moreLabelSuffix}`}
          </span>
        </>
      )}
    </div>
  );
};

const getImageChannel = (channel) => {
  return LOGO_MAP[channel] || null;
};

export const useHistoryColumn = ({ onView } = {}) => {
  const { formatMessage } = useIntl();

  const columns = useMemo(() => {
    const getStatusInfo = (value) => {
      switch (value) {
        case APPLY_STATUS_TYPE.CONDITION_PASS:
          return {
            label: formatMessage({ defaultMessage: "Đã thực thi" }),
            color: "tw-text-green-600",
            bgColor: "tw-bg-green-600",
          };
        case APPLY_STATUS_TYPE.CONDITION_FAIL:
          return {
            label: formatMessage({
              defaultMessage: "Không thỏa mãn điều kiện",
            }),
            color: "tw-text-gray-500",
            bgColor: "tw-bg-gray-500",
          };
        case APPLY_STATUS_TYPE.SKIP:
          return {
            label: formatMessage({ defaultMessage: "Bị bỏ qua" }),
            color: "tw-text-yellow-700",
            bgColor: "tw-bg-yellow-700",
          };
        case APPLY_STATUS_TYPE.OFF:
          return {
            label: formatMessage({ defaultMessage: "Tắt quy tắc" }),
            color: "tw-text-red-500",
            bgColor: "tw-bg-red-500",
          };
        default:
          return {
            label: formatMessage({ defaultMessage: "Không xác định" }),
            color: "tw-text-gray-500",
            bgColor: "tw-bg-gray-500",
          };
      }
    };

    return [
      {
        title: formatMessage({ defaultMessage: "Quy tắc" }),
        key: "rule",
        dataIndex: "rule_name",
        width: "20%",
        render: (value, record) => {
          const image = getImageChannel(record?.connector_channel_code);
          return (
            <div className="tw-flex tw-items-center">
              {image && (
                <img
                  alt="channel"
                  src={image}
                  className="tw-mr-2 tw-w-6 tw-h-6 tw-object-cover"
                />
              )}

              <div>
                <p className="tw-mb-1">{value || "--"}</p>
                <p className="tw-text-xs tw-my-0 tw-text-gray-500">
                  {record?.campaign_name && (
                    <span>Chiến dịch: {record?.campaign_name || "--"}</span>
                  )}
                </p>
              </div>
            </div>
          );
        },
      },

      {
        title: formatMessage({ defaultMessage: "Thời gian thực thi" }),
        key: "apply_time",
        dataIndex: "apply_time",
        width: "15%",
        render: (value) => (
          <span>{formatDateByPattern(value, "DD/MM/YYYY HH:mm") || "--"}</span>
        ),
      },

      {
        title: formatMessage({ defaultMessage: "Kết quả thực thi" }),
        key: "apply_status",
        dataIndex: "apply_status",
        width: "15%",
        render: (value, record) => {
          const { label, color, bgColor } = getStatusInfo(value);
          const configOff = getStatusInfo(APPLY_STATUS_TYPE.OFF);

          const isSkipAndRuleOff =
            value === APPLY_STATUS_TYPE.SKIP &&
            Number(record?.disable_rule) === 1;

          return (
            <div className="tw-flex tw-flex-col">
              <div className="tw-flex tw-items-center">
                <span
                  className={`tw-inline-block tw-flex-shrink-0 tw-rounded-full tw-mr-2 ${bgColor} tw-w-2 tw-h-2`}
                />
                <span className={color}>{label}</span>
              </div>
              {isSkipAndRuleOff && (
                <div className="tw-flex tw-items-center tw-mt-2">
                  <span
                    className={`tw-inline-block tw-flex-shrink-0 tw-rounded-full tw-mr-2 ${configOff.bgColor} tw-w-2 tw-h-2`}
                  />
                  <span className={configOff.color}>{configOff.label}</span>
                </div>
              )}
            </div>
          );
        },
      },

      {
        title: formatMessage({
          defaultMessage: "Bộ điều kiện & hành động",
        }),
        key: "group_name",
        dataIndex: "group_name",
        width: "15%",
        render: (value, record) => (
          <ExpandableListCell
            value={value}
            moreLabelSuffix="bộ"
            isConditionFail={
              record?.apply_status === APPLY_STATUS_TYPE.CONDITION_FAIL
            }
          />
        ),
      },

      {
        title: formatMessage({ defaultMessage: "Chi tiết" }),
        key: "change_data",
        dataIndex: "change_data",
        width: "25%",
        render: (value) => (
          <ExpandableListCell
            value={value}
            moreLabelSuffix="Thay đổi"
            textClassName="tw-text-sm"
          />
        ),
      },
      {
        title: formatMessage({ defaultMessage: "Thao tác" }),
        key: "action",
        width: "10%",
        align: "center",
        render: (_, record) => {
          const handleClick = () => {
            onView && onView(record);
          };

          return (
            <button
              type="button"
              className="btn btn-clean btn-icon"
              onClick={handleClick}
            >
              <ViewIcon />
            </button>
          );
        },
      },
    ];
  }, [formatMessage, onView]);

  return columns;
};
