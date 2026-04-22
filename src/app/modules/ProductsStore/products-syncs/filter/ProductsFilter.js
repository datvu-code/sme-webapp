import { useQuery } from "@apollo/client";
import queryString from "querystring";
import React, { useEffect, useMemo, useState } from "react";
import { useIntl } from "react-intl";
import { useHistory, useLocation } from "react-router-dom";
import query_scStatisticUpbaseSmeProducts from "../../../../../graphql/query_scStatisticUpbaseSmeProducts";
import query_sc_stores_basic from "../../../../../graphql/query_sc_stores_basic";
import { formatNumberToCurrency } from "../../../../../utils";
import { PRODUCT_SYNC_STATUS } from "../../ProductsUIHelpers";
import { Input, RadioButtonGroup, ReSelectStandalone } from "@/ui/common";

export function ProductsFilter({ onDelete, onHide, setStoreDisconnect }) {
  const location = useLocation();
  const history = useHistory();
  const { formatMessage } = useIntl();
  const params = queryString.parse(location.search.slice(1, 100000));
  const [searchName, setSearchName] = useState(params?.name ?? "");

  let store_id = useMemo(() => {
    try {
      let store = !!params?.store ? parseInt(params?.store, 10) : null;
      if (!store || Number.isNaN(store)) return null;
      return store;
    } catch (error) {
      return null;
    }
  }, [params.store]);

  const { data: dataStore, loading } = useQuery(query_sc_stores_basic, {
    fetchPolicy: "cache-and-network",
  });
  const { data } = useQuery(query_scStatisticUpbaseSmeProducts, {
    variables: {
      q: params?.name || "",
      store_id: store_id,
    },
    fetchPolicy: "cache-and-network",
    pollInterval: location.pathname === "/product-stores/syncs" ? 3000 : 0,
  });

  useEffect(() => {
    setSearchName(params?.name ?? "");
  }, [params?.name]);

  const syncStatusValue = useMemo(() => {
    if (params?.sync_status === undefined || params?.sync_status === "") return null;
    const n = parseInt(params.sync_status, 10);
    return Number.isNaN(n) ? null : n;
  }, [params?.sync_status]);

  const radioOptions = useMemo(() => {
    const stat = data?.scStatisticUpbaseSmeProducts;
    return [
      {
        value: null,
        label: formatMessage({ defaultMessage: "Tất cả" }),
        secondaryLabel: `${formatNumberToCurrency(stat?.total ?? 0)}`,
      },
      {
        value: PRODUCT_SYNC_STATUS.SYNC_STATUS_SYNCING,
        label: formatMessage({ defaultMessage: "Đang đồng bộ" }),
        secondaryLabel: `${formatNumberToCurrency(stat?.total_syncing ?? 0)}`,
      },
      {
        value: PRODUCT_SYNC_STATUS.SYNC_STATUS_ERROR,
        label: formatMessage({ defaultMessage: "Đồng bộ lỗi" }),
        secondaryLabel: `${formatNumberToCurrency(stat?.total_error ?? 0)}`,
      },
      {
        value: PRODUCT_SYNC_STATUS.SYNC_STATUS_SYNCED,
        label: formatMessage({ defaultMessage: "Đã đồng bộ" }),
        secondaryLabel: `${formatNumberToCurrency(stat?.total_synced ?? 0)}`,
      },
    ];
  }, [data?.scStatisticUpbaseSmeProducts, formatMessage]);

  const [storeOptions, currentStore] = useMemo(() => {
    const _options =
      dataStore?.sc_stores
        ?.filter((_store) => !params?.channel || _store?.connector_channel_code === params?.channel)
        ?.map((_store) => {
          const _channel = dataStore?.op_connector_channels?.find((c) => c.code === _store?.connector_channel_code);
          return {
            label: _store?.name,
            value: _store?.id,
            icon: _channel?.logo_asset_url,
          };
        }) ?? [];
    const _current = _options.find((o) => String(o?.value) === String(params?.store)) ?? null;
    return [_options, _current];
  }, [dataStore, params?.channel, params?.store]);

  const applySearch = () => {
    history.push(
      `/product-stores/syncs?${queryString.stringify({
        ...params,
        page: 1,
        name: searchName || undefined,
      })}`
    );
  };

  return (
    <>
      <div className="d-flex align-items-center flex-wrap tw-mb-4">
        <RadioButtonGroup
          name="sync_status"
          options={radioOptions}
          value={syncStatusValue}
          onChange={(value) => {
            history.push(
              `/product-stores/syncs?${queryString.stringify({
                ...params,
                page: 1,
                sync_status: value ?? undefined,
              })}`
            );
          }}
          gap="12px"
        />
      </div>
      <div className="tw-flex tw-w-full tw-gap-4 tw-items-end">
        <div className="tw-w-1/2 tw-min-w-0">
          <Input
            placeholder={formatMessage({ defaultMessage: "Tên sản phẩm/SKU" })}
            value={searchName}
            onChange={(e) => setSearchName(e.target.value ?? "")}
            onBlur={applySearch}
            onKeyDown={(e) => {
              if (e.key === "Enter") applySearch();
            }}
            leftIcon={<i className="flaticon2-search-1 icon-md" />}
          />
        </div>
        <div className="tw-w-1/2 tw-min-w-0 tw-relative" style={{ zIndex: 99 }}>
          <ReSelectStandalone
            options={storeOptions}
            value={currentStore}
            onChange={(option) => {
              history.push(
                `/product-stores/syncs?${queryString.stringify({
                  ...params,
                  page: 1,
                  store: option?.value ?? undefined,
                })}`
              );
            }}
            placeholder={formatMessage({ defaultMessage: "Gian hàng" })}
            isClearable
            isLoading={loading}
            formatOptionLabel={(option) => (
              <div className="d-flex align-items-center">
                {(option?.icon || option?.logo) && (
                  <img src={option?.icon || option?.logo} alt="" style={{ width: 15, height: 15, marginRight: 4 }} />
                )}
                <span>{option?.label}</span>
              </div>
            )}
            className="tw-w-full"
          />
        </div>
      </div>
    </>
  );
}
