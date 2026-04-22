import React, { memo, useMemo, useState, useEffect } from "react";
import { Card, CardBody } from "../../../../_metronic/_partials/controls";
import ProductsFilter from "./filter/ProductsFilter";
import { ProductsTable } from "./ProductsTable";
import { useProductsUIContext } from "../ProductsUIContext";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import SVG from "react-inlinesvg";
import { Helmet } from 'react-helmet-async';
import Pagination from "@/ui/common/Pagination";
import query_sc_stores_basic from "../../../../graphql/query_sc_stores_basic";
import { useQuery } from "@apollo/client";
import { useIntl } from "react-intl";
import query_scGetWarehouses from "../../../../graphql/query_scGetWarehouses";
export default memo(() => {
  const { setIds } = useProductsUIContext();
  const { formatMessage } = useIntl()
  const [products, setProducts] = useState([])
  useEffect(
    () => {
      return () => {
        setIds([]);
      }
    }, []
  );

  const { data: dataStore, loading: loadingStore } = useQuery(query_sc_stores_basic, {
    fetchPolicy: 'cache-and-network'
  });

  const { data: dataScWareHouse } = useQuery(query_scGetWarehouses, {
    fetchPolicy: 'cache-and-network'
  });

  const defaultWarehouse = useMemo(() => {
    return { value: 0, name: formatMessage({ defaultMessage: "Tất cả" }) }
  }, [])

  const [paginationMeta, setPaginationMeta] = useState(null);

  const sc_stores = useMemo(() => dataStore?.sc_stores?.map(store => {

    const platforms = dataStore?.op_connector_channels?.map(plf => {
      return {
        url: plf.logo_asset_url,
        code: plf.code
      }
    })
    return {
      ...store,
      url: platforms.find(plf => plf.code == store.connector_channel_code)?.url || ''
    }
  })?.filter(e => e), [dataStore])

  return (
    <>
      <Helmet
        titleTemplate={formatMessage({ defaultMessage: "Lịch sử đẩy tồn" }) + "- UpS"}
        defaultTitle={formatMessage({ defaultMessage: "Lịch sử đẩy tồn" }) + "- UpS"}
      >
        <meta name="description" content={formatMessage({ defaultMessage: "Lịch sử đẩy tồn" }) + "- UpS"} />
      </Helmet>

      <Card>
        <CardBody>
          <ProductsFilter
            variant="filterOnly"
            setProducts={setProducts}
            products={products}
            defaultWarehouse={defaultWarehouse}
            dataStore={dataStore}
            loadingStore={loadingStore}
            dataScWareHouse={dataScWareHouse}
          />
        </CardBody>
      </Card>

      <div className="mt-4 tw-bg-white tw-rounded-lg tw-shadow-sm">
        <ProductsFilter
          variant="actionOnly"
          setProducts={setProducts}
          products={products}
          defaultWarehouse={defaultWarehouse}
          dataStore={dataStore}
          loadingStore={loadingStore}
          dataScWareHouse={dataScWareHouse}
        />
        <ProductsTable
          products={products}
          setProducts={setProducts}
          dataScWareHouse={dataScWareHouse}
          defaultWarehouse={defaultWarehouse}
          sc_stores={sc_stores}
          onPaginationChange={setPaginationMeta}
        />
      </div>

      {paginationMeta && !paginationMeta.loading && (
        <div className="tw-mt-4">
          <Pagination
            page={paginationMeta.page}
            totalPage={paginationMeta.totalPage}
            limit={paginationMeta.limit}
            totalRecord={paginationMeta.totalRecord}
            count={paginationMeta.count}
            loading={paginationMeta.loading}
            basePath="/product-stores/list-stock-tracking"
          />
        </div>
      )}

      <div
        id="kt_scrolltop1"
        className="scrolltop"
        style={{ bottom: 80 }}
        onClick={() => {
          window.scrollTo({
            letf: 0,
            top: document.body.scrollHeight,
            behavior: 'smooth'
          });
        }}
      >
        <span className="svg-icon">
          <SVG src={toAbsoluteUrl("/media/svg/icons/Navigation/Down-2.svg")} title={' '}></SVG>
        </span>{" "}
      </div>
    </>
  );
}
)

export const actionKeys = {
  "product_store_stock_view": {
    router: '/product-stores/list-stock-tracking',
    actions: [
      "sc_stores", "op_connector_channels", "smeWarehouse", "scGetJobStockTracking", "ScTags", "scGetWarehouses"
    ],
    name: 'Lịch sử đẩy tồn',
    group_code: 'product_store_stock_tracking',
    group_name: 'Lịch sử đẩy tồn',
    cate_code: 'product_store_service',
    cate_name: 'Quản lý sàn',
  },
  "product_store_stock_delete": {
    router: '',
    actions: [
      "scDeleteJobStockTracking", "scGetJobStockTracking"
    ],
    name: 'Xóa lịch sử',
    group_code: 'product_store_stock_tracking',
    group_name: 'Lịch sử đẩy tồn',
    cate_code: 'product_store_service',
    cate_name: 'Quản lý sàn',
  },
};