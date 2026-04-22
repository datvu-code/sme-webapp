/* eslint-disable no-unused-expressions */
import { useMutation, useQuery } from '@apollo/client';
import { Form, Formik } from "formik";
import queryString from 'querystring';
import React, { Fragment, useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useIntl } from 'react-intl';
import { useHistory, useLocation, useParams } from 'react-router-dom';
import { useToasts } from 'react-toast-notifications';
import { useSubheader } from '../../../../_metronic/layout/_core/MetronicSubheader';
import AuthorizationWrapper from '../../../../components/AuthorizationWrapper';
import { RouterPrompt } from '../../../../components/RouterPrompt';
import mutate_mktApprovedCampaign from '../../../../graphql/mutate_mktApprovedCampaign';
import mutate_mktSaveCampaign from '../../../../graphql/mutate_mktSaveCampaign';
import query_mktFindCampaign from '../../../../graphql/query_mktFindCampaign';
import LoadingDialog from '../../ProductsStore/products-list-draf/dialog/LoadingDialog';
import DetailCampaignEdit2 from '../components/DetailCampaignEdit2';
import InfoCampaign2 from '../components/InfoCampaign2';
import { MarketingProvider2, useMarketingContext2 } from '../contexts/MarketingContext2';
import { CREATE_ON_UPS, IMPACT, LAZADA_CAMPAIGN_TYPE, LAZADA_SPECIAL_TYPE, OPTIONS_TYPE_MARKETING2, SHOPEE_CAMPAIGN_TYPE, TIKTOK_CAMPAIGN_TYPE } from '../contexts/marketing-constants';
import ModalAddProducts from '../dialog/ModalAddProducts';
import DetailCampaignEdit2SubItems from '../components/DetailCampaignEdit2SubItems';
import dayjs from 'dayjs';

