import React, { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ProductsFilter } from "./filter/ProductsFilter";
import ProductStockTable from "./ProductStockTable";
import Tab from "../../../../ui/common/Tab";
import { useHistory, useLocation } from "react-router-dom";
import _, { omit } from "lodash";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import SVG from "react-inlinesvg";
import { Helmet } from 'react-helmet-async';
import { useSubheader } from "../../../../_metronic/layout";
import ModalUpdateStockWarning from "./dialog/ModalUpdateStockWarning";
import ModalUpdatePrice from "./dialog/ModalUpdatePrice";
import { useIntl } from "react-intl";
import queryString from 'querystring'

export default memo(() => {
  const history = useHistory();
  const params = queryString.parse(useLocation().search.slice(1, 100000))
  const [showUpdateStockWarning, setshowUpdateStockWarning] = useState(false)
  const [showUpdatePrice, setshowUpdatePrice] = useState(false)
  const [filterSectionHeight, setFilterSectionHeight] = useState(0)
  const filterSectionRef = useRef(null)

  useEffect(() => {
    const el = filterSectionRef.current
    if (!el) return
    const observer = new ResizeObserver((entries) => {
      const { height } = entries[0]?.contentRect ?? {}
      if (typeof height === "number") setFilterSectionHeight(height)
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const { formatMessage } = useIntl()


  const _hideUpdateStockWarning = useCallback(() => {
    setshowUpdateStockWarning(false)
  }, [])
  const _hideUpdatePrice = useCallback(() => {
    setshowUpdatePrice(false)
  }, [])
  const { setBreadcrumbs } = useSubheader()


  useLayoutEffect(() => {
    setBreadcrumbs([
      {
        title: formatMessage({ defaultMessage: 'Tồn kho' }),
      },
    ])
  }, []);

  return (
    <>
      <Helmet
        titleTemplate={formatMessage({ defaultMessage: "Tồn kho" }) + "- UpS"}
        defaultTitle={formatMessage({ defaultMessage: "Tồn kho" }) + "- UpS"}
      >
        <meta name="description" content={formatMessage({ defaultMessage: "Tồn kho" }) + "- UpS"} />
      </Helmet>
      <div style={{ position: 'relative', zIndex: '10', fontSize: 14, paddingTop: 10, flex: 1 }}>
        <Tab
          tabs={[
            {
              label: formatMessage({ defaultMessage: 'Trạng thái mới' }),
              value: 'new',
              isActive: () => !params.status,
              onClick: () => {
                history.push(`/products/stocks?${queryString.stringify(omit({
                  ...params,
                  page: 1,
                }, ['status', 'products_status', 'type', 'name', 'warehouseid', 'brands']))}`);
              },
            },
            {
              label: formatMessage({ defaultMessage: 'Trạng thái khác' }),
              value: 'defective',
              isActive: () => params.status === 'defective',
              onClick: () => {
                history.push(`/products/stocks?${queryString.stringify(omit({
                  ...params,
                  status: 'defective',
                  page: 1,
                }, ['products_status', 'type', 'name', 'warehouseid', 'brands']))}`);
              },
            },
          ]}
        />
      </div>
      <ProductsFilter />
      <ProductStockTable
        filterSectionRef={filterSectionRef}
        showUpdateStockWarning={setshowUpdateStockWarning}
        showUpdatePrice={setshowUpdatePrice}
        stickyHeaderTop={60 + filterSectionHeight}
      />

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
      <ModalUpdateStockWarning isShow={showUpdateStockWarning} onHide={_hideUpdateStockWarning} />
      <ModalUpdatePrice isShow={showUpdatePrice} onHide={_hideUpdatePrice} />
    </>
  );
})

export const actionKeys = {
  "product_stock_view": {
    router: '/products/stocks',
    actions: [
      "sme_product_status",
      "sme_catalog_product_aggregate",
      "sme_catalog_product_variant_aggregate",
      "sme_catalog_inventory_items",
      "sme_catalog_inventory_items_aggregate",
      "inventorySumValuActual",
      "warehouse_reserve_ticket_items",
      "warehouse_reserve_ticket_items_aggregate",
      'sme_brands',
      'sme_brands_aggregate',
    ],
    name: "Xem danh sách tồn kho",
    group_code: 'product_reserve',
    group_name: 'Tồn kho',
    cate_code: 'product_service',
    cate_name: 'Quản lý kho',
  },
  "product_stock_detail": {
    router: '/products/stocks/detail/:id',
    actions: [
      "sme_catalog_inventories",
      "sc_stores",
      "op_connector_channels",
      "sme_catalog_product_tags",
    ],
    name: "Xem chi tiết sản phẩm phân loại",
    group_code: 'product_reserve',
    group_name: 'Tồn kho',
    cate_code: 'product_service',
    cate_name: 'Quản lý kho',
  },
  "product_stock_update_detail": {
    router: '',
    actions: [
      "inventoryUpdate"
    ],
    name: "Cập nhật chi tiết sản phẩm phân loại",
    group_code: 'product_reserve',
    group_name: 'Tồn kho',
    cate_code: 'product_service',
    cate_name: 'Quản lý kho',
  },
  "product_stock_export": {
    router: '',
    actions: [
      "inventorySumProductExport",
      "sme_product_status",
      "inventoryCreateExportRequest",
      "sme_inventory_export_histories",
      "sc_stores",
      "op_connector_channels",
      "sme_catalog_product_tags"
    ],
    name: "Xuất file tồn kho - Lịch sử xuất file",
    group_code: 'product_reserve',
    group_name: 'Tồn kho',
    cate_code: 'product_service',
    cate_name: 'Quản lý kho',
  },
  "product_stock_warning_update": {
    router: '',
    actions: [
      "update_sme_catalog_product_variant",
      'sme_catalog_inventories',
      'sme_catalog_inventories_aggregate'
    ],
    name: "Cập nhật cảnh báo tồn",
    group_code: 'product_reserve',
    group_name: 'Tồn kho',
    cate_code: 'product_service',
    cate_name: 'Quản lý kho',
  },
  "product_stock_price_update": {
    router: '',
    actions: [
      "update_sme_catalog_product_variant_price",
      "sme_catalog_inventories"
    ],
    name: "Cập nhật giá",
    group_code: 'product_reserve',
    group_name: 'Tồn kho',
    cate_code: 'product_service',
    cate_name: 'Quản lý kho',
  },
  "product_stock_inventory_update": {
    router: '',
    actions: [
      "scUpdateManualProductVariantInventory",
      "sme_catalog_inventory_items"
    ],
    name: "Đẩy tồn",
    group_code: 'product_reserve',
    group_name: 'Tồn kho',
    cate_code: 'product_service',
    cate_name: 'Quản lý kho',
  },
  "product_print_barcode": {
    router: '/products/print-barcode',
    actions: [
      "userGenerateBarcodePrint",
      "userPreviewBarcodePrint", "sme_barcode_print_config",
    ],
    name: "In mã vạch",
    group_code: 'product_reserve',
    group_name: 'Tồn kho',
    cate_code: 'product_service',
    cate_name: 'Quản lý kho',
  },
};
