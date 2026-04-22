import { useQuery } from "@apollo/client";
import _ from 'lodash';
import queryString from 'querystring';
import React, { useEffect, useMemo, useState } from "react";
import { useIntl } from "react-intl";
import { useHistory, useLocation } from "react-router-dom";
import { useProductsUIContext } from "../../ProductsUIContext";
import { OPTIONS_AI_SEO_DESCRIPTION, OPTIONS_AI_SEO_TITLE, OPTIONS_ORIGIN_IMAGE } from "../../ProductsUIHelpers";
import ProductCount from "./ProductCount";
import TreePicker from "rsuite/TreePicker";
import query_scListFrameUrlApplying from "../../../../../graphql/query_scListFrameUrlApplying";
import query_sme_catalog_photo_frames from "../../../../../graphql/query_sme_catalog_photo_frames";
import { Button, Input, RadioButtonGroup, ReSelectStandalone } from "@/ui/common";
import Card from "@/ui/common/Card";
import useTrackingGA4 from '../../../../../hooks/useTrackingGA4';

export function ProductsFilter({
  dataStore,
  loadingDataStore,
  onToggleDrawer,
}) {
  const { formatMessage } = useIntl();
  const location = useLocation()
  const history = useHistory()
  const { trackSelectStore } = useTrackingGA4('scheduled_frame');
  const { data: scListFrameUrlApplying, loading: loadingListFrameURL } = useQuery(query_scListFrameUrlApplying);
  const { data: dataCatalogPhotorFrame, loading: loadingPhotoFrame } = useQuery(query_sme_catalog_photo_frames, {
    variables: {
      where: {
        sme_id: { _neq: 0 },
      },
    },
    fetchPolicy: 'cache-and-network'
  });

  const dataListFrameImg = useMemo(() => {
    let arr = dataCatalogPhotorFrame?.sme_catalog_photo_frames?.filter((item) => {
      let check = scListFrameUrlApplying?.scListFrameUrlApplying?.list_frame_url?.includes(item?.asset_url)
      return check
    })?.sort((a, b) => {
      return b?.created_at?.localeCompare(a?.created_at);
    })
    return arr;
  }, [scListFrameUrlApplying, dataCatalogPhotorFrame])

  const params = queryString.parse(location.search.slice(1, 100000))
  const [searchName, setSearchName] = useState(params.name || "")

  let currentChannel = params?.channel || 'shopee';
  const OPTIONS_CONNECTED = [
    { value: 1, label: formatMessage({ defaultMessage: 'Đã liên kết' }) },
    { value: 0, label: formatMessage({ defaultMessage: 'Chưa liên kết' }) }
  ];

  // Products UI Context
  const { optionsProductTag } = useProductsUIContext();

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

  const currentTags = useMemo(
    () => {
      let parseParamsTags = params?.tags?.split(',');
      let _current = optionsProductTag?.filter(
        _option => parseParamsTags?.some(param => param == _option?.label)
      );

      return _current || []
    }, [params, optionsProductTag]
  );

  const optionsFilterImgFrame = useMemo(() => {
    return [
      { value: 1, label: formatMessage({ defaultMessage: 'Sản phẩm chưa áp dụng khung' }), children: [], isParent: true },
      {
        value: 2,
        label: formatMessage({ defaultMessage: 'Sản phẩm đã áp dụng khung' }),
        isParent: true,
        children: dataListFrameImg?.map(item => ({
          value: item?.asset_url,
          label: item?.name,
          parent_value: 2
        }))
      },
    ]
  }, [dataListFrameImg]);

  const currentFrameImg = useMemo(() => {
    if (params?.not_apply_frame == 1) return 1;
    if (!!params?.frame_url) return params?.frame_url;
    if (params?.not_apply_frame == 4) return 2;
    return null
  }, [params?.not_apply_frame, params?.frame_url]);

  const checkedFilterBoxOrders = false;

  let categoryId = useMemo(
    () => {
      if (!params?.categoryId) return null;

      return Number(params?.categoryId);
    }, [params?.categoryId]
  );

  let filter_map_sme = useMemo(() => {
    let filter_map_sme = Number(params?.filter_map_sme);
    if (!isNaN(filter_map_sme)) {
      return filter_map_sme
    }
    return null
  }, [params?.filter_map_sme]);

  let has_origin_img = useMemo(() => {
    let has_origin_img = Number(params?.has_origin_img);
    if (!isNaN(has_origin_img)) {
      return has_origin_img
    }
    return null
  }, [params?.has_origin_img])

  const prefix_name = useMemo(() => {
    if (params?.prefix_type) {
      return {
        prefix_name: params?.prefix_name
      }
    }
    return {}
  }, [params?.prefix_type, params?.prefix_name]);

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

  const channelOptions = useMemo(() => {
    const channels = dataStore?.op_connector_channels || [];
    return channels.map(_channel => ({
      value: _channel.code,
      label: _channel.name,
      icon: _channel.logo_asset_url,
      secondaryLabel: (
        <ProductCount
          whereCondition={{
            connector_channel_code: _channel.code,
            tag_name: !!params?.tags ? params.tags : '',
            ...prefix_name,
            has_origin_img,
            is_draft: 2,
            ...frame
          }}
        />
      )
    }));
  }, [dataStore?.op_connector_channels, params?.tags, prefix_name, has_origin_img, frame]);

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
    const { has_origin_img, prefix_type, prefix_name } = params;
    let has_origin_img_value = OPTIONS_ORIGIN_IMAGE.find(_ => _.value == Number(has_origin_img));

    let _prefix = "";
    if (prefix_type == 1) {
      _prefix = "Sản phẩm chưa có tiền tố tên"
    }
    else if (prefix_type == 2) {
      _prefix = prefix_name // giá trị trường này lấy từ api => đã được convert theo language ?
    }
    let parseParamsSeoTitle = params?.seo_title?.split(",") || [];
    let parseParamsSeoDescription = params?.seo_description?.split(",") || [];
    let blockSeoTitle = OPTIONS_AI_SEO_TITLE?.filter((_option) => parseParamsSeoTitle?.some((param) => param == _option?.value));
    let blockSeoDescription = OPTIONS_AI_SEO_DESCRIPTION?.filter((_option) => parseParamsSeoDescription?.some((param) => param == _option?.value));


    return (
      <div className="d-flex flex-wrap" style={{ gap: 10 }}>
        {!!has_origin_img_value && (
          <span
            className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
            style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}>
            <span>{`${formatMessage({ defaultMessage: "Ảnh gốc" })}: ${formatMessage(has_origin_img_value.name)}`}</span>
            <i className="fas fa-times icon-md ml-4" style={{ cursor: "pointer" }}
              onClick={() => {
                history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "has_origin_img"), })}`.replaceAll("%2C", ","));
              }}
            />
          </span>
        )}
        {!!_prefix && (
          <span
            className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
            style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}
          >
            <span>{`${formatMessage({
              defaultMessage: "Tiền tố tên",
            })}: ${_prefix}`}</span>
            <i
              className="fas fa-times icon-md ml-4"
              style={{ cursor: "pointer" }}
              onClick={() => {
                history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, ["prefix_name", "prefix_type"]) })}`.replaceAll("%2C", ","));
              }}
            />
          </span>
        )}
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

  useEffect(() => {
    setSearchName(params.name || "");
  }, [params.name]);

  useEffect(() => {
    const style = document.createElement('style');
    style.type = 'text/css';
    style.innerHTML = '.rs-picker-popup { z-index: 96 !important; }';
    document.head.appendChild(style);
    return () => {
      style.remove()
    }
  }, [])

  return (
    <>
      <Card className="tw-mb-0">
        <div>
        {!!dataStore?.op_connector_channels && (
          <div className="d-flex align-items-center flex-wrap" style={{ marginBottom: 16 }}>
            <span className="tw-mr-3 tw-text-sm tw-font-medium tw-text-gray-700">
              {formatMessage({ defaultMessage: "Loại sàn" })}
            </span>
            <RadioButtonGroup
              name="channel"
              options={channelOptions}
              value={currentChannel}
              onChange={(channelCode) => {
                history.push(`/product-stores/list?${queryString.stringify(_.omit({
                  ...params,
                  page: 1,
                  channel: channelCode,
                }, 'store'))}`)
              }}
              gap="12px"
            />
          </div>
        )}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, alignItems: 'center' }}>
            <div className="d-flex align-items-center tw-min-w-0" style={{ zIndex: 95 }}>
              <ReSelectStandalone
                value={currentTags}
                onChange={(values) => {
                  const paramsTag = values?.length > 0
                    ? _.map(values, 'label')?.join(',')
                    : undefined;
                  history.push(`/product-stores/list?${queryString.stringify({
                    ...params,
                    page: 1,
                    tags: paramsTag
                  })}`)
                }}
                options={optionsProductTag}
                isMulti
                isClearable
                placeholder={formatMessage({ defaultMessage: "Nhập tags" })}
                className="tw-w-full"
              />
            </div>
            <div className="d-flex align-items-center tw-min-w-0" style={{ zIndex: 95 }}>
              <ReSelectStandalone
                value={
                  params?.filter_map_sme !== undefined && params?.filter_map_sme !== ''
                    ? _.find(OPTIONS_CONNECTED, option => String(params?.filter_map_sme) === String(option.value)) ?? null
                    : null
                }
                onChange={(value) => {
                  const nextParams = { ...params, page: 1 };
                  if (value != null && (value.value === 0 || value.value === 1)) {
                    nextParams.filter_map_sme = String(value.value);
                  } else {
                    delete nextParams.filter_map_sme;
                  }
                  history.push(`/product-stores/list?${queryString.stringify(nextParams)}`);
                }}
                options={OPTIONS_CONNECTED}
                placeholder={formatMessage({ defaultMessage: 'Trạng thái liên kết' })}
                isClearable
                className="tw-w-full"
              />
            </div>
            <div className="d-flex align-items-center tw-min-w-0" style={{ zIndex: 96 }}>
              <TreePicker
            className="upbase-picker-tree"
            searchable={true}
            loading={loadingListFrameURL || loadingPhotoFrame}
            data={optionsFilterImgFrame}
            style={{ width: '100%', height: 32, }}
            showIndentLine
            placement="bottomEnd"
            defaultExpandAll
            popupClassName="ub-rsuite"
            menuStyle={{ marginTop: 6 }}
            value={currentFrameImg}
            placeholder={formatMessage({ defaultMessage: 'Áp dụng khung ảnh' })}
            onChange={(value) => {
              if (!value) {
                history.push(`/product-stores/list?${queryString.stringify(_.omit({ ...params, page: 1, }, ['not_apply_frame', 'frame_url']))}`);
              }
            }}
            renderTreeIcon={(nodeData, expanded) => {
              if (nodeData?.value == 1) return <></>

              if (nodeData?.expand) {
                return <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-caret-down-fill" viewBox="0 0 16 16">
                  <path d="M7.247 11.14 2.451 5.658C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z" />
                </svg>
              } else {
                return <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-caret-right-fill" viewBox="0 0 16 16">
                  <path d="m12.14 8.753-5.482 4.796c-.646.566-1.658.106-1.658-.753V3.204a1 1 0 0 1 1.659-.753l5.48 4.796a1 1 0 0 1 0 1.506z" />
                </svg>
              }
            }}
            onSelect={(value) => {
              let queryBuilder;
              console.log(value);
              if (value?.isParent) {
                queryBuilder = {
                  ...params,
                  page: 1,
                  not_apply_frame: value?.value == 1 ? 1 : 4,
                  frame_url: ''
                }
              } else {
                if (value?.children?.length == 0) {
                  queryBuilder = {
                    ...params,
                    page: 1,
                    not_apply_frame: value?.value == 1 ? 1 : 4,
                    frame_url: ''
                  }
                } else {
                  queryBuilder = {
                    ...params,
                    page: 1,
                    not_apply_frame: 4,
                    frame_url: value?.value
                  }
                }
              }

              history.push(`/product-stores/list?${queryString.stringify(queryBuilder)}`)
            }}
            renderTreeNode={nodeData => {
              if (nodeData?.value == 1) return <span >{nodeData.label}</span>

              return (
                <span className="d-flex align-items-center">
                  <span>{nodeData.label}</span>
                </span>
              );
            }}
          />
            </div>
            <div className="d-flex align-items-center tw-min-w-0" style={{ height: 'fit-content', zIndex: 94 }}>
              <Input
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)}
            onBlurChange={(value) => {
              history.push(`/product-stores/list?${queryString.stringify({
                ...params,
                page: 1,
                name: value || undefined
              })}`);
            }}
            onKeyDown={(e) => {
              if (e.keyCode === 13) {
                history.push(`/product-stores/list?${queryString.stringify({
                  ...params,
                  page: 1,
                  name: searchName || undefined
                })}`);
              }
            }}
            placeholder={formatMessage({ defaultMessage: "Tên sản phẩm/SKU" })}
            leftIcon={<i className="flaticon2-search-1 tw-text-sm" />}
            className="tw-w-full"
          />
            </div>
            <div className="d-flex align-items-center tw-min-w-0" style={{ zIndex: 94 }}>
              <ReSelectStandalone
                value={current || null}
                options={options}
                placeholder={formatMessage({ defaultMessage: 'Chọn gian hàng' })}
                isClearable
                isLoading={loadingDataStore}
                onChange={(value) => {
                  if (value?.value) {
                    const selectedStore = dataStore?.sc_stores?.find(
                      (s) => String(s?.id) === String(value?.value),
                    );
                    trackSelectStore({
                      channel: selectedStore?.connector_channel_code ?? null,
                      store_name: value?.label ?? null,
                      source: null,
                      template_name: null,
                      entry_point: "bulk_frame_modal"
                    });
                  }
                  history.push(`/product-stores/list?${queryString.stringify({
                    ...params,
                    page: 1,
                    store: value?.value || undefined
                  })}`)
                }}
                formatOptionLabel={(option) => (
                  <div className="d-flex align-items-center">
                    {option.logo && <img src={option.logo} alt="" style={{ width: 20, height: 20, marginRight: 8 }} />}
                    <span>{option.label}</span>
                  </div>
                )}
                hideBottom
              />
            </div>
            <div className="d-flex align-items-center tw-min-w-0" style={{ zIndex: 95 }}>
              <Button
                variant="secondary"
                className="tw-justify-between tw-px-4"
                onClick={onToggleDrawer}
              >
                <span className="tw-flex tw-items-center tw-text-base tw-font-medium">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-settings2-icon lucide-settings-2 tw-mr-2" style={{ color: checkedFilterBoxOrders ? "#ff6d49" : "#40464D" }}>
                    <path d="M14 17H5"/>
                    <path d="M19 7h-9"/>
                    <circle cx="17" cy="17" r="3"/>
                    <circle cx="7" cy="7" r="3"/>
                  </svg>
                  {formatMessage({ defaultMessage: "Lọc nâng cao" })}
            </span>
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {filterSelected}
    </>
  );
}