const CampaignDetail2 = () => {
  const params = useParams();
  const { formatMessage } = useIntl();
  const location = useLocation();
  const history = useHistory();
  const paramsQuery = queryString.parse(location.search.slice(1, 100000));
  const { addToast } = useToasts();
  const { setBreadcrumbs } = useSubheader();
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [productSelect, setProductSelect] = useState([]);
  const action = paramsQuery?.action;
  const { initialValues, validateSchema, storeOptions, bundleDealRule, ruleType,
    buildStateFromCampaignItems, campaignItems, addCampaignItemsManual, setInfoStore } = useMarketingContext2();

  const [updateCampaign, { loading: loadingUpdateCampaign }] = useMutation(mutate_mktSaveCampaign);
  const { data: campaignDetail } = useQuery(query_mktFindCampaign, {
    variables: { id: Number(params.id) },
    fetchPolicy: 'cache-and-network',
  });

  const findCampaign = (data) => {
    const { connector_channel_code: channel, source, type: typeCampaign } = data
    return (OPTIONS_TYPE_MARKETING2[channel] || [])?.find(cp => {
      return cp.type == typeCampaign && source == cp.source
    })
  }

  const title = useMemo(() => {
    if (campaignDetail?.mktFindCampaign) {
      const campaign = findCampaign(campaignDetail?.mktFindCampaign);
      return campaign?.label || ''
    }
    return ''
  }, [campaignDetail])

  useEffect(() => {
    if (campaignDetail?.mktFindCampaign) {
      const { connector_channel_code: channel, source } = campaignDetail.mktFindCampaign;
      const campaign = findCampaign(campaignDetail?.mktFindCampaign);
      if (!!campaign) {
        setBreadcrumbs([
          { title: (source == 1 ? 'Chương trình của shop trên ' : "Chương trình của sàn trên ") + (channel == 'shopee' ? "Shopee" : "Tiktok") },
          { title: `${action == 'edit' ? 'Chỉnh sửa' : "Chi tiết"} chương trình khuyến mãi sàn` },
          { title: campaign.title },
        ]);
      }
      setInfoStore({
        id: campaignDetail?.mktFindCampaign?.store_id,
        channel: campaignDetail?.mktFindCampaign?.connector_channel_code
      })
    }
  }, [campaignDetail])

  const saleStatus = useMemo(() => {
    const currentDate = new Date();
    if (campaignDetail?.mktFindCampaign?.status == 1) {
      return 'pending'
    }
    else if (
      !!(
        new Date(campaignDetail?.mktFindCampaign?.start_time * 1000) >= currentDate && campaignDetail?.mktFindCampaign?.status == 2
      )
    ) {
      return 'coming_soon';
    } else if (
      !!(
        new Date(campaignDetail?.mktFindCampaign?.start_time * 1000) < currentDate &&
        new Date(campaignDetail?.mktFindCampaign?.end_time * 1000) > currentDate && campaignDetail?.mktFindCampaign?.status == 2
      )
    ) {
      return 'happening';
    } else {
      return 'finished';
    }
  }, [campaignDetail]);

  const hasApproveAction = useMemo(() => {
    const campaignType = campaignDetail?.mktFindCampaign?.type;
    const campaignSource = campaignDetail?.mktFindCampaign?.source;
    const isOther = campaignType == LAZADA_SPECIAL_TYPE;

    const caseExisted = !!Object.values(SHOPEE_CAMPAIGN_TYPE).find(v => v.type == campaignType && v.note == IMPACT && v.source == campaignSource)
      || !!Object.values(TIKTOK_CAMPAIGN_TYPE).find(v => v.type == campaignType && v.note == IMPACT && v.source == campaignSource)
      || !!Object.values(LAZADA_CAMPAIGN_TYPE).find(v => v.type == campaignType && v.note == IMPACT && v.source == campaignSource)

    const caseCreateNew = !!Object.values(SHOPEE_CAMPAIGN_TYPE).find(v => v.type == campaignType && v.note == CREATE_ON_UPS && v.source == campaignSource)
      || !!Object.values(TIKTOK_CAMPAIGN_TYPE).find(v => v.type == campaignType && v.note == CREATE_ON_UPS && v.source == campaignSource)
      || !!Object.values(LAZADA_CAMPAIGN_TYPE).find(v => v.type == campaignType && v.note == CREATE_ON_UPS && v.source == campaignSource)

    return (caseExisted || caseCreateNew) && !isOther
  }, [campaignDetail])

  const [approvedCampaign, { loading: loadingApprovedCampaign }] = useMutation(mutate_mktApprovedCampaign, {
    awaitRefetchQueries: true,
    refetchQueries: ['mktListCampaign', 'mktCampaignAggregate']
  });

  useMemo(() => {
    const check = campaignDetail?.mktFindCampaign?.type == TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_BULK_DEAL.type || campaignDetail?.mktFindCampaign?.type == SHOPEE_CAMPAIGN_TYPE.TYPE_DISCOUNT_PROMOTION_COMBO.type || campaignDetail?.mktFindCampaign?.type == SHOPEE_CAMPAIGN_TYPE.TYPE_ADD_ON_DEAL.type
    buildStateFromCampaignItems({
      type: check ? 'product' : (campaignDetail?.mktFindCampaign?.item_type == 1 ? 'product' : 'variant'),
      infoCampaign: {
        ...campaignDetail?.mktFindCampaign
      }
    })
  }, [campaignDetail])

  const channelDetail = useMemo(() => {
    if (!campaignDetail) return null;
    let { op_connector_channels, mktFindCampaign } = campaignDetail;
    let _store = op_connector_channels.find(
      (_st) => _st.code == mktFindCampaign?.connector_channel_code
    );

    return _store;
  }, [campaignDetail]);

  const onSaveCampaign = async (values, isApproved) => {
    const _TYPE_DISCOUNT_BULK_DEAL = (+values?.type) == TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_BULK_DEAL.type
    const _TYPE_DISCOUNT_PROMOTION_COMBO = (+values?.type) == SHOPEE_CAMPAIGN_TYPE.TYPE_DISCOUNT_PROMOTION_COMBO.type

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
    console.log("sale detail 2", values?.timeValue);
    const variables = {
      is_sync: campaignDetail?.mktFindCampaign?.status == 2 ? 1 : null,
      campaign_info: {
        id: +params?.id,
        connector_channel_code: values?.channel,
        discount_type: +values?.typeDiscount,
        end_time: dayjs(values?.timeValue[1]).unix(),
        name: values?.name,
        source: +values?.source || 1,
        ...(// _TYPE_DISCOUNT_BULK_DEAL ||
          _TYPE_DISCOUNT_PROMOTION_COMBO ? { item_type: 1 } : { item_type: values?.typeItem }),
        start_time: dayjs(values?.timeValue[0]).unix(),
        store_id: +values?.store,
        type: +values?.type,// == 'discount' ? 1 : 2,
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
              discount_percent: Math.ceil(+values[`campaign-${product?.id}-${variant?.id}-discount-percent`]), // chú ý chỗ này sẽ có CT có, có CT không có
              promotion_price: Math.ceil(+values[`campaign-${product?.id}-${variant?.id}-promotion_price`]),
              sc_product_id: product?.id,
              sc_variant_id: variant?.id,
              sc_variant_sku: variant?.sku,
              ref_product_id: product?.ref_id,
              ref_variant_id: variant?.ref_id,
              sme_variant_id: '',
              sme_variant_sku: '',
              ...(_TYPE_DISCOUNT_BULK_DEAL ? { is_enable: values[`campaign-${product?.id}-${variant?.id}-active`] ? 1 : 2 } : {})
            }))
        }
      }),
      ...(_TYPE_DISCOUNT_BULK_DEAL ? { bundle_deal_rule } : {})
    }

    const { data: dataUpdate } = await updateCampaign({ variables });

    if (dataUpdate?.mktSaveCampaign?.success) {
      if (isApproved) {
        const { data: dataSync } = await approvedCampaign({
          variables: {
            list_campaign_id: [+location?.state?.id || +params.id]
          }
        })
        if (dataSync?.mktApprovedCampaign?.success) {
          addToast(formatMessage({ defaultMessage: "Duyệt chương trình khuyến mại thành công" }), { appearance: "success" })
          history.push(`/marketing/sale-list`);
        } else {
          addToast(dataSync?.mktApprovedCampaign?.message || formatMessage({ defaultMessage: 'Có lỗi xảy ra! Xin vui lòng thử lại' }), { appearance: "error" })
          history.push(`/marketing/sale-list`);
        }
      } else {
        if (dataUpdate?.mktSaveCampaign?.success) {
          addToast(formatMessage({ defaultMessage: 'Chỉnh sửa chương trình khuyến mại thành công' }), { appearance: 'success' })
          history.push(`/marketing/sale-list`)
        } else {
          addToast(dataUpdate?.mktSaveCampaign?.message || formatMessage({ defaultMessage: 'Có lỗi xảy ra! Xin vui lòng thử lại' }), { appearance: "error" })
          history.push(`/marketing/sale-list`)
        }
      }
    } else {
      addToast(dataUpdate?.mktSaveCampaign?.message || formatMessage({ defaultMessage: 'Có lỗi xảy ra! Xin vui lòng thử lại' }), { appearance: "error" })
      history.push(`/marketing/sale-list`)
    }
  }

  return (
    <Fragment>
      <LoadingDialog show={loadingApprovedCampaign || loadingUpdateCampaign} />
      <Helmet
        titleTemplate={'UpS - ' + `${title}`}
        defaultTitle={'UpS - ' + `${title}`}
      >
        <meta
          name="description"
          content={'UpS - ' + `${title}`}
        />
      </Helmet>
      <div>
        <Formik
          initialValues={initialValues}
          enableReinitialize
          validationSchema={validateSchema}
        >
          {({ values, setFieldValue, handleSubmit, validateForm, setValues }) => {
            const changed = values['__changed__'];
            return (

              <Form>
                <RouterPrompt
                  when={changed}
                  title={formatMessage({ defaultMessage: 'Bạn đang sửa chi tiết CTKM. Mọi thông tin bạn tạo trước đó sẽ bị xoá nếu bạn thoát màn hình này. Bạn có chắc chắn muốn thoát?' })}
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

                    // const isShopee = values?.channel == 'shopee'
                    // Add value formilk
                    const formValues = { ...values };
                    products.forEach(product => {
                      if (values?.typeItem == 1) {
                        // formValues[`campaign-${product?.id}-discount-value`] = ''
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
                          // formValues[`campaign-${product?.id}-${variant?.id}-quantity_per_user_number`] = 1
                          // if (isShopee) formValues[`campaign-${product?.id}-quantity_per_user`] = OPTIONS_TYPE_LIMIT[0]
                        })
                      }
                    });
                    setValues(formValues);

                    // Build campaign items
                    addCampaignItemsManual({
                      type: values?.typeItem == 2 ? 'variant' : 'product',
                      from: 'modal',
                      infoCampaignItems: infoCampaignItems,
                      channel_code: channelDetail?.code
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

                <InfoCampaign2
                  isEdit
                  saleStatus={saleStatus}
                  isActionView={action != 'edit'}
                  channelDetail={channelDetail}
                />

                <DetailCampaignEdit2
                  idCampaign={params?.id}
                  campaignDetail={campaignDetail?.mktFindCampaign}
                  isActionView={action != 'edit'}
                  productSelect={productSelect}
                  setProductSelect={setProductSelect}
                  setShowAddProduct={setShowAddProduct}
                  channelDetail={channelDetail}
                  saleStatus={saleStatus}
                  subject={values?.type == SHOPEE_CAMPAIGN_TYPE.TYPE_ADD_ON_DEAL.type ? formatMessage({ defaultMessage: 'SẢN PHẨM CHÍNH' }) : formatMessage({ defaultMessage: "SẢN PHẨM KHUYẾN MÃI" })}
                />

                {
                  values?.type == SHOPEE_CAMPAIGN_TYPE.TYPE_ADD_ON_DEAL.type &&
                  <DetailCampaignEdit2SubItems
                    idCampaign={params?.id}
                    campaignDetail={campaignDetail?.mktFindCampaign}
                    isActionView={action != 'edit'}
                    productSelect={productSelect}
                    setProductSelect={setProductSelect}
                    setShowAddProduct={setShowAddProduct}
                    channelDetail={channelDetail}
                    saleStatus={saleStatus}
                    subject={formatMessage({ defaultMessage: 'SẢN PHẨM MUA KÈM' })}
                  />

                }
                <div className='form-group d-flex justify-content-end mt-8 group-button-fixed-bottom pr-10' style={{ zIndex: 10 }}>
                  {action != 'edit' && values?.type != LAZADA_SPECIAL_TYPE && <button
                    className="btn btn-primary btn-elevate"
                    style={{ padding: '10px 20px' }}
                    onClick={async (e) => {
                      e.preventDefault();
                      history.push(
                        `/marketing/sale-list`
                      );
                    }}
                  >
                    {formatMessage({ defaultMessage: 'Đóng' })}
                  </button>}
                  {values?.type == LAZADA_SPECIAL_TYPE && <button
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
                  </button>}
                  {action == 'edit' && <>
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
                      style={{ padding: '10px 20px' }}
                      onClick={async (e) => {
                        e.preventDefault();
                        setFieldValue('__changed__', false)
                        const totalError = await validateForm()
                        if (!values?.frame?.url && values['on_create_schedule_frame']) {
                          addToast(formatMessage({ defaultMessage: 'Vui lòng chọn khung ảnh mẫu' }), { appearance: 'error' })
                          return;
                        }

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

                        console.log(totalError);
                        if (Object.keys(totalError)?.filter((item) => {
                          return !['quantity_per_user_number', 'quantity_number', 'discount_percent', 'discount_value'].includes(item)
                        })?.length > 0) {
                          handleSubmit()
                          return;
                        } else {
                          onSaveCampaign(values, false)
                        }
                      }}
                    >
                      {formatMessage({ defaultMessage: 'CẬP NHẬT' })}
                    </button>
                    <AuthorizationWrapper keys={['marketing_list_approved']}>
                      {saleStatus == 'pending' && hasApproveAction && <button
                        className="btn btn-primary btn-elevate ml-4"
                        style={{ padding: '10px 20px' }}
                        onClick={async (e) => {
                          setFieldValue('__changed__', false)
                          const totalError = await validateForm()
                          if (!values?.frame?.url && values['on_create_schedule_frame']) {
                            addToast(formatMessage({ defaultMessage: 'Vui lòng chọn khung ảnh mẫu' }), { appearance: 'error' })
                            return;
                          }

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
                            return;
                          } else {
                            onSaveCampaign(values, true)
                          }
                        }}
                      >
                        {formatMessage({ defaultMessage: 'DUYỆT' })}
                      </button>
                      }
                    </AuthorizationWrapper>
                  </>}
                </div>
              </Form>)
          }}
        </Formik>

      </div>
    </Fragment>
  );
};

const CampaignDetail2Wrapper = () => {
  return (
    <MarketingProvider2>
      <CampaignDetail2 />
    </MarketingProvider2>
  )
}

export default CampaignDetail2Wrapper;
