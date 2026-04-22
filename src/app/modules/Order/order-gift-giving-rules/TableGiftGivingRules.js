import React, { useEffect } from "react";
import { useMutation, useQuery } from "@apollo/client";
import dayjs from "dayjs";
import findIndex from "lodash/findIndex";
import queryString from "querystring";
import { useMemo, useState } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import { useHistory, useLocation } from "react-router-dom";
import makeAnimated from "react-select/animated";
import { useToasts } from "react-toast-notifications";
import AuthorizationWrapper from "../../../../components/AuthorizationWrapper";
import mutate_coGiftChangeActiveCampaign from "../../../../graphql/mutate_coGiftChangeActiveCampaign";
import mutate_coGiftChangePriorityCampaign from "../../../../graphql/mutate_coGiftChangePriorityCampaign";
import mutate_coGiftDeleteCampaign from "../../../../graphql/mutate_coGiftDeleteCampaign";
import mutate_coGiftEndCampaign from "../../../../graphql/mutate_coGiftEndCampaign";
import query_coGiftGetCampaign from "../../../../graphql/query_coGiftGetCampaign";
import { ModalConformAction } from "../order-gift-giving-rules-create/component/Modals";
import { APPLY_TYPE, PRIORITY } from "../order-gift-giving-rules-create/config";
import query_coGiftAggregateCampaign from "../../../../graphql/query_coGiftAggregateCampaign";
import mutate_coExportOrderGiftCampaign from "../../../../graphql/mutate_coExportOrderGiftCampaign";
import { Button, DropdownWrapper, ReSelectStandalone, Tab, TableBasic } from "../../../../ui/common";
import { SwitchStandalone } from "@/ui/common/Switch";
import Card from "../../../../ui/common/Card";

const STATUS_UPCOMING = "upcoming";
const STATUS_ONGOING = "ongoing";
const STATUS_FINISHED = "finished";
const STATUS = [
  {
    title: <FormattedMessage defaultMessage="Tất cả" />,
    status: "",
    sub: [],
  },
  {
    title: <FormattedMessage defaultMessage="Sắp diễn ra" />,
    status: STATUS_UPCOMING,
    sub: [],
  },
  {
    title: <FormattedMessage defaultMessage="Đang diễn ra" />,
    status: STATUS_ONGOING,
    sub: [],
  },
  {
    title: <FormattedMessage defaultMessage="Đã kết thúc" />,
    status: STATUS_FINISHED,
    sub: [],
  },
];

const getTimeStatus = (start, end) => {
  if (!start && !end) return "Đang diễn ra"; // trường hợp không set thời gian nhưng bấm action kết thúc thì vẫn có end
  const now = dayjs().unix();
  const _start = dayjs(start).unix();
  const _end = dayjs(end).unix();

  if (_end < now) return "Đã kết thúc";
  else if (_start <= now && now <= _end) return "Đang diễn ra";
  else if (_start > now) return "Sắp diễn ra";
  return "--";
};

