import { useLazyQuery, useQuery } from "@apollo/client";
import clsx from "clsx";
import dayjs from "dayjs";
import React, { useCallback, useMemo, useState } from "react";
import "react-bootstrap-table-next/dist/react-bootstrap-table2.min.css";
import query_getAdsAdvertisers from "../../../../../graphql/query_getAdsAdvertisers";
import LoadingDialog from "../../../ProductsStore/product-new/LoadingDialog";
import { useIntl, FormattedMessage } from "react-intl";
import AuthorizationWrapper from "../../../../../components/AuthorizationWrapper";
import { TooltipWrapper } from "../../../Finance/payment-reconciliation/common/TooltipWrapper";
import ModalAddAds from "./ModalAddAds";
import AdsConfirmUnlinkDialog from "./AdsConfirmUnlinkDialog";
import scAdsAuthorizationUrl from "../../../../../graphql/scAdsAuthorizationUrl";
import query_stores_channel from "../../../../../graphql/query_stores_channel";
import { toAbsoluteUrl } from "../../../../../_metronic/_helpers";
import { Button, DropdownWrapper } from "@/ui/common";
import { TableBasic } from "@/ui/common/TableBasic";
import StatusBadge from "@/ui/common/StatusBadge";

const STATUS = {
    DISCONNECT: "0",
    CONNECTED: "1",
    LOST_CONNECTED: "2",
}

