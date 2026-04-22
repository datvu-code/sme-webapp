/* eslint-disable no-unused-expressions */
import { useMutation, useQuery } from '@apollo/client';
import { Form, Formik } from "formik";
import queryString from 'querystring';
import React, { Fragment, memo, useCallback, useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useIntl } from 'react-intl';
import { useHistory, useLocation } from 'react-router-dom';
import { useToasts } from 'react-toast-notifications';
import { useSubheader } from '../../../../_metronic/layout/_core/MetronicSubheader';
import { RouterPrompt } from '../../../../components/RouterPrompt';
import query_mktFindCampaign from '../../../../graphql/query_mktFindCampaign';
// import query_sme_catalog_photo_frames_by_pk from '../../../../graphql/query_sme_catalog_photo_frames_by_pk';
import InfoCampaign2 from '../components/InfoCampaign2';
import { CAMPAIGN_SOURCE, OPTIONS_TYPE_MARKETING2, SHOPEE_CAMPAIGN_TYPE, SOURCE_SHOP, TIKTOK_CAMPAIGN_TYPE } from '../contexts/marketing-constants';
import ModalAddProducts from '../dialog/ModalAddProducts';
import DetailCampaignCreate2 from '../components/DetailCampaignCreate2.js';
import mutate_mktSaveCampaign from '../../../../graphql/mutate_mktSaveCampaign';
import LoadingDialog from '../../ProductsStore/products-list-draf/dialog/LoadingDialog';
import { MarketingProvider2, useMarketingContext2 } from '../contexts/MarketingContext2';
import dayjs from 'dayjs';
import useTrackingGA4 from '../../../../hooks/useTrackingGA4';
import { getStoreTrackingParams } from '../getStoreTrackingParams';

