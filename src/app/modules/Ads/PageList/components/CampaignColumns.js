import React, { useMemo, useCallback } from "react";
import { Checkbox } from "../../../../../_metronic/_partials/controls";
import dayjs from "dayjs";
import { formatNumberToCurrency } from "../../../../../utils";
import {
  SECONDARY_STATUS_MAP,
  STATUS_ACTIVE,
  SYNC_STATUS_ERROR,
  SYNC_STATUS_OPTIONS,
  CAMPAIGN_TYPE,
  SORT_TYPE,
} from "../constant/constant";
import { SPECIAL_FIELDS } from "../constant/specialFields";
import { EditIcon } from "../../icons/EditIcon";
import { useMutation } from "@apollo/client";
import { useHistory } from "react-router-dom";
import mutate_adsUpdateCampaign from "../../../../../graphql/mutate_adsUpdateCampaign";
import { useToasts } from "react-toast-notifications";
import { Dropdown, OverlayTrigger, Tooltip } from "react-bootstrap";
import ReactDOM from 'react-dom';
import AuthorizationWrapper from "../../../../../components/AuthorizationWrapper";
import { ErrorIcon } from "../../icons/ErrorIcon";
import { ADS_ROUTES } from "../../../../../_metronic/layout/components/aside/routes";
import { BULK_EDIT_FIELDS, MEASURE_OPTION } from "../../constants";
import { useSelector } from "react-redux";
import { DropdownWrapper } from "@/ui/common";
import { SwitchStandalone } from "@/ui/common/Switch";
import { useAdsFilter } from "../../hooks";
import { isSameDayRange } from "../../utils/dateUtils";

const getMeasureTooltip = (code) => {
  const measure = MEASURE_OPTION?.find?.((item) => item.code === code);
  return measure?.tooltip;
};

const shouldShowBudgetNearLimitTooltip = ({
  isFilterDateRangeToday,
  objective_type,
  cost,
  budget,
}) => {
  if (!isFilterDateRangeToday) return false;

  const costNumber = Number(cost);
  const budgetNumber = Number(budget);

  if (!budgetNumber || budgetNumber <= 0) return false;
  if (isNaN(costNumber)) return false;

  if (objective_type === CAMPAIGN_TYPE.OBJECT_CAMPAIGN_TYPE_LIVE) {
    return costNumber >= budgetNumber * 0.8;
  }

  if (objective_type === CAMPAIGN_TYPE.OBJECT_CAMPAIGN_TYPE_PRODUCT) {
    return costNumber >= budgetNumber * 0.9;
  }

  return false;
};

// Portal dropdown menu to render into document.body (fixes overflow/z-index)
const PortalDropdownMenu = ({ children, ...props }) => {
  return ReactDOM.createPortal(
    <Dropdown.Menu {...props}>{children}</Dropdown.Menu>,
    document.body,
  );
};
// CellWithEdit Component
const CellWithEdit = ({ children, campaign, field, onEditClick, isFixed }) => {
  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        alignItems: "center",
        width: "100%",
        minHeight: 24,
        paddingRight: 20,
        justifyContent: isFixed ? "flex-start" : "center",
      }}
    >
      {/* Content (text + error icon) */}
      <div style={{ minWidth: 0 }}>
        {children}
      </div>

      {/* Edit icon – luôn giữ size */}
      <AuthorizationWrapper keys={['list_campaign_edit']}>
        <EditIcon
          onClick={(e) => {
            e.stopPropagation();
            onEditClick(campaign, field, e.currentTarget);
          }}
          style={{
            position: "absolute",
            right: 4,
            fontSize: 10,
            color: "#9e9999",
            cursor: "pointer",
          }}
        />
      </AuthorizationWrapper>
    </div>
  );
};



