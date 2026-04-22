// React bootstrap table next =>
// DOCS: https://react-bootstrap-table.github.io/react-bootstrap-table2/docs/
// STORYBOOK: https://react-bootstrap-table.github.io/react-bootstrap-table2/storybook/index.html
import React, { useMemo, useRef, useState, useCallback, useEffect } from "react";
import ReactDOM from "react-dom";
// import * as uiHelpers from "../ProductsUIHelpers";
import { Checkbox, TableBasic } from "../../../../ui/common";
import Pagination from "../../../../ui/common/Pagination";
import { useQuery } from "@apollo/client";
import ProductRow from './ProductRow'
import { useLocation, useHistory, Link } from "react-router-dom";
import queryString from 'querystring'
import { useProductsUIContext } from "../ProductsUIContext";
import { Modal } from "react-bootstrap";
import ChooseStoreDialog from '../product-new/ChooseStoreDialog'
import query_sc_stores_basic from "../../../../graphql/query_sc_stores_basic";
import _ from 'lodash';
import ModalProductConnect from "./dialog/ModalProductConnect";
import ModalProductConnectVariant from "./dialog/ModalProductConnectVariant";
import ModalCombo from "./dialog/ModalCombo";
import { useIntl } from "react-intl";
import query_userListProduct from "../../../../graphql/query_userListProduct";