const ZINDEX = PRIORITY.length + 2;
const TableGiftGivingRules = ({ loading = false, dataStore, filters }) => {
  const params = queryString.parse(useLocation().search.slice(1, 100000));
  console.log(params.page, 222222222);
  const { formatMessage } = useIntl();
  const history = useHistory();
  const animatedComponents = makeAnimated();
  const { addToast } = useToasts();
  const [confirmAction, setConfirmAction] = useState(null);

  const [mutateStatus] = useMutation(mutate_coGiftChangeActiveCampaign, {
    awaitRefetchQueries: true,
    refetchQueries: ["coGiftGetCampaign"],
    onCompleted: (data) => {
      if (data?.coGiftChangeActiveCampaign) {
        if (data?.coGiftChangeActiveCampaign?.success == 1)
          addToast(data?.coGiftChangeActiveCampaign?.message, {
            appearance: "success",
          });
        else
          addToast(data?.coGiftChangeActiveCampaign?.message, {
            appearance: "error",
          });
      } else
        addToast(
          formatMessage({ defaultMessage: "Cập nhật trạng thái thất bại." }),
          { appearance: "error" }
        );
    },
    onError: (e) => {
      addToast(
        formatMessage({ defaultMessage: "Cập nhật trạng thái thất bại" }),
        { appearance: "error" }
      );
    },
  });

  const [mutateFinish] = useMutation(mutate_coGiftEndCampaign, {
    awaitRefetchQueries: true,
    refetchQueries: ["coGiftGetCampaign"],
    onCompleted: (data) => {
      if (data?.coGiftEndCampaign) {
        if (data?.coGiftEndCampaign?.success == 1)
          addToast(data?.coGiftEndCampaign?.message, { appearance: "success" });
        else
          addToast(data?.coGiftEndCampaign?.message, { appearance: "error" });
      } else
        addToast(
          formatMessage({ defaultMessage: "Kết thúc quy tắc thất bại." }),
          { appearance: "error" }
        );
    },
    onError: (e) => {
      addToast(formatMessage({ defaultMessage: "Kết thúc quy tắc thất bại" }), {
        appearance: "error",
      });
    },
  });

  const [mutateDelete] = useMutation(mutate_coGiftDeleteCampaign, {
    awaitRefetchQueries: true,
    refetchQueries: ["coGiftGetCampaign"],
    onCompleted: (data) => {
      if (data?.coGiftDeleteCampaign) {
        if (data?.coGiftDeleteCampaign?.success == 1)
          addToast(data?.coGiftDeleteCampaign?.message, {
            appearance: "success",
          });
        else
          addToast(data?.coGiftDeleteCampaign?.message, {
            appearance: "error",
          });
      } else
        addToast(formatMessage({ defaultMessage: "Xoá quy tắc thất bại." }), {
          appearance: "error",
        });
    },
    onError: (e) => {
      addToast(formatMessage({ defaultMessage: "Xoá quy tắc thất bại" }), {
        appearance: "error",
      });
    },
  });

  const [mutatePriority] = useMutation(mutate_coGiftChangePriorityCampaign, {
    awaitRefetchQueries: true,
    refetchQueries: ["coGiftGetCampaign"],
    onCompleted: (data) => {
      if (data?.coGiftChangePriorityCampaign) {
        if (data?.coGiftChangePriorityCampaign?.success == 1)
          addToast(data?.coGiftChangePriorityCampaign?.message, {
            appearance: "success",
          });
        else
          addToast(data?.coGiftChangePriorityCampaign?.message, {
            appearance: "error",
          });
      } else
        addToast(
          formatMessage({ defaultMessage: "Cập nhật thứ tự ưu tiên thất bại" }),
          { appearance: "error" }
        );
    },
    onError: (e) => {
      addToast(
        formatMessage({ defaultMessage: "Cập nhật thứ tự ưu tiên thất bại" }),
        { appearance: "error" }
      );
    },
  });

  const [mutateExport] = useMutation(mutate_coExportOrderGiftCampaign, {
    onCompleted: (data) => {
      if (data?.coExportOrderGiftCampaign) {
        if (data?.coExportOrderGiftCampaign?.success == 1) {
          addToast(
            formatMessage({ defaultMessage: "Xuất đơn hàng thành công" }),
            { appearance: "success" }
          );
          // saveAs(data?.coExportOrderGiftCampaign?.url, data?.coExportOrderGiftCampaign?.file_name);
          history.push(`/orders/export-histories?type=${params?.type || "platform"}`, "_blank");
        } else
          addToast(
            data?.coExportOrderGiftCampaign?.message ??
            formatMessage({ defaultMessage: "Có lỗi xảy ra, xin vui lòng thử lại" }),
            { appearance: "error" }
          );
      } else {
        addToast(formatMessage({ defaultMessage: "Xuất đơn hàng thất bại." }), {
          appearance: "error",
        });
      }
    },
  });

  const page = useMemo(() => {
    try {
      let _page = Number(params.page);
      if (!Number.isNaN(_page)) {
        return Math.max(1, _page);
      } else {
        return 1;
      }
    } catch (error) {
      return 1;
    }
  }, [params.page]);

  const limit = useMemo(() => {
    try {
      let _value = Number(params.limit);
      if (!Number.isNaN(_value)) {
        return Math.max(25, _value);
      } else {
        return 25;
      }
    } catch (error) {
      return 25;
    }
  }, [params.limit]);

  const {
    data,
    loading: loadingGetData,
    error: errorGetData,
  } = useQuery(query_coGiftGetCampaign, {
    variables: {
      filters: filters,
      page: page,
      per_page: limit,
    },
  });

  const _filters = JSON.parse(JSON.stringify(filters));
  if (!!_filters?.status) delete _filters.status;

  const { data: dataCount } = useQuery(query_coGiftAggregateCampaign, {
    variables: {
      filters: _filters,
    },
  });

  const totalRecord = !filters?.status
    ? dataCount?.coGiftAggregateCampaign?.total
    : filters?.status == STATUS_UPCOMING
      ? dataCount?.coGiftAggregateCampaign?.count_upcoming
      : filters?.status == STATUS_ONGOING
        ? dataCount?.coGiftAggregateCampaign?.count_ongoing
        : filters?.status == STATUS_FINISHED
          ? dataCount?.coGiftAggregateCampaign?.count_finished
          : 0;

  const totalPage = Math.ceil(totalRecord / limit);

  const statusTabsData = useMemo(() => {
    return STATUS.map((_tab) => {
      const { title, status, sub } = _tab;
      const isAllTab = !status && sub.length == 0;
      let tabCount = 0;

      if (isAllTab) tabCount = dataCount?.coGiftAggregateCampaign?.total ?? 0;
      else tabCount = dataCount?.coGiftAggregateCampaign?.["count_" + status] ?? 0;

      return {
        value: status || "all",
        label: (
          <span className="tw-inline-flex tw-items-center tw-gap-1">
            <span>{title}</span>
            <span>({tabCount})</span>
          </span>
        ),
        isActive: () => {
          return (
            (!params.type && isAllTab) ||
            (params.type &&
              (status === params?.type ||
                sub?.some((_sub) => _sub?.status === params?.type)))
          );
        },
        onClick: () => {
          const findedIndexOrderDefault = findIndex(sub, (_sub) => !!_sub?.default);
          history.push(
            `/orders/gift-giving-rules/list?${queryString.stringify({
              ...params,
              page: 1,
              type: sub?.length > 0 ? sub[findedIndexOrderDefault].status : status,
            })}`.replaceAll("%2C", ",")
          );
        },
      };
    });
  }, [dataCount, history, params]);

  const columns = useMemo(() => {
    return [
      {
        title: formatMessage({ defaultMessage: "Tên chương trình" }),
        key: "name",
        dataIndex: "name",
        align: "left",
        width: "25%",
        render: (_item, record) => (
          <div className="tw-text-base">
            {record?.name}
          </div>
        ),
      },
      {
        title: formatMessage({ defaultMessage: "Gian hàng" }),
        key: "cond_store_id",
        dataIndex: "cond_store_id",
        align: "left",
        width: "15%",
        render: (_item, cp, idx) => {
          if (cp?.cond_store_id?.length > 1) {
            return (
              <div className="tw-flex tw-items-start tw-justify-start">
                <div id={"multi-store-" + idx}>
                  <div className="tw-flex tw-items-center tw-justify-start">
                    <StoreIcon />
                    <span className="tw-ml-2" style={{ fontSize: 13 }}>{formatMessage({ defaultMessage: "Nhiều gian hàng" })}</span>
                  </div>
                  <div
                    style={{
                      marginTop: 4,
                      textAlign: "left",
                      color: "#1472FF",
                      cursor: "pointer",
                    }}
                    onClick={(e) => {
                      document.getElementById("multi-store-" + idx).style.display = "none";
                      document.getElementById("stores-" + idx).style.display = "block";
                    }}
                  >
                    {formatMessage({ defaultMessage: "Xem thêm" })}
                  </div>
                </div>
                <div id={"stores-" + idx} style={{ display: "none" }}>
                  <Stores ids={cp?.cond_store_id} dataStore={dataStore} />
                </div>
              </div>
            );
          }

          if (cp?.cond_store_id?.length == 1) {
            return <Stores ids={cp?.cond_store_id} dataStore={dataStore} />;
          }

          return <div style={{ textAlign: "left" }}>--</div>;
        },
      },
      {
        title: formatMessage({ defaultMessage: "Thời gian diễn ra" }),
        key: "cond_start_date",
        dataIndex: "cond_start_date",
        align: "left",
        width: "15%",
        render: (_item, cp) => {
          return !!cp?.cond_start_date ? (
            <>
              <div style={{ textAlign: "left", fontSize: 13 }}>{cp?.cond_start_date}</div>
              <div style={{ textAlign: "left", fontSize: 13 }}>{cp?.cond_end_date}</div>
            </>
          ) : (
            <div style={{ textAlign: "left", fontSize: 13 }}>--</div>
          );
        },
      },
      {
        title: formatMessage({ defaultMessage: "Loại quy tắc" }),
        key: "apply_type",
        dataIndex: "apply_type",
        align: "left",
        width: "10%",
        render: (_item, cp) =>
          !!cp?.apply_type
            ? <div style={{ textAlign: "left", fontSize: 13 }}>{APPLY_TYPE.find((t) => t.value == cp?.apply_type)?.label ?? "--"}</div>
            : "--",
      },
      {
        title: formatMessage({ defaultMessage: "Trạng thái hoạt động" }),
        key: "status",
        dataIndex: "status",
        align: "left",
        width: "15%",
        render: (_item, cp) => {
          return (
            <div className="tw-flex tw-flex-col tw-items-start tw-gap-1">
              <SwitchStandalone
                name={`status-${cp?.id}`}
                checked={!!cp?.status}
                onChange={(checked) => {
                  mutateStatus({
                    variables: {
                      campaign_id: cp?.id,
                      new_status: checked ? 1 : 0,
                    },
                  });
                }}
              />
              {!!cp?.status && (
                <div style={{ textAlign: "left", fontSize: 13 }}>
                  {getTimeStatus(cp.cond_start_date, cp.cond_end_date)}
                </div>
              )}
            </div>
          );
        },
      },
      {
        title: formatMessage({ defaultMessage: "Thứ tự ưu tiên" }),
        key: "priority",
        dataIndex: "priority",
        align: "left",
        width: "10%",
        render: (_item, cp, idx) => {
          return (
            <>
              {!!cp?.status && cp?.apply_type == "priority" && (
                <div style={{ width: '90%' }}>
                  <ReSelectStandalone
                    options={PRIORITY}
                    placeholder={""}
                    value={PRIORITY.find((p) => p.value == cp?.priority)}
                    onChange={(value) => {
                      mutatePriority({
                        variables: {
                          campaign_id: cp?.id,
                          new_priority: value.value,
                        },
                      });
                    }}
                  />
                </div>
              )}
            </>
          );
        },
      },
      {
        title: formatMessage({ defaultMessage: "Thao tác" }),
        key: "action",
        dataIndex: "action",
        align: "left",
        width: "10%",
        render: (_item, cp) => {
          return (
            <div className="tw-flex tw-items-center tw-justify-start">
              <CampaignAction
                campaign={cp}
                callback={(action) => {
                  if (action == "export") {
                    mutateExport({
                      variables: { gift_campaign_id: cp?.id },
                    });
                  } else setConfirmAction(action);
                }}
              />
            </div>
          );
        },
      },
    ];
  }, [dataStore, formatMessage, animatedComponents, mutateStatus, mutatePriority, mutateExport]);

  return (
    <>
      <div className="tw-mb-4">
        <Card isCardInline style={{ position: "sticky", top: 60, zIndex: 3 }}>
          <Tab
            tabs={statusTabsData}
            rightContent={
              <AuthorizationWrapper keys={["order_gift_giving_rule_actions"]}>
                <Button
                  variant="primary"
                  onClick={(e) => {
                    e.preventDefault();
                    window.open(`/orders/gift-giving-rules/create`, "_blank");
                  }}
                >
                  {formatMessage({ defaultMessage: "Thêm quy tắc" })}
                </Button>
              </AuthorizationWrapper>
            }
          />
        </Card>
        <TableBasic
          columns={columns}
          data={data?.coGiftGetCampaign || []}
          loading={loading || loadingGetData}
          error={errorGetData}
          headerSticky
          headerStickyTop={135}
          emptyMessage={formatMessage({
            defaultMessage: "Không tìm thấy chương trình phù hợp",
          })}
          pagination={!errorGetData ? {
            page,
            totalPage,
            loading: loading || loadingGetData,
            limit,
            totalRecord,
            count: data?.coGiftGetCampaign?.length,
            basePath: "/orders/gift-giving-rules/list",
          } : undefined}
        />
      </div>

      {confirmAction && (
        <ModalConformAction
          action={confirmAction}
          onHide={(e) => {
            if (!!e) {
              if (confirmAction?.action == "delete") {
                mutateDelete({
                  variables: {
                    campaign_id: confirmAction?.campaignId,
                  },
                });
              } else if (confirmAction?.action == "finish") {
                mutateFinish({
                  variables: {
                    campaign_id: confirmAction?.campaignId,
                  },
                });
              }
            }
            setConfirmAction(null);
          }}
        />
      )}
    </>
  );
};

