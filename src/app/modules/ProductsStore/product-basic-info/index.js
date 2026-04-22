/* eslint-disable no-script-url,jsx-a11y/anchor-is-valid,jsx-a11y/role-supports-aria-props */
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Card, CardBody, CardHeader, CardHeaderToolbar, InputVertical } from "../../../../_metronic/_partials/controls";
import { injectIntl, useIntl } from "react-intl";
import { useProductsUIContext } from "../ProductsUIContext";
import { Field, useFormikContext } from "formik";
import CreatableSelect from 'react-select/creatable';
import { useQuery } from "@apollo/client";
import _ from 'lodash'
import { ReSelectBranch } from "../../../../components/ReSelectBranch";
import { ATTRIBUTE_VALUE_TYPE } from "../ProductsUIHelpers";
import CategorySelect from "../../../../components/CategorySelect";
import op_sale_channel_categories from "../../../../graphql/op_sale_channel_categories";
import BrandProperty from "../product-channel/BrandProperty";
import query_scGetAttributeByCategory from "../../../../graphql/query_scGetAttributeByCategory";
import SuggestCategory from "./SuggestCategory";
import { Switch } from "../../../../_metronic/_partials/controls/forms/Switch";
import { useSelector } from "react-redux";
import { createSKUProduct, getMaxLengthSKU } from '../../../../utils/index';
import { useToasts } from "react-toast-notifications";
import { AISuggestion } from "../../../../components/AISuggestion";
import { AIChecking } from "../../../../components/AIChecking";
import FacetUnit from "../product-new/FacetUnit";
import { TITLE_GENERATED, TYPE_TITLE } from "../../../../utils/functionAI";

const findRoot = (id, lst) => { // hàm này được copy từ trong SuggestCategory
  let res = []
  let end = lst.find(_cate => _cate.id == id)

  while (!!end) {
    res = [end, ...res]
    end = lst.find(_cate => _cate.id == end.parent_id)
  }
  return res
}

