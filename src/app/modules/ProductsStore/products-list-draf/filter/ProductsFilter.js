import { useQuery } from "@apollo/client";
import _ from "lodash";
import queryString from "querystring";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useIntl } from "react-intl";
import { useHistory, useLocation } from "react-router-dom";
import Select from "react-select";
import AuthorizationWrapper from "../../../../../components/AuthorizationWrapper";
import op_connector_channels from "../../../../../graphql/op_connector_channels";
import query_sc_stores_basic from "../../../../../graphql/query_sc_stores_basic";
import { useProductsUIContext } from "../../ProductsUIContext";
import {
  OPTIONS_AI_SEO_DESCRIPTION,
  OPTIONS_AI_SEO_TITLE,
  OPTIONS_ORIGIN_IMAGE,
  TYPE_COUNT,
} from "../../ProductsUIHelpers";
import ProductCount from "./ProductCount";
import ModalCheckSeo from "../../products-list/filter/ModalCheckSeo";
import query_scStatisticScProducts2 from "../../../../../graphql/query_scStatisticScProducts2";
import AIActions, { getStoresWithoutApplyAi } from "../../products-list/filter/AIActions";
import { Input, ReSelectStandalone, RadioButtonGroup, Button, DropdownWrapper, Tab } from "@/ui/common";


