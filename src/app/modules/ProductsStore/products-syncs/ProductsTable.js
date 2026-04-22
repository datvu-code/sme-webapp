import React, { useCallback, useEffect, useMemo } from "react";
import * as uiHelpers from "../ProductsUIHelpers";
import { Checkbox } from "@/ui/common/Checkbox";
import { useMutation, useQuery } from "@apollo/client";
import query_scGetUpbaseSmeProducts from "../../../../graphql/query_scGetUpbaseSmeProducts";
import ProductRow from "./ProductRow";
import { useLocation } from "react-router-dom";
import queryString from "querystring";
import { useProductsUIContext } from "../ProductsUIContext";
import { useToasts } from "react-toast-notifications";
import mutate_scProductSyncUpOnly from "../../../../graphql/mutate_scProductSyncUpOnly";
import { useIntl } from "react-intl";
import AuthorizationWrapper from "../../../../components/AuthorizationWrapper";
import Button from "@/ui/common/Button";
import Pagination from "@/ui/common/Pagination";
import { TableBasic } from "@/ui/common";

export function ProductsTable({ onDelete, onHide, setStoreDisconnect, onPaginationChange }) {
  const location = useLocation()
  const { formatMessage } = useIntl()
  const params = queryString.parse(useLocation().search.slice(1, 100000))
  const { ids, setIds } = useProductsUIContext();
  const { addToast } = useToasts()
  const [scProductSyncUp] = useMutation(mutate_scProductSyncUpOnly, {
    refetchQueries: ['scGetUpbaseSmeProducts', 'scStatisticUpbaseSmeProducts'],
    onCompleted: (data) => {
      setIds([])
    }
  })
  let page = useMemo(() => {
    try {
      let _page = +params.page
      if (!Number.isNaN(_page)) {
        return _page
      } else {
        return 1
      }
    } catch (error) {
      return 1
    }
  }, [params.page])
  let limit = useMemo(() => {
    try {
      let _value = +params.limit
      if (!Number.isNaN(_value)) {
        return _value
      } else {
        return 25
      }
    } catch (error) {
      return 25
    }
  }, [params.limit])
  let store_id = useMemo(() => {
    try {
      let store = !!params?.store ? parseInt(params?.store) : null
      if (!store || Number.isNaN(store)) {
        return null
      }
      return store
    } catch (error) {
      return null
    }
  }, [params.store])
  let sync_status = useMemo(() => {
    try {
      let _sync_status = !!params?.sync_status ? parseInt(params?.sync_status) : null
      if (!_sync_status || Number.isNaN(_sync_status)) {
        return null
      }
      return _sync_status
    } catch (error) {
      return null
    }
  }, [params.sync_status])


  let whereCondition = useMemo(
    () => {
      return {
        q: params?.name || '',
        store_id: store_id,
        sync_status: sync_status,
      }
    }, [params.name, store_id, sync_status]
  );


  const { data, loading, error, refetch } = useQuery(query_scGetUpbaseSmeProducts, {
    variables: { ...whereCondition, per_page: limit, page: page },
    fetchPolicy: "cache-and-network",
    pollInterval: location.pathname === "/product-stores/syncs" ? 3000 : 0,
  });

  let totalRecord = data?.scGetUpbaseSmeProducts?.total || 0
  let totalPage = Math.ceil(totalRecord / limit)

  const products = data?.scGetUpbaseSmeProducts?.products ?? [];
  const isSelectAll =
    ids.length > 0 &&
    ids.filter((x) => data?.scGetUpbaseSmeProducts?.products?.some((pro) => pro.id === x.id))?.length ===
    data?.scGetUpbaseSmeProducts?.products?.length;

  const columns = useMemo(
    () => [
      {
        key: "checkbox",
        title: (
          <Checkbox
            title=""
            isSelected={isSelectAll}
            onChange={() => {
              if (isSelectAll) {
                setIds(ids.filter((x) => !data?.scGetUpbaseSmeProducts?.products?.find((_pro) => _pro.id === x.id)));
              } else {
                const tempArray = [...ids];
                (data?.scGetUpbaseSmeProducts?.products || []).forEach((_pro) => {
                  if (_pro && !ids.some((item) => item.id === _pro.id)) {
                    const _store = (data?.sc_stores || []).find((_st) => _st.id === _pro.store_id);
                    tempArray.push({
                      id: _pro.id,
                      sme_product_id: _pro.sme_product_id,
                      sync_status: _pro.sync_status,
                      store_status: _store?.status,
                      store_name: _store?.name,
                    });
                  }
                });
                setIds(tempArray);
              }
            }}
          />
        ),
        width: "5%",
      },
      {
        key: "product",
        title: formatMessage({ defaultMessage: "Tên sản phẩm" }),
        width: "35%",
      },
      {
        key: "store",
        title: formatMessage({ defaultMessage: "Gian hàng" }),
        width: "12%",
      },
      {
        key: "time",
        title: formatMessage({ defaultMessage: "Thời gian đồng bộ" }),
        width: "18%",
      },
      {
        key: "status",
        title: formatMessage({ defaultMessage: "Trạng thái" }),
        width: "15%",
      },
      {
        key: "actions",
        title: formatMessage({ defaultMessage: "Thao tác" }),
        width: "15%",
      },
    ],
    [formatMessage, isSelectAll, ids, data?.scGetUpbaseSmeProducts?.products, data?.sc_stores, setIds]
  );

  const renderBody = useCallback(
    (list) =>
      list.map((_product) => (
        <ProductRow
          key={`product-row-${_product.id}`}
          product={_product}
          op_connector_channels={data?.op_connector_channels || []}
          sc_stores={data?.sc_stores || []}
          onDelete={onDelete}
          onHide={onHide}
          setStoreDisconnect={setStoreDisconnect}
        />
      )),
    [data?.op_connector_channels, data?.sc_stores, onDelete, onHide, setStoreDisconnect]
  );

  const paginationProps = !error
    ? {
      page,
      totalPage,
      limit,
      totalRecord,
      count: products.length,
      loading,
      basePath: "/product-stores/syncs",
    }
    : null;

  useEffect(() => {
    if (onPaginationChange) onPaginationChange(paginationProps);
  }, [onPaginationChange, page, totalPage, limit, totalRecord, products.length, loading, error]);

  return (
    <>
      <div>
        <div
          className="d-flex align-items-center tw-gap-2 tw-px-4 tw-pt-4"
          style={{
            position: 'sticky',
            top: 60,
            zIndex: 93,
            background: '#fff',
            borderRadius: '8px 8px 0 0',
            padding: '16px',
          }}
        >
          <AuthorizationWrapper keys={['product_store_sync_up']}>
            <Button
              variant="secondary"
              disabled={!ids?.length}
              className="btn-elevate"
              onClick={async () => {
                if (ids.length === 0) {
                  addToast(formatMessage({ defaultMessage: 'Vui lòng chọn sản phẩm' }), { appearance: 'warning' });
                  return;
                }
                const idsDisconnect = ids.filter((_pro) => _pro.store_status != 1).map((_pro) => _pro.store_name);
                if (idsDisconnect.length > 0) {
                  setStoreDisconnect(idsDisconnect);
                } else {
                  await Promise.all(
                    ids
                      .filter(
                        (_pro) =>
                          _pro.sync_status === uiHelpers.PRODUCT_SYNC_STATUS.SYNC_STATUS_ERROR ||
                          _pro.sync_status === uiHelpers.PRODUCT_SYNC_STATUS.SYNC_STATUS_LOADED ||
                          _pro.sync_status === uiHelpers.PRODUCT_SYNC_STATUS.SYNC_STATUS_OUT_OF_SYNC
                      )
                      .map((_pro) =>
                        scProductSyncUp({
                          variables: { products: [_pro.id] },
                        })
                      )
                  );
                  addToast(formatMessage({ defaultMessage: 'Bắt đầu đồng bộ lên gian gian hàng' }), { appearance: 'success' });
                  setIds([]);
                }
              }}
            >
              {formatMessage({ defaultMessage: 'Đồng bộ' })}
            </Button>
          </AuthorizationWrapper>
          <span className="tw-text-sm tw-text-body tw-font-normal">
            <span className="tw-text-body">{formatMessage({ defaultMessage: "Đã chọn" })}: </span>
            <span className={(ids?.length ?? 0) > 0 ? "tw-text-primary" : "tw-text-body"}>
              {ids?.length ?? 0} {formatMessage({ defaultMessage: "sản phẩm" })}
            </span>
          </span>
        </div>
        <TableBasic
          columns={columns}
          data={products}
          renderBody={renderBody}
          loading={loading}
          error={error}
          refetch={refetch}
          emptyMessage={formatMessage({ defaultMessage: "Chưa có sản phẩm nào" })}
          innerPaddingX={16}
          headerSticky
          headerStickyTop={120}
        />
      </div>
      {!onPaginationChange && paginationProps && (
        <Pagination
          page={paginationProps.page}
          totalPage={paginationProps.totalPage}
          limit={paginationProps.limit}
          totalRecord={paginationProps.totalRecord}
          count={paginationProps.count}
          loading={paginationProps.loading}
          basePath={paginationProps.basePath}
        />
      )}
    </>
  );
}
