// rc-table for product list UI (custom body keeps ProductRow + rowSpan logic)
import { useQuery } from "@apollo/client";
import queryString from 'querystring';
import React, { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { Modal } from "react-bootstrap";
import { useIntl } from "react-intl";
import { Link, useLocation } from "react-router-dom";
import { Checkbox } from "../../../../ui/common/Checkbox";
import { TableBasic } from "@/ui/common";
import { useProductsUIContext } from "../ProductsUIContext";
import * as uiHelpers from "../ProductsUIHelpers";
import { queryMktGetCampaignByVariant } from "../ProductsUIHelpers";
import ProductRow from './ProductRow';
import LoadingDialog from "./dialog/LoadingDialog";
import ModalCombo from "./dialog/ModalCombo";
import ModalProductConnect from "./dialog/ModalProductConnect";
import ModalProductVariantConnect from "./dialog/ModalProductVariantConnect";
import ModalStockOnHand from "./dialog/ModalStockOnHand";
import ProductConnectDialog from "./dialog/ProductConnectDialog";
import ProductConnectVariantDialog from "./dialog/ProductConnectVariantDialog";
import query_ScGetSmeProductStoreList from "../../../../graphql/query_ScGetSmeProductStoreList";

export function ProductsTable({
  dataStore,
  isReloadDone,
  onConfirmSyncDown,
  onCreateBatch,
  onDelete,
  onHide,
  onReload,
  setCampaignList,
  setOpenModalCampaign,
  syncImg,
  onPaginationChange,
}) {
  const { formatMessage } = useIntl();
  const params = queryString.parse(useLocation().search.slice(1, 100000))
  const [storeDisconnect, setStoreDisconnect] = useState([])
  let currentChannel = params?.channel || 'shopee'
  const { ids, setIds } = useProductsUIContext();
  const [loadingCheck, setLoadingCheck] = useState(false);
  const [scId, setScId] = useState();
  const [scVariantId, setScVariantId] = useState();
  const [smeBrandId, setSmeBrandId] = useState();
  const [currentProductSync, setCurrentProductSync] = useState({});
  const [currentSmeProductId, setCurrentSmeProductId] = useState(null);
  const [currentProductId, setCurrentProductId] = useState(null);
  const [currentSmeProductVariantId, setCurrentSmeProductVariantId] = useState(null);
  const [currentProductVariantId, setCurrentProductVariantId] = useState(null);
  const [dataCombo, setDataCombo] = useState(null);
  const [campaignVariant, setCampaignVariant] = useState(null);
  const [currentVariantInventory, setCurrentVariantInventory] = useState(null);

  let page = useMemo(() => {
    try {
      let _page = Number(params.page)
      if (!Number.isNaN(_page)) {
        return Math.max(1, _page)
      } else {
        return 1
      }
    } catch (error) {
      return 1
    }
  }, [params.page])
  let limit = useMemo(() => {
    try {
      let _value = Number(params.limit)
      if (!Number.isNaN(_value)) {
        return Math.max(25, _value)
      } else {
        return 25
      }
    } catch (error) {
      return 25
    }
  }, [params.limit]);

  let tag_name = useMemo(
    () => {
      if (!params?.tags) return null;

      return params?.tags;
    }, [params?.tags]
  );

  const prefix_name = useMemo(() => {
    if (params?.prefix_type) {
      return {
        prefix_name: params?.prefix_name
      }
    }
    return {}
  }, [params?.prefix_type, params?.prefix_name]);

  const search_params = useMemo(() => {
    let _ = {};
    if (params?.seo_title || params?.seo_description) {
      let seo_title = params?.seo_title?.split(',')?.map(Number);
      let seo_description = params?.seo_description?.split(',')?.map(Number);
      _ = {
        seo_title: seo_title,
        seo_description: seo_description,
      }
    }
    if (params.type == uiHelpers.TYPE_COUNT.CAN_TOI_UU_NOI_DUNG) {
      _ = { ..._, seo_need_improved: 1 }
    }
    return _
  }, [params?.seo_title, params?.seo_description, params?.type]);

  const frame = useMemo(() => {
    let r = {};
    let hasApplyFrame = Number(params?.not_apply_frame);
    if (!isNaN(hasApplyFrame)) {
      r = { ...r, not_apply_frame: hasApplyFrame }
    }
    if (params?.frame_url) {
      r = { ...r, frame_url: params?.frame_url }
    }
    return r;
  }, [params?.frame_url, params?.not_apply_frame])

  let orderBy = useMemo(() => {
    if (!params.order) {
      return null
    }

    let _orders = {}
    try {
      params.order.split(';').forEach(element => {
        let _elementSplit = element.split(':')
        if (_elementSplit.length == 2) {
          if (_elementSplit[1].trim() == 'asc' || _elementSplit[1].trim() == 'desc') {
            _orders = {
              column: _elementSplit[0].trim(),
              direction: _elementSplit[1].trim()
            }
          }
        }
      });
      if (Object.keys(_orders).length == 0) {
        return null
      }
      return _orders
    } catch (error) {
      return null
    }
  }, [params.order])
  let stock = useMemo(() => {
    if (params.type == uiHelpers.TYPE_COUNT.SAP_HET_HANG) {
      return 1
    }
    if (params.type == uiHelpers.TYPE_COUNT.HET_HANG) {
      return 2
    }
    return null
  }, [params.type])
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
  let status = useMemo(() => {
    if (params.type == uiHelpers.TYPE_COUNT.DANG_HOAT_DONG) {
      return 10
    }
    if (params.type == uiHelpers.TYPE_COUNT.DA_AN) {
      return 0
    }
    if (params.type == uiHelpers.TYPE_COUNT.KHAC) {
      return 4
    }
    return null
  }, [params.type])
  let is_virtual = useMemo(() => {
    if (params.type == uiHelpers.TYPE_COUNT.HANG_HOA_AO) {
      return 1;
    }

    return null;
  }, [params.type]);
  let filter_ref_id = useMemo(() => {
    if (params.type == uiHelpers.TYPE_COUNT.LUU_NHAP) {
      return 2
    }
    return null
  }, [params.type])
  let filter_map_sme = useMemo(() => {
    let filter_map_sme = Number(params?.filter_map_sme);
    if (!isNaN(filter_map_sme)) {
      return filter_map_sme
    }
    return null
  }, [params?.filter_map_sme])

  let has_origin_img = useMemo(() => {
    let has_origin_img = Number(params?.has_origin_img);
    if (!isNaN(has_origin_img)) {
      return has_origin_img
    }
    return null
  }, [params?.has_origin_img])

  let categoryId = useMemo(
    () => {
      if (!params?.categoryId) return null;

      return Number(params?.categoryId);
    }, [params?.categoryId]
  );
  const _t = useMemo(() => { return params?._t }, [params?._t])
  let whereCondition = useMemo(
    () => {
      // setIds([])
      return {
        connector_channel_code: currentChannel,
        filter_map_sme,
        filter_ref_id,
        has_origin_img,
        is_draft: 2,
        is_virtual,
        order_by: orderBy,
        q: !!params.name ? params.name : '',
        sc_category_id: categoryId,
        status: status,
        stock: stock,
        store_id: store_id,
        tag_name,
        ...prefix_name,
        ...frame,
        search_params: { ...search_params },
        _t
      }
    }, [params.name, orderBy, currentChannel, store_id, stock, categoryId, tag_name, filter_map_sme, has_origin_img, status, is_virtual, prefix_name, frame, search_params, _t]
  );

  useEffect(() => {
    setIds([]) // update logic UT01-1803: chỉ reset lại Ids này khi đổi tab, sàn
  }, [currentChannel])

  const { data, loading, error, refetch } = useQuery(query_ScGetSmeProductStoreList, {
    variables: { ...whereCondition, per_page: limit, page: page },
    fetchPolicy: 'network-only',
    onCompleted: async (data) => {
      const allVariants = data?.ScGetSmeProducts?.products?.flatMap(product => product?.productVariants);
      const variantIds = allVariants?.map(variant => variant.id);
      const [variantCampaign] = await Promise.all([queryMktGetCampaignByVariant(variantIds)]);
      setCampaignVariant(variantCampaign)
    }
  });
  let totalRecord = data?.ScGetSmeProducts?.total || 0
  let totalPage = Math.ceil(totalRecord / limit)

  const isSelectAll = ids.length > 0 && ids.filter(x => {
    return data?.ScGetSmeProducts?.products?.some(pro => pro.id === x.id);
  })?.length == data?.ScGetSmeProducts?.products?.length;

  useMemo(
    () => {
      if (!syncImg) {
        refetch();
      }
    }, [syncImg]
  );

  useMemo(() => !!isReloadDone && refetch(), [isReloadDone]);

  const columns = useMemo(() => {
    const baseCols = [];
    if (params?.type !== uiHelpers.TYPE_COUNT.HANG_HOA_AO) {
      baseCols.push({
        key: 'checkbox',
        title: (
          <Checkbox
            isSelected={isSelectAll}
            title=""
            size="checkbox-md"
            onChange={() => {
              if (isSelectAll) {
                setIds(ids.filter(x => !data?.ScGetSmeProducts?.products?.some(order => order.id === x.id)));
              } else {
                const tempArray = [...ids].filter(_pro => !!_pro && _pro?.status != 3);
                (data?.ScGetSmeProducts?.products || []).forEach(_pro => {
                  if (_pro && !ids.some(item => item.id === _pro.id)) tempArray.push(_pro);
                });
                setIds(tempArray);
              }
            }}
          />
        ),
        width: '40px',
      });
    }
    baseCols.push({
      key: 'product',
      title: formatMessage({ defaultMessage: 'Sản phẩm' }),
      width: '34%',
    });
    if (params?.type === uiHelpers.TYPE_COUNT.CAN_TOI_UU_NOI_DUNG) {
      baseCols.push(
        { key: 'seo_title', title: formatMessage({ defaultMessage: 'Tên sản phẩm' }), width: '27%' },
        { key: 'seo_desc', title: formatMessage({ defaultMessage: 'Mô tả sản phẩm' }), width: '28%', }
      );
    } else {
      baseCols.push(
        { key: 'variant', title: formatMessage({ defaultMessage: 'Hàng hóa' }), width: '23%' },
        { key: 'price', title: formatMessage({ defaultMessage: 'Giá niêm yết' }), width: '11%' },
        { key: 'stock', title: formatMessage({ defaultMessage: 'Tồn kho' }), width: '11%' },
        { key: 'time', title: formatMessage({ defaultMessage: 'Thời gian' }), width: '13%' }
      );
    }
    if (params?.type !== uiHelpers.TYPE_COUNT.HANG_HOA_AO) {
      baseCols.push({
        key: 'actions',
        title: formatMessage({ defaultMessage: 'Thao tác' }),
        width: '11%',
        align: 'left',
      });
    }
    return baseCols;
  }, [params?.type, formatMessage, isSelectAll, ids, data?.ScGetSmeProducts?.products, setIds]);

  const products = data?.ScGetSmeProducts?.products ?? [];

  const paginationObject = useMemo(
    () =>
      !error
        ? {
            page,
            totalPage,
            limit,
            totalRecord,
            count: products.length,
            loading,
            basePath: "/product-stores/list",
          }
        : null,
    [error, page, totalPage, limit, totalRecord, products.length, loading]
  );

  useEffect(() => {
    if (typeof onPaginationChange === "function") {
      onPaginationChange(paginationObject);
    }
  }, [onPaginationChange, paginationObject]);

  const renderBody = useCallback(
    (data) =>
      data.map((_product) => (
        <ProductRow
          key={_product.id}
          product={_product}
          dataCampaign={campaignVariant}
          onCreateBatch={onCreateBatch}
          setOpenModalCampaign={setOpenModalCampaign}
          setCampaignList={setCampaignList}
          onShowInventory={(variant) => setCurrentVariantInventory(variant)}
          onLink={(id) => {
            setScId(id);
            setSmeBrandId(_product?.store?.sme_brand_id);
          }}
          onCheckExistSku={setLoadingCheck}
          onLinkVariant={(id) => {
            setScVariantId(id);
            setSmeBrandId(_product?.store?.sme_brand_id);
          }}
          op_connector_channels={dataStore?.op_connector_channels || []}
          sc_stores={dataStore?.sc_stores || []}
          currentProductSync={currentProductSync}
          onSetCurrentProductSync={(productSync) => setCurrentProductSync(productSync)}
          onDelete={onDelete}
          onReload={onReload}
          onHide={onHide}
          onConfirmSyncDown={onConfirmSyncDown}
          onShowProductConnect={(id) => {
            setCurrentSmeProductId(id);
            setCurrentProductId(_product.id);
          }}
          onShowProductVariantConnect={(id, variant_id) => {
            setCurrentSmeProductVariantId(id);
            setCurrentProductVariantId(variant_id);
          }}
          setStoreDisconnect={setStoreDisconnect}
        />
      )),
    [
      campaignVariant,
      onCreateBatch,
      setOpenModalCampaign,
      setCampaignList,
      dataStore?.op_connector_channels,
      dataStore?.sc_stores,
      currentProductSync,
      onDelete,
      onReload,
      onHide,
      onConfirmSyncDown,
      setLoadingCheck,
      setScId,
      setScVariantId,
      setSmeBrandId,
      setCurrentVariantInventory,
      setCurrentSmeProductId,
      setCurrentProductId,
      setCurrentSmeProductVariantId,
      setCurrentProductVariantId,
      setStoreDisconnect,
      setCurrentProductSync,
    ]
  );

  return (
    <Fragment>
      <LoadingDialog show={
        loadingCheck} />
      {!!scId && <ProductConnectDialog
        show={!!scId}
        scId={scId}
        sme_brand_id={smeBrandId}
        onHide={() => {
          setScId()
          setSmeBrandId()
        }}
      />}

      {!!scVariantId && <ProductConnectVariantDialog
        show={!!scVariantId}
        onHide={() => {
          setScVariantId()
          setSmeBrandId()
        }}
        scVariantId={scVariantId}
        sme_brand_id={smeBrandId}
      />}
      <div>
        <TableBasic
          columns={columns}
          data={products}
          renderBody={renderBody}
          loading={loading}
          error={error}
          refetch={refetch}
          emptyMessage={formatMessage({ defaultMessage: "Chưa có sản phẩm nào" })}
          pagination={onPaginationChange ? undefined : paginationObject}
          innerPaddingX={16}
          headerStickyTop={183}
        />

        {!!currentVariantInventory && (
          <ModalStockOnHand
            variables={{ ...whereCondition, per_page: limit, page: page }}
            variant={currentVariantInventory}
            onHide={() => setCurrentVariantInventory(null)}
          />
        )}

        <ModalProductConnect
          smeProductId={currentSmeProductId}
          productId={currentProductId}
          onHide={() => {
            setCurrentSmeProductId(null)
            setCurrentProductId(null)
          }}
          setDataCombo={setDataCombo}
        />

        <ModalCombo
          dataCombo={dataCombo}
          onHide={() => setDataCombo(null)}
        />

        <ModalProductVariantConnect
          smeProductVariantId={currentSmeProductVariantId}
          productVariantId={currentProductVariantId}
          onHide={() => {
            setCurrentSmeProductVariantId(null)
            setCurrentProductVariantId(null)
          }}
          setDataCombo={setDataCombo}
        />

        <Modal
          show={storeDisconnect?.length != 0}
          aria-labelledby="example-modal-sizes-title-lg"
          centered
          onHide={() => setStoreDisconnect([])}
        >
          <Modal.Body className="overlay overlay-block cursor-default text-center">
            <div className="mb-4" >
              {formatMessage({ defaultMessage: `Kết nối đến gian hàng {store} không khả dụng. Vui lòng kết nối lại để thực hiện thao tác này.` }, { store: storeDisconnect?.join(', ') })}
            </div>

            <div className="form-group mb-0">
              <button
                type="button"
                className="btn btn-light btn-elevate mr-3"
                style={{ width: 150 }}
                onClick={() => setStoreDisconnect([])}
              >
                <span className="font-weight-boldest">{formatMessage({ defaultMessage: `Bỏ qua` })}</span>
              </button>
              <Link
                type="button"
                to='/setting/channels'
                className={`btn btn-primary font-weight-bold`}
                style={{ width: 150 }}
              >
                <span className="font-weight-boldest">{formatMessage({ defaultMessage: `Kết nối lại` })}</span>
              </Link>
            </div>
          </Modal.Body>
        </Modal >
      </div>
    </Fragment>
  );
}
