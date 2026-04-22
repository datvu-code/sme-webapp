import React, { useMemo, useCallback, useEffect } from "react";
import { useQuery } from "@apollo/client";
import query_ScGetJobStockTracking from '../../../../graphql/query_ScGetJobStockTracking';
import { useLocation, useHistory } from "react-router-dom";
import queryString from 'querystring';
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { STATUS } from "./StockTrackingUIHelpers";
import { useIntl } from "react-intl";
import { Tab, TableBasic, Checkbox } from '../../../../ui/common';
import ProductRow from "./ProductRow";

export function ProductsTable({ products, setProducts, defaultWarehouse, dataScWareHouse, sc_stores, onPaginationChange }) {
  const params = queryString.parse(useLocation().search.slice(1, 100000));
  const history = useHistory();
  const { formatMessage } = useIntl();

  const page = useMemo(() => {
    try {
      const _page = Number(params.page);
      return !Number.isNaN(_page) ? Math.max(1, _page) : 1;
    } catch {
      return 1;
    }
  }, [params.page]);

  const limit = useMemo(() => {
    try {
      const _value = Number(params.limit);
      return !Number.isNaN(_value) ? Math.max(25, _value) : 25;
    } catch {
      return 25;
    }
  }, [params.limit]);

  const store_id = useMemo(() => {
    try {
      const store = params?.store ? parseInt(params.store) : null;
      return (store && !Number.isNaN(store)) ? store : null;
    } catch {
      return null;
    }
  }, [params.store]);

  const status = useMemo(() => (params?.status != null ? Number(params.status) : null), [params?.status]);
  const scWarehouseId = useMemo(
    () => (params?.scWarehouseId != null ? Number(params.scWarehouseId) : (defaultWarehouse?.value ?? 0)),
    [params?.scWarehouseId, defaultWarehouse]
  );
  const time_from = useMemo(() => (params?.gt != null ? Number(params.gt) : null), [params?.gt]);
  const time_to = useMemo(() => (params?.lt != null ? Number(params.lt) : null), [params?.lt]);

  const { data, loading } = useQuery(query_ScGetJobStockTracking, {
    variables: {
      per_page: limit,
      page,
      search: params.search || '',
      store_id,
      synced_status: status,
      time_from,
      time_to,
      ...(!scWarehouseId ? {} : { sc_warehouse_ids: [scWarehouseId] }),
    },
    fetchPolicy: 'cache-and-network',
  });

  const jobStockList = data?.scGetJobStockTracking?.job_stock || [];
  const totalRecord = data?.scGetJobStockTracking?.total || 0;
  const totalPage = Math.ceil(totalRecord / limit);

  const isSelectAll = products?.length > 0
    && products.filter(x => jobStockList.some(job => job?.id === x.id))?.length === jobStockList.length;

  const columns = useMemo(() => [
    {
      title: (
        <div className="d-flex align-items-center">
          <Checkbox
            size="checkbox-md"
            isSelected={isSelectAll}
            onChange={() => {
              if (isSelectAll) {
                setProducts(products.filter(x => !jobStockList.some(job => job.id === x.id)));
              } else {
                const tempArray = [...products];
                jobStockList.forEach(job => {
                  if (job && !products?.some(item => item.id === job.id)) tempArray.push(job);
                });
                setProducts(tempArray);
              }
            }}
          />
          <span className="tw-ml-1">{formatMessage({ defaultMessage: 'Sản phẩm' })}</span>
        </div>
      ),
      key: 'product',
      width: '33%',
    },
    {
      title: (
        <>
          {formatMessage({ defaultMessage: 'Số lượng đẩy tồn' })}
          <OverlayTrigger
            placement="top"
            overlay={
              <Tooltip>
                {formatMessage({ defaultMessage: 'Tồn sẵn sàng bán từ sản phẩm kho đồng bộ lên tồn của sản phẩm trên sàn' })}
              </Tooltip>
            }
          >
            <i role="button" className="fas fa-info-circle ml-2" aria-label="info" />
          </OverlayTrigger>
        </>
      ),
      key: 'stock',
      width: '14%',
    },
    {
      title: formatMessage({ defaultMessage: 'Kho kênh bán' }),
      key: 'warehouse',
      width: '17%',
    },
    {
      title: formatMessage({ defaultMessage: 'Phương thức đẩy' }),
      key: 'sync_type',
      width: '12%',
    },
    {
      title: formatMessage({ defaultMessage: 'Trạng thái' }),
      key: 'synced_status',
      width: '12%',
    },
    {
      title: formatMessage({ defaultMessage: 'Thời gian đẩy tồn' }),
      key: 'synced_at',
      width: '12%',
    },
  ], [
    isSelectAll,
    products,
    jobStockList,
    setProducts,
    formatMessage,
  ]);

  const renderBody = useCallback((data) => (
    <>
      {data.map((record) => (
        <ProductRow
          key={record.id}
          job_stock={record}
          setProducts={setProducts}
          isSelected={products?.some(p => p?.id === record?.id)}
          stores={sc_stores}
          dataScWareHouse={dataScWareHouse}
        />
      ))}
    </>
  ), [setProducts, products, sc_stores, dataScWareHouse]);

  useEffect(() => {
    if (!onPaginationChange) return;

    onPaginationChange({
      page,
      totalPage,
      limit,
      totalRecord,
      count: jobStockList.length,
      loading,
    });
  }, [onPaginationChange, page, totalPage, limit, totalRecord, jobStockList.length, loading]);

  return (
    <div style={{
      boxShadow: "inset -1px 0px 0px #D9D9D9, inset 1px 0px 0px #D9D9D9, inset 0px 1px 0px #D9D9D9, inset 0px -1px 0px #D9D9D9",
      minHeight: 300,
      borderBottomLeftRadius: 6,
      borderBottomRightRadius: 6,
      borderTopRightRadius: 6,
    }}>
      <div className="tw-flex tw-w-full tw-bg-white" style={{ position: 'sticky', top: 50, zIndex: 1 }}>
        <div className="tw-flex-1 tw-p-4">
          <Tab
            tabs={STATUS.map((_tab) => {
              const { title, status } = _tab;
              const currentParamStatus = params?.status === undefined ? '' : params?.status;
              const count = !status
                ? ((data?.scGetJobStockTracking?.total_fail ?? 0) + (data?.scGetJobStockTracking?.total_success ?? 0))
                : (status === '0' ? (data?.scGetJobStockTracking?.total_fail ?? 0) : (data?.scGetJobStockTracking?.total_success ?? 0));
              return {
                label: <>{formatMessage(title)} ({count})</>,
                value: status,
                isActive: () => status === currentParamStatus,
                onClick: () => {
                  setProducts([]);
                  history.push(`/product-stores/list-stock-tracking?${queryString.stringify({ ...params, page: 1, status })}`);
                },
              };
            })}
          />
        </div>
      </div>

      <TableBasic
        columns={columns}
        data={jobStockList}
        renderBody={renderBody}
        loading={loading}
        emptyMessage={formatMessage({ defaultMessage: 'Chưa có lịch sử đẩy tồn' })}
        headerStickyTop={125}
        tableClassName="mb-0"
      />
    </div>
  );
}