export function ProductsTable({ onDelete, onHide, onShow, onCreateMutilTag, nameSearch, paginationPortalId }) {
  const history = useHistory()
  const params = queryString.parse(useLocation().search.slice(1, 100000))
  const { ids, setIds } = useProductsUIContext();
  const [storeDisconnect, setStoreDisconnect] = useState([])
  const [showChooseStore, setShowChooseStore] = useState(false)
  const [idsProductsConnected, setIdsProductsConnected] = useState([]);
  const [smeProductIdSelect, setSmeProductIdSelect] = useState(0);
  const [currentProductVariantLinked, setCurrentProductVariantLinked] = useState(null);
  const [productHasAttribute, setProductHasAttribute] = useState(false);

  const [paginationContainerReady, setPaginationContainerReady] = useState(false);

  const [dataCombo, setDataCombo] = useState(null);
  const { formatMessage } = useIntl()
  const _refProductId = useRef(null)

  const { data: dataStore } = useQuery(query_sc_stores_basic, {
    fetchPolicy: 'cache-and-network'
  })
  // const { data: dataBrand } = useQuery(query_sme_brands, {
  //   fetchPolicy: 'cache-and-network'
  // })

  const [optionsStore] = useMemo(() => {
    let _options = dataStore?.sc_stores
      ?.filter(_store => _store.status == 1// && _store.connector_channel_code != "haravan"
        && _store.connector_channel_code != "tiki")// && _store.connector_channel_code != "upbase")
      ?.map(_store => {
        let _channel = dataStore?.op_connector_channels?.find(_ccc => _ccc.code == _store.connector_channel_code)
        return {
          label: _store.name,
          value: _store.id,
          logo: _channel?.logo_asset_url,
          connector_channel_code: _store.connector_channel_code,
          special_type: _store.special_type,
          enable_multi_warehouse: _store?.enable_multi_warehouse,
          sme_brand_id: _store.sme_brand_id,
          apply_ai: !!_store?.apply_ai //
        }
      }) || [];
    return [_options]
  }, [dataStore])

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

  let tags = useMemo(
    () => {
      try {
        let parseTags = _.filter(
          _.map(params?.tags?.split(','), value => Number(value)),
          value => !!value
        );

        if (parseTags?.length > 0) {
          return {
            tag_ids: parseTags
          }
        } else {
          return {}
        }
      } catch (error) {
        return {}
      }
    }, [params?.tags]
  );

  let has_origin_image = useMemo(
    () => {
      try {
        let has_origin_image = Number(params.has_origin_image || undefined)
        if (!isNaN(has_origin_image)) {
          return {
            has_origin_image: has_origin_image
          }
        } else {
          return {}
        }
      } catch (error) {
        return {}
      }
    }, [params?.has_origin_image]
  );

  let is_combo = useMemo(
    () => {
      try {
        let is_combo = Number(params.is_combo || undefined)
        if (is_combo == 2) {
          return {
            is_expired_date: true
          }
        }
        if (!isNaN(is_combo)) {
          return {
            is_combo: is_combo
          }
        } else {
          return {}
        }
      } catch (error) {
        return {}
      }
    }, [params?.is_combo]
  );

  let brands = useMemo(
    () => {
      try {
        let brands = params?.brands?.split(',')?.map(br => +br)
        if (!brands?.length) {
          return {}
        }
        return {
          sme_brand_id: brands
        }
      } catch (error) {
        return {}
      }
    }, [params?.brands]
  );

  const store_id = useMemo(() => {
    if (!params?.store) {
      return {}
    }
    return {
      store_id: +params?.store
    }
  }, [params?.store])

  const text_search = useMemo(() => {
    if (!nameSearch) {
      return {}
    }
    return {
      text_search: nameSearch
    }
  }, [nameSearch])

  const has_sc_product_linking = useMemo(() => {
    if (!params.has_sc_product_linking) {
      return {}
    }
    return {
      has_sc_product_linking: +params.has_sc_product_linking
    }
  }, [params.has_sc_product_linking])

  let type = useMemo(() => {
    if (!params.type) {
      return {}
    }
    return params.type
  }, [params.type]);


  let userListProductInput = useMemo(
    () => {
      setIds([])
      return {
        ...has_origin_image,
        ...has_sc_product_linking,
        ...is_combo,
        limit,
        offset: (page - 1) * limit,
        ...brands,
        ...store_id,
        // ...has_sc_product_linking,
        ...tags,
        ...text_search,
        ...type
      }
    }, [nameSearch, type, has_origin_image, is_combo, tags, brands, has_sc_product_linking, limit, page, store_id, text_search]
  );

  const { data, loading, error, refetch } = useQuery(query_userListProduct, {
    variables: {
      userListProductInput: userListProductInput
    },
    fetchPolicy: 'cache-and-network'
  });

  const _onCopyToStore = useCallback((_product) => {
    _refProductId.current = _product
    setShowChooseStore(true)
  }, [])

  let totalRecord = data?.userListProduct?.total || 0
  let totalPage = Math.ceil(totalRecord / limit)

  const isSelectAll = ids.length > 0 && ids.filter(x => {
    return data?.userListProduct?.data?.some(pro => pro.id === x.id);
  })?.length == data?.userListProduct?.data?.length;

  const columns = useMemo(() => {
    return [
      {
        key: 'checkbox',
        title: (
          <Checkbox
            size="checkbox-md"
            isSelected={isSelectAll}
            onChange={(e) => {
              if (isSelectAll) {
                setIds(ids.filter(x => {
                  return !data?.userListProduct?.data.some(order => order.id === x.id);
                }))
              } else {
                const tempArray = [...ids].filter(_pro => !!_pro && _pro?.status != 3);
                (data?.userListProduct?.data || []).forEach(_pro => {
                  if (_pro && !ids.some(item => item.id === _pro.id)) {
                    tempArray.push(_pro);
                  }
                })
                setIds(tempArray)
              }
            }}
          />
        ),
        width: 'auto',
      },
      {
        key: 'product',
        title: (
          <div className="tw-text-left tw-w-full tw-flex tw-items-center tw-justify-start">
            {formatMessage({ defaultMessage: 'Sản phẩm' })}
          </div>
        ),
        width: '35%',
      },
      {
        key: 'variant',
        title: (
          <div className="tw-text-left tw-w-full tw-flex tw-items-center tw-justify-start">
            {formatMessage({ defaultMessage: 'Hàng hóa' })}
          </div>
        ),
        width: '25%',
      },
      {
        key: 'updated',
        title: (
          <div className="tw-text-left tw-w-full tw-flex tw-items-center tw-justify-start">
            {formatMessage({ defaultMessage: 'Cập nhật' })}
          </div>
        ),
        width: '20%',
      },
      {
        key: 'actions',
        title: (
          <div className="tw-text-left tw-w-full tw-flex tw-items-center tw-justify-start">
            {formatMessage({ defaultMessage: 'Thao tác' })}
          </div>
        ),
        width: '15%',
      },
    ];
  }, [isSelectAll, ids, data?.userListProduct?.data, formatMessage, setIds]);

  const products = data?.userListProduct?.data ?? [];

  const renderBody = useCallback(
    (productsData) =>
      productsData.map((_product) => (
        <ProductRow
          key={`product-row-${_product.id}`}
          product={_product}
          op_connector_channels={data?.op_connector_channels || []}
          onDelete={onDelete}
          onShowProductConnect={(ids, hasAttribute, sme_product_id) => {
            setIdsProductsConnected(ids)
            setProductHasAttribute(hasAttribute);
            setSmeProductIdSelect(sme_product_id)
          }}
          onShowProductConnectVariant={(variant) => setCurrentProductVariantLinked(variant)}
          onCreateMutilTag={onCreateMutilTag}
          onCopyToStore={_onCopyToStore}
          setDataCombo={setDataCombo}
        />
      )),
    [
      data?.op_connector_channels,
      onDelete,
      onCreateMutilTag,
      _onCopyToStore,
      setIdsProductsConnected,
      setProductHasAttribute,
      setSmeProductIdSelect,
      setCurrentProductVariantLinked,
    ]
  );

  useEffect(() => {
    if (paginationPortalId) setPaginationContainerReady(true);
  }, [paginationPortalId]);

  const paginationProps =
    !error && paginationPortalId
      ? {
        page,
        totalPage,
        limit,
        totalRecord,
        count: products.length,
        loading,
        basePath: '/products/list',
      }
      : null;

  const paginationContainer =
    typeof document !== 'undefined' && paginationPortalId && paginationContainerReady
      ? document.getElementById(paginationPortalId)
      : null;

  const paginationPortal =
    paginationProps && paginationContainer
      ? ReactDOM.createPortal(
        <Pagination {...paginationProps} />,
        paginationContainer
      )
      : null;

  return (
    <div>
      <TableBasic
        tableClassName="products-table-header-left"
        columns={columns}
        data={products}
        renderBody={renderBody}
        loading={loading}
        error={error}
        refetch={refetch}
        headerSticky={true}
        headerStickyTop={115}
        emptyMessage={formatMessage({ defaultMessage: 'Chưa có sản phẩm nào' })}
        pagination={
          !error && !paginationPortalId
            ? {
              page,
              totalPage,
              limit,
              totalRecord,
              count: products.length,
              loading,
              basePath: '/products/list',
            }
            : undefined
        }
      />
      {paginationPortal}

      <ModalProductConnect
        scProductIds={idsProductsConnected}
        hasAttribute={productHasAttribute}
        smeProductIdSelect={smeProductIdSelect}
        onHide={() => setIdsProductsConnected([])}
      />

      <ModalProductConnectVariant
        refetch={refetch}
        variantId={currentProductVariantLinked}
        onHide={() => setCurrentProductVariantLinked(null)}
      />

      <Modal
        show={storeDisconnect?.length != 0}
        aria-labelledby="example-modal-sizes-title-lg"
        centered
        onHide={() => setStoreDisconnect([])}
      >
        <Modal.Body className="overlay overlay-block cursor-default text-center">
          <div className="mb-4" >{formatMessage({ defaultMessage: 'Kết nối đến gian hàng' })} {storeDisconnect?.join(', ')} {formatMessage({ defaultMessage: 'không khả dụng. Vui lòng kết nối lại để thực hiện thao tác này.' })}</div>

          <div className="form-group mb-0">
            <button
              type="button"
              className="btn btn-light btn-elevate mr-3"
              style={{ width: 150 }}
              onClick={() => setStoreDisconnect([])}
            >
              <span className="font-weight-boldest">{formatMessage({ defaultMessage: 'Bỏ qua' })}</span>
            </button>
            <Link
              type="button"
              to='/setting/channels'
              className={`btn btn-primary font-weight-bold`}
              style={{ width: 150 }}
            >
              <span className="font-weight-boldest">{formatMessage({ defaultMessage: 'Kết nối lại' })}</span>
            </Link>
          </div>
        </Modal.Body>
      </Modal >

      <ModalCombo
        dataCombo={dataCombo}
        onHide={() => setDataCombo(null)}
      />

      <ChooseStoreDialog show={showChooseStore}
        onHide={() => setShowChooseStore(false)}
        options={optionsStore.filter(_option => !_refProductId.current?.scProductMapping?.some(_scPro => _scPro.store_id == _option.value && _scPro.connector_channel_code === 'lazada') && _refProductId.current?.sme_brand_id == _option?.sme_brand_id)}
        idProductCreated={'idProductCreated'}
        onChoosed={_channel => {
          history.push({
            pathname: '/product-stores/new',
            state: {
              channel: _channel,
              idProductCreated: _refProductId.current?.id
            }
          })
        }}
      />
    </div>
  );
}
