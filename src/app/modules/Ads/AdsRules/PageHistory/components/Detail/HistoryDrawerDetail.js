import React from "react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import DrawerModal from "../../../../../../../components/DrawerModal";
import { RuleStatusTag } from "../RuleStatusTag";
import { HistoryDrawerAutoConfig } from "./HistoryDrawerAutoConfig";
import { HistoryDrawerGeneralInfo } from "./HistoryDrawerGeneralInfo";
import { HistoryDrawerConditionalConfig } from "./HistoryDrawerConditionalConfig";
import { useGetApplyHistory } from "../../hooks";
import {
  APPLY_STATUS_TYPE,
  SYNC_CAMPAIGN_ERROR,
  TAG_OPTION_CONFIG,
} from "../../constants";

const StatusTag = ({ status, record }) => {
  if (status === APPLY_STATUS_TYPE.CONDITION_PASS) {
    return (
      <RuleStatusTag className="tw-py-4 tw-px-2 tw-rounded-md" color="green">
        Đồng bộ lên sàn thành công
      </RuleStatusTag>
    );
  }

  if (
    status === APPLY_STATUS_TYPE.SKIP &&
    record?.reason_skip === SYNC_CAMPAIGN_ERROR
  ) {
    return (
      <RuleStatusTag className="tw-py-4 tw-px-2 tw-rounded-md" color="red">
        Đồng bộ thất bại
      </RuleStatusTag>
    );
  }

  return null;
};

const HistoryDrawerDetail = ({ open, record, onClose }) => {
  const { applyHistory, loading } = useGetApplyHistory({
    auto_config_rule_id: record?.auto_config_rule_id,
    apply_time: record?.apply_time,
  });

  const getTag = (status) => {
    const tagConfig = TAG_OPTION_CONFIG[status];

    if (!tagConfig) return null;

    return (
      <RuleStatusTag color={tagConfig.color}>{tagConfig.label}</RuleStatusTag>
    );
  };

  return (
    <DrawerModal
      open={open}
      onClose={onClose}
      direction="right"
      size={620}
      enableOverlay
      className="tw-flex tw-flex-col"
    >
      <div className="tw-flex tw-justify-end p-4 tw-border-b tw-border-gray-200 tw-flex-shrink-0">
        <span onClick={onClose}>
          <i className="drawer-filter-icon fas fa-times icon-md"></i>
        </span>
      </div>

      <div className="tw-p-4 tw-flex tw-flex-col tw-gap-4 tw-overflow-y-auto tw-flex-1 tw-min-h-0">
        <div className="tw-flex tw-items-center tw-justify-between">
          <p className="tw-font-bold tw-text-base tw-mb-0">
            Chi tiết thực thi quy tắc
          </p>

          {loading ? (
            <Skeleton width={120} height={20} />
          ) : (
            getTag(applyHistory?.apply_status)
          )}
        </div>

        {loading ? (
          <div className="tw-flex tw-flex-col tw-gap-4">
            <Skeleton height={180} />
            <Skeleton height={260} />
            <Skeleton height={260} />
          </div>
        ) : (
          <>
            <HistoryDrawerGeneralInfo applyHistory={applyHistory} />
            <HistoryDrawerAutoConfig applyHistory={applyHistory} />
            <HistoryDrawerConditionalConfig applyHistory={applyHistory} />
            <StatusTag
              status={applyHistory?.apply_status}
              record={applyHistory}
            />
          </>
        )}
      </div>
    </DrawerModal>
  );
};

export { HistoryDrawerDetail };
