/* eslint-disable no-script-url,jsx-a11y/anchor-is-valid,jsx-a11y/role-supports-aria-props */
import { useQuery } from "@apollo/client";
import { Formik } from "formik";
import React, { useEffect, useMemo, useState } from "react";
import { Helmet } from 'react-helmet-async';
import * as Yup from "yup";
import {
  Card,
  CardBody,
} from "../../../../_metronic/_partials/controls";
import { useSubheader } from "../../../../_metronic/layout/_core/MetronicSubheader";
import { RouterPrompt } from "../../../../components/RouterPrompt";
import query_sc_product from "../../../../graphql/query_sc_product";
import { TYPE_IMAGE_VARIANT, TYPE_VIDEO_VARIANT, useProductsUIContext } from "../ProductsUIContext";
import { ATTRIBUTE_VALUE_TYPE } from "../ProductsUIHelpers";
import { ProductNewInfo } from "./ProductNewInfo";

import dayjs from "dayjs";
import { ContentState, EditorState } from 'draft-js';
import gql from 'graphql-tag';
import htmlToDraft from 'html-to-draftjs';
import _ from "lodash";
import { useIntl } from 'react-intl';
import { useSelector } from "react-redux";
import client from "../../../../apollo";
import AuthorizationWrapper from "../../../../components/AuthorizationWrapper";
import HoverImage from "../../../../components/HoverImage";
import InfoProduct from "../../../../components/InfoProduct";
import query_sme_catalog_product_by_pk_tonkho from "../../../../graphql/query_sme_catalog_product_by_pk_tonkho";
import ProductConnectDialog from "../products-list/dialog/ProductConnectDialog";
import { CHANNEL_FACEBOOK } from "../../../../constants";
import { randomString } from "../../../../utils";

const query_sme_catalog_product_by_pk3 = gql`
query sme_catalog_product_by_pk($id: uuid!, $skip: Boolean = false) {
  sme_catalog_product_by_pk(id: $id) {
    is_combo
  }
}`;

