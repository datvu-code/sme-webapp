import { useQuery } from "@apollo/client";
import queryString from "querystring";
import React, { cloneElement, isValidElement, useMemo, useState } from "react";
import { useIntl } from "react-intl";
import { useHistory, useLocation } from "react-router-dom";
import { Modal } from "react-bootstrap";
import query_scStatisticScProducts from "../../../../graphql/query_scStatisticScProducts";
import { useProductsUIContext } from "../ProductsUIContext";
import { TYPE_COUNT } from "../ProductsUIHelpers";
import { CHANNEL_FACEBOOK } from "../../../../constants";
import ModalListSelectedProductStoreList from "./dialog/ModalListSelectedProductStoreList";
import ModalCheckSeo from "./filter/ModalCheckSeo";
import ModalAIContent from "./filter/ModalAIContent";
import { ProductActionsAndTabs } from "./ProductActionsAndTabs";
import Pagination from "@/ui/common/Pagination";
import useTrackingGA4 from '../../../../hooks/useTrackingGA4';

export function ProductListWithTable({
  dataStore,
  onCreateBatch,
  onCreateFrameImgBatch,
  onRemoveFrameImgBatch,
  onHide,
  onCloneStoreProduct,
  onUpdateProduct,
  onReload,
  children,
}) {
  const { formatMessage } = useIntl();
  const location = useLocation();
  const history = useHistory();
  const { ids, setIds } = useProductsUIContext();
  const { trackClick } = useTrackingGA4('scheduled_frame');

  const [showPopupSelected, setShowPopupSelected] = useState(false);
  const [showPopupCheckSEO, setShowPopupCheckSEO] = useState(false);
  const [showPopupAIContent, setShowPopupAIContent] = useState(false);
  const [applyAIAlert, setApplyAIAlert] = useState(null);
  const [pagination, setPagination] = useState(null);

  const params = queryString.parse(location.search.slice(1, 100000));
  const currentChannel = params?.channel || "shopee";
  const isFacebook = currentChannel == CHANNEL_FACEBOOK;

  const store_id = useMemo(() => {
    try {
      const store = !!params?.store ? parseInt(params?.store, 10) : null;
      if (!store || Number.isNaN(store)) return null;
      return store;
    } catch (error) {
      return null;
    }
  }, [params?.store]);

  const categoryId = useMemo(() => {
    if (!params?.categoryId) return null;
    return Number(params?.categoryId);
  }, [params?.categoryId]);

  const filter_map_sme = useMemo(() => {
    const v = Number(params?.filter_map_sme);
    return !Number.isNaN(v) ? v : null;
  }, [params?.filter_map_sme]);

  const has_origin_img = useMemo(() => {
    const v = Number(params?.has_origin_img);
    return !Number.isNaN(v) ? v : null;
  }, [params?.has_origin_img]);

  const prefix_name = useMemo(() => {
    if (params?.prefix_type) return { prefix_name: params?.prefix_name };
    return {};
  }, [params?.prefix_type, params?.prefix_name]);

  const frame = useMemo(() => {
    const r = {};
    const hasApplyFrame = Number(params?.not_apply_frame);
    if (!Number.isNaN(hasApplyFrame)) r.not_apply_frame = hasApplyFrame;
    if (params?.frame_url) r.frame_url = params?.frame_url;
    return r;
  }, [params?.frame_url, params?.not_apply_frame]);

  const search_params = useMemo(() => {
    if (!params?.seo_title && !params?.seo_description) return {};
    return {
      seo_title: params?.seo_title?.split(",")?.map(Number),
      seo_description: params?.seo_description?.split(",")?.map(Number),
    };
  }, [params?.seo_title, params?.seo_description]);

  const _t = useMemo(() => params?._t, [params?._t]);

  const { data: dataStatis, loading: loadingStatics } = useQuery(query_scStatisticScProducts, {
    fetchPolicy: "cache-and-network",
    variables: {
      store_id,
      sc_category_id: categoryId,
      q: !!params.name ? params.name : "",
      tag_name: !!params.tags ? params.tags : "",
      filter_map_sme,
      has_origin_img,
      is_draft: 2,
      ...prefix_name,
      ...frame,
      search_params: { ...search_params },
      _t,
    },
  });

  const groupStatics = useMemo(() => {
    let inactive = 0, incoming_out_stock = 0, out_stock = 0, active = 0;
    let total_not_syncup = 0, not_map_sme = 0, banned = 0, virtual = 0, need_improve = 0;
    (dataStatis?.scStatisticScProducts || [])
      .filter((_s) => !currentChannel || _s.connector_channel_code == currentChannel)
      .forEach((_static) => {
        inactive += _static.group.inactive;
        incoming_out_stock += _static.group.incoming_out_stock;
        out_stock += _static.group.out_stock;
        active += _static.group.active;
        total_not_syncup += _static.group.total_not_syncup;
        not_map_sme += _static.group.not_map_sme;
        banned += _static.group.banned;
        virtual += _static.group.virtual;
        need_improve += _static.group.need_improve;
      });
    return { active, incoming_out_stock, out_stock, inactive, total_not_syncup, not_map_sme, banned, virtual, need_improve };
  }, [dataStatis, currentChannel]);

  const tabs = useMemo(
    () => [
      {
        value: "ALL",
        label: formatMessage({ defaultMessage: "Tất cả" }),
        isActive: () => !params.type,
        onClick: () => history.push(`/product-stores/list?${queryString.stringify({ ...params, page: 1, type: "" })}`),
      },
      {
        value: TYPE_COUNT.DANG_HOAT_DONG,
        label: `${formatMessage({ defaultMessage: "Đang hoạt động" })} ${!loadingStatics ? `(${groupStatics.active})` : "( -- )"}`,
        isActive: () => params.type == TYPE_COUNT.DANG_HOAT_DONG,
        onClick: () => history.push(`/product-stores/list?${queryString.stringify({ ...params, page: 1, type: TYPE_COUNT.DANG_HOAT_DONG })}`),
      },
      {
        value: TYPE_COUNT.SAP_HET_HANG,
        label: `${formatMessage({ defaultMessage: "Sắp hết hàng" })} ${!loadingStatics ? `(${groupStatics.incoming_out_stock})` : "( -- )"}`,
        isActive: () => params.type == TYPE_COUNT.SAP_HET_HANG,
        onClick: () => history.push(`/product-stores/list?${queryString.stringify({ ...params, page: 1, type: TYPE_COUNT.SAP_HET_HANG })}`),
      },
      {
        value: TYPE_COUNT.HET_HANG,
        label: `${formatMessage({ defaultMessage: "Hết hàng" })} ${!loadingStatics ? `(${groupStatics.out_stock})` : "( -- )"}`,
        isActive: () => params.type == TYPE_COUNT.HET_HANG,
        onClick: () => history.push(`/product-stores/list?${queryString.stringify({ ...params, page: 1, type: TYPE_COUNT.HET_HANG })}`),
      },
      {
        value: TYPE_COUNT.DA_AN,
        label: `${formatMessage({ defaultMessage: "Đã ẩn" })} ${!loadingStatics ? `(${groupStatics.inactive})` : "( -- )"}`,
        isActive: () => params.type == TYPE_COUNT.DA_AN,
        onClick: () => history.push(`/product-stores/list?${queryString.stringify({ ...params, page: 1, type: TYPE_COUNT.DA_AN })}`),
      },
      {
        value: TYPE_COUNT.KHAC,
        label: `${formatMessage({ defaultMessage: "Vi phạm" })} ${!loadingStatics ? `(${groupStatics.banned})` : "( -- )"}`,
        isActive: () => params.type == TYPE_COUNT.KHAC,
        onClick: () => history.push(`/product-stores/list?${queryString.stringify({ ...params, page: 1, type: TYPE_COUNT.KHAC })}`),
      },
      {
        value: TYPE_COUNT.HANG_HOA_AO,
        label: `${formatMessage({ defaultMessage: "Hàng hoá ảo" })} ${!loadingStatics ? `(${groupStatics.virtual})` : "( -- )"}`,
        isActive: () => params.type == TYPE_COUNT.HANG_HOA_AO,
        onClick: () => history.push(`/product-stores/list?${queryString.stringify({ ...params, page: 1, type: TYPE_COUNT.HANG_HOA_AO })}`),
      },
      {
        value: TYPE_COUNT.CAN_TOI_UU_NOI_DUNG,
        label: `${formatMessage({ defaultMessage: "Cần tối ưu nội dung" })} ${!loadingStatics ? `(${groupStatics.need_improve})` : "( -- )"}`,
        isActive: () => params.type == TYPE_COUNT.CAN_TOI_UU_NOI_DUNG,
        onClick: () => {
          if (params.type != TYPE_COUNT.CAN_TOI_UU_NOI_DUNG) setIds([]);
          history.push(`/product-stores/list?${queryString.stringify({ ...params, page: 1, type: TYPE_COUNT.CAN_TOI_UU_NOI_DUNG })}`);
        },
      },
    ],
    [formatMessage, groupStatics, history, loadingStatics, params, setIds]
  );

  const handleAICheckSeo = () => {
    const stores = Array.from(new Set(ids.map((p) => p?.store_id)))
      .map((_) => dataStore?.sc_stores?.find((s) => s?.id == _))
      ?.filter((_) => !_?.apply_ai);
    if (stores.length) {
      setApplyAIAlert({ stores, ids: ids?.filter((_) => !stores?.find((__) => __?.id == _?.store_id)), typeAction: "kiem_tra_seo" });
      return;
    }
    setShowPopupCheckSEO(true);
  };

  const handleAIOptimizeContent = () => {
    const stores = Array.from(new Set(ids.map((p) => p?.store_id)))
      .map((_) => dataStore?.sc_stores?.find((s) => s?.id == _))
      ?.filter((_) => !_?.apply_ai);
    if (stores.length) {
      setApplyAIAlert({ stores, ids: ids?.filter((_) => !stores?.find((__) => __?.id == _?.store_id)), typeAction: "ai_toi_uu_noi_dung" });
      return;
    }
    setShowPopupAIContent(true);
  };

  const bulkActionOptions = useMemo(() => {
    const opts = [];
    opts.push(
      { label: formatMessage({ defaultMessage: "Kiểm tra SEO" }), onClick: handleAICheckSeo, className: "mb-1 d-flex", authKeys: ["product_store_action"] },
      { label: formatMessage({ defaultMessage: "AI tối ưu nội dung" }), onClick: handleAIOptimizeContent, className: "mb-1 d-flex", authKeys: ["product_store_action"] }
    );
    if (params?.type === TYPE_COUNT.HANG_HOA_AO) return opts;
    if (currentChannel === "tiki") {
      opts.push({ label: formatMessage({ defaultMessage: "Tải lại sản phẩm" }), onClick: () => onReload(ids), className: "mb-1 d-flex", authKeys: ["product_store_action"] });
      return opts;
    }
    if (currentChannel !== "tiki") {
      if (!isFacebook) {
        opts.push(
          {
            label: formatMessage({ defaultMessage: "Thêm tiền tố tên & khung ảnh" }),
            onClick: () => {
              trackClick({ action: 'Thêm tiền tố tên & khung ảnh', selected_count: ids?.length ?? 0, entry_point: "bulk_frame_modal" });
              const productNotImgOrigin = ids.filter((img) => !img.productAssets.some((_asset) => _asset.type === 4));
              onCreateFrameImgBatch({ list_product_id: ids.map((_idsss) => _idsss.id), list_product: ids, product_not_img_origin: productNotImgOrigin?.map((_product) => _product.name) });
            },
            className: "mb-1 d-flex",
            authKeys: ["product_store_action"]
          },
          { label: formatMessage({ defaultMessage: "Xoá tiền tố và khung ảnh" }), onClick: () => onRemoveFrameImgBatch({ list_product_id: ids.map((_idsss) => _idsss.id) }), className: "mb-1 d-flex", authKeys: ["product_store_action"] }
        );
      }
      opts.push({ label: formatMessage({ defaultMessage: "Tải lại sản phẩm" }), onClick: () => onReload(ids), className: "mb-1 d-flex", authKeys: ["product_store_action"] });
      if (currentChannel !== "upbase") {
        opts.push(
          { label: formatMessage({ defaultMessage: "Sửa giá & tồn kho" }), onClick: () => onUpdateProduct({ list_product: ids, urlTo: "/product-stores/update-sell-info" }), className: "mb-1 d-flex", authKeys: ["product_store_action"] },
          { label: formatMessage({ defaultMessage: "Sửa giá tối thiểu" }), onClick: () => onUpdateProduct({ list_product: ids, urlTo: "/product-stores/update-min-price" }), className: "mb-1 d-flex", authKeys: ["product_store_action"] },
          { label: formatMessage({ defaultMessage: "Sửa thông tin sản phẩm" }), onClick: () => onUpdateProduct({ list_product: ids, urlTo: "/product-stores/update-images" }), className: "mb-1 d-flex", authKeys: ["product_store_action"] },
          { label: formatMessage({ defaultMessage: "Sửa ảnh gốc & tag" }), onClick: () => { const productHasTemplateImgOrigin = ids.filter((img) => img.productAssets.some((_asset) => _asset.type === 4 && !!_asset.template_image_url)); onUpdateProduct({ product_has_template_origin: productHasTemplateImgOrigin?.map((_product) => _product.name), list_product: ids, urlTo: "/product-stores/update-tag-origin-image" }); }, className: "mb-1 d-flex", authKeys: ["product_store_action"] }
        );
        if (currentChannel !== "haravan") {
          opts.push({ label: formatMessage({ defaultMessage: "Ẩn sản phẩm" }), onClick: () => { const isProductHide = ids.find((_idsss) => _idsss.status == 4); onHide({ action_type: 2, list_product_id: ids.map((_idsss) => _idsss.id), is_product_hide: isProductHide }); }, className: "mb-1 d-flex", authKeys: ["product_store_action"] });
        }
      }
      if (currentChannel !== "upbase") {
        opts.push({ label: formatMessage({ defaultMessage: "Tạo sản phẩm kho từ sản phẩm sàn" }), onClick: () => onCreateBatch({ store_id: ids.length > 0 ? ids[0].store_id : null, products: ids, isPass: ids?.every((ii) => !ii?.sme_product_id) && ids?.every((ii) => ii?.productVariants?.every((_variant) => !_variant?.sme_product_variant_id)) }), className: "mb-1 d-flex", authKeys: ["product_store_create_sme_product"] });
      }
    }
    return opts;
  }, [params?.type, currentChannel, isFacebook, ids, dataStore?.sc_stores, formatMessage, onReload, onCreateFrameImgBatch, onRemoveFrameImgBatch, onUpdateProduct, onHide, onCreateBatch, trackClick]);

  return (
    <>
      <ModalListSelectedProductStoreList show={showPopupSelected} onHide={() => setShowPopupSelected(false)} />
      {!!applyAIAlert && (
        <Modal centered size="lg" show onHide={() => setApplyAIAlert(null)} dialogClassName="w-600px">
          <Modal.Header style={{ background: "#FFF3E0" }}>
            <Modal.Title className="d-flex align-items-center justify-content-between w-100" style={{ color: "#CC8A00" }}>
              <div className="d-flex align-items-center" style={{ fontSize: 16 }}>
                <span className="d-flex"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#CC8A00" viewBox="0 0 16 16"><path d="M8.982 1.566a1.13 1.13 0 0 0-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767zM8 5c.535 0 .954.462.9.995l-.35 3.507a.552.552 0 0 1-1.1 0L7.1 5.995A.905.905 0 0 1 8 5m.002 6a1 1 0 1 1 0 2 1 1 0 0 1 0-2" /></svg></span>
                &nbsp; {formatMessage({ defaultMessage: "Gian hàng không đủ điều kiện" })}
              </div>
              <div className="d-flex cursor-pointer" onClick={() => setApplyAIAlert(null)} role="button" onKeyDown={(e) => e.key === "Enter" && setApplyAIAlert(null)} tabIndex={0}><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#CC8A00" viewBox="0 0 16 16"><path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z" /></svg></div>
            </Modal.Title>
          </Modal.Header>
          <Modal.Body className="pb-0">
            <div style={{ fontSize: "13px" }}>{formatMessage({ defaultMessage: "Các gian hàng sau chưa đăng ký dịch vụ AI tối ưu nội dung, nên sản phẩm thuộc các gian hàng không thể sử dụng tính năng này:" })}</div>
            <div style={{ fontSize: "13px", fontWeight: 600 }}>{applyAIAlert.stores?.map((store) => <strong key={store?.id} className="d-block">•{store?.name}</strong>)}</div>
            <div style={{ fontSize: "16px" }}>{!!applyAIAlert?.ids?.length && formatMessage({ defaultMessage: "Bạn vẫn có thể tiếp tục với các gian hàng đã đủ điều kiện." })}</div>
          </Modal.Body>
          {!!applyAIAlert?.ids?.length ? (
            <Modal.Footer style={{ border: "none", justifyContent: "right" }}>
              <div className="btn border-primary ml-3 text-primary w-100px" onClick={() => setApplyAIAlert(null)}>{formatMessage({ defaultMessage: "Huỷ" })}</div>
              <div className="btn btn-primary ml-3 w-100px" onClick={() => { setIds(applyAIAlert.ids); if (applyAIAlert.typeAction == "ai_toi_uu_noi_dung") setShowPopupAIContent(true); if (applyAIAlert.typeAction == "kiem_tra_seo") setShowPopupCheckSEO(true); setApplyAIAlert(null); }}>{formatMessage({ defaultMessage: "Tiếp tục" })}</div>
            </Modal.Footer>
          ) : (
            <Modal.Footer style={{ border: "none", justifyContent: "right" }}><div className="btn btn-primary w-100px" onClick={() => setApplyAIAlert(null)}>{formatMessage({ defaultMessage: "Đóng" })}</div></Modal.Footer>
          )}
        </Modal>
      )}
      {showPopupCheckSEO && (
        <ModalCheckSeo
          show={showPopupCheckSEO}
          onHide={() => {
            setIds([]);
            history.push(`/product-stores/list?${queryString.stringify({ ...params, page: 1, type: TYPE_COUNT.CAN_TOI_UU_NOI_DUNG, _t: Date.now() })}`);
            setShowPopupCheckSEO(false);
          }}
          ids={ids || []}
        />
      )}
      {showPopupAIContent && (
        <ModalAIContent is_sync={1} show={showPopupAIContent} onHide={() => setShowPopupAIContent(false)} ids={ids || []} dataStore={dataStore} currentChannel={currentChannel} refetchQueries={["ScGetSmeProducts"]} />
      )}
      <div
        className="mt-4 tw-bg-white tw-shadow-sm"
        style={{ borderRadius: 8 }}
      >
        <div
          style={{
            position: "sticky",
            top: 60,
            zIndex: 93,
            background: "#fff",
            borderRadius: "8px 8px 0 0",
            padding: "16px 16px 0 16px",
          }}
        >
          <ProductActionsAndTabs
            tabs={tabs}
            bulkActionOptions={bulkActionOptions}
            currentChannel={currentChannel}
            onCloneStoreProduct={onCloneStoreProduct}
            onShowSelected={() => setShowPopupSelected(true)}
          />
        </div>
        {isValidElement(children)
          ? cloneElement(children, { onPaginationChange: setPagination })
          : children}
      </div>
      {pagination && (
        <div className="tw-mt-4">
          <Pagination
            page={pagination.page}
            totalPage={pagination.totalPage}
            limit={pagination.limit}
            totalRecord={pagination.totalRecord}
            count={pagination.count}
            loading={pagination.loading}
            basePath={pagination.basePath}
            showOptions={pagination.showOptions}
            pageParamName={pagination.pageParamName}
            limitParamName={pagination.limitParamName}
          />
        </div>
      )}
    </>
  );
}