const Stores = ({ ids = [], dataStore }) => {
  return (
    <div>
      {ids?.map((store_id, idx) => {
        const store = dataStore?.sc_stores?.find((s) => s?.id == store_id);
        if (!store) return null;
        const channel_code = store?.connector_channel_code;
        const channel = dataStore?.op_connector_channels?.find(
          (c) => c?.code == channel_code
        );
        return (
          <div key={idx} style={{ textAlign: "left" }}>
            {channel?.logo_asset_url && (
              <img
                src={channel?.logo_asset_url}
                alt=""
                style={{ width: 15, height: 15, marginRight: 4 }}
              />
            )}
            {store?.name}
          </div>
        );
      })}
    </div>
  );
};

const StoreIcon = () => (
  <svg
    width="16"
    height="17"
    viewBox="0 0 16 17"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M11.6584 3.36789H14.6112C14.9426 3.36789 15.2112 3.63652 15.2112 3.96789V15.4C15.2112 15.7314 14.9426 16 14.6112 16H1.60005C1.26868 16 1.00005 15.7314 1.00005 15.4V3.96789C1.00005 3.63651 1.26868 3.36789 1.60005 3.36789H4.55284"
      stroke="black"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M11.5421 4.06513L11.6419 3.46645C11.6528 3.40114 11.6528 3.33448 11.6419 3.26917L11.5421 2.67049C11.3814 1.70611 10.547 0.999286 9.56932 0.999286H6.64177C5.66409 0.999286 4.82971 1.70611 4.66898 2.67049L4.5692 3.26917C4.55832 3.33448 4.55832 3.40114 4.5692 3.46645L4.66898 4.06513C4.82971 5.0295 5.66409 5.73633 6.64177 5.73633H9.56932C10.547 5.73633 11.3814 5.0295 11.5421 4.06513Z"
      stroke="black"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M4.15808 12.8418L12.0532 12.8418"
      stroke="black"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const CampaignAction = ({ campaign, callback }) => {
  const { formatMessage } = useIntl();
  const isON = !!campaign?.status;
  const timeStatus = getTimeStatus(
    campaign?.cond_start_date,
    campaign?.cond_end_date
  );
  const isUpcoming = timeStatus == "Sắp diễn ra";
  const isOnGoing = timeStatus == "Đang diễn ra";
  const isFinished = timeStatus == "Đã kết thúc";

  const options = [
    {
      label: formatMessage({ defaultMessage: "Sao chép" }),
      className: "mb-1 d-flex",
      onClick: (e) => {
        e.preventDefault();
        window.open(`/orders/gift-giving-rules/create?copy=${campaign?.id}`, "_blank");
      },
    },
    {
      label: formatMessage({ defaultMessage: "Sửa" }),
      className: "mb-1 d-flex",
      onClick: (e) => {
        e.preventDefault();
        window.open(`/orders/gift-giving-rules/edit/${campaign?.id}`, "_blank");
      },
    },
    {
      label: formatMessage({ defaultMessage: "Kết thúc" }),
      className: "mb-1 d-flex",
      condition: isOnGoing,
      onClick: (e) => {
        e.preventDefault();
        callback({ action: "finish", campaignId: campaign?.id });
      },
    },
    {
      label: formatMessage({ defaultMessage: "Xuất đơn hàng" }),
      className: "mb-1 d-flex",
      condition: isOnGoing || isFinished,
      onClick: (e) => {
        e.preventDefault();
        callback("export");
      },
    },
    {
      label: formatMessage({ defaultMessage: "Xoá" }),
      className: "mb-1 d-flex",
      condition: !isON && isUpcoming,
      onClick: (e) => {
        e.preventDefault();
        callback({ action: "delete", campaignId: campaign?.id });
      },
    },
  ];

  return (
    <AuthorizationWrapper keys={["order_gift_giving_rule_actions"]}>
      <DropdownWrapper
        drop="down"
        variant="default"
        toggle={formatMessage({ defaultMessage: "Chọn" })}
        options={options}
        style={{ width: 'fit-content' }}
        toggleProps={{
          className: "tw-w-fit-content",
        }}
      />
    </AuthorizationWrapper>
  );
};
export default TableGiftGivingRules;