// Custom hook cho columns
export const useCampaignColumns = ({
  ids,
  setIds,
  listAds,
  objective_type,
  effectiveSelectedFields,
  viewConfig,
  fieldMap,
  fieldConfig,
  storeMap,
  formatMessage,
  handleOpenFieldModal,
  handleReloadCampaign,
  handleRetrySyncCampaign,
  sortBy,
  sortType,
  onSort,
}) => {
  const { addToast } = useToasts();
  const history = useHistory();
  const { FIRST_COLUMN_FIELDS } = fieldConfig || {};

  const user = useSelector((state) => state.auth.user);

  const { rangeTime } = useAdsFilter();
  const isFilterDateRangeToday = useMemo(() => {
    if (!rangeTime || rangeTime.length !== 2) return false;
    const [from, to] = rangeTime;
    if (!from || !to) return false;
    if (!isSameDayRange(rangeTime)) return false;
    return dayjs(from).isSame(dayjs(), "day");
  }, [rangeTime]);

  const currentSortBy = typeof sortBy == 'string' ? sortBy : '';
  const currentSortType = typeof sortType == 'string' ? sortType.toLowerCase() : '';

  const renderSortIcon = useCallback((field) => {
    const isActiveField = currentSortBy == field;

    const baseColor = '#B5B5C3';   // nhạt
    const activeColor = '#212121'; // đậm

    const upColor =
      isActiveField && currentSortType == SORT_TYPE.ASC ? activeColor : baseColor;
    const downColor =
      isActiveField && currentSortType == SORT_TYPE.DESC ? activeColor : baseColor;

    return (
      <span
        className="ml-1"
        style={{
          display: 'inline-flex',
          flexDirection: 'column',
          alignItems: 'center',
          lineHeight: 1,
        }}
      >
        <svg width="10" height="14" viewBox="0 0 10 14">
          <path d="M5 0 L10 6 H0 Z" fill={upColor} />
          <path d="M0 8 H10 L5 14 Z" fill={downColor} />
        </svg>
      </span>
    );
  }, [currentSortBy, currentSortType]);

  const isPermissionEdit = useMemo(() => {
    return !user?.is_subuser || user?.permissions?.includes('list_campaign_edit');
  }, [user]);

  const isPermissionViewDetail = useMemo(() => {
    return !user?.is_subuser || user?.permissions?.includes('list_campaign_detaiil');
  }, [user]);

  const isPermissionCreateRule = useMemo(() => {
    return !user?.is_subuser || user?.permissions?.includes('list_rules_action', 'list_rules_view');
  }, [user]);

  const [updateCampaign] = useMutation(mutate_adsUpdateCampaign, {
    awaitRefetchQueries: true,
    refetchQueries: [
      "adsGetListCampaign",
      "adsGetAggregateCampaign",
      "adsReportCampaignTodayMetrics",
    ],
    onCompleted: (data) => {
      if (data?.adsUpdateCampaign?.success) {
        addToast(formatMessage({ defaultMessage: "Cập nhật thành công" }), {
          appearance: "success",
        });
      } else {
        addToast(
          data?.adsUpdateCampaign?.message ||
          formatMessage({ defaultMessage: "Cập nhật thất bại" }),
          { appearance: "error" }
        );
      }
    },
    onError: () => {
      addToast(formatMessage({ defaultMessage: "Cập nhật thất bại" }), {
        appearance: "error",
      });
    },
  });

  const enableCampaign = useCallback(
    (campaignInfo) => {
      updateCampaign({
        variables: {
          campaign_info: {
            id: campaignInfo.id,
            status:
              campaignInfo.status == STATUS_ACTIVE.ENABLE
                ? STATUS_ACTIVE.DISABLE
                : STATUS_ACTIVE.ENABLE,
          },
          update_type: "status",
        },
      });
    },
    [updateCampaign]
  );

  const handleEditClick = useCallback(
    (campaign, field, target) => {
      // Map field name từ column field sang field name cho modal (chỉ khi cần)
      // Các field như "target_roi", "promotion_date", "auto_increase_budget" đã được map trong CellWithEdit
      const fieldNameMap = {
        'roas_value': 'target_roi', // Trường hợp đặc biệt nếu có field "roas_value" trực tiếp
        't_promotion_day_on': 'promotion_date',
        't_auto_budget_enabled': 'auto_increase_budget',
      };
      const mappedField = fieldNameMap[field] || field;

      // Use the provided open modal handler
      if (handleOpenFieldModal) {
        handleOpenFieldModal(campaign, mappedField, target);
      }
    },
    [handleOpenFieldModal]
  );

  const renderCurrencyVND = useCallback((value) => {
    if (value == null) return '--';
    if (value == 0) return formatNumberToCurrency(0);
    return `${formatNumberToCurrency(value)} VNĐ`;
  }, []);

  const renderPercentage = useCallback((value) => {
    if (value == null) return '--';
    if (value == 0) return '0%';
    return `${formatNumberToCurrency(value * 100)}%`;
  }, []);

  const isSelectAll = useMemo(() => {
    return (
      ids.length > 0 &&
      ids.filter((x) => {
        return listAds?.some((item) => item.id == x.id);
      })?.length == listAds?.length
    );
  }, [ids, listAds]);

  const navigateToDetail = useCallback((record) => {
    const detailUrl = `${ADS_ROUTES.DETAIL.replace(':id', record.id)}`;
    const queryParam = objective_type ? `?objective_type=${objective_type}` : '';
    history.push(`${detailUrl}${queryParam}`);
  }, [objective_type, history]);

  const navigateToEdit = useCallback((record) => {
    history.push(`${ADS_ROUTES.EDIT.replace(':id', record.id)}`);
  }, [history]);

  const navigateToViewOnTiktok = useCallback(
    (record) => {
      if (!record) return;
      const aadvid = record?.adsAdvertiser?.ref_id;
      const campaignId = record?.ref_id;
      if (!aadvid || !campaignId) return;

      let url = '';
      if (objective_type === CAMPAIGN_TYPE.OBJECT_CAMPAIGN_TYPE_PRODUCT) {
        // PGM
        url = `https://ads.tiktok.com/i18n/gmv-max/dashboard/product?aadvid=${aadvid}&type=product&campaign_id=${campaignId}`;
      }

      if (objective_type === CAMPAIGN_TYPE.OBJECT_CAMPAIGN_TYPE_LIVE) {
        // LGM
        const oecSellerId = record?.ref_store_id ?? '';
        const bcId = record?.store_authorized_bc_id ?? '';

        url = `https://ads.tiktok.com/i18n/gmv-max/dashboard/live?aadvid=${aadvid}&oec_seller_id=${oecSellerId}&bc_id=${bcId}&type=live&campaign_id=${campaignId}`;
      }
      if (url) window.open(url, '_blank', 'noopener,noreferrer')
    },
    [objective_type]
  );

  const columns = useMemo(() => {
    if (!fieldMap || !effectiveSelectedFields) return [];

    // First column
    const firstColumn = {
      title: (
        <div style={{ display: 'grid', gridTemplateColumns: '35px 90px 1fr', columnGap: 8, alignItems: 'center' }}>
          <Checkbox
            size="checkbox-md"
            isSelected={isSelectAll}
            onChange={() => {
              if (isSelectAll) {
                setIds(ids.filter(x => !listAds?.some(campaign => campaign.id == x.id)));
              } else {
                const temp = [...ids];
                (listAds || []).forEach(campaign => {
                  if (!temp.some(item => item.id == campaign.id)) {
                    temp.push(campaign);
                  }
                });
                setIds(temp);
              }
            }}
          />
          <span
            style={{
              textAlign: 'center !important',
              cursor: 'pointer',
              userSelect: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (onSort) onSort('status');
            }}
            title={formatMessage({ defaultMessage: 'Sắp xếp' })}
          >
            {formatMessage({ defaultMessage: 'Bật/Tắt' })}
            {renderSortIcon('status')}
          </span>
          <div className='d-flex align-items-left'>
            <span style={{ textAlign: 'left !important' }}>
              {formatMessage({ defaultMessage: 'Tên chiến dịch' })}
            </span>
          </div>
        </div>
      ),
      key: 'campaign_info',
      width: 470,
      fixed: 'left',
      render: (value, record) => {
        if (value == null || record == null) return '--';
        const isChecked = ids.some(i => i.id == record.id);
        const syncStatus = SYNC_STATUS_OPTIONS.find(item => item.value == record?.sync_status);
        const errorInfo = record?.last_message_error_info_sync;
        const errorStatus = record?.last_message_error_status_sync;
        return (
          <div style={{ display: 'grid', gridTemplateColumns: '35px 90px 1fr', columnGap: 8 }}>
            <Checkbox
              size="checkbox-md"
              isSelected={isChecked}
              onChange={() => {
                if (isChecked) {
                  setIds(prev => prev.filter(i => i.id != record.id));
                } else {
                  setIds(prev => prev.concat([record]));
                }
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              {/* <span className="switch text-center" style={{ transform: 'scale(0.85)' }}>
                <label>
                  <input
                    type="checkbox"
                    checked={record.status == STATUS_ACTIVE.ENABLE}
                    disabled={!isPermissionEdit}
                    onChange={e => {
                      e.stopPropagation();
                      if (!isPermissionEdit) {
                        addToast(formatMessage({ defaultMessage: "Bạn không có quyền thực hiện chức năng này" }), { appearance: "error" });
                        return;
                      }
                      enableCampaign(record);
                    }}
                  />
                  <span />
                </label>
              </span> */}
              <SwitchStandalone
                checked={record.status == STATUS_ACTIVE.ENABLE}
                name={`status-${record.id}`}
                disabled={!isPermissionEdit}
                onChange={() => {
                  if (!isPermissionEdit) {
                    addToast(formatMessage({ defaultMessage: "Bạn không có quyền thực hiện chức năng này" }), { appearance: "error" });
                    return;
                  }
                  // nextChecked phản ánh trạng thái mới (bật/tắt), ở đây giữ nguyên logic cũ: toggle theo server
                  enableCampaign(record);
                }}
              />
            </div>
            <div className="d-lex align-items-center" style={{ minWidth: 0 }}>
              <CellWithEdit campaign={record} field={BULK_EDIT_FIELDS.NAME} onEditClick={handleEditClick} isFixed>
                <div className='d-flex align-items-center'>
                  <span className='line-clamp-single-line mr-2 font-weight-bold' style={{ maxWidth: 300, cursor: isPermissionViewDetail ? 'pointer' : 'default' }} onClick={() => {
                    if (!isPermissionViewDetail) {
                      addToast(formatMessage({ defaultMessage: "Bạn không có quyền thực hiện chức năng này" }), { appearance: "error" });
                      return;
                    }
                    navigateToDetail(record);
                  }}>{record.name || '--'}</span>
                  {syncStatus?.value == SYNC_STATUS_ERROR && (errorInfo || errorStatus) && (
                    <OverlayTrigger
                      placement="top"
                      overlay={
                        <Tooltip>
                          <div className="text-left">
                            {errorInfo && (
                              <>
                                {formatMessage({ defaultMessage: 'Lỗi đồng bộ thông tin: ' })} {errorInfo}
                                {errorStatus && <br />}
                              </>
                            )}
                            {errorStatus && (
                              <>
                                {formatMessage({ defaultMessage: 'Lỗi đồng bộ trạng thái: ' })} {errorStatus}
                              </>
                            )}
                          </div>
                        </Tooltip>
                      }
                    >
                      <span><ErrorIcon /></span>
                    </OverlayTrigger>)}
                </div>
              </CellWithEdit>
            </div>
          </div>
        );
      }
    };

    // Dynamic columns
    const dynamicColumns = effectiveSelectedFields
      .filter((fieldValue) => fieldMap.has(fieldValue))
      .map((fieldValue) => {
        const fieldConfig = fieldMap.get(fieldValue);
        const isPinnedField =
          viewConfig?.pinned_fields?.includes(fieldValue) &&
          !FIRST_COLUMN_FIELDS?.includes(fieldValue);

        const isMeasureWithTooltip = fieldValue == 'acos' || fieldValue == 'cir';
        let title = fieldConfig.label;

        if (isMeasureWithTooltip) {
          const tooltipText = getMeasureTooltip(fieldValue);
          title = (
            <span style={{ display: 'inline-flex', alignItems: 'center' }}>
              {fieldConfig.label}
              {tooltipText && (
                <OverlayTrigger
                  overlay={
                    <Tooltip
                      style={{
                        maxWidth: "240px",
                        wordWrap: "break-word",
                        whiteSpace: "normal",
                      }}
                    >
                      <span>{tooltipText}</span>
                    </Tooltip>
                  }
                >
                  <span className="ml-1" style={{ cursor: "pointer", position: 'relative', top: '-1px' }}>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="14"
                      height="14"
                      fill="currentColor"
                      className="bi bi-info-circle"
                      viewBox="0 0 16 16"
                    >
                      <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z" />
                      <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533L8.93 6.588zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0z" />
                    </svg>
                  </span>
                </OverlayTrigger>
              )}
            </span>
          );
        }

        if (fieldConfig?.sortable) {
          title = (
            <span
              style={{ cursor: 'pointer', userSelect: 'none', display: 'inline-flex', alignItems: 'center' }}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (onSort) onSort(fieldValue);
              }}
              title={formatMessage({ defaultMessage: 'Sắp xếp' })}
            >
              {title}
              {renderSortIcon(fieldValue)}
            </span>
          );
        }

        const column = {
          title: title,
          dataIndex: fieldValue,
          key: fieldValue,
          align: "center",
          width: fieldConfig.width || 150,
          render: (value, record) => {
            // Special field
            const specialField = SPECIAL_FIELDS[fieldValue];
            if (specialField?.isSpecial) {
              return specialField.render(record);
            }

            // Secondary status
            if (fieldValue == 'secondary_status') {
              if (value == null) return '--';
              const status = SECONDARY_STATUS_MAP.find(item => item.value == value);
              return (
                <span style={{ display: 'inline-flex', alignItems: 'center' }}>
                  <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: status?.color }} />
                  <span style={{ marginLeft: 5 }}>{status?.label || '--'}</span>
                </span>
              );
            }

            // Report fields
            const reportFieldHandlers = {
              cost: () => {
                const cost = record?.sum_ads_report_campaigns_daily?.cost;
                return cost != null ? <span>{renderCurrencyVND(cost)}</span> : '--';
              },
              cost_per_order: () => {
                const cost_per_order = record?.sum_ads_report_campaigns_daily?.cost_per_order;
                return cost_per_order != null ? <span>{renderCurrencyVND(cost_per_order)}</span> : '--';
              },
              roi: () => {
                const roi = record?.sum_ads_report_campaigns_daily?.roi;
                return roi != null ? formatNumberToCurrency(roi) : '--';
              },
              net_cost: () => {
                const net_cost = record?.sum_ads_report_campaigns_daily?.net_cost;
                return net_cost != null ? formatNumberToCurrency(net_cost) : '--';
              },
              gross_revenue: () => {
                const gross_revenue = record?.sum_ads_report_campaigns_daily?.gross_revenue;
                return gross_revenue != null ? <span>{renderCurrencyVND(gross_revenue)}</span> : '--';
              },
              all_shops_gross_revenue: () => {
                const all_shops_gross_revenue = record?.sum_ads_report_campaigns_daily?.all_shops_gross_revenue;
                return all_shops_gross_revenue != null ? formatNumberToCurrency(all_shops_gross_revenue) : '--';
              },
              all_shops_roi: () => {
                const all_shops_roi = record?.sum_ads_report_campaigns_daily?.all_shops_roi;
                return all_shops_roi != null ? formatNumberToCurrency(all_shops_roi) : '--';
              },
              all_shops_orders: () => {
                const all_shops_orders = record?.sum_ads_report_campaigns_daily?.all_shops_orders;
                return all_shops_orders != null ? formatNumberToCurrency(all_shops_orders) : '--';
              },
              all_shops_cost_per_order: () => {
                const all_shops_cost_per_order = record?.sum_ads_report_campaigns_daily?.all_shops_cost_per_order;
                return all_shops_cost_per_order != null ? formatNumberToCurrency(all_shops_cost_per_order) : '--';
              },
              orders: () => {
                const orders = record?.sum_ads_report_campaigns_daily?.orders;
                if (orders == null) return '--';

                return (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                    <span>{orders.toLocaleString()}</span>
                  </div>
                );
              },
              acos: () => {
                const acos = record?.sum_ads_report_campaigns_daily?.acos;
                return acos != null ? renderPercentage(acos) : '--';
              },
              cir: () => {
                const cir = record?.sum_ads_report_campaigns_daily?.cir;
                return cir != null ? renderPercentage(cir) : '--';
              },
              live_views: () => {
                const live_views = record?.sum_ads_report_campaigns_daily?.live_views;
                return live_views != null ? formatNumberToCurrency(live_views) : '--';
              },
              cost_per_live_view: () => {
                const cost_per_live_view = record?.sum_ads_report_campaigns_daily?.cost_per_live_view;
                return cost_per_live_view != null ? formatNumberToCurrency(cost_per_live_view) : '--';
              },
              ten_second_live_views: () => {
                const ten_second_live_views = record?.sum_ads_report_campaigns_daily?.ten_second_live_views;
                return ten_second_live_views != null ? formatNumberToCurrency(ten_second_live_views) : '--';
              },
              cost_per_10_second_live_view: () => {
                const cost_per_10_second_live_view = record?.sum_ads_report_campaigns_daily?.cost_per_10_second_live_view;
                return cost_per_10_second_live_view != null ? formatNumberToCurrency(cost_per_10_second_live_view) : '--';
              },
              live_duration: () => {
                const live_duration = record?.sum_ads_report_campaigns_daily?.live_duration;
                return live_duration != null ? formatNumberToCurrency(live_duration) : '--';
              },
              live_follows: () => {
                const live_follows = record?.sum_ads_report_campaigns_daily?.live_follows;
                return live_follows != null ? formatNumberToCurrency(live_follows) : '--';
              },
              ads_advertiser_name: () => {
                const ads_advertiser_name = record?.adsAdvertiser?.name;
                return ads_advertiser_name != null ? ads_advertiser_name : '--';
              },
            };

            if (reportFieldHandlers[fieldValue]) {
              return reportFieldHandlers[fieldValue]();
            }

            // Editable fields
            if (fieldValue == "budget") {
              const cost = record?.sum_ads_report_campaigns_daily?.cost;
              const showBudgetNearLimitTooltip = shouldShowBudgetNearLimitTooltip({
                isFilterDateRangeToday,
                objective_type,
                cost,
                budget: value,
              });
              return (
                <CellWithEdit
                  campaign={record}
                  field={BULK_EDIT_FIELDS.BUDGET}
                  onEditClick={handleEditClick}
                >
                  <div
                    className="tw-inline-flex tw-items-center tw-justify-center"
                  >
                    {value != null ? (
                      <span>{renderCurrencyVND(value)}</span>
                    ) : (
                      "--"
                    )}
                    {showBudgetNearLimitTooltip && (
                      <OverlayTrigger
                        placement="top"
                        overlay={
                          <Tooltip
                            style={{
                              maxWidth: "280px",
                              wordWrap: "break-word",
                              whiteSpace: "normal",
                            }}
                          >
                            <span>
                              {formatMessage({
                                defaultMessage:
                                  "Chi phí đang dần đạt đến giới hạn ngân sách đã thiết lập và chương trình sẽ tạm dừng khi hết ngân sách. Hãy gia tăng ngân sách nếu bạn muốn tiếp tục chương trình nhé!",
                              })}
                            </span>
                          </Tooltip>
                        }
                      >
                        <span
                          className="ml-2 tw-cursor-pointer tw-relative tw-text-red-500"
                          style={{
                            top: "-1px",
                          }}
                        >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="14"
                          height="14"
                          fill="currentColor"
                          className="bi bi-info-circle"
                          viewBox="0 0 16 16"
                        >
                          <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z" />
                          <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533L8.93 6.588zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0z" />
                        </svg>
                        </span>
                      </OverlayTrigger>
                    )}
                  </div>
                </CellWithEdit>
              );
            }

            if (fieldValue == "roas_value") {
              return (
                <CellWithEdit
                  campaign={record}
                  field={BULK_EDIT_FIELDS.TARGET_ROI}
                  onEditClick={handleEditClick}
                >
                  {value != null ? value : "--"}
                </CellWithEdit>
              );
            }

            // Boolean toggle fields
            if (fieldValue == "t_promotion_day_on") {
              return (
                <CellWithEdit
                  campaign={record}
                  field={BULK_EDIT_FIELDS.PROMOTION_DATE}
                  onEditClick={handleEditClick}
                >
                  {value
                    ? formatMessage({ defaultMessage: "Bật" })
                    : formatMessage({ defaultMessage: "Tắt" })}
                </CellWithEdit>
              );
            }

            if (fieldValue == "t_auto_budget_enabled") {
              return (
                <CellWithEdit
                  campaign={record}
                  field={BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET}
                  onEditClick={handleEditClick}
                >
                  {value
                    ? formatMessage({ defaultMessage: "Bật" })
                    : formatMessage({ defaultMessage: "Tắt" })}
                </CellWithEdit>
              );
            }

            // Other field types
            if (fieldValue == 'updated_at') {
              return value ? dayjs(value).format('DD/MM/YYYY HH:mm') : '--';
            }

            if (fieldValue === 'ref_store_id') {
              // Convert sang string để đảm bảo lookup thành công (Map key có thể là string hoặc number)
              const refStoreId = value ? String(value) : '';
              const store = storeMap.get(refStoreId);
              return (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  {store?.logo_asset_url && (
                    <img
                      src={store.logo_asset_url}
                      alt=""
                      style={{ width: 20, height: 20, objectFit: 'cover' }}
                    />
                  )}
                  <span>{store?.name || '--'}</span>
                </div>
              );
            }

            if (fieldValue === 'sync_status') {
              if (value == null) return '--';
              const syncStatus = SYNC_STATUS_OPTIONS.find(item => item.value == value);
              const errorInfo = record?.last_message_error_info_sync;
              const errorStatus = record?.last_message_error_status_sync;

              if (!syncStatus) return '--';

              const content = <span className="mr-1">{syncStatus.label}</span>;

              return (
                <span
                  style={{ color: syncStatus.color }}
                  className="d-flex align-items-center justify-content-center"
                >
                  {syncStatus?.value == SYNC_STATUS_ERROR && (errorInfo || errorStatus) ? (
                    <OverlayTrigger
                      placement="top"
                      overlay={
                        <Tooltip>
                          <div className="text-left">
                            {errorInfo && (
                              <>
                                {formatMessage({ defaultMessage: 'Lỗi đồng bộ thông tin: ' })} {errorInfo}
                                {errorStatus && <br />}
                              </>
                            )}
                            {errorStatus && (
                              <>
                                {formatMessage({ defaultMessage: 'Lỗi đồng bộ trạng thái: ' })} {errorStatus}
                              </>
                            )}
                          </div>
                        </Tooltip>
                      }
                    >
                      {content}
                    </OverlayTrigger>
                  ) : (
                    content
                  )}
                </span>
              );
            }
            // Default
            return value != null ? value : '--';
          },
        };

        if (isPinnedField) {
          column.fixed = "left";
        }

        return column;
      });

    // Calculate offsets for pinned columns
    let leftOffset = firstColumn.width;
    const pinnedColumns = dynamicColumns.filter((col) => col.fixed == "left");
    const pinnedColumnsWithOffset = pinnedColumns.map((column) => {
      const updatedColumn = {
        ...column,
        fixed: {
          ...(typeof column.fixed == "object" ? column.fixed : {}),
          left: leftOffset,
        },
      };
      leftOffset += column.width || 150;
      return updatedColumn;
    });

    // Regular columns
    const regularColumns = dynamicColumns.filter((col) => !col.fixed);

    // Action column
    const actionColumn = {
      title: formatMessage({ defaultMessage: 'Thao tác' }),
      dataIndex: 'action',
      key: 'action',
      align: 'center',
      fixed: 'right',
      width: 150,
      render: (value, record) => {
        const sync_status = SYNC_STATUS_OPTIONS.find(item => item.value == record?.sync_status);

        return (
          <AuthorizationWrapper keys={['list_campaign_view_marketplace', 'list_campaign_edit', 'list_campaign_reload', 'list_campaign_detaiil']}>
            <div className="tw-flex tw-justify-center tw-items-center">
              <DropdownWrapper
                style={{ width: 'fit-content' }}
                toggleProps={{
                  className: 'tw-w-fit-content',
                }}
                toggle={formatMessage({ defaultMessage: 'Chọn' })}
                variant='default'
                options={[
                  {
                    authKeys: ['list_campaign_detaiil'],
                    label: formatMessage({ defaultMessage: 'Xem thông tin chi tiết' }),
                    onClick: () => {
                      navigateToDetail(record);
                    }
                  },
                  {
                    authKeys: ['list_campaign_edit'],
                    label: formatMessage({ defaultMessage: 'Chỉnh sửa' }),
                    onClick: () => {
                      navigateToEdit(record);
                    }
                  },
                  {
                    authKeys: ['list_campaign_view_marketplace'],
                    label: formatMessage({ defaultMessage: 'Xem chiến dịch trên sàn' }),
                    onClick: () => {
                      navigateToViewOnTiktok(record);
                    }
                  },
                  {
                    authKeys: ['list_campaign_reload'],
                    label: formatMessage({ defaultMessage: 'Tải chiến dịch' }),
                    onClick: () => {
                      handleReloadCampaign(record.id);
                    }
                  },
                  {
                    condition: sync_status?.value == SYNC_STATUS_ERROR,
                    authKeys: ['list_campaign_reload'],
                    label: formatMessage({ defaultMessage: 'Đồng bộ lại' }),
                    onClick: () => {
                      handleRetrySyncCampaign(record.id);
                    }
                  },
                  {
                    condition: !record?.autoConfigRule?.name,
                    authKeys: ['list_campaign_create_rule'],
                    label: formatMessage({ defaultMessage: 'Tạo quy tắc tự động' }),
                    onClick: () => {
                      if (!isPermissionCreateRule) {
                        addToast(formatMessage({ defaultMessage: 'Bạn chưa được cấp quyền xem quy tắc sau tạo, vui lòng liên hệ quản trị viên để được cấp quyền' }), {
                          appearance: 'error',
                        });
                        return;
                      }
                      history.push({
                        pathname: ADS_ROUTES.RULES_CREATE,
                        state: {
                          campaignData: record,
                        }
                      });
                    }
                  },
                  {
                    condition: !!record?.autoConfigRule?.id,
                    authKeys: ['list_rules_action'],
                    label: formatMessage({ defaultMessage: 'Sửa quy tắc' }),
                    onClick: () => {
                      history.push(ADS_ROUTES.RULES_EDIT.replace(':id', record?.autoConfigRule?.id));
                    }
                  },

                  {
                    authKeys: ['list_campaign_change_history'],
                    label: formatMessage({ defaultMessage: 'Xem lịch sử thay đổi' }),
                    onClick: () => {
                      history.push(ADS_ROUTES.HISTORY + '?q=' + record?.ref_id);
                    }
                  },
                 
                ]}
              />
            </div>
          </AuthorizationWrapper>
        )
      }
    };

    return [
      firstColumn,
      ...pinnedColumnsWithOffset,
      ...regularColumns,
      actionColumn,
    ];
  }, [
    isSelectAll,
    ids,
    listAds,
    effectiveSelectedFields,
    viewConfig,
    fieldMap,
    FIRST_COLUMN_FIELDS,
    storeMap,
    formatMessage,
    enableCampaign,
    handleEditClick,
    renderCurrencyVND,
    renderPercentage,
    setIds,
    handleReloadCampaign,
    handleRetrySyncCampaign,
    isPermissionEdit,
    isPermissionViewDetail,
    isPermissionCreateRule,
    addToast,
    history,
    navigateToDetail,
    navigateToEdit,
    navigateToViewOnTiktok,
    onSort,
    renderSortIcon,
    isFilterDateRangeToday,
    objective_type,
  ]);

  return {
    columns,
    enableCampaign,
  };
};