const CamPaignCreateV2 = memo(({ }) => {
  const { formatMessage } = useIntl();
  const location = useLocation();
  const history = useHistory();
  const paramsQuery = queryString.parse(location.search.slice(1, 100000));
  const { addToast } = useToasts();
  const { trackViewCreate, trackComplete, trackSelectStore } = useTrackingGA4('sale_list');
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [productSelect, setProductSelect] = useState([]);
  const [preHandle, setPreHandle] = useState(-1); // -1: đang xử lý, 0: không tồn tại campaign; 1: tồn tại campaign

  const { setBreadcrumbs } = useSubheader();
  const { initialValues, validateSchema, queryVariables, storeOptions, buildStateFromCampaignItems,
    campaignItems, addCampaignItemsManual, channelCampaign, bundleDealRule, ruleType } = useMarketingContext2();
  const { page, limit } = queryVariables;

  const findCampaign = (data) => {
    const { channel, source, typeCampaign } = data
    return (OPTIONS_TYPE_MARKETING2[channel] || [])?.find(cp => {
      return cp.type == typeCampaign && source == cp.source
    })
  }

  const title = useMemo(() => {
    // xử lý trường hợp tự sửa url
    const campaign = findCampaign(paramsQuery)
    if (!!campaign) {
      setPreHandle(1);
      return campaign.label
    }
    else {
      setPreHandle(0);
      return "Chương trình khuyến mại"
    }
  }, [])

  useEffect(() => {
    trackViewCreate({
      campaign_type: "single",
      channel: paramsQuery?.channel || null,
    });
  }, []);

  useEffect(() => {
    const { channel, source } = paramsQuery;
    const campaign = findCampaign(paramsQuery)
    if (!!campaign) {
      setBreadcrumbs([
        { title: (source == SOURCE_SHOP ? 'Chương trình của shop trên ' : "Chương trình của sàn trên ") + (channel == 'shopee' ? "Shopee" : "Tiktok") },
        { title: formatMessage({ defaultMessage: 'Tạo chương trình khuyến mãi sàn' }) },
        { title: campaign.title },
      ]);
    }
  }, [])

  const { data: saleDetail } = useQuery(query_mktFindCampaign, {
    variables: { id: +paramsQuery?.id },
    fetchPolicy: 'cache-and-network'
  });

  useMemo(() => {
    if (paramsQuery?.action != 'copy') return;
    const check = saleDetail?.mktFindCampaign?.type == TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_BULK_DEAL.type || saleDetail?.mktFindCampaign?.type == SHOPEE_CAMPAIGN_TYPE.TYPE_DISCOUNT_PROMOTION_COMBO.type
    buildStateFromCampaignItems({
      type: check ? 'product' : (saleDetail?.mktFindCampaign?.item_type == 1 ? 'product' : 'variant'),
      infoCampaign: {
        ...saleDetail?.mktFindCampaign
      },
      isCopy: true
    })
  }, [saleDetail])

  const isSelectedAll = useMemo(() => {
    if (campaignItems?.slice((page - 1) * limit, page * limit)?.length == 0) return false;
    return campaignItems?.slice((page - 1) * limit, page * limit)?.every(product => productSelect?.some(item => item?.id == product?.id));
  }, [productSelect, campaignItems]);

  const handleSelectAll = useCallback(
    (e) => {
      if (isSelectedAll) {
        setProductSelect(prev => prev.filter(item => !campaignItems?.slice((page - 1) * limit, page * limit).some(variant => variant?.id == item?.id)))
      } else {
        const data_filtered = campaignItems?.slice((page - 1) * limit, page * limit)?.filter(
          _product => !productSelect?.some(__ => __?.id == _product?.id)
        )
        setProductSelect(prev => [...prev, ...data_filtered]);
      }
    }, [productSelect, campaignItems, isSelectedAll]
  );

  const [createCampaign, { loading: loadingCreateCampaign }] = useMutation(mutate_mktSaveCampaign)

  return (
    <Fragment>
      <Helmet
        titleTemplate={'UpS - ' + `${title}`}
        defaultTitle={'UpS - ' + `${title}`}
      >
        <meta
          name="description"
          content={'UpS - ' + `${title}`}
        />
      </Helmet>
      <LoadingDialog show={loadingCreateCampaign} />
      <Formik
        initialValues={initialValues}
        enableReinitialize
        validationSchema={validateSchema}
        validateOnChange
      >
        {({ values, setValues, setFieldValue, validateForm, handleSubmit }) => {
          const changed = values['__changed__'];
          if (preHandle == 1)
            return (
              <Form>
                <RouterPrompt
                  when={changed}
                  title={formatMessage({ defaultMessage: 'Bạn đang tạo CTKM. Mọi thông tin bạn tạo trước đó sẽ bị xoá nếu bạn thoát màn hình này. Bạn có chắc chắn muốn thoát?' })}
                  cancelText={formatMessage({ defaultMessage: 'Không' })}
                  okText={formatMessage({ defaultMessage: 'Có, Thoát' })}
                  onOK={() => true}
                  onCancel={() => false}
                />

                {showAddProduct && <ModalAddProducts
                  show={showAddProduct}
                  onHide={() => setShowAddProduct(false)}
                  productsCampaign={campaignItems}
                  onAddProductsCampaign={products => {
                    const infoCampaignItems = values?.typeItem == 2
                      ? products?.flatMap(product => product?.productVariants?.map(variant => ({ sc_variant_id: variant?.id })))
                      : products?.map(product => ({ sc_product_id: product?.id }))

                    // Add value formilk
                    const formValues = { ...values };
                    products.forEach(product => {
                      if (values?.typeItem == 1) {
                        console.log(product);
                        // formValues[`campaign-${product?.id}-discount-value`] = ''
                        formValues[`campaign-${product?.id}-active`] = product?.sum_sellable_stock > 0;
                        formValues[`campaign-${product?.id}-discount-percent`] = ''
                        formValues[`campaign-${product?.id}-promotion_price`] = ''
                        // formValues[`campaign-${product?.id}-purchase_limit`] = OPTIONS_TYPE_LIMIT[0]
                        // formValues[`campaign-${product?.id}-quantity_per_user`] = OPTIONS_TYPE_LIMIT[0]
                        // formValues[`campaign-${product?.id}-purchase_limit_number`] = 1
                        // formValues[`campaign-${product?.id}-quantity_per_user_number`] = 1
                      }

                      if (values?.typeItem == 2) {
                        (product?.productVariants || []).forEach(variant => {
                          formValues[`campaign-${product?.id}-${variant?.id}-active`] = variant?.sellable_stock > 0 ? true : false;
                          // formValues[`campaign-${product?.id}-${variant?.id}-discount-value`] = ''
                          formValues[`campaign-${product?.id}-${variant?.id}-discount-percent`] = ''
                          formValues[`campaign-${product?.id}-${variant?.id}-promotion_price`] = ''
                          // formValues[`campaign-${product?.id}-${variant?.id}-purchase_limit`] = OPTIONS_TYPE_LIMIT[0]
                          // formValues[`campaign-${product?.id}-${variant?.id}-quantity_per_user`] = OPTIONS_TYPE_LIMIT[0]
                          // formValues[`campaign-${product?.id}-${variant?.id}-purchase_limit_number`] = 1
                          // formValues[`campaign-${product?.id}-${variant?.id}-quantity_per_user_number`] = 1;
                          // if (paramsQuery?.channel == 'shopee') formValues[`campaign-${product?.id}-quantity_per_user`] = OPTIONS_TYPE_LIMIT[0] // flash sale / chiết khấu shopee đều cùng rule này
                        })
                      }
                    });
                    setValues(formValues);

                    // Build campaign items
                    addCampaignItemsManual({
                      type: values?.typeItem == 2 ? 'variant' : 'product',
                      from: 'modal',
                      infoCampaignItems: infoCampaignItems,
                      channel_code: channelCampaign?.code
                    });
                  }}
                  currentStore={+values?.store}
                  optionsStore={storeOptions?.map((store) => {
                    return {
                      value: store.value,
                      label: store.label,
                      logo: store.logo,
                      channel: store.channel
                    }
                  })}
                  limit={-1}
                />}

                <InfoCampaign2 />

                <DetailCampaignCreate2
                  productSelect={productSelect}
                  setProductSelect={setProductSelect}
                  isSelectedAll={isSelectedAll}
                  handleSelectAll={handleSelectAll}
                  setShowAddProduct={setShowAddProduct}
                />

                <div className='form-group d-flex justify-content-end mt-8 group-button-fixed-bottom pr-10' style={{ zIndex: 10 }}>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault()
                      history.push(
                        `/marketing/sale-list`
                      );
                    }}
                    className="btn btn mr-3"
                    style={{ border: "1px solid #ff5629", color: "#ff5629" }}
                  >
                    {formatMessage({ defaultMessage: 'HỦY BỎ' })}
                  </button>
                  <button
                    className="btn btn-primary btn-elevate"
                    onClick={async (e) => {
                      e.preventDefault();

                      setFieldValue('__changed__', false)
                      const totalError = await validateForm(values);
                      console.log(totalError);
                      // return;
                      (campaignItems || []).forEach(product => {
                        // if (values?.typeDiscount == 1) {
                        //   delete totalError[`campaign-${product?.id}-discount-percent`];
                        // } else {
                        delete totalError[`campaign-${product?.id}-discount-value`];
                        // }
                        // if (values[`campaign-${product?.id}-quantity_per_user`]?.value == 1) {
                        //   delete totalError[`campaign-${product?.id}-quantity_per_user_number`];
                        // }
                        // if (values[`campaign-${product?.id}-purchase_limit`]?.value == 1) {
                        //   delete totalError[`campaign-${product?.id}-purchase_limit_number`];
                        // }
                        (product?.productVariants || []).forEach(variant => {
                          // if (values?.typeDiscount == 1) {
                          //   delete totalError[`campaign-${product?.id}-${variant?.id}-discount-percent`];
                          // } else {
                          delete totalError[`campaign-${product?.id}-${variant?.id}-discount-value`];
                          // }
                          // if (values[`campaign-${product?.id}-${variant?.id}-purchase_limit`]?.value == 1) {
                          //   delete totalError[`campaign-${product?.id}-${variant?.id}-purchase_limit_number`]
                          // }
                          // if (values[`campaign-${product?.id}-${variant?.id}-quantity_per_user`]?.value == 1) {
                          //   delete totalError[`campaign-${product?.id}-${variant?.id}-quantity_per_user_number`]
                          // }
                        })
                      });

                      if (Object.keys(totalError)?.filter((item) => {
                        return !['quantity_per_user_number', 'quantity_number', 'discount_percent', 'discount_value'].includes(item)
                      })?.length > 0) {
                        handleSubmit()
                        addToast(formatMessage({ defaultMessage: 'Vui lòng nhập đầy đủ các trường thông tin đã được khoanh đỏ' }), { appearance: 'error' })
                        return;
                      } else {
                        const campaignForTracking = findCampaign(paramsQuery);
                        const sourceLabelForTracking = CAMPAIGN_SOURCE?.find((s) => s.value == +paramsQuery?.source)?.label || null;
                        const storeTracking = getStoreTrackingParams(values?.store, storeOptions);
                        trackSelectStore({
                          channel: paramsQuery?.channel || null,
                          source: sourceLabelForTracking,
                          template_name: campaignForTracking?.label || null,
                          ...storeTracking,
                        });
                        const _TYPE_DISCOUNT_BULK_DEAL = (+paramsQuery?.typeCampaign) == TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_BULK_DEAL.type
                        const _TYPE_DISCOUNT_PROMOTION_COMBO = (+paramsQuery?.typeCampaign) == SHOPEE_CAMPAIGN_TYPE.TYPE_DISCOUNT_PROMOTION_COMBO.type

                        let bundle_deal_rule = [{
                          rule_type: ruleType,
                          is_default: 1,
                        }];

                        if (!!bundleDealRule?.length) {
                          bundle_deal_rule[0] = {
                            ...bundle_deal_rule[0],
                            min_amount: values[`bundle_rule_${bundleDealRule[0]}`],
                            ...(ruleType == 1 ? { discount_value: values[`bundle_rule_${bundleDealRule[0]}_value`] } : {}),
                            ...(ruleType == 2 ? { discount_percentage: values[`bundle_rule_${bundleDealRule[0]}_value`] } : {}),
                            ...(ruleType == 3 ? { fix_price: values[`bundle_rule_${bundleDealRule[0]}_value`] } : {}),
                          }

                          for (let idx = 1; idx < bundleDealRule.length; idx++) {
                            bundle_deal_rule.push({
                              min_amount: values[`bundle_rule_${bundleDealRule[idx]}`],
                              ...(ruleType == 1 ? { discount_value: values[`bundle_rule_${bundleDealRule[idx]}_value`] } : {}),
                              ...(ruleType == 2 ? { discount_percentage: values[`bundle_rule_${bundleDealRule[idx]}_value`] } : {}),
                              ...(ruleType == 3 ? { fix_price: values[`bundle_rule_${bundleDealRule[idx]}_value`] } : {}),
                            });
                          }
                        }
                        console.log("campaign create 2", values?.timeValue);
                        const _variables = {
                          campaign_info: {
                            connector_channel_code: paramsQuery.channel,
                            discount_type: +values?.typeDiscount,
                            end_time: dayjs(values?.timeValue[1]).unix(),
                            name: values?.name,
                            source: +paramsQuery.source || 1,
                            ...(//_TYPE_DISCOUNT_BULK_DEAL ||
                              _TYPE_DISCOUNT_PROMOTION_COMBO ? { item_type: 1 } : { item_type: values?.typeItem }),
                            start_time: dayjs(values?.timeValue[0]).unix(),
                            store_id: +values?.store,
                            type: +paramsQuery?.typeCampaign,
                            purchase_limit: values.quantity.value == 2 ? +values?.purchase_limit : null
                          },
                          campaign_items: campaignItems.flatMap((product) => {
                            if (values?.typeItem == 1) {
                              return {
                                // discount_percent: Math.ceil(+values[`campaign-${product?.id}-discount-percent`]),
                                // promotion_price: Math.ceil(+values[`campaign-${product?.id}-promotion_price`]),
                                // promotion_stock: values[`campaign-${product?.id}-purchase_limit`].value == 2 ? +values[`campaign-${product?.id}-purchase_limit_number`] : null,
                                // purchase_limit: values[`campaign-${product?.id}-quantity_per_user`].value == 2 ? +values[`campaign-${product?.id}-quantity_per_user_number`] : null,
                                sc_product_id: product?.id,
                                ref_product_id: product?.ref_id,
                                sc_variant_id: null,
                                sc_variant_sku: null,
                                ref_variant_id: null,
                                sme_variant_id: '',
                                sme_variant_sku: '',
                                ...(_TYPE_DISCOUNT_BULK_DEAL || _TYPE_DISCOUNT_PROMOTION_COMBO ? { is_enable: values[`campaign-${product?.id}-active`] ? 1 : 2 } : {})
                              }
                            }
                            if (values?.typeItem == 2) {
                              return product?.productVariants
                                ?.map(variant => ({
                                  discount_percent: Math.ceil(+values[`campaign-${product?.id}-${variant?.id}-discount-percent`]),// chú ý chỗ này sẽ có CT có, có CT không có
                                  promotion_price: Math.ceil(+values[`campaign-${product?.id}-${variant?.id}-promotion_price`]),
                                  // promotion_stock: values[`campaign-${product?.id}-${variant?.id}-purchase_limit`].value == 2 ? +values[`campaign-${product?.id}-${variant?.id}-purchase_limit_number`] : null,
                                  // purchase_limit: paramsQuery?.channel == 'shopee'
                                  //   ? (values[`campaign-${product?.id}-quantity_per_user`].value == 2 ? +values[`campaign-${product?.id}-quantity_per_user_number`] : null)
                                  //   : (values[`campaign-${product?.id}-${variant?.id}-quantity_per_user`].value == 2 ? +values[`campaign-${product?.id}-${variant?.id}-quantity_per_user_number`] : null),
                                  sc_product_id: product?.id,
                                  sc_variant_id: variant?.id,
                                  sc_variant_sku: variant?.sku,
                                  ref_product_id: product?.ref_id,
                                  ref_variant_id: variant?.ref_id,
                                  sme_variant_id: '',
                                  sme_variant_sku: '',

                                }))
                            }
                          }),
                          ...(_TYPE_DISCOUNT_BULK_DEAL ? { bundle_deal_rule } : {})
                        }
                        console.log(_variables);
                        // return;
                        const { data } = await createCampaign({
                          variables: _variables
                        })
                        const campaign = findCampaign(paramsQuery);
                        const sourceLabel = CAMPAIGN_SOURCE?.find(s => s.value == +paramsQuery?.source)?.label || null;
                        if (data?.mktSaveCampaign?.success) {
                          trackComplete({
                            status: 'success',
                            error_message: null,
                            channel: paramsQuery?.channel || null,
                            source: sourceLabel,
                            template_name: campaign?.label || null,
                            ...storeTracking,
                          });
                          addToast(formatMessage({ defaultMessage: 'Tạo chương trình khuyến mại thành công' }), { appearance: 'success' })
                          history.push(
                            `/marketing/sale-list`
                          )
                        } else {
                          trackComplete({
                            status: 'error',
                            error_message: data?.mktSaveCampaign?.message || null,
                            channel: paramsQuery?.channel || null,
                            source: sourceLabel,
                            template_name: campaign?.label || null,
                            ...storeTracking,
                          });
                          addToast(data?.mktSaveCampaign?.message, { appearance: "error" })
                          history.push(
                            `/marketing/sale-list`
                          )
                        }
                      }
                    }}
                  >
                    {formatMessage({ defaultMessage: 'TẠO CHƯƠNG TRÌNH' })}
                  </button>
                </div>
              </Form>)

          if (preHandle == -1) return <></>
          if (preHandle == 0) return <>{formatMessage({ defaultMessage: "Không tìm thấy chương trình" })}</>
        }}
      </Formik>
    </Fragment>
  );
});

const CamPaignCreateWrapper = () => {
  return (
    <MarketingProvider2>
      <CamPaignCreateV2 />
    </MarketingProvider2>
  )
}

export default CamPaignCreateWrapper;