export function ProductEdit({
  history,
  match,
}) {
  const { formatMessage } = useIntl();
  const [isShowConnect, setShowConnect] = useState(false);
  const {
    productEditSchema,
    scWarehouses,
    setProductFiles,
    setProductVideFiles,
    setAttributesSelected,
    setCustomAttributes,
    setProductAttributeFiles,
    resetAll, /////////////
    setCurrentChannel,
    setProductEditing,
    setSmeProduct,
    setProductSizeChart,
    setProductImageOrigin,
    setspecial_type,
    setVariantFiles
  } = useProductsUIContext();

  const user = useSelector((state) => state.auth.user);
  const { setBreadcrumbs } = useSubheader()
  const { data: productCreated, loadingDetail } = useQuery(query_sc_product, {
    variables: {
      id: parseInt(match.params.id)
    },
    fetchPolicy: 'network-only'
  })

  const { data: productSme } = useQuery(query_sme_catalog_product_by_pk_tonkho, {
    variables: {
      id: productCreated?.sc_product?.sme_product_id,
    },
    skip: !productCreated?.sc_product?.sme_product_id,
    fetchPolicy: 'network-only'
  })

  useEffect(() => {
    if (!!productSme?.sme_catalog_product_by_pk) {
      setSmeProduct(productSme?.sme_catalog_product_by_pk)
    }
  }, [productSme])

  useEffect(() => {
    setBreadcrumbs([
      {
        title: formatMessage({ defaultMessage: 'Sửa sản phẩm sàn' })
      }
    ])

    // chỗ này làm gì ??????
    const listener = (e) => {
      if (e.keyCode === 13 || e.which === 13) {
        if ((e.target.nodeName == 'INPUT' && e.target.type == 'text')) {
          e.preventDefault();
          return false;
        }
      }
    }
    document.addEventListener('keypress', listener);
    return () => {
      resetAll()
      document.removeEventListener('keypress', listener)
    }
  }, [])

  const initialValues = useMemo(() => {
    if (!!productCreated?.sc_product) {
      const isFacebook = productCreated?.sc_product?.connector_channel_code == CHANNEL_FACEBOOK;
      let ___store = productCreated?.sc_stores?.find(_ss => _ss.id == productCreated?.sc_product?.store_id)
      setProductEditing(productCreated?.sc_product) ///
      setspecial_type(productCreated?.sc_product?.special_type || ___store?.special_type || 0)
      setCurrentChannel({
        value: productCreated?.sc_product.store_id,
        enable_multi_warehouse: ___store?.enable_multi_warehouse,
        connector_channel_code: productCreated?.sc_product.connector_channel_code,
        special_type: ___store?.special_type || 0
      })
      setProductFiles(_.sortBy((productCreated?.sc_product?.productAssets || []).filter(_asset => _asset.type == 1), 'position').map(_asset => {
        return {
          id: _asset.sme_asset_id,
          source: _asset.origin_image_url || _asset.sme_url,
          scId: _asset.id,
          // isMergeOption: 1,
          source_draft: _asset.origin_image_url || _asset.sme_url,
          merged_image_url: _asset.sme_url,
          template_image_url: _asset.template_image_url,
        }
      }));

      let videoFileProduct = (_.sortBy((productCreated?.sc_product?.productAssets || []).filter(_asset => _asset.type == 2), 'position').map(_asset => {
        return {
          id: _asset.sme_asset_id,
          source: _asset.sme_url,
          scId: _asset.id,
          isDefault: true,
          platform_message: _asset.platform_message,
          uploaded_at: _asset.uploaded_at,
          platform_processed_at: _asset.platform_processed_at,
          synced_up_at: _asset.synced_up_at,
        }
      }))

      setProductVideFiles(videoFileProduct);

      let sizeCharts = (productCreated?.sc_product?.productAssets || []).filter(_asset => _asset.type == 3).map(_asset => {
        return {
          id: _asset.sme_asset_id,
          source: _asset.sme_url,
          scId: _asset.id
        }
      })
      if (sizeCharts.length > 0) {
        setProductSizeChart(sizeCharts[0]);
      }
      let imageOrigin = (productCreated?.sc_product?.productAssets || []).filter(_asset => _asset.type == 4).map(_asset => {
        return {
          id: _asset.sme_asset_id,
          source: _asset.origin_image_url || _asset.sme_url,
          scId: _asset.id,
          // isMergeOption: 1,
          source_draft: _asset.origin_image_url || _asset.sme_url,
          merged_image_url: _asset.sme_url,
          template_image_url: _asset.template_image_url,
        }
      })
      if (imageOrigin.length > 0) {
        setProductImageOrigin(imageOrigin[0]);
      }

      const case_lazada_and_tiki = productCreated?.sc_product?.connector_channel_code === 'lazada' || productCreated?.sc_product?.connector_channel_code === 'tiki'
      let _customAttributes = (productCreated?.sc_product?.productVariantAttributes || []).map(_attribute => {
        return {
          position: _attribute.position || 0,
          attribute_type: 1,
          display_name: _attribute.name,
          name: _attribute.name,
          sme_variant_attribute_id: _attribute.sme_variant_attribute_id,
          // id: _attribute.sc_attribute_id || _attribute.id, //sửa lỗi khi fill vào combobox để chọn lại thuộc tính, #UPBASE-2743
          id: _attribute.id, //sửa lỗi khi fill vào combobox để chọn lại thuộc tính, #UPBASE-2743
          input_type: ATTRIBUTE_VALUE_TYPE.TEXT,
          isCustom: true,
          values: [],
          ref_index: _attribute.ref_index,
          sc_attribute_id: !!_attribute.sc_attribute_id ? String(_attribute.sc_attribute_id) : null,
          raw_id: _attribute.id
        }
      });
      _customAttributes.sort((a, b) => {
        // Sử dụng position nếu có, nếu không thì sử dụng id để đảm bảo thứ tự ổn định
        const aPos = a.position ?? a.id;
        const bPos = b.position ?? b.id;
        return aPos - bPos;
      })

      let _attributeValueForm = {};
      let _productAttributeFiles = {};
      let _disableFields = {
        // ['disable-edit-attribute']: !!productCreated?.sc_product?.sme_product_id
        ['disable-edit-attribute']: true
      };

      let variantAttributeValues = [...(productCreated?.sc_product?.variantAttributeValues || [])];
      variantAttributeValues.sort((_v1, _v2) => _v1.position - _v2.position)
      variantAttributeValues.forEach(_attValue => {
        let variantAssets = (!case_lazada_and_tiki
          && productCreated?.sc_product?.connector_channel_code != 'haravan'
          && productCreated?.sc_product?.connector_channel_code != 'upbase')
          ? _attValue?.scVariantValueAssets?.slice(0, 1) : _attValue?.scVariantValueAssets;
        _productAttributeFiles = {
          ..._productAttributeFiles,
          [_attValue.ref_index]: {
            files: (variantAssets || []).map(_asset => {
              return {
                id: _asset.sme_asset_id,
                source: _asset.sme_url,
                scId: _asset.id
              }
            }),
            attribute_value: _attValue.value,
            attribute_id: _attValue.sc_variant_attribute_id,
            isCustom: false
          }
        }

        _customAttributes = _customAttributes.map(_att => {
          if (_att.raw_id == _attValue.sc_variant_attribute_id) {
            _attributeValueForm[`att-${_att.id}-${_attValue.ref_index}`] = _attValue.value
            return {
              ..._att,
              values: (_att.values || []).concat([{
                v: _attValue.value,
                code: String(_attValue.ref_index),
                sme_variant_attribute_value_id: String(_attValue.sme_variant_attribute_value_id),
                sc_attribute_group_id: _attValue?.sc_attribute_group_id,
                sc_option_id: _attValue?.sc_option_id,
                ref_attribute_group_id: _attValue?.ref_attribute_group_id,
              }])
            }
          }
          return _att
        })
      });

      (productCreated?.sc_product?.productAttributeValues || []).forEach(_attValue => {
        if (!!_attValue.unit) {
          _attributeValueForm[`property-${_attValue.op_sc_product_attribute_id}-unit`] = { label: _attValue.unit, value: _attValue.unit }
        }

        if (_attValue.input_type == ATTRIBUTE_VALUE_TYPE.TEXT
          || _attValue.input_type == ATTRIBUTE_VALUE_TYPE.NUMERIC
          || _attValue.input_type == ATTRIBUTE_VALUE_TYPE.NUMERIC_FLOAT
          || _attValue.input_type == ATTRIBUTE_VALUE_TYPE.NUMERIC_INT) {
          _attributeValueForm[`property-${_attValue.op_sc_product_attribute_id}`] = _attValue.value
        }
        if (_attValue.input_type == ATTRIBUTE_VALUE_TYPE.SINGLE_SELECT) {
          _attributeValueForm[`property-${_attValue.op_sc_product_attribute_id}`] = {
            label: _attValue.value,
            value: _attValue.sc_option_id ? String(_attValue.sc_option_id) : null
          }
        }
        if (_attValue.input_type == ATTRIBUTE_VALUE_TYPE.SINGLE_SELECT_CUSTOM_VALUE) {
          if (!!_attValue.sc_option_id) {
            _attributeValueForm[`property-${_attValue.op_sc_product_attribute_id}`] = {
              label: _attValue.value,
              value: _attValue.sc_option_id ? String(_attValue.sc_option_id) : null
            }
          } else {
            _attributeValueForm[`property-${_attValue.op_sc_product_attribute_id}`] = {
              label: !!_attValue.unit && !_attValue.value.endsWith(_attValue.unit) ? `${_attValue.value}${_attValue.unit}` : _attValue.value,
              value: !!_attValue.unit && !_attValue.value.endsWith(_attValue.unit) ? `${_attValue.value}${_attValue.unit}` : _attValue.value,
              __isNew__: true,
              raw_v: _attValue.value,
              raw_u: _attValue.unit
            }
          }
        }
        if (_attValue.input_type == ATTRIBUTE_VALUE_TYPE.DATE
          || _attValue.input_type == ATTRIBUTE_VALUE_TYPE.DATE_MONTH
          || _attValue.input_type == ATTRIBUTE_VALUE_TYPE.TIMESTAMP) {
          _attributeValueForm[`property-${_attValue.op_sc_product_attribute_id}`] = dayjs.unix(_attValue.value).toDate()
        }
        if (_attValue.input_type == ATTRIBUTE_VALUE_TYPE.MULTIPLE_SELECT) {
          if (!_attributeValueForm[`property-${_attValue.op_sc_product_attribute_id}`]) {
            _attributeValueForm[`property-${_attValue.op_sc_product_attribute_id}`] = [{
              label: _attValue.value,
              value: _attValue.sc_option_id ? String(_attValue.sc_option_id) : null
            }]
          } else {
            _attributeValueForm[`property-${_attValue.op_sc_product_attribute_id}`].push({
              label: _attValue.value,
              value: _attValue.sc_option_id ? String(_attValue.sc_option_id) : null
            })
          }
        }
        if (_attValue.input_type == ATTRIBUTE_VALUE_TYPE.MULTIPLE_SELECT_CUSTOM_VALUE) {
          if (!!_attValue.sc_option_id) {
            if (!_attributeValueForm[`property-${_attValue.op_sc_product_attribute_id}`]) {
              _attributeValueForm[`property-${_attValue.op_sc_product_attribute_id}`] = [{
                label: _attValue.value,
                value: _attValue.sc_option_id ? String(_attValue.sc_option_id) : null,
                __isNew__: false
              }]
            } else {
              _attributeValueForm[`property-${_attValue.op_sc_product_attribute_id}`].push({
                label: _attValue.value,
                value: _attValue.sc_option_id ? String(_attValue.sc_option_id) : null,
                __isNew__: false
              })
            }
          } else {
            if (!_attributeValueForm[`property-${_attValue.op_sc_product_attribute_id}`]) {
              _attributeValueForm[`property-${_attValue.op_sc_product_attribute_id}`] = [{
                label: !!_attValue.unit && !_attValue.value.endsWith(_attValue.unit) ? `${_attValue.value}${_attValue.unit}` : _attValue.value,
                value: !!_attValue.unit && !_attValue.value.endsWith(_attValue.unit) ? `${_attValue.value}${_attValue.unit}` : _attValue.value,
                __isNew__: true,
                raw_v: _attValue.value,
                raw_u: _attValue.unit
              }]
            } else {
              _attributeValueForm[`property-${_attValue.op_sc_product_attribute_id}`].push({
                label: !!_attValue.unit && !_attValue.value.endsWith(_attValue.unit) ? `${_attValue.value}${_attValue.unit}` : _attValue.value,
                value: !!_attValue.unit && !_attValue.value.endsWith(_attValue.unit) ? `${_attValue.value}${_attValue.unit}` : _attValue.value,
                __isNew__: true,
                raw_v: _attValue.value,
                raw_u: _attValue.unit
              })
            }
          }
        }
      });

      let _variantFiles = {};
      (productCreated?.sc_product?.productVariants || []).forEach(_variant => {
        let sc_product_attributes_value = JSON.parse(_variant.sc_product_attributes_value || "[]");
        let _codesss = _customAttributes?.map(_attribute => {
          return (_attribute.values.find(_value => sc_product_attributes_value.some(_code => _code == _value.code)) || { code: "" }).code
        })

        const code_key = _codesss.join('-')
        const warehouseVariantInventories = scWarehouses?.reduce(
          (result, wh) => {
            const stockOnHandWarehouse = _variant?.variantInventoris?.find(iv => iv?.sc_warehouse_id == wh?.value)?.stock_on_hand || 0

            result[`variant-${code_key}-${wh?.value}-stockOnHand`] = stockOnHandWarehouse;
            return result;
          }, {}
        );

        _attributeValueForm = {
          ..._attributeValueForm,
          ...warehouseVariantInventories,
          [`variant-${code_key}-price`]: _variant.price,
          [`variant-${code_key}-priceMinimum`]: _variant.price_minimum,
          [`variant-${code_key}-sku`]: _variant.sku,
          [`variant-${code_key}-stockOnHand`]: _variant.sellable_stock,
          [`variant-${code_key}-stockReverse`]: _variant.reverse_stock,
          [`variant-${code_key}-visible`]: _variant.status == 10 ? true : false,
          [`variant-${code_key}-lastid`]: _variant.id,
          [`variant-${code_key}-merge_price`]: !!_variant.merge_price,
          [`variant-${code_key}-merge_stock`]: !!_variant.merge_stock,
          [`variant-${code_key}-sme_product_variant_id`]: _variant.sme_product_variant_id,
          [`variant-${code_key}-disable-stock`]: !!_variant.sme_product_variant_id && !!_variant?.is_enable_link_inventory && productCreated?.sc_product?.status != 2,
          [`variant-noattribute-lastid`]: sc_product_attributes_value.length == 0 ? _variant.id : undefined,
          [`variant-noattribute-sme_product_variant_id`]: sc_product_attributes_value.length == 0 ? _variant.sme_product_variant_id : undefined,
        }

        if (case_lazada_and_tiki) {
          _disableFields = {
            ..._disableFields,
            [`disable-lzd-sku-${code_key}`]: true,
          }
        }

        _disableFields = {
          ..._disableFields,
          [`disable-sku-${code_key}`]: !!_variant.sme_product_variant_id,
        }

        if (isFacebook) {
          // hình ảnh, video cho variant
          const images = [];
          const videos = [];
          const _variantAssets = _variant?.variantAssets || [];
          _variantAssets.forEach(va => {
            const _item = {
              _id: va?.id,
              id: va?.sme_asset_id,
              source: va?.sme_url,
              position: va?.position,
              oid: randomString()
            }
            if (va?.type == TYPE_IMAGE_VARIANT) {
              images.push(_item)
            }
            else if (va?.type == TYPE_VIDEO_VARIANT) {
              videos.push(_item)
            }
          })

          // ** case này thì code_key chỉ có 1 phần tử và cũng chính là code của variant luôn, nhưng nếu sau này có update khiến code_key có nhiều phần tử thì cần tìm hướng sửa
          _variantFiles[code_key] = { images, videos }
        }
      })

      if (isFacebook) setVariantFiles(_variantFiles)
      let warehouseInventories = {};
      if (productCreated?.sc_product?.productVariants?.length == 1) {
        const inventories = scWarehouses?.reduce(
          (result, wh) => {
            const stockOnHand = productCreated?.sc_product?.productVariants[0]?.variantInventoris?.find(iv => iv?.sc_warehouse_id == wh?.value)?.stock_on_hand || 0

            result[`${wh?.value}-stockOnHand`] = stockOnHand;
            return result;
          }, {}
        );
        warehouseInventories = {
          ...warehouseInventories,
          ...inventories
        }
      }

      let hasAttributeHasAssets = false;
      _customAttributes = _customAttributes.map(_att => {
        _att.values.forEach(_value => {
          _disableFields = {
            ..._disableFields,
            [`disable-att-value-${_att.id}-${_value.code}`]: true,
            [`disable-delete-att-${_att.id}`]: true
          }
        });
        if (Object.values(_productAttributeFiles).some(_file => _file.attribute_id == _att.raw_id && _file.files?.length > 0)) {
          hasAttributeHasAssets = true;
          return {
            ..._att,
            has_asset: true
          }
        }
        return _att
      })

      if (!hasAttributeHasAssets) {
        _disableFields = {
          ..._disableFields,
          [`no-attribute-assets`]: true
        }
        if (_customAttributes.length > 0)
          _customAttributes[0].has_asset = true
      }

      setCustomAttributes(_customAttributes)
      setAttributesSelected([..._customAttributes])
      setProductAttributeFiles(_productAttributeFiles)

      //shipping
      let ref_logistic_channel_ids = {};
      (productCreated?.sc_product?.ref_logistic_channel_id || []).forEach(element => {
        ref_logistic_channel_ids[`channel-logistic-${element}`] = true
      });

      let descriptionObj = {
        description: productCreated?.sc_product?.description || "",
        description_short: productCreated?.sc_product?.short_description || "",
        description_html: productCreated?.sc_product?.description_html?.replaceAll(`"`, `'`) || "",
        description_html_init: productCreated?.sc_product?.description_html?.replaceAll(`"`, `'`) || "",
        description_short_init: productCreated?.sc_product?.short_description || '',
      }


      let description_extend = EditorState.createEmpty()
      if (productCreated?.sc_product?.description_extend) {
        try {
          let hasItem = false;
          const blocksFromHtml = htmlToDraft(_.flatten(productCreated?.sc_product?.description_extend.map(__ => {
            if (__.field_type == 'text') {
              hasItem = true;
              return (__.text || '').split('\n').map(__ => `<p>${__}</p>`)
            }
            if (!!__.image_info) {
              return [`${!!hasItem ? '' : '<p></p>'}<img src="${__.image_info.sme_url || __.image_info.image_url}" alt="${__.image_info.sme_url || __.image_info.image_url}" style="height: auto;width: 100%"/><p></p>`]
            }
            return null
          })).filter(__ => !!__).join(''));

          const contentState = ContentState.createFromBlockArray(blocksFromHtml.contentBlocks, blocksFromHtml.entityMap);
          description_extend = EditorState.createWithContent(contentState)
        } catch (error) {
          console.log('error', error)
        }
      } else {
        try {
          const blocksFromHtml = htmlToDraft(`<p>${productCreated?.sc_product.description || ""}</p>`);
          const contentState = ContentState.createFromBlockArray(blocksFromHtml.contentBlocks, blocksFromHtml.entityMap);
          description_extend = EditorState.createWithContent(contentState)
        } catch (error) {

        }
      }

      let tags = productCreated?.sc_product?.scProductTag?.map(
        (_tag) => ({
          value: _tag?.id,
          label: _tag?.tag_name
        })
      ) || [];

      const origin_warehouse = scWarehouses?.find(wh => wh?.isDefault);

      const facets = {};
      (productCreated?.sc_product?.scProductFacetValues || []).forEach(f => {
        facets[f?.facet_id] = {
          sc_facet_id: f?.facet_id,
          sc_facet_name: f?.facet_name,
          sc_facet_value: f?.facet_value,
          sc_facet_value_id: f?.sc_facet_value_id,
          sc_facet_value_ref_id: f?.ref_facet_value_id,
        }
      })

      return {
        ...{ facets },
        sc_product_id: productCreated?.sc_product?.id,
        name: productCreated?.sc_product.name || "",
        sku: productCreated?.sc_product.sku || "",
        price: productCreated?.sc_product?.productVariants?.[0]?.price || 0,
        price_minimum: productCreated?.sc_product?.productVariants?.[0]?.price_minimum || null,
        origin_sku: productCreated?.sc_product?.productVariantAttributes?.length == 0 ? productCreated?.sc_product?.productVariants?.[0]?.sku : '',
        product_tags: tags,
        current_product_tags: tags?.map(_tag => _tag?.value) || [],
        has_attributes: productCreated?.sc_product?.productVariants?.length > 0 && productCreated?.sc_product?.productVariantAttributes?.length > 0,
        enable_multi_warehouse: ___store?.enable_multi_warehouse,
        is_has_sell_info: productCreated?.sc_product?.productVariants?.length > 0 && productCreated?.sc_product?.productVariantAttributes?.length > 0,
        stockOnHand: productCreated?.sc_product?.productVariants?.[0]?.sellable_stock || 0,
        stockReverse: productCreated?.sc_product?.productVariants?.[0]?.reverse_stock,
        website_link: productCreated?.sc_product?.website_link || "",
        video_url: productCreated?.sc_product.video || '',
        ...(case_lazada_and_tiki ? {
          type_video: (videoFileProduct?.length > 0 || !productCreated?.sc_product.video) ? 'video' : 'url',
        } : {}),
        ...descriptionObj,
        origin_warehouse,
        height: productCreated?.sc_product?.package_height || 0,
        length: productCreated?.sc_product?.package_length || 0,
        width: productCreated?.sc_product?.package_width || 0,
        weight: productCreated?.sc_product?.package_weight || 0,
        ...ref_logistic_channel_ids,
        brand: {
          value: parseInt(productCreated?.sc_product?.sc_brand_id),
          label: productCreated?.sc_product?.ref_brand_name || ""//"No Brand",
        },
        ...warehouseInventories,
        ..._attributeValueForm,
        ..._disableFields,
        description_extend,
        is_disable_stock: !!productCreated?.sc_product?.productVariants?.[0]?.sme_product_variant_id && !!productCreated?.sc_product?.productVariants?.[0]?.is_enable_link_inventory && productCreated?.sc_product?.status != 2,
        is_cod_open: productCreated?.sc_product.is_cod_open == 1,
        isEdit: true
      }
    }
    return {}
  }, [productCreated, scWarehouses])

  let [_assetImage, _store] = useMemo(() => {
    let ___store = productCreated?.sc_stores?.find(_ss => _ss.id == productCreated?.sc_product?.store_id)
    let __chanel = productCreated?.op_connector_channels?.find(_ss => _ss.code == productCreated?.sc_product?.connector_channel_code)
    if (!!___store) {
      ___store = {
        ...___store,
        logo_asset_url: __chanel?.logo_asset_url
      }
    }
    if (!productCreated?.sc_product) {
      return [null, ___store];
    }
    try {
      let imgOrigin = (productCreated?.sc_product?.productAssets || []).find(_asset => _asset.type == 4)
      return [!!imgOrigin && !!imgOrigin.template_image_url ? imgOrigin : (productCreated?.sc_product?.productAssets || []).filter(_asset => _asset.type == 1)[0], ___store]
    } catch (error) {
      return [null, ___store]
    }
  }, [productCreated]);

  const _buildProducNewInfo = (formikProps) => {
    const changed = formikProps.values['__changed__']
    return <>
      <RouterPrompt
        when={changed}
        title={formatMessage({ defaultMessage: "Bạn đang chỉnh sửa sản phẩm. Mọi thông tin bạn nhập trước đó sẽ bị xoá nếu bạn thoát màn hình này. Bạn có chắc chắn muốn thoát?" })}
        cancelText={formatMessage({ defaultMessage: "KHÔNG" })}
        okText={formatMessage({ defaultMessage: "CÓ, THOÁT" })}
        onOK={() => true}
        onCancel={() => false}
      />
      <ProductNewInfo
        history={history}
        formikProps={formikProps}
        disableAction={productCreated?.sc_product?.status === 3}
        storeInactive={_store?.status != 1}
        store_id={_store?.id}
        apply_ai={!!_store?.apply_ai}
      />
    </>
  };

  const _buildProductLink = (formikProps) => {
    const changed = formikProps.values['__changed__']
    return <>
      <RouterPrompt
        when={changed}
        title={formatMessage({ defaultMessage: "Bạn đang chỉnh sửa sản phẩm. Mọi thông tin bạn nhập trước đó sẽ bị xoá nếu bạn thoát màn hình này. Bạn có chắc chắn muốn thoát?" })}
        cancelText={formatMessage({ defaultMessage: "KHÔNG" })}
        okText={formatMessage({ defaultMessage: "CÓ, THOÁT" })}
        onOK={() => true}
        onCancel={() => false}
      />
    </>
  }

  const dataTab = [
    {
      id: 1,
      link: `/product-stores/edit/${match?.params?.id}`,
      title: formatMessage({ defaultMessage: 'THÔNG TIN SẢN PHẨM TRÊN SÀN' }),
      component: _buildProducNewInfo
    },
    {
      id: 2,
      link: `/product-stores/edit/${match?.params?.id}/link`,
      title: formatMessage({ defaultMessage: 'SẢN PHẨM LIÊN KẾT' }),
      component: _buildProductLink
    }
  ]

  const selectedTab = useMemo(
    () => {
      let path = history?.location?.pathname || '';
      if (String(path).endsWith('/link')) {
        return 1;
      }
      return 0;
    }, [history.location.pathname]
  );

  const helmetRender = useMemo(
    () => {
      if (!productCreated?.sc_product?.name) return null;

      return (
        <Helmet
          titleTemplate={`${productCreated?.sc_product?.name} - UpS`}
          defaultTitle={`${productCreated?.sc_product?.name} - UpS`}
        >
          <meta name="description" content={`${productCreated?.sc_product?.name} - UpS`} />
        </Helmet>
      )
    }, [productCreated?.sc_product?.name]
  );

  if (loadingDetail || Object.keys(initialValues).length == 0)
    return (
      <div className="row" data-sticky-container style={{ justifyContent: 'center', alignItems: 'center' }} >
        <span className="spinner spinner-primary" style={{ marginTop: 20 }} ></span>
      </div>
    )

  return (
    <>
      {helmetRender}
      <Card >
        <CardBody style={{ padding: '1rem' }} >
          <div style={{ verticalAlign: 'top', display: 'flex', flexDirection: 'row' }}>
            <div style={{
              backgroundColor: '#F7F7FA',
              width: 50, height: 50,
              borderRadius: 8,
              overflow: 'hidden',
              minWidth: 50
            }} className='mr-6' >
              {
                !!_assetImage && <HoverImage placement='right' defaultSize={{ width: 50, height: 50 }} url={_assetImage?.sme_url} size={{ width: 320, height: 320 }} />
              }
            </div>
            <div className="w-100">
              <InfoProduct
                name={productCreated?.sc_product?.name}
                sku={productCreated?.sc_product?.sku}
                url={`#`}
              />

              <p className="d-flex mb-2" style={_store?.status == 1 ? { fontSize: 12, alignItems: 'center' } : { opacity: 0.5, fontSize: 12, alignItems: 'center' }}><img style={{ width: 12, height: 12 }} src={_store?.logo_asset_url} className="mr-2" /><span >{_store?.name}</span></p>
              <AuthorizationWrapper keys={['product_store_connect_view']}>
                <div style={{ display: 'flex', alignItems: 'center' }} >
                  {
                    productCreated?.sc_product?.sme_product_id ?
                      <a
                        className='px-2 mr-4'
                        style={{ backgroundColor: '#ff5629', fontSize: 12, color: 'white', borderRadius: 2 }}
                        onClick={e => {
                          if (user?.is_subuser && !['product_store_connect_view']?.some(key => user?.permissions?.includes(key))) {
                            return
                          }
                          e.preventDefault();

                          client.query({
                            query: query_sme_catalog_product_by_pk3,
                            fetchPolicy: 'network-only',
                            variables: {
                              id: productCreated?.sc_product?.sme_product_id
                            }
                          }).then(value => {
                            if (value?.data?.sme_catalog_product_by_pk?.is_combo) {
                              history.push(`/products/edit-combo/${productCreated?.sc_product?.sme_product_id}`)
                            } else {
                              history.push(`/products/edit/${productCreated?.sc_product?.sme_product_id}`)
                            }
                          })
                            .catch(err => {
                              history.push(`/products/edit/${productCreated?.sc_product?.sme_product_id}`)
                            })
                        }}
                      >
                        {formatMessage({ defaultMessage: 'Đã liên kết kho' })}
                      </a>
                      :
                      <span className='px-2 mr-6' style={{ backgroundColor: '#888484', fontSize: 12, color: 'white', borderRadius: 2 }} >{formatMessage({ defaultMessage: 'Chưa liên kết kho' })}</span>
                  }
                  {!productCreated?.sc_product?.sme_product_id && <span
                    className="text-primary mr-6 cursor-pointer"
                    onClick={() => setShowConnect(true)}
                  >
                    {formatMessage({ defaultMessage: 'Liên kết' })}
                  </span>}
                  <span className={productCreated?.sc_product?.status == 10 ? 'text-success' : (productCreated?.sc_product?.status == 4 ? 'text-danger' : 'text-secondary')}>{productCreated?.sc_product?.platform_text_status || ''}</span>
                </div>
              </AuthorizationWrapper>
            </div>
          </div>
        </CardBody>
      </Card>
      <div className="card card-custom gutter-b">
        <Formik
          initialValues={initialValues}
          validationSchema={Yup.object().shape(productEditSchema, [['length', 'height'], ['width', 'length'], ['width', 'height']])}
          enableReinitialize
        >
          {
            (formikProps) => {
              return dataTab[selectedTab].component(formikProps)
            }
          }
        </Formik>
      </div>
      <ProductConnectDialog
        show={isShowConnect}
        onHide={() => setShowConnect(false)}
        scId={productCreated?.sc_product?.id}
        sme_brand_id={productCreated?.sc_product?.store?.sme_brand_id}
      />
    </>
  );
}