const key_chang_name = '__change_name'
function ProductBasicInfo(props) {
  const { intl, store_id, apply_ai } = props;
  const { formatMessage } = useIntl()
  const { addToast, removeAllToasts } = useToasts();
  const { setFieldValue, values, initialValues } = useFormikContext()
  const { currentChannel, categorySelected, setCategorySelected, setProperties, optionsProductTag, setCustomAttributes, setAttributesSelected, productEditing } = useProductsUIContext();
  const [categories, setCategories] = useState({})
  const user = useSelector((state) => state.auth.user);

  const isUpbase = currentChannel?.connector_channel_code == 'upbase'
  const isTiktok = currentChannel?.connector_channel_code == 'tiktok'
  const isShopee = currentChannel?.connector_channel_code == 'shopee'
  const isHaravan = currentChannel?.connector_channel_code == 'haravan'
  const isLazada = currentChannel?.connector_channel_code == 'lazada'
  const isTiki = currentChannel?.connector_channel_code == 'tiki'
  const isFacebook = currentChannel?.connector_channel_code == 'facebook'
  let maxCharName = 255;
  if (isShopee) maxCharName = 120;
  if (isUpbase) maxCharName = 200
  if (isFacebook) maxCharName = 200;

  const { data: dataAttributes, loading: loadingAttribute } = useQuery(query_scGetAttributeByCategory, {
    variables: {
      ...(currentChannel?.connector_channel_code != "upbase" ? { sc_category_id: categorySelected?.id || -1 } : {}),
      sc_store_id: currentChannel?.value,
      skip: !categorySelected && currentChannel?.connector_channel_code != "upbase",
    },
  })
  const { data } = useQuery(op_sale_channel_categories, {
    variables: {
      connector_channel_code: currentChannel?.connector_channel_code,
      ...(currentChannel?.connector_channel_code == "upbase" ? { store_id: currentChannel?.value } : {})
    },
  })

  useEffect(() => {
    if (!!productEditing) {
      let path = findRoot(productEditing.sc_category_id, data?.sc_sale_channel_categories || []);
      if (path.length > 0) {
        setCategorySelected(path[path.length - 1])
        setFieldValue('category', path, true)
      }
    }
  }, [productEditing, data?.sc_sale_channel_categories, initialValues]) // vì initValues bị thay đổi (theoo depedency khi khởi tạo biến này) => form bị reset => mất đi category được gán ở đây => cần bổ sung initValues ở đây để active lại phần xử lý này
  const case_lazada_and_tiki = currentChannel?.connector_channel_code == 'lazada' || currentChannel?.connector_channel_code == 'tiki'
  const [attributes, warranties] = useMemo(() => {
    if (!!dataAttributes && !!dataAttributes?.scGetAttributeByCategory) {
      let _attributes = (dataAttributes?.scGetAttributeByCategory || [])
        .filter(_op => {
          if (currentChannel?.connector_channel_code == 'shopee') return _op.attribute_type != 1;
          return ((_op.attribute_type == 1 && _op.is_sale_prop == 0) || _op.attribute_type != 1) && !((_op.input_type == ATTRIBUTE_VALUE_TYPE.SINGLE_SELECT || _op.input_type == ATTRIBUTE_VALUE_TYPE.MULTIPLE_SELECT) && (_op.attribute_options || []).length == 0)
        })
        .map(_op => {
          let options = _op.attribute_options;
          let unit_options = _op.unit_options;
          if (_op.input_type == ATTRIBUTE_VALUE_TYPE.SINGLE_SELECT ||
            _op.input_type == ATTRIBUTE_VALUE_TYPE.MULTIPLE_SELECT) {
            unit_options = [];
          }

          return { ..._op, options, unit_options }
        });

      if (currentChannel?.connector_channel_code == 'shopee') {
        const attributesVariant = (dataAttributes?.scGetAttributeByCategory || [])
          ?.filter(_op => _op.attribute_type == 1)
          ?.map(_op => {
            let options = _op.attribute_options;

            const groups = _op?.attribute_groups?.map(group => {
              const groupOptions = options?.filter(op => op?.sc_attribute_group_id == group?.id);
              return {
                ...group,
                options: groupOptions
              }
            }) || [];

            return { ..._op, options, groups }
          });

        setCustomAttributes(attributesVariant);
        setAttributesSelected(prev => prev.map(attr => {
          const findedSelected = attributesVariant?.find(item => item?.id == attr?.sc_attribute_id);

          if (findedSelected) {
            const currentGroupSelect = findedSelected?.groups?.find(item => attr?.values?.some(val => val?.sc_attribute_group_id == item?.id));

            return {
              ...attr,
              groups: findedSelected?.groups,
              currentGroupSelect
            }
          }

          return {
            ...attr,
            groups: [],
            currentGroupSelect: null
          }
        }))
      }

      if (currentChannel?.connector_channel_code != 'shopee') {
        let _attributesTiktok = (dataAttributes?.scGetAttributeByCategory || [])
          .filter(_op => _op.attribute_type == 1 && (case_lazada_and_tiki ? _op.is_sale_prop == 1 : true))
          .map(_op => {
            let options = _op.attribute_options;
            let unit_options = _op.unit_options;
            if (_op.input_type == ATTRIBUTE_VALUE_TYPE.SINGLE_SELECT ||
              _op.input_type == ATTRIBUTE_VALUE_TYPE.MULTIPLE_SELECT) {
              unit_options = [];
            }
            return { ..._op, options, unit_options }
          });
        //Voi tiktok thi append phan loai cua nganh hang moi
        if (currentChannel?.connector_channel_code == 'tiktok')
          setCustomAttributes(prev => {
            let _new = prev.map(_1 => {
              if (!!_1.ref_id) {
                let _idx1 = _attributesTiktok.findIndex(__ => __.ref_id == _1.ref_id)
                if (_idx1 >= 0) {
                  _attributesTiktok.splice(_idx1, 1)
                }
              } else {
                let _idx1 = _attributesTiktok.findIndex(__ => _1.id == __.id || _1.sc_attribute_id == __.id)
                if (_idx1 >= 0) {
                  let _found = _attributesTiktok[_idx1]
                  _attributesTiktok.splice(_idx1, 1)
                  return {
                    ..._1,
                    ref_id: _found.ref_id,
                    sc_attribute_id: _found.id || _1.id
                  }
                }
              }

              return _1
            })//.filter(__attr => !!__attr.sc_attribute_id)
            return _new.concat(_attributesTiktok)
          });
        //Voi lazada chỉ giữ lại phần chung, xoá phần riêng ở ngành hàng cũ
        if (case_lazada_and_tiki) {
          setCustomAttributes(prev => {
            let _new = prev.map(_attribute => {
              if (!!_attribute.ref_id) {
                let _idx1 = _attributesTiktok.findIndex(__ => __.ref_id == _attribute.ref_id)
                if (_idx1 >= 0) {
                  _attributesTiktok.splice(_idx1, 1)
                  return _attribute
                }
              } else {
                let _idx1 = _attributesTiktok.findIndex(__ => _attribute.id == __.id || _attribute.sc_attribute_id == __.id)
                if (_idx1 >= 0) {
                  let _found = _attributesTiktok[_idx1]
                  _attributesTiktok.splice(_idx1, 1)
                  return {
                    ..._attribute,
                    ref_id: _found.ref_id
                  }
                }
              }

              ///UPBASE-3179: đổi các attribute ngành hàng cũ thành custom
              return null
            }).filter(__ => !!__)
            setAttributesSelected(prev => {
              let newAtt = prev.map(_selected => {
                if (!_new.some(__ => __.id == _selected.sc_attribute_id)) {
                  return {
                    ..._selected,
                    sc_attribute_id: null
                  }
                }
                return _selected
              })
              return newAtt;
            })
            return _new.concat(_attributesTiktok)
          });

        }
      }

      setProperties(_attributes)

      let _warranties = _attributes.filter(_att => _att.attribute_type == 2)
      _warranties.sort((_w1, _w2) => -(_w1.is_mandatory || 0) + (_w2.is_mandatory || 0))

      return [_attributes.filter(_att => _att.attribute_type != 2), _warranties];
    }
    return [[], []]
  }, [dataAttributes, currentChannel])

  useMemo(() => {
    let _categories = _.groupBy(data?.sc_sale_channel_categories, _cate => _cate.parent_id || 'root');
    setCategories(_categories)
  }, [data])

  const _onSelect = useCallback((category) => {
    setCategorySelected(category)
    if (currentChannel?.connector_channel_code != 'upbase') //UT01-2682
      setFieldValue('brand', undefined, false);
  }, [currentChannel?.connector_channel_code])

  const currentFacet = useMemo(() => {
    if (!values?.facets) return {}
    let facets = {}
    Object.values(values.facets).forEach(val => {
      facets[val?.sc_facet_id] = {
        label: val?.sc_facet_value,
        value: val?.sc_facet_value_id
      }
    })
    return facets
  }, [values?.facets])

  return (
    <Card>
      <CardHeader title={formatMessage({
        defaultMessage: "THÔNG TIN CƠ BẢN",
      })}>
        <CardHeaderToolbar>
        </CardHeaderToolbar>
      </CardHeader>
      <CardBody>
        <label className="col-form-label d-flex align-items-center">
          {formatMessage({ defaultMessage: 'Tên sản phẩm' })}
          <span style={{ color: 'red' }}>*</span>
          {!!apply_ai &&
            <>
              <AIChecking
                category={categorySelected?.display_name}
                sc_product_id={values?.sc_product_id}
                keyword={values['name']}
                store_id={currentChannel?.value}
                setValue={(val) => { setFieldValue('name', val) }}
              />
              <AISuggestion
                category={categorySelected?.display_name}
                keyword={values['name']}
                sc_product_id={values?.sc_product_id}
                store_id={currentChannel?.value}
                setValue={(val) => {
                  setFieldValue('name', val);
                  setFieldValue(TITLE_GENERATED, true)
                }}
                shouldReset={values[key_chang_name] != false}
                setShouldReset={(v) => {
                  setFieldValue(key_chang_name, v)
                }} />
            </>
          }
        </label>
        <Field
          name="name"
          component={InputVertical}
          placeholder=""
          required
          customFeedbackLabel={' '}
          countChar
          maxChar={maxCharName}
          onFocusChangeValue={() => { setFieldValue(key_chang_name, true) }}
        />

        {!isHaravan && <>
          <CategorySelect
            categories={categories}
            key={`category`}
            name={`category`}
            selected={categorySelected}
            onSelect={_onSelect}
            requireLeaf={!isFacebook}
            required={!isFacebook}
            disableFeedback={currentChannel?.connector_channel_code == 'upbase'}
          />
          {!categorySelected && <SuggestCategory isEdit={props?.isEdit} categoryList={data?.sc_sale_channel_categories || []} />}
        </>}

        {(isHaravan || isFacebook) &&
          <div style={{ gridTemplateColumns: "1fr 1fr", display: "grid", gridGap: "16px", gap: "16px" }} className="mb-2">
            <FacetUnit store={currentChannel} currentFacet={currentFacet} />
          </div>
        }

        <div className='row mb-2' >
          <div className={`col-md-6`} style={{ position: 'relative' }} >
            <Field
              name="sku"
              component={InputVertical}
              placeholder=""
              tooltip={formatMessage({ defaultMessage: "Mã SKU của thông tin sản phẩm phục vụ cho mục đích liên kết sản phẩm" })}
              required={false}
              customFeedbackLabel={' '}
              countChar
              label={formatMessage({ defaultMessage: "Mã SKU thông tin" })}
              maxChar={getMaxLengthSKU(currentChannel?.connector_channel_code)}
              absolute
              disabled={case_lazada_and_tiki && productEditing?.status != 2 && values[`disable-edit-attribute`]}
            />
            {!values.sku ? <a href="#" style={{ position: 'absolute', top: '0.8rem', right: '1.1rem', cursor: case_lazada_and_tiki && productEditing?.status != 2 && values[`disable-edit-attribute`] ? 'not-allowed' : 'pointer' }}
              onClick={e => {
                e.preventDefault()
                if (case_lazada_and_tiki && productEditing?.status != 2 && values[`disable-edit-attribute`]) return;
                if (!!values.name)
                  setFieldValue('sku', createSKUProduct(user?.sme_id, values.name || ''))
                else {
                  addToast(formatMessage({ defaultMessage: "Vui lòng nhập tên sản phẩm" }), { appearance: 'warning' });
                }

              }}
            >{formatMessage({ defaultMessage: "Tự động tạo" })}</a> : null}
          </div>
          <div className={`col-md-6`} >
            {!isFacebook &&
              <>
                {((!!categorySelected || currentChannel?.connector_channel_code == 'upbase') || !isHaravan) &&
                  <Field
                    name={`brand`}
                    component={ReSelectBranch}
                    placeholder={formatMessage({ defaultMessage: "Chọn thương hiệu" })}
                    label={formatMessage({ defaultMessage: "Thương hiệu" })}
                    customFeedbackLabel={' '}
                    required
                    connector_channel_code={currentChannel?.connector_channel_code}
                    sc_category_id={currentChannel?.connector_channel_code == 'shopee' ? categorySelected?.id : null}
                    store_id={store_id}
                    cols={['col-12', 'col-12']}
                  />
                }
              </>}
          </div>
        </div>

        <BrandProperty brand={currentChannel?.connector_channel_code}
          loading={loadingAttribute}
          properties={attributes}
        />


        {warranties.length > 0 && <>
          <p className='font-weight-bold mt-8' >{formatMessage({ defaultMessage: "Chế độ bảo hành" })}</p>
          <BrandProperty brand={currentChannel?.connector_channel_code}
            loading={loadingAttribute}
            properties={warranties}
            isShowAll={true}
          />
        </>}

        {currentChannel?.connector_channel_code == 'tiktok' && <div style={{ display: 'flex', alignItems: 'center' }} >
          <span style={{ marginRight: 16 }} >{formatMessage({ defaultMessage: "Thanh toán khi nhận hàng" })}</span>
          <Field
            name="is_cod_open"
            component={Switch}
            placeholder=""
            label={""}
          />
        </div>}

        <div className="row mt-2">
          <label className="col-12 col-form-label pb-1">{formatMessage({ defaultMessage: "Tag" })}</label>
          <i className="col-12 pb-2" style={{ fontSize: 12 }}>{formatMessage({ defaultMessage: "Thêm tag sản phẩm để có thể tìm kiếm nhanh các sản phẩm cùng tag ở quản lý sản phẩm sàn" })}</i>
          <div className="col-12">
            <CreatableSelect
              placeholder={formatMessage({ defaultMessage: "Nhập tag sản phẩm" })}
              isMulti
              isClearable
              value={values?.product_tags || []}
              onChange={value => {
                if (value?.length > 0 && value?.some(_value => _value?.label?.trim()?.length > 255)) {
                  removeAllToasts();
                  addToast(formatMessage({ defaultMessage: "Tag sản phẩm tối đa chỉ được 255 ký tự" }), { appearance: 'error' });
                  return;
                }
                setFieldValue(`__changed__`, true);
                setFieldValue(`product_tags`, value)
              }}
              options={optionsProductTag}
              formatCreateLabel={(inputValue) => formatMessage({ defaultMessage: "Tạo mới: {value}" }, { value: inputValue })}
            />
          </div>
        </div>

        {isFacebook && <div className="row mt-2">
          <label className="col-12 col-form-label pb-1">{formatMessage({ defaultMessage: 'Liên kết đến trang web' })}<span style={{ color: 'red' }}>*</span></label>
          <div className="col-12">
            <Field
              name="website_link"
              component={InputVertical}
              placeholder="https://example.com"
              required
            />
          </div>
        </div>}
      </CardBody>
    </Card>
  );
}

export default injectIntl(ProductBasicInfo);