// TableBasic UI – logic giữ nguyên (query, ProductRow, modals)
import { useQuery } from "@apollo/client";
import queryString from "querystring";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Modal } from "react-bootstrap";
import { useIntl } from "react-intl";
import { Link, useLocation } from "react-router-dom";
import { TableBasic, Checkbox } from "@/ui/common";
import { useProductsUIContext } from "../ProductsUIContext";
import ModalCombo from "../products-list/dialog/ModalCombo";
import ModalProductConnect from "../products-list/dialog/ModalProductConnect";
import ModalProductVariantConnect from "../products-list/dialog/ModalProductVariantConnect";
import ModalStockOnHand from "../products-list/dialog/ModalStockOnHand";
import ProductConnectDialog from "../products-list/dialog/ProductConnectDialog";
import ProductConnectVariantDialog from "../products-list/dialog/ProductConnectVariantDialog";
import ProductRow from "./ProductRow";
import { TYPE_COUNT } from "../ProductsUIHelpers";
import query_ScGetSmeProducts1 from "../../../../graphql/query_ScGetSmeProducts1";
import * as uiHelpers from "../ProductsUIHelpers";

export function ProductsTable({
  onConfirmSyncDown,
  onDelete,
  onHide,
  onProductSyncUp,
  onReload,
  onPaginationChange,
  hidePagination,
}) {
  const params = queryString.parse(useLocation().search.slice(1, 100000));
  const [storeDisconnect, setStoreDisconnect] = useState([]);
  const currentChannel = params?.channel || "shopee";
  const { ids, setIds } = useProductsUIContext();
  const [scVariantId, setScVariantId] = useState();
  const [smeBrandId, setSmeBrandId] = useState();
  const [scId, setScId] = useState();
  const [currentSmeProductId, setCurrentSmeProductId] = useState(null);
  const [currentProductId, setCurrentProductId] = useState(null);
  const [currentSmeProductVariantId, setCurrentSmeProductVariantId] = useState(null);
  const [currentProductVariantId, setCurrentProductVariantId] = useState(null);
  const [dataCombo, setDataCombo] = useState(null);
  const [currentVariantInventory, setCurrentVariantInventory] = useState(null);

  const { formatMessage } = useIntl();
  const page = useMemo(() => {
    try {
      const _page = Number(params.page);
      if (!Number.isNaN(_page)) return Math.max(1, _page);
      return 1;
    } catch {
      return 1;
    }
  }, [params.page]);
  const limit = useMemo(() => {
    try {
      const _value = Number(params.limit);
      if (!Number.isNaN(_value)) return Math.max(25, _value);
      return 25;
    } catch {
      return 25;
    }
  }, [params.limit]);
  const orderBy = useMemo(() => {
    if (!params.order) return { column: "created_at", direction: "desc" };
    let _orders = {};
    try {
      params.order.split(";").forEach((element) => {
        const _elementSplit = element.split(":");
        if (_elementSplit.length === 2) {
          if (_elementSplit[1].trim() === "asc" || _elementSplit[1].trim() === "desc") {
            _orders = { column: _elementSplit[0].trim(), direction: _elementSplit[1].trim() };
          }
        }
      });
      return Object.keys(_orders).length === 0 ? null : _orders;
    } catch {
      return null;
    }
  }, [params.order]);
  const store_id = useMemo(() => {
    try {
      const store = params?.store ? parseInt(params.store) : null;
      return store && !Number.isNaN(store) ? store : null;
    } catch {
      return null;
    }
  }, [params.store]);
  const tag_name = useMemo(() => params?.tags || null, [params?.tags]);
  const filter_map_sme = useMemo(() => {
    const v = Number(params?.filter_map_sme);
    return !isNaN(v) ? v : null;
  }, [params?.filter_map_sme]);
  const has_origin_img = useMemo(() => {
    const v = Number(params?.has_origin_img);
    return !isNaN(v) ? v : null;
  }, [params?.has_origin_img]);
  const categoryId = useMemo(() => {
    if (!params?.categoryId) return null;
    return Number(params?.categoryId);
  }, [params?.categoryId]);

  const search_params = useMemo(() => {
    let _ = {};
    if (params?.seo_title || params?.seo_description) {
      _ = {
        seo_title: params?.seo_title?.split(",")?.map(Number),
        seo_description: params?.seo_description?.split(",")?.map(Number),
      };
    }
    if (params.type === uiHelpers.TYPE_COUNT.CAN_TOI_UU_NOI_DUNG) {
      _ = { ..._, seo_need_improved: 1 };
    }
    return _;
  }, [params?.seo_title, params?.seo_description, params?.type]);

  const _t = useMemo(() => params?._t, [params?._t]);

  const whereCondition = useMemo(
    () => {
      setIds([]);
      return {
        q: params?.name || "",
        order_by: orderBy,
        connector_channel_code: currentChannel,
        store_id,
        stock: null,
        status: null,
        sc_category_id: categoryId,
        tag_name,
        filter_map_sme,
        has_origin_img,
        filter_ref_id: 2,
        is_draft: 1,
        search_params: { ...search_params },
        _t,
      };
    },
    [
      params.name,
      orderBy,
      currentChannel,
      _t,
      store_id,
      categoryId,
      tag_name,
      filter_map_sme,
      has_origin_img,
      search_params,
    ]
  );

  const { data, loading } = useQuery(query_ScGetSmeProducts1, {
    variables: { ...whereCondition, per_page: limit, page },
    fetchPolicy: "cache-and-network",
  });

  const products = data?.ScGetSmeProducts?.products ?? [];
  const totalRecord = data?.ScGetSmeProducts?.total || 0;
  const totalPage = Math.ceil(totalRecord / limit);

  const isSelectAll =
    ids.length > 0 &&
    products.length > 0 &&
    ids.filter((x) => products.some((pro) => pro.id === x.id))?.length === products.length;

  const columns = useMemo(() => {
    const base = [
      {
        key: "checkbox",
        title: (
          <Checkbox
            size="checkbox-md"
            isSelected={isSelectAll}
            onChange={() => {
              if (isSelectAll) {
                setIds(ids.filter((x) => !products.some((order) => order.id === x.id)));
              } else {
                const tempArray = [...ids].filter((_pro) => !!_pro && _pro?.status !== 3);
                products.forEach((_pro) => {
                  if (_pro && !ids.some((item) => item.id === _pro.id)) tempArray.push(_pro);
                });
                setIds(tempArray);
              }
            }}
          />
        ),
        width: "40px",
      },
      {
        key: "product",
        title: formatMessage({ defaultMessage: "Sản phẩm" }),
        width: "34%",
      },
    ];
    if (params?.type === TYPE_COUNT.CAN_TOI_UU_NOI_DUNG) {
      base.push(
        { key: "seo_title", title: formatMessage({ defaultMessage: "Tên sản phẩm" }), width: "27%" },
        { key: "seo_desc", title: formatMessage({ defaultMessage: "Mô tả sản phẩm" }), width: "28%" }
      );
    } else {
      base.push(
        { key: "variant", title: formatMessage({ defaultMessage: "Hàng hóa" }), width: "23%" },
        { key: "price", title: formatMessage({ defaultMessage: "Giá niêm yết" }), width: "11%" },
        { key: "stock", title: formatMessage({ defaultMessage: "Tồn kho" }), width: "11%" },
        { key: "time", title: formatMessage({ defaultMessage: "Thời gian" }), width: "13%" }
      );
    }
    base.push({
      key: "actions",
      title: formatMessage({ defaultMessage: "Thao tác" }),
      width: "11%",
      align: "center",
    });
    return base;
  }, [params?.type, formatMessage, isSelectAll, ids, products, setIds]);

  const renderBody = useCallback(
    (list) => (
      <>
        {list.map((_product) => (
          <ProductRow
            key={_product.id}
            product={_product}
            op_connector_channels={data?.op_connector_channels || []}
            sc_stores={data?.sc_stores || []}
            onDelete={onDelete}
            onReload={onReload}
            onHide={onHide}
            onProductSyncUp={onProductSyncUp}
            onConfirmSyncDown={onConfirmSyncDown}
            onShowInventory={(variant) => setCurrentVariantInventory(variant)}
            setStoreDisconnect={setStoreDisconnect}
            onLinkVariant={(id) => {
              setScVariantId(id);
              setSmeBrandId(_product?.store?.sme_brand_id);
            }}
            onLink={(id) => {
              setScId(id);
              setSmeBrandId(_product?.store?.sme_brand_id);
            }}
            onShowProductConnect={(id) => {
              setCurrentSmeProductId(id);
              setCurrentProductId(_product.id);
            }}
            onShowProductVariantConnect={(id, variant_id) => {
              setCurrentSmeProductVariantId(id);
              setCurrentProductVariantId(variant_id);
            }}
          />
        ))}
      </>
    ),
    [
      data?.op_connector_channels,
      data?.sc_stores,
      onDelete,
      onReload,
      onHide,
      onProductSyncUp,
      onConfirmSyncDown,
    ]
  );

  useEffect(() => {
    if (!onPaginationChange) return;
    onPaginationChange({
      page,
      totalPage,
      limit,
      totalRecord,
      count: products.length,
      loading,
    });
  }, [onPaginationChange, page, totalPage, limit, totalRecord, products.length, loading]);

  return (
    <div
      style={{
        boxShadow:
          "inset -1px 0px 0px #D9D9D9, inset 1px 0px 0px #D9D9D9, inset 0px 1px 0px #D9D9D9, inset 0px -1px 0px #D9D9D9",
        minHeight: 300,
        borderBottomLeftRadius: 6,
        borderBottomRightRadius: 6,
        borderTopRightRadius: 6,
      }}
    >
      <TableBasic
        columns={columns}
        data={products}
        renderBody={renderBody}
        loading={loading}
        emptyMessage={formatMessage({ defaultMessage: "Chưa có sản phẩm nào" })}
        headerSticky
        headerStickyTop={180}
        // tableClassName="mb-0 table-vertical-center"
        rowKey="id"
        innerPaddingX={16}
      />

      {!!currentVariantInventory && (
        <ModalStockOnHand
          variables={{ ...whereCondition, per_page: limit, page }}
          variant={currentVariantInventory}
          onHide={() => setCurrentVariantInventory(null)}
        />
      )}

      <Modal
        show={storeDisconnect?.length !== 0}
        aria-labelledby="example-modal-sizes-title-lg"
        centered
        onHide={() => setStoreDisconnect([])}
      >
        <Modal.Body className="overlay overlay-block cursor-default text-center">
          <div className="mb-4">
            {formatMessage({ defaultMessage: "Kết nối đến gian hàng" })}{" "}
            {storeDisconnect?.join(", ")}{" "}
            {formatMessage({
              defaultMessage: "không khả dụng. Vui lòng kết nối lại để thực hiện thao tác này",
            })}
            .
          </div>
          <div className="form-group mb-0">
            <button
              type="button"
              className="btn btn-light btn-elevate mr-3"
              style={{ width: 150 }}
              onClick={() => setStoreDisconnect([])}
            >
              <span className="font-weight-boldest">
                {formatMessage({ defaultMessage: "Bỏ qua" })}
              </span>
            </button>
            <Link
              type="button"
              to="/setting/channels"
              className="btn btn-primary font-weight-bold"
              style={{ width: 150 }}
            >
              <span className="font-weight-boldest">
                {formatMessage({ defaultMessage: "Kết nối lại" })}
              </span>
            </Link>
          </div>
        </Modal.Body>
      </Modal>

      <ProductConnectVariantDialog
        show={!!scVariantId}
        onHide={() => {
          setScVariantId();
          setSmeBrandId();
        }}
        scVariantId={scVariantId}
        sme_brand_id={smeBrandId}
      />
      <ProductConnectDialog
        show={!!scId}
        scId={scId}
        sme_brand_id={smeBrandId}
        onHide={() => {
          setScId();
          setSmeBrandId();
        }}
      />

      <ModalProductConnect
        smeProductId={currentSmeProductId}
        productId={currentProductId}
        onHide={() => {
          setCurrentSmeProductId(null);
          setCurrentProductId(null);
        }}
        setDataCombo={setDataCombo}
      />

      <ModalProductVariantConnect
        smeProductVariantId={currentSmeProductVariantId}
        productVariantId={currentProductVariantId}
        targetConnect="variant"
        onHide={() => {
          setCurrentSmeProductVariantId(null);
          setCurrentProductVariantId(null);
        }}
        setDataCombo={setDataCombo}
      />

      <ModalCombo dataCombo={dataCombo} onHide={() => setDataCombo(null)} />
    </div>
  );
}