export function ProductsFilter({
  onHide,
  onProductSyncUp,
  onUpdateProduct,
  onToggleDrawer,
  isOpenDrawer = false,
  variant = "full", // 'filterOnly' | 'actionOnly' | 'full'
}) {
  const location = useLocation()
  const history = useHistory()
  const { formatMessage } = useIntl()
  const { data: dataStore, loading } = useQuery(query_sc_stores_basic, {
    fetchPolicy: 'cache-and-network'
  })
  const { data } = useQuery(op_connector_channels, {
    variables: {
      context: 'product'
    },
    fetchPolicy: 'cache-and-network'
  })

  const params = queryString.parse(location.search.slice(1, 100000))

  let currentChannel = params?.channel || 'shopee'
  // Products UI Context
  const { ids, optionsProductTag, setIds } = useProductsUIContext();

  const [showPopupCheckSEO, setShowPopupCheckSEO] = useState(false);
  const [showPopupAIContent, setShowPopupAIContent] = useState(false);
  const [applyAIAlert, setApplyAIAlert] = useState(null);
  const [searchName, setSearchName] = useState(params?.name ?? "");

  useEffect(() => {
    setSearchName(params?.name ?? "");
  }, [params?.name]);

  const batchActionOptions = useMemo(() => {
    const openCheckSeo = () => {
      const stores = getStoresWithoutApplyAi(ids || [], dataStore);
      if (stores.length) {
        setApplyAIAlert({
          stores,
          ids: ids?.filter(_ => !stores?.find(__ => __?.id == _?.store_id)),
          typeAction: "kiem_tra_seo",
        });
        return;
      }
      setShowPopupCheckSEO(true);
    };
    const openAIContent = () => {
      const stores = getStoresWithoutApplyAi(ids || [], dataStore);
      if (stores.length) {
        setApplyAIAlert({
          stores,
          ids: ids?.filter(_ => !stores?.find(__ => __?.id == _?.store_id)),
          typeAction: "ai_toi_uu_noi_dung",
        });
        return;
      }
      setShowPopupAIContent(true);
    };
    return [
      {
        label: formatMessage({ defaultMessage: "Kiểm tra SEO" }),
        onClick: openCheckSeo,
        authKeys: ["product_store_list_draft_action"],
      },
      {
        label: formatMessage({ defaultMessage: "AI tối ưu nội dung" }),
        onClick: openAIContent,
        authKeys: ["product_store_list_draft_action"],
      },
      {
        label: formatMessage({ defaultMessage: "Đăng bán sản phẩm" }),
        onClick: () =>
          onProductSyncUp({
            list_product_id: ids.map((_idsss) => _idsss.id),
          }),
      },
      {
        label: formatMessage({ defaultMessage: "Sửa giá & tồn kho" }),
        onClick: (e) => {
          e?.preventDefault?.();
          onUpdateProduct({
            list_product: ids,
            urlTo: "/product-stores/update-sell-info",
          });
        },
      },
      {
        label: formatMessage({ defaultMessage: "Sửa ảnh sản phẩm" }),
        onClick: (e) => {
          e?.preventDefault?.();
          onUpdateProduct({
            list_product: ids,
            urlTo: "/product-stores/update-images",
          });
        },
      },
      {
        label: formatMessage({ defaultMessage: "Sửa ảnh gốc & tag" }),
        onClick: (e) => {
          e?.preventDefault?.();
          const productHasTemplateImgOrigin = ids.filter((img) =>
            img.productAssets?.some(
              (_asset) => _asset.type === 4 && !!_asset.template_image_url
            )
          );
          onUpdateProduct({
            product_has_template_origin: productHasTemplateImgOrigin?.map(
              (_product) => _product.name
            ),
            list_product: ids,
            urlTo: "/product-stores/update-tag-origin-image-draf",
          });
        },
      },
      {
        label: formatMessage({ defaultMessage: "Xoá sản phẩm" }),
        onClick: () =>
          onHide({
            action_type: 1,
            list_product_id: ids.map((_idsss) => _idsss.id),
          }),
        authKeys: ["product_store_list_draft_action"],
      },
    ];
  }, [
    ids,
    dataStore,
    formatMessage,
    onProductSyncUp,
    onUpdateProduct,
    onHide,
  ]);

  let has_origin_img = useMemo(() => {
    let has_origin_img = Number(params?.has_origin_img);
    if (!isNaN(has_origin_img)) {
      return has_origin_img
    }
    return null
  }, [params?.has_origin_img])

  const [current, options] = useMemo(() => {
    let _options = dataStore?.sc_stores?.filter(_store => !currentChannel || _store.connector_channel_code == currentChannel)
      .map(_store => {
        let _channel = dataStore?.op_connector_channels?.find(_ccc => _ccc.code == _store.connector_channel_code)
        return { label: _store.name, value: _store.id, logo: _channel?.logo_asset_url }
      }) || [];

    let _current = _options.find(_store => _store.value == params?.store)
    return [_current, _options]
  }, [dataStore, params]);

  const filterSelected = useMemo(() => {
    let _prefix = "";

    let parseParamsSeoTitle = params?.seo_title?.split(",") || [];
    let parseParamsSeoDescription = params?.seo_description?.split(",") || [];
    let blockSeoTitle = OPTIONS_AI_SEO_TITLE?.filter((_option) => parseParamsSeoTitle?.some((param) => param == _option?.value));
    let blockSeoDescription = OPTIONS_AI_SEO_DESCRIPTION?.filter((_option) => parseParamsSeoDescription?.some((param) => param == _option?.value));


    return (
      <div className="d-flex flex-wrap" style={{ gap: 10 }}>
        {blockSeoTitle?.length > 0 && (
          <span
            className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
            style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}
          >
            <span>{`${formatMessage({
              defaultMessage: "Tên sản phẩm",
            })}: ${blockSeoTitle?.map(_item => _item?.label)?.join(", ")}`}</span>
            <i
              className="fas fa-times icon-md ml-4"
              style={{ cursor: "pointer" }}
              onClick={() => {
                history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, ["seo_title"]) })}`.replaceAll("%2C", ","));
              }}
            />
          </span>
        )}
        {blockSeoDescription?.length > 0 && (
          <span
            className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
            style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}
          >
            <span>{`${formatMessage({
              defaultMessage: "Mô tả sản phẩm",
            })}: ${blockSeoDescription?.map(_item => _item?.label)?.join(", ")}`}</span>
            <i
              className="fas fa-times icon-md ml-4"
              style={{ cursor: "pointer" }}
              onClick={() => {
                history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, ["seo_description"]) })}`.replaceAll("%2C", ","));
              }}
            />
          </span>
        )}
      </div>
    );
  }, [location?.search]);

  const currentTags = useMemo(
    () => {
      let parseParamsTags = params?.tags?.split(',');
      let _current = optionsProductTag?.filter(
        _option => parseParamsTags?.some(param => param == _option?.label)
      );

      return _current || []
    }, [params, optionsProductTag]
  );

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

  const _t = useMemo(() => { return params?._t }, [params?._t])

  const search_params = useMemo(() => {
    let _ = {}
    if (params?.seo_title || params?.seo_description) {
      let seo_title = params?.seo_title?.split(',')?.map(Number);
      let seo_description = params?.seo_description?.split(',')?.map(Number);
      _ = {
        seo_title: seo_title,
        seo_description: seo_description,
      }
    }
    return _
  }, [params?.seo_title, params?.seo_description]);

  const { data: dataStatis, loading: loadingStatics } = useQuery(query_scStatisticScProducts2, {
    fetchPolicy: 'cache-and-network',
    variables: {
      store_id: store_id,
      // sc_category_id: categoryId,
      q: !!params.name ? params.name : '',
      tag_name: !!params.tags ? params.tags : '',
      // filter_map_sme,
      has_origin_img,
      is_draft: 1,
      _t,
      search_params: { ...search_params },

      // ...prefix_name,
      // ...frame
    }
  });
  const checkedFilterBoxOrders = false;

  // const dataStatis = null;
  // const loadingStatics = false
  const groupStatics = useMemo(() => {
    let need_improve = 0;
    (dataStatis?.scStatisticScProducts || [])
      .filter(
        (_static) =>
          !currentChannel || _static.connector_channel_code == currentChannel
      )
      .forEach((_static) => {
        need_improve += _static?.group?.need_improve;
      });
    return { need_improve };
  }, [dataStatis, currentChannel]);

  const showFilterSection = variant !== "actionOnly";
  const showActionSection = variant !== "filterOnly";

  const originImageValue = useMemo(() => {
    if ("has_origin_img" in params && Number(params?.has_origin_img)) {
      return OPTIONS_ORIGIN_IMAGE.find((_op) => _op.value == params?.has_origin_img) ?? OPTIONS_ORIGIN_IMAGE[0];
    }
    return OPTIONS_ORIGIN_IMAGE[0];
  }, [params?.has_origin_img]);

  const channelRadioOptions = useMemo(() => {
    if (!data?.op_connector_channels) return [];
    return data.op_connector_channels.map((_channel) => ({
      value: _channel.code,
      label: _channel.name,
      icon: _channel.logo_asset_url,
      secondaryLabel: (
        <ProductCount
          whereCondition={{
            connector_channel_code: _channel.code,
            tag_name: !!params.tags ? params.tags : "",
            has_origin_img,
            status: 2,
          }}
        />
      ),
    }));
  }, [data?.op_connector_channels, params.tags, has_origin_img]);

  const handleSearchName = useCallback(
    (nameValue) => {
      history.push(
        `/product-stores/draf?${queryString.stringify({
          ...params,
          page: 1,
          name: nameValue || undefined,
        })}`
      );
    },
    [history, params]
  );

  return (
    <>
      {showFilterSection && (
        <>
          <div className="row tw-mb-4">
            <div
              className="col-3 d-flex align-items-center mr-4 flex-nowrap"
              style={{ zIndex: 99, minWidth: 0 }}
            >
              <span className="tw-text-sm tw-font-medium tw-text-gray-700 tw-mr-2 tw-shrink-0 tw-whitespace-nowrap">
                {formatMessage({ defaultMessage: "Tags" })}
              </span>
              <div className="tw-flex-1 tw-min-w-0">
              <ReSelectStandalone
                placeholder={formatMessage({ defaultMessage: "Nhập tags" })}
                isMulti
                isClearable
                value={currentTags}
                onChange={(values) => {
                  const paramsTag =
                    values?.length > 0
                      ? _.map(values, "label")?.join(",")
                      : undefined;
                  history.push(
                    `/product-stores/draf?${queryString.stringify({
                      ...params,
                      page: 1,
                      tags: paramsTag,
                    })}`
                  );
                }}
                options={optionsProductTag ?? []}
              />
              </div>
            </div>
            <div
              className="col-3 d-flex align-items-center flex-nowrap"
              style={{ zIndex: 99, minWidth: 0 }}
            >
              <span className="tw-text-sm tw-font-medium tw-text-gray-700 tw-mr-2 tw-shrink-0 tw-whitespace-nowrap">
                {formatMessage({ defaultMessage: "Ảnh gốc" })}
              </span>
              <div className="tw-flex-1 tw-min-w-0">
              <ReSelectStandalone
                placeholder={formatMessage({ defaultMessage: "Ảnh gốc" })}
                options={OPTIONS_ORIGIN_IMAGE}
                value={originImageValue}
                onChange={(value) => {
                  let valueChecked = value?.value;
                  if (
                    "has_origin_img" in params &&
                    Number(params?.has_origin_img) === value?.value
                  )
                    valueChecked = undefined;
                  history.push(
                    `/product-stores/draf?${queryString.stringify({
                      ...params,
                      page: 1,
                      has_origin_img: valueChecked,
                    })}`
                  );
                }}
                formatOptionLabel={(option) => (
                  <div>{formatMessage(option.name)}</div>
                )}
              />
              </div>
            </div>
          </div>

          {!!data && channelRadioOptions.length > 0 && (
            <div className="tw-mb-4">
              <RadioButtonGroup
                name="channel"
                options={channelRadioOptions}
                value={currentChannel}
                onChange={(code) => {
                  history.push(
                    `/product-stores/draf?${queryString.stringify(
                      _.omit(
                        {
                          ...params,
                          page: 1,
                          channel: code,
                        },
                        "store"
                      )
                    )}`
                  );
                }}
                direction="row"
                gap="10px"
              />
            </div>
          )}

          <div className="form-group row d-flex align-items-center mb-0">
            <div
              className="col-4"
              style={{ height: "fit-content" }}
            >
              <Input
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                onBlurChange={() => handleSearchName(searchName)}
                onKeyDown={(e) => {
                  if (e.keyCode === 13) handleSearchName(searchName);
                }}
                placeholder={formatMessage({
                  defaultMessage: "Tên sản phẩm/SKU",
                })}
                rightIcon={
                  <i className="flaticon2-search-1 icon-md tw-text-text-secondary" />
                }
              />
            </div>

            <div
              className="col-4 d-flex align-items-center"
              style={{ zIndex: 22 }}
            >
              <ReSelectStandalone
                value={current || null}
                options={options}
                placeholder={formatMessage({
                  defaultMessage: "Chọn gian hàng",
                })}
                isClearable
                isLoading={loading}
                onChange={(value) => {
                  history.push(
                    `/product-stores/draf?${queryString.stringify({
                      ...params,
                      page: 1,
                      store: value?.value || undefined,
                    })}`
                  );
                }}
                formatOptionLabel={(option) => (
                  <div className="d-flex align-items-center">
                    {option?.logo && <img src={option.logo} alt="" style={{ width: 15, height: 15, marginRight: 4 }} />}
                    <span>{option?.label}</span>
                  </div>
                )}
              />
            </div>

            <div
              className="col-4 d-flex align-items-center justify-content-start"
              style={{ zIndex: 22 }}
            >
              <Button
                variant="secondary"
                onClick={onToggleDrawer}
                leftIcon={
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: isOpenDrawer ? '#ff6d49' : '#40464D' }}>
                      <path d="M14 17H5" />
                      <path d="M19 7h-9" />
                      <circle cx="17" cy="17" r="3" />
                      <circle cx="7" cy="7" r="3" />
                  </svg>
              }
              >
                {formatMessage({ defaultMessage: "Lọc nâng cao" })}
              </Button>
            </div>
          </div>
        </>
      )}

      {showActionSection && (
        <>
          <div
            className="d-flex mb-4 w-100 justify-content-between align-items-center"
            // style={{
            //   position: "sticky",
            //   top: 60,
            //   background: "#fff",
            //   zIndex: 2,
            // }}
          >
            <div className="d-flex align-items-center flex-grow-1">
              <AuthorizationWrapper keys={["product_store_list_draft_action"]}>
                <DropdownWrapper
                  toggle={formatMessage({
                    defaultMessage: "Thao tác hàng loạt",
                  })}
                  variant="secondary"
                  options={batchActionOptions}
                  toggleProps={{ disabled: !ids?.length }}
                  showChevron
                />
              </AuthorizationWrapper>
              <span className="tw-ml-4 tw-text-body tw-font-normal" style={{ fontSize: 14 }}>
                <span className="tw-text-body">{formatMessage({ defaultMessage: "Đã chọn" })}: </span>
                <span className={(ids?.length ?? 0) > 0 ? "tw-text-primary" : "tw-text-body"}>
                  {ids?.length ?? 0} {formatMessage({ defaultMessage: "sản phẩm" })}
                </span>
              </span>
            </div>
          </div>
          <AIActions
            modalOnly
            dataStore={dataStore}
            currentChannel={currentChannel}
            ids={ids}
            setIds={setIds}
            keys={["product_store_list_draft_action"]}
            basePath="/product-stores/draf"
            params={params}
            is_sync={0}
            controlledState={{
              showPopupCheckSEO,
              setShowPopupCheckSEO,
              showPopupAIContent,
              setShowPopupAIContent,
              applyAIAlert,
              setApplyAIAlert,
            }}
          />

          {filterSelected}

          <div className="d-flex w-100 tw-pb-4">
            <Tab
              className="tw-w-full"
              tabs={[
                {
                  value: "",
                  label: formatMessage({ defaultMessage: "Tất cả" }),
                  isActive: () => !params.type,
                  onClick: () => {
                    history.push(
                      `/product-stores/draf?${queryString.stringify({
                        ...params,
                        page: 1,
                        type: "",
                      })}`
                    );
                  },
                },
                {
                  value: TYPE_COUNT.CAN_TOI_UU_NOI_DUNG,
                  label: (
                    <>
                      {formatMessage({
                        defaultMessage: "Cần tối ưu nội dung",
                      })}{" "}
                      {!loadingStatics
                        ? `(${groupStatics.need_improve})`
                        : "( -- )"}
                    </>
                  ),
                  isActive: () =>
                    params.type === TYPE_COUNT.CAN_TOI_UU_NOI_DUNG,
                  onClick: () => {
                    if (params.type !== TYPE_COUNT.CAN_TOI_UU_NOI_DUNG) {
                      setIds([]);
                    }
                    history.push(
                      `/product-stores/draf?${queryString.stringify({
                        ...params,
                        page: 1,
                        type: TYPE_COUNT.CAN_TOI_UU_NOI_DUNG,
                      })}`
                    );
                  },
                },
              ]}
            />
          </div>
        </>
      )}
    </>
  );
}