export default function AdsTable() {
    const { formatMessage } = useIntl();
    const [showAdd, setShowAdd] = useState(false);
    const [storeUnlinkCurrent, setStoreUnlinkCurrent] = useState();
    const [authorize, { data: dataAuthozie }] = useLazyQuery(scAdsAuthorizationUrl);

    const { data: dataStore } = useQuery(query_stores_channel, {
      fetchPolicy: "network-only",
      variables: {
        context: "order",
      },
    });

    const { data, loading, refetch, error } = useQuery(query_getAdsAdvertisers, {
        fetchPolicy: "network-only",
    });

    useMemo(() => {
      if (!!dataAuthozie && !!dataAuthozie.scAdsAuthorizationUrl && !!dataAuthozie.scAdsAuthorizationUrl.authorization_url) {
        window.location.replace(dataAuthozie.scAdsAuthorizationUrl.authorization_url);
      }
    }, [dataAuthozie]);

    const statusStore = useCallback((row) => {
        switch (row?.status) {
          case STATUS.CONNECTED:
            return (
              <StatusBadge
                type="success"
                label={formatMessage({ defaultMessage: "Đã kết nối" })}
              />
            );
          case STATUS.LOST_CONNECTED:
            return (
              <div className="d-flex align-items-center">
                <StatusBadge
                  type="warning"
                  label={formatMessage({ defaultMessage: "Mất kết nối" })}
                  className="tw-mr-1"
                />
                <TooltipWrapper note={formatMessage({ defaultMessage: "Gian hàng bị hết hạn uỷ quyền, vui lòng kết nối lại." })}>
                  <img
                    style={{ cursor: "pointer", marginLeft: 4 }}
                    src={toAbsoluteUrl("/media/warningsvg.svg")}
                    alt="warning"
                  />
                </TooltipWrapper>
              </div>
            );
          default:
            return (
              <StatusBadge
                type="error"
                label={formatMessage({ defaultMessage: "Ngắt kết nối" })}
              />
            );
        }
    }, [formatMessage]);

    const formatAuthorizeTime = useCallback((authorization_expired_at) => {
      let view;
    
      if (!authorization_expired_at) {
        view = (
          <div className="d-flex align-items-center">
            <span>
              {formatMessage({ defaultMessage: "Không giới hạn" })}
            </span>
          </div>
        );
      }
    
      if (!!authorization_expired_at) {
        // Always add 7 hours to the provided time
        const expiredAtPlus7h = dayjs(authorization_expired_at).add(7, "hours");
        let [daysStill, hoursStill] = [
          expiredAtPlus7h.diff(dayjs(), 'days'),
          expiredAtPlus7h.diff(dayjs(), 'hours'),
        ];
        const hours = hoursStill - daysStill * 24;
        const textStill = formatMessage(
          { defaultMessage: `còn {time} {date_type}` },
          {
            time: daysStill > 0 ? daysStill : hours <= 0 ? "0" : hours > 10 ? hours : `0${hours}`,
            date_type: daysStill > 0 || hours <= 0 ? "ngày" : "giờ",
          }
        );
    
        view = (
          <div className="d-flex flex-column align-items-start justify-content-center">
            <span>
              {expiredAtPlus7h.format("YYYY-MM-DD HH:mm")}
            </span>
            <span
              className={clsx(daysStill < 8 && "text-danger")}
              style={{ fontSize: "12px", marginTop: "2px" }}
            >
              ({textStill})
            </span>
          </div>
        );
      }
    
      return view;
    }, [formatMessage]);
    

    const actionStore = useCallback((row) => {
        const connectorChannelCode = row?.accountAuthorized?.connector_channel_code;
        return (
          <DropdownWrapper
            toggle={formatMessage({ defaultMessage: "Chọn" })}
            size="small"
            options={[
              {
                label: <FormattedMessage defaultMessage="Kết nối lại" />,
                onClick: () => {
                  authorize({
                    variables: {
                      connector_channel_code: connectorChannelCode || "shopee",
                    },
                  });
                },
                authKeys: ["setting_connect_ads_action"],
              },
              {
                label: <FormattedMessage defaultMessage="Ngắt kết nối" />,
                onClick: () => setStoreUnlinkCurrent(row.id),
                condition: !!row.status,
                authKeys: ["setting_connect_ads_action"],
              },
            ]}
          />
        );
      }, [authorize, formatMessage])

    const nameStore = useCallback((row) => {
        const connectorChannelCode = row?.accountAuthorized?.connector_channel_code;
        let channel = (dataStore?.op_connector_channels || []).find(_channel => _channel.code === connectorChannelCode);
        return (
          <div className="d-flex align-items-center">
            {!!channel && (
              <img
                src={channel.logo_asset_url}
                alt={channel.code}
                className="mr-2"
                style={{ width: 24, height: 24 }}
              />
            )}
            <div>
              <span className={`font-size-h7`}>
                {row.name}
              </span>
              {row.ref_id && (
                <div style={{ fontSize: '12px', color: '#666', marginTop: '2px' }}>
                  ID: {row.ref_id}
                </div>
              )}
            </div>
          </div>
        );
      }, [dataStore])

    const connectedAccount = useCallback((row) => {
        const accountAuth = row?.accountAuthorized;
        if (!accountAuth) return null;
        
        return (
          <div className="d-flex align-items-center">
            <img
              src={toAbsoluteUrl("/media/logo_tiktok_business.png")}
              alt="TikTok Business"
              className="mr-2"
              style={{ width: 52, height: 15 }}
            />
            <div>
              <span className={`font-size-h7`}>
                {accountAuth.name}
              </span>
              {accountAuth.ref_shop_id && (
                <div style={{ fontSize: '12px', color: '#666', marginTop: '2px' }}>
                  ID: {accountAuth.ref_shop_id}
                </div>
              )}
            </div>
          </div>
        );
      }, [])

    const businessCenter = useCallback((row) => {
        if (!row.owner_bc_name) return null;
        return (
          <div>
            <span className={`font-size-h7`}>
              {row.owner_bc_name}
            </span>
            {row.ref_id && (
              <div style={{ fontSize: '12px', color: '#666', marginTop: '2px' }}>
                ID: {row.ref_id}
              </div>
            )}
          </div>
        );
      }, []);

    const columns = useMemo(
      () => [
        {
          title: formatMessage({ defaultMessage: "Tên tài khoản QC" }),
          dataIndex: "name",
          key: "name",
          width: 280,
          render: (_value, record) => nameStore(record),
        },
        {
          title: formatMessage({ defaultMessage: "Trạng thái" }),
          dataIndex: "status",
          key: "status",
          width: 150,
          render: (_value, record) => statusStore(record),
        },
        {
          title: formatMessage({ defaultMessage: "Thời hạn ủy quyền" }),
          dataIndex: "authorization_expired_at",
          key: "authorization_expired_at",
          width: 220,
          render: (_value, record) =>
            formatAuthorizeTime(record?.accountAuthorized?.authorization_expired_at),
        },
        {
          title: formatMessage({ defaultMessage: "Thời gian kết nối" }),
          dataIndex: "last_connected_at",
          key: "last_connected_at",
          width: 200,
          render: (_value, record) =>
            record?.accountAuthorized?.last_connected_at || "-",
        },
        {
          title: formatMessage({ defaultMessage: "Tài khoản kết nối" }),
          dataIndex: "accountAuthorized",
          key: "accountAuthorized",
          width: 290,
          render: (_value, record) => connectedAccount(record),
        },
        {
          title: formatMessage({ defaultMessage: "Trung tâm doanh nghiệp" }),
          dataIndex: "owner_bc_name",
          key: "owner_bc_name",
          width: 250,
          render: (_value, record) => businessCenter(record),
        },
        {
          title: formatMessage({ defaultMessage: "Thao tác" }),
          key: "actions",
          width: 120,
          render: (_value, record) => (
            <div className="d-flex justify-content-start">
              {actionStore(record)}
            </div>
          ),
        },
      ],
      [formatMessage, nameStore, statusStore, formatAuthorizeTime, connectedAccount, businessCenter, actionStore]
    );

    const adsAdvertisers = data?.getAdsAdvertisers;
    const tableData = useMemo(
      () => adsAdvertisers?.filter((ad) => ad?.status !== 0) ?? [],
      [adsAdvertisers]
    );
    return (
        <>
        <LoadingDialog show={loading} />
        {showAdd && (
          <ModalAddAds
            isShow={showAdd}
            onHide={() => {
              setShowAdd(false);
            }}
          />
        )}

        {!!storeUnlinkCurrent && (
          <AdsConfirmUnlinkDialog
            refetch={refetch}
            show={!!storeUnlinkCurrent}
            storeUnlinkCurrent={storeUnlinkCurrent}
            onHide={() => {
              setStoreUnlinkCurrent(null);
            }}
          />
        )}

        <div className="d-flex justify-content-end tw-mb-4">
          <AuthorizationWrapper keys={["setting_connect_ads_action"]}>
            <Button
              variant="primary"
              onClick={() => setShowAdd(true)}
            >
              {formatMessage({ defaultMessage: "Thêm tài khoản" })}
            </Button>
          </AuthorizationWrapper>
        </div>

        <div className="tw-bg-white tw-rounded-lg tw-shadow-sm">
          <TableBasic
            columns={columns}
            data={!loading ? tableData : []}
            loading={loading}
            error={error}
            emptyMessage={formatMessage({ defaultMessage: "Chưa có dữ liệu" })}
            rowKey="id"
            headerSticky
            headerStickyTop={44}
            innerPaddingX={24}
            enableHorizontalScroll
            tableLayout="fixed"
          />
        </div>
        </>
    )
}
