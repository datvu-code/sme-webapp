import { useLazyQuery, useMutation, useQuery } from "@apollo/client";
import { ArrowBackIos } from "@material-ui/icons";
import React, { useEffect, useMemo, useState } from "react";
import { Modal } from "react-bootstrap";
import { FormattedMessage, useIntl } from "react-intl";
import { useLocation } from "react-router";
import { useRouteMatch } from "react-router-dom";
import { useToasts } from "react-toast-notifications";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import { Card, CardBody } from "../../../../_metronic/_partials/controls";
import { useSubheader } from "../../../../_metronic/layout/_core/MetronicSubheader";
import mutate_scLoadInfoStore from '../../../../graphql/mutate_scLoadInfoStore';
import mutate_scUpdateStore from '../../../../graphql/mutate_scUpdateStore';
import sc_store from '../../../../graphql/query_sc_store';
import scSaleAuthorizationUrl from '../../../../graphql/scSaleAuthorizationUrl';
import LoadingDialog from "../../ProductsStore/products-list/dialog/LoadingDialog";
import { Helmet } from 'react-helmet-async';
import query_sme_brands from "../../../../graphql/query_sme_brands";
import ChannelsConfirmUnlinkDialog from "./ChannelsConfirmUnlinkDialog";
import AlertMissAttribute from "./AlertMissAttribute";
import { Field, Form, Formik } from "formik";
import Select from "react-select";
import * as Yup from "yup";
import { SmeTextEditor, getContentFromHtml } from "./components/SmeTextEditor";
import makeAnimated from 'react-select/animated';
import { TooltipWrapper } from "../../Finance/payment-reconciliation/common/TooltipWrapper";
import { ReSelectVertical } from "../../../../_metronic/_partials/controls/forms/ReSelectVertical";
import mutate_scUpSetFbStoreConversionConfig from "../../../../graphql/mutate_scUpSetFbStoreConversionConfig";

const animatedComponents = makeAnimated();

const OPTIONS_PRINT_STATUS = [
  { value: 0, label: <FormattedMessage defaultMessage="Theo sàn" /> },
  { value: 1, label: <FormattedMessage defaultMessage="Theo UpBase" /> },
];

const OPTIONS_PRINT_STATUS_UPBASE = [
  { value: 1, label: <FormattedMessage defaultMessage="Theo hàng hoá sàn" /> },
  { value: 2, label: <FormattedMessage defaultMessage="Theo hàng hoá kho" /> },
];

const OPTIONS_NOTE = [
  { value: "tags", label: <FormattedMessage defaultMessage="Tag" /> },
  { value: "message_to_seller", label: <FormattedMessage defaultMessage="Ghi chú người mua" /> },
  { value: "sme_note", label: <FormattedMessage defaultMessage="Ghi chú người bán" /> },
];

const OPTIONS_EVENT_FACEBOOK = [
  { value: 'Purchase', label: <FormattedMessage defaultMessage="Mua hàng (Purchase)" /> },
]

const OPTIONS_STATUS_ORDER = [
  { value: 'PENDING', label: <FormattedMessage defaultMessage="Chờ duyệt" /> },
  { value: 'READY_TO_SHIP', label: <FormattedMessage defaultMessage="Chờ đóng gói" /> },
  { value: 'PROCESSED', label: <FormattedMessage defaultMessage="Đang đóng gói" /> },
  { value: 'SHIPPED', label: <FormattedMessage defaultMessage="Đã giao cho ĐVVC" /> },
  { value: 'TO_CONFIRM_RECEIVE', label: <FormattedMessage defaultMessage="Đã giao cho người mua" /> },
  { value: 'COMPLETED', label: <FormattedMessage defaultMessage="Hoàn thành" /> },
  { value: 'CANCELLED', label: <FormattedMessage defaultMessage="Huỷ" /> },
]


function ChannelsDetailPage() {
  const location = useLocation()
  const { formatMessage } = useIntl()
  const { appendBreadcrumbs } = useSubheader()
  const [storeUnlinkCurrent, setStoreUnlinkCurrent] = useState();
  const [showUpdateStore, setShowUpdateStore] = useState(false);
  const [showConfirmInoice, setShowConfirmInoice] = useState(false);
  const [{ data: dataAuthozie }] = useLazyQuery(scSaleAuthorizationUrl)
  const route = useRouteMatch()
  const { data } = useQuery(sc_store, {
    variables: {
      id: parseInt(route.params.id)
    }
  });

  const { data: dataBrand, loading: loadingBrand } = useQuery(query_sme_brands, {
    fetchPolicy: 'cache-and-network'
  });

  const [scUpdateStore, { loading: loadingUpdateStore }] = useMutation(mutate_scUpdateStore, {
    refetchQueries: ['sc_store'],
    awaitRefetchQueries: true
  });

  const [scUpSetFbStoreConversionConfig, { loading: loadingUpSetFbStoreConversionConfig }] = useMutation(mutate_scUpSetFbStoreConversionConfig, {
    refetchQueries: ['sc_store'],
    awaitRefetchQueries: true
  });

  const [scLoadInfoStore, { loading: loadingScLoadInfoStore }] = useMutation(mutate_scLoadInfoStore, {
    refetchQueries: ['sc_store'],
    awaitRefetchQueries: true
  });



  const { addToast } = useToasts();
  useEffect(() => {
    appendBreadcrumbs({
      title: formatMessage({ defaultMessage: 'Cài đặt' }),
      pathname: `/setting`
    })
    appendBreadcrumbs({
      title: formatMessage({ defaultMessage: 'Kết nối gian hàng' }),
      pathname: `/setting/channels`
    })
  }, [location.pathname])

  useMemo(() => {
    if (!!data?.sc_store?.name)
      setTimeout(() => {
        appendBreadcrumbs({
          title: data?.sc_store?.name,
          pathname: `/setting/channel/${route.params.id}`
        })
      }, 500);
  }, [data?.sc_store?.name, location.pathname])

  useMemo(() => {
    if (!!dataAuthozie && !!dataAuthozie.scSaleAuthorizationUrl && !!dataAuthozie.scSaleAuthorizationUrl.authorization_url) {
      window.location.replace(dataAuthozie.scSaleAuthorizationUrl.authorization_url)
    }

  }, [dataAuthozie])

  const store = data?.sc_store || null

  const channel = (data?.op_connector_channels || []).find(_channel => _channel.code == store?.connector_channel_code)
  const company = useMemo(() => {
    if (!store) {
      return {}
    }
    try {
      return JSON.parse(store.payload)
    } catch (error) {
      return {}
    }
  }, [store]);

  const validationSchema = useMemo(() => {
    if (!store) {
      return {}
    }
    try {
      return JSON.parse(store.payload)
    } catch (error) {
      return {}
    }
  }, [store]);


  const helmetRender = useMemo(
    () => {
      if (!store?.name) return null;

      return (
        <Helmet
          titleTemplate={`${store?.name} - UpS`}
          defaultTitle={`${store?.name} - UpS`}
        >
          <meta name="description" content={`${store?.name} - UpS`} />
        </Helmet>
      )
    }, [store?.name]
  );

  const STATUS = {
    DISCONNECT: 0,
    CONNECTED: 1,
    LOST_CONNECTED: 2,
  }

  function converCountryCode(code) {
    try {
      return new Intl.DisplayNames(['vi'], { type: 'region' }).of(code?.toUpperCase())
    } catch (err) {

    }
  }

  const initialValues = useMemo(() => {
    return {
      label_note: data?.sc_store?.label_note || "",
      label_note_init: data?.sc_store?.label_note || "",
      label_note_for_validate: getContentFromHtml(data?.sc_store?.label_note || "")

    }
  }, [data?.sc_store?.label_note])

  const initialValuesConfigFb = useMemo(() => {
    return {
      store_id: data?.sc_store?.id,
      fb_on_conversion: data?.sc_store?.fb_on_conversion || false,
      fb_event_name: OPTIONS_EVENT_FACEBOOK.find(option =>
        data?.sc_store?.fbStoreConversionConfig?.fb_event_name == option.value
      ),
      order_status: OPTIONS_STATUS_ORDER.filter(option =>
        JSON.parse(data?.sc_store?.fbStoreConversionConfig?.order_status ?? null)?.includes(option.value)
      )
    }
  }, [data?.sc_store])

  return (
    <>
      {helmetRender}
      <Card >
        {
          !!data?.sc_store && (
            <CardBody>
              <div className="mb-5">
                <a href="/setting/channels" style={{ color: '#ff5629' }} > <ArrowBackIos /> {formatMessage({ defaultMessage: 'Quay lại' })}</a>
              </div>

              <div className='row' >
                {store?.connector_channel_code !== 'other' && (
                  <div className='col-2'>
                    {(!!company.logo_url || !!company.shop_logo) ? <img src={company.logo_url || company.shop_logo} style={{ width: '81%' }} /> : <img src={toAbsoluteUrl("/media/default-placeholder.png")} style={{ width: '81%' }} />}
                  </div>
                )}

                <div className='col-10'>
                  <div className='row align-items-start' >

                    <div className="col-4" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <div className='mb-8 d-flex align-items-center'>
                        <p style={{ fontWeight: 'bold', marginBottom: 0 }}><FormattedMessage defaultMessage="Sàn:" /></p>
                        <span className="ml-2">{channel?.name || 'other'}</span>
                      </div>
                      <div className='mb-8 d-flex align-items-center'>
                        <p style={{ fontWeight: 'bold', marginBottom: 0 }}  >
                          <FormattedMessage defaultMessage="Tên công ty:" /> </p>
                        <span className="ml-2" >{store?.company_name || '--'}</span>
                      </div>

                      <div className='mb-8 d-flex align-items-center'>
                        <p style={{ fontWeight: 'bold', marginBottom: 0 }}  >
                          <FormattedMessage defaultMessage="Quốc gia:" /> </p>
                        <span className="ml-2">{converCountryCode(store?.country_code) || '--'}</span>
                      </div>

                      <div className='mb-8 d-flex align-items-center'>
                        <p style={{ fontWeight: 'bold', marginBottom: 0 }}  >
                          <FormattedMessage defaultMessage="Nhãn hàng:" /> </p>
                        <span className="ml-2">{dataBrand?.sme_brands?.find(item => item?.id == store?.sme_brand_id)?.name || '--'}</span>
                      </div>
                    </div>

                    <div className="col-6" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <div className='mb-8 d-flex align-items-center'>
                        <p style={{ fontWeight: 'bold', marginBottom: 0 }} ><FormattedMessage defaultMessage="Tên gian hàng:" /> </p>
                        <span className="ml-2">{store?.name}</span>
                      </div>
                      <div className='mb-8 d-flex align-items-center'>
                        <p style={{ fontWeight: 'bold', marginBottom: 0 }} >
                          <FormattedMessage defaultMessage="Email:" /> </p>
                        <span className="ml-2">{store?.email || '--'}</span>
                      </div>
                      <div className='mb-8 d-flex align-items-center'>
                        <p style={{ fontWeight: 'bold', marginBottom: 0 }} >
                          <FormattedMessage defaultMessage="Trạng thái:" />
                        </p> {store?.connector_channel_code == 'other' ? '--' : store.status !== STATUS['LOST_CONNECTED'] ? <span className="text-success ml-2"><FormattedMessage defaultMessage="Đã kết nối" /></span> :
                          <span className="text-danger ml-2"><FormattedMessage defaultMessage="Mất kết nối" /></span>}
                      </div>
                      <div className='mb-8 d-flex align-items-center'>

                      </div>
                      {/* <div className='mb-8 d-flex align-items-center'>
                      <p style={{ fontWeight: 'bold'}}>
                        <FormattedMessage defaultMessage="Trạng thái kết nối với UpS:" /></p>
                       {!!store.status ?
                        <span className="text-success"><FormattedMessage defaultMessage="Đã kết nối" /></span> 
                        : 
                        <span className="text-danger"><FormattedMessage defaultMessage="Ngắt kết nối" /></span>}
                    </div> */}
                    </div>
                  </div>
                </div>
              </div>
              <div className='mb-4 mt-4'>
                <span style={{ fontWeight: 'bold' }}><FormattedMessage defaultMessage="Hình thức bán hàng:" /> </span> <span style={{ textTransform: "capitalize" }}>{store?.sale_type || "--"}</span>
              </div>
              <div className='mb-4 mt-4'>
                <span style={{ fontWeight: 'bold' }}>
                  <FormattedMessage defaultMessage="Mô tả gian hàng:" /></span>
                <p style={{ whiteSpace: 'pre-wrap' }} dangerouslySetInnerHTML={{ __html: store?.description }} >{ }</p>
              </div>

              {store?.connector_channel_code !== 'other' && store?.connector_channel_code !== 'facebook' && (
                <>
                  <div className='mb-2 mt-4'>
                    <span className='mb-1 d-flex align-items-center'>
                      <span style={{ fontWeight: 'bold' }} className="mr-4">{formatMessage({ defaultMessage: 'Mô tả kèm hình ảnh' })}:</span>
                      <span className="switch" style={{ display: 'inline' }}>
                        <label>
                          <input
                            type={'checkbox'}
                            style={{ background: '#F7F7FA', border: 'none' }}
                            onChange={e => {
                              setShowUpdateStore(true);
                            }}
                            disabled={!store?.status || data?.sc_store?.special_type === 1 || data?.sc_store?.connector_channel_code != 'shopee'}
                            checked={data?.sc_store?.special_type === 1 ? true : false}
                          />
                          <span></span>
                        </label>
                      </span>
                    </span>
                  </div>
                  {data?.sc_store?.special_type === 1 && (
                    <div className="col-12">
                      <i
                        className="font-weight-bold"
                        style={{ fontSize: 12 }}
                      >
                        {formatMessage({ defaultMessage: 'Việc tắt tính năng sẽ gây ảnh hưởng mất dữ liệu mô tả của sản phẩm. Liên hệ CSKH của UpS trường hợp bạn cần hỗ trợ.' })}
                      </i>
                    </div>
                  )}
                </>
              )}

              {store?.connector_channel_code === 'shopee' && (
                <>
                  <div className='mb-2 mt-4'>
                    <span className='mb-1 d-flex align-items-center'>
                      <span style={{ fontWeight: 'bold' }} className="mr-4">{formatMessage({ defaultMessage: 'Quản lý yêu cầu xuất hóa đơn cho Người mua' })}:</span>
                      <span className="switch" style={{ display: 'inline' }}>
                        <label>
                          <input
                            type={'checkbox'}
                            style={{ background: '#F7F7FA', border: 'none' }}
                            onChange={e => {
                              setShowConfirmInoice(true);
                            }}
                            checked={data?.sc_store?.check_invoice === 1 ? true : false}
                          />
                          <span></span>
                        </label>
                      </span>
                    </span>
                  </div>
                </>
              )}

              {(store?.connector_channel_code == 'shopee' || store?.connector_channel_code == 'tiktok') && <div className='my-2'>
                <span className='mb-1 d-flex align-items-center'>
                  <span style={{ fontWeight: 'bold' }} className="mr-4">{formatMessage({ defaultMessage: 'Mẫu phiếu vận đơn:' })}</span>
                  <div className="d-flex">
                    {OPTIONS_PRINT_STATUS?.map(item => (
                      <label key={`item--${item?.value}`} className="radio mr-4">
                        <input
                          type="radio"
                          checked={data?.sc_store?.is_custom_label == item?.value}
                          onChange={async (e) => {
                            let res = await scUpdateStore({
                              variables: {
                                store_id: data?.sc_store?.id || 0,
                                is_custom_label: item?.value,
                              }
                            });

                            if (res?.data?.scUpdateStore?.success) {
                              addToast(res?.data?.scUpdateStore?.message || formatMessage({ defaultMessage: 'Cập nhật gian hàng thành công' }), { appearance: 'success' });
                            } else {
                              addToast(res?.data?.scUpdateStore?.message || res.errors[0].message, { appearance: 'error' });
                            }

                          }}
                        />
                        <span></span>
                        &ensp;{item?.label}
                      </label>
                    ))}</div>
                </span>
                <i className="fs-12">{formatMessage({ defaultMessage: 'Việc chuyển đổi mẫu phiếu vận đơn sẽ chỉ được áp dụng với những đơn hàng mới, có thao tác “Chuẩn bị hàng” trên phần mềm UpS .' })}</i>
              </div>}

              {
                data?.sc_store?.is_custom_label == OPTIONS_PRINT_STATUS[1].value &&
                <div className='mb-1 d-flex align-items-center'>
                  <span style={{ fontWeight: 'bold' }} className="mr-4">{formatMessage({ defaultMessage: 'Loại thông tin:' })}</span>
                  <div className="d-flex">
                    {OPTIONS_PRINT_STATUS_UPBASE?.map(item => (
                      <label key={`item--${item?.value}`} className="radio mr-4">
                        <input
                          type="radio"
                          checked={data?.sc_store?.product_type_in_label == item?.value}
                          onChange={async (e) => {
                            let res = await scUpdateStore({
                              variables: {
                                store_id: data?.sc_store?.id || 0,
                                product_type_in_label: item?.value,
                              }
                            });

                            if (res?.data?.scUpdateStore?.success) {
                              addToast(res?.data?.scUpdateStore?.message || formatMessage({ defaultMessage: 'Cập nhật gian hàng thành công' }), { appearance: 'success' });
                            } else {
                              addToast(res?.data?.scUpdateStore?.message || res.errors[0].message, { appearance: 'error' });
                            }

                          }}
                        />
                        <span></span>
                        &ensp;{item?.label}
                      </label>
                    ))}</div>
                </div>
              }

              {(store?.connector_channel_code == 'shopee' || store?.connector_channel_code == 'tiktok') && data?.sc_store?.is_custom_label == OPTIONS_PRINT_STATUS[1].value && <>
                <div className='my-2 d-flex row'>
                  <span style={{ fontWeight: 'bold', flex: "none" }} className="w-140px col-2">{formatMessage({ defaultMessage: 'Ghi chú vận đơn:' })}</span>
                  <div style={{ width: "100%" }} className="col-7">
                    <Formik
                      initialValues={initialValues}
                      enableReinitialize={true}
                      validateOnChange
                      validationSchema={Yup.object().shape({ label_note_for_validate: Yup.string().max(80, "Ghi chú vận đơn tối đa 80 ký tự") })}
                    >
                      {({ values, validateForm, handleSubmit }) => {
                        return (
                          <Form>
                            <Field
                              name="label_note"
                              component={SmeTextEditor}
                              label={''}
                              required={false}
                              customFeedbackLabel={' '}
                              maxChar={"80"}
                              countChar
                              toolbarCustomButtons={[
                                <div style={{ marginLeft: "auto" }}>
                                  <div style={{ marginBottom: "6px" }}
                                    className="btn btn-primary"
                                    onClick={async () => {
                                      const totalError = await validateForm()
                                      if (Object.keys(totalError)?.length > 0) {
                                        handleSubmit()
                                        return;
                                      } else {
                                        let res = await scUpdateStore({
                                          variables: {
                                            label_note: values['label_note'],
                                            store_id: data?.sc_store?.id || 0,
                                          }
                                        });
                                        if (res?.data?.scUpdateStore?.success) {
                                          addToast(res?.data?.scUpdateStore?.message || formatMessage({ defaultMessage: 'Cập nhật gian hàng thành công' }), { appearance: 'success' });
                                        } else {
                                          addToast(res?.data?.scUpdateStore?.message || res.errors[0].message, { appearance: 'error' });
                                        }
                                      }
                                    }}>Lưu</div>
                                </div>
                              ]}
                              toolbar={{
                                options: ['inline', 'fontSize', 'colorPicker'],
                                inline: {
                                  options: ['bold', 'italic', 'underline'],
                                },
                                colorPicker: {
                                  colors: ["transparent", 'rgb(97,189,109)', 'rgb(26,188,156)', 'rgb(84,172,210)', 'rgb(44,130,201)',
                                    'rgb(147,101,184)', 'rgb(71,85,119)', 'rgb(204,204,204)', 'rgb(65,168,95)', 'rgb(0,168,133)',
                                    'rgb(61,142,185)', 'rgb(41,105,176)', 'rgb(85,57,130)', 'rgb(40,50,78)', 'rgb(0,0,0)',
                                    'rgb(247,218,100)', 'rgb(251,160,38)', 'rgb(235,107,86)', 'rgb(226,80,65)', 'rgb(163,143,132)',
                                    'rgb(239,239,239)', 'rgb(255,255,255)', 'rgb(250,197,28)', 'rgb(243,121,52)', 'rgb(209,72,65)',
                                    'rgb(184,49,47)', 'rgb(124,112,107)', 'rgb(209,213,216)']
                                }
                              }}
                              cols={['col-12', 'col-12']}
                            />
                          </Form>)
                      }}
                    </Formik>
                  </div>
                </div>
                <div className='my-2 d-flex row'>
                  <span style={{ fontWeight: 'bold', flex: "none" }} className="w-140px col-2">{formatMessage({ defaultMessage: 'Thông tin đi kèm:' })}</span>
                  <div style={{ width: "100%" }} className="col-7">
                    <Select
                      options={OPTIONS_NOTE}
                      className="w-100 custom-select-order"
                      style={{ padding: 0 }}
                      value={OPTIONS_NOTE.filter(
                        (_op) => (data?.sc_store?.label_additional_infos || [])?.includes(_op.value)
                      )}
                      isClearable
                      isMulti
                      placeholder={"Chọn thông tin đi kèm"}
                      onChange={async (value) => {
                        const _ = !value?.length ? [] : value?.map(__ => __?.value)
                        let res = await scUpdateStore({
                          variables: {
                            label_additional_infos: _,
                            store_id: data?.sc_store?.id || 0,
                          }
                        });
                      }}
                    />
                  </div>
                </div>
              </>}

              {store?.connector_channel_code !== 'other' && (
                <button onClick={async () => {
                  const { data: dataLoadInfo } = await scLoadInfoStore({
                    variables: {
                      store_id: +route.params.id,
                      connector_channel_code: data?.sc_store?.connector_channel_code
                    }
                  })
                  if (!!dataLoadInfo?.scLoadInfoStore?.success) {
                    addToast('Tải lại thông tin thành công', { appearance: 'success' })
                    return
                  }
                  addToast('Tải lại thông tin thất bại', { appearance: 'error' })
                }} className="btn btn-primary mt-4">Tải lại thông tin</button>
              )}

              {store?.connector_channel_code == 'facebook' && (
                <Formik
                  initialValues={initialValuesConfigFb}
                  enableReinitialize={true}
                  validateOnChange
                  validationSchema={
                    Yup.object().shape({
                      fb_event_name: Yup.object()
                        .nullable()
                        .when('fb_on_conversion', {
                          is: 1,
                          then: schema =>
                            schema
                              .typeError(formatMessage({ defaultMessage: 'Vui lòng chọn sự kiện' }))
                              .required(formatMessage({ defaultMessage: 'Vui lòng chọn sự kiện' })),
                        }),

                      order_status: Yup.array()
                        .nullable()
                        .when('fb_on_conversion', {
                          is: 1,
                          then: schema =>
                            schema
                              .typeError(formatMessage({ defaultMessage: 'Vui lòng chọn trạng thái đơn' }))
                              .required(formatMessage({ defaultMessage: 'Vui lòng chọn trạng thái đơn' })),
                        }),
                    })
                  }
                >
                  {({ values, validateForm, handleSubmit, setFieldValue }) => {
                    return (
                      <Form>
                        <div className="col-5">
                          <div className='mb-2 mt-4 form-group row mb-0'>
                            <span className='mb-1 d-flex align-items-center'>
                              <span style={{ fontWeight: 'bold' }} className="mr-2">{formatMessage({ defaultMessage: 'Đồng bộ dữ liệu mua hàng lên Meta Conversion API' })}:</span>
                              <TooltipWrapper note={formatMessage({ defaultMessage: "Dữ liệu mua sắm sẽ được tổng hợp từ UpS và đẩy lên Facebook, giúp cho việc chạy quảng cáo được hiệu quả hơn." })}>
                                <span style={{ cursor: 'pointer', marginLeft: '4px' }}>  <QuestionIcon /></span>
                              </TooltipWrapper>
                              <span className="switch ml-2" style={{ display: 'inline' }}>
                                <label>
                                  <input
                                    type={'checkbox'}
                                    style={{ background: '#F7F7FA', border: 'none' }}
                                    onChange={e => {
                                      setFieldValue('fb_on_conversion', !values['fb_on_conversion'])
                                    }}
                                    checked={values['fb_on_conversion']}
                                  />
                                  <span></span>
                                </label>
                              </span>
                            </span>
                          </div>
                          {values['fb_on_conversion'] && <div>
                            <div className="form-group row mb-0">
                              <label className="col-sm-3 col-form-label text-left">{formatMessage({ defaultMessage: 'Sự kiện' })} <span className="text-danger">*</span></label>
                              <div className="col-sm-9 d-flex flex-column">
                                <Field
                                  component={ReSelectVertical}
                                  options={OPTIONS_EVENT_FACEBOOK}
                                  placeholder='Chọn'
                                  name='fb_event_name'
                                  label={""}
                                  components={animatedComponents}
                                  isClearable
                                  isMulti={false}
                                  styles={{
                                    container: (styles) => ({
                                      ...styles,
                                      zIndex: 99999999
                                    }),
                                  }}
                                />
                              </div>
                            </div>
                            <div className="form-group row">
                              <label className="col-sm-3 col-form-label text-left">{formatMessage({ defaultMessage: 'Trạng thái đơn' })} <span className="text-danger">*</span></label>
                              <div className="col-sm-9 d-flex flex-column">
                                <Field
                                  label={""}
                                  name='order_status'
                                  component={ReSelectVertical}
                                  options={OPTIONS_STATUS_ORDER}
                                  placeholder='Tất cả'
                                  components={animatedComponents}
                                  isClearable
                                  isMulti
                                  styles={{
                                    container: (styles) => ({
                                      ...styles,
                                      zIndex: 7
                                    }),
                                  }}
                                />
                              </div>
                            </div>

                          </div>}
                          <div className="form-group text-right">
                            <button type="button" className="btn mr-3" style={{ width: 100, background: 'gray', color: 'white' }}>
                              {formatMessage({ defaultMessage: "Hủy" })}
                            </button>
                            <button type="button" className="btn btn-primary" style={{ width: 100 }} onClick={async () => {
                              const totalError = await validateForm()
                              if (Object.keys(totalError)?.length > 0) {
                                handleSubmit()
                                return;
                              } else {
                                console.log(values, 'valuesvalues')
                                let variables = {
                                  store_id: data?.sc_store?.id || 0,
                                  fb_on_conversion: values['fb_on_conversion'] ? 1 : 0,
                                }
                                if (values['fb_on_conversion']) {
                                  variables.fb_event_name = values['fb_event_name']?.value ?? null;
                                  variables.order_status = JSON.stringify(values['order_status']?.map(item => item.value)) ?? null;
                                }
                                let res = await scUpSetFbStoreConversionConfig({
                                  variables: variables
                                });

                                if (res?.data?.scUpSetFbStoreConversionConfig?.success) {
                                  addToast(res?.data?.scUpSetFbStoreConversionConfig?.message || formatMessage({ defaultMessage: 'Cập nhật gian hàng thành công' }), { appearance: 'success' });
                                } else {
                                  addToast(res?.data?.scUpSetFbStoreConversionConfig?.message || res.errors[0].message, { appearance: 'error' });
                                }
                              }
                            }}>
                              {formatMessage({ defaultMessage: "Cập nhật" })}
                            </button>
                          </div>
                        </div>
                      </Form>)
                  }}
                </Formik>
              )}
            </CardBody>
          )
        }
      </Card>
      <AlertMissAttribute store={store} channel={channel} />
      <LoadingDialog show={loadingUpdateStore || loadingScLoadInfoStore ||loadingUpSetFbStoreConversionConfig} />

      <Modal
        onHide={() => setShowUpdateStore(false)}
        show={showUpdateStore}
        aria-labelledby="example-modal-sizes-title-lg"
        centered
        size='md'
      >
        <div className="d-flex mt-6 mx-8">
          <p>{formatMessage({ defaultMessage: 'Chỉ bật tính năng đối với gian hàng khi tạo/sửa sản phẩm trên sàn Shopee có phần mô tả sản phẩm như hình' })}:</p>
        </div>
        <div className="mt-6 mb-8 mx-8">
          <img
            src={`${toAbsoluteUrl("/media/description_extend.png")}`}
            alt="image"
            style={{ width: "100%" }}
          />
          <p>{formatMessage({ defaultMessage: 'Bạn có chắc chắn gian hàng của bạn được nhập mô tả kèm hình ảnh? Lưu ý: Bạn sẽ không thể tắt tính năng này nên cần cân nhắc kỹ trước khi bật tính năng' })}</p>
        </div>
        <div className="form-group mb-8 mx-16 text-center mt-4">
          <button
            type="button"
            className="btn btn-outline-primary btn-elevate mr-6"
            style={{ width: '46%' }}
            onClick={e => {
              e.preventDefault()
              setShowUpdateStore(false)
            }}
          >
            {formatMessage({ defaultMessage: 'HUỶ' })}
          </button>
          <button
            type="button"
            className="btn btn-primary btn-elevate"
            style={{ width: '46%' }}
            onClick={async e => {
              e.preventDefault();

              setShowUpdateStore(false);
              let res = await scUpdateStore({
                variables: {
                  store_id: data?.sc_store?.id || 0,
                  special_type: data?.sc_store?.special_type === 1 ? 0 : 1,
                }
              });
              if (res?.data?.scUpdateStore?.success) {
                addToast(res?.data?.scUpdateStore?.message || formatMessage({ defaultMessage: 'Cập nhật loại gian hàng thành công' }), { appearance: 'success' });
              } else {
                addToast(res?.data?.scUpdateStore?.message || res.errors[0].message, { appearance: 'error' });
              }
            }}
          >
            {formatMessage({ defaultMessage: 'BẬT TÍNH NĂNG' })}
          </button>
        </div>
      </Modal>

      <Modal
        onHide={() => setShowConfirmInoice(false)}
        show={showConfirmInoice}
        aria-labelledby="example-modal-sizes-title-lg"
        centered
        size='md'
      >
        <div className="d-flex mt-6 mx-8">
          {data?.sc_store?.check_invoice === 0
            ? formatMessage({
              defaultMessage:
                'Hệ thống sẽ ghi nhận các đơn hàng có yêu cầu xuất hoá đơn cho người mua',
            })
            : formatMessage({
              defaultMessage:
                'Hệ thống sẽ không ghi nhận các đơn hàng có yêu cầu xuất hoá đơn cho người mua',
            })}
        </div>
        <div className="form-group mb-8 mx-16 text-center mt-4">
          <button
            type="button"
            className="btn btn-outline-primary btn-elevate mr-6"
            style={{ width: '46%' }}
            onClick={e => {
              e.preventDefault()
              setShowConfirmInoice(false)
            }}
          >
            {formatMessage({ defaultMessage: 'HUỶ' })}
          </button>
          <button
            type="button"
            className="btn btn-primary btn-elevate"
            style={{ width: '46%' }}
            onClick={async e => {
              e.preventDefault();

              setShowConfirmInoice(false);
              let res = await scUpdateStore({
                variables: {
                  store_id: data?.sc_store?.id || 0,
                  check_invoice: data?.sc_store?.check_invoice === 1 ? 0 : 1,
                }
              });
              if (res?.data?.scUpdateStore?.success) {
                addToast(res?.data?.scUpdateStore?.message || formatMessage({ defaultMessage: 'Cập nhật cấu hình gian hàng thành công' }), { appearance: 'success' });
              } else {
                addToast(res?.data?.scUpdateStore?.message || res.errors[0].message, { appearance: 'error' });
              }
            }}
          >
            {formatMessage({ defaultMessage: 'XÁC NHẬN' })}
          </button>
        </div>
      </Modal>
      <ChannelsConfirmUnlinkDialog
        show={!!storeUnlinkCurrent}
        storeUnlinkCurrent={storeUnlinkCurrent}
        onHide={() => {
          setStoreUnlinkCurrent(null)
        }}
      />
    </>
  );
}

export default ChannelsDetailPage;
const QuestionIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-question-circle-fill" viewBox="0 0 16 16">
  <path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0M5.496 6.033h.825c.138 0 .248-.113.266-.25.09-.656.54-1.134 1.342-1.134.686 0 1.314.343 1.314 1.168 0 .635-.374.927-.965 1.371-.673.489-1.206 1.06-1.168 1.987l.003.217a.25.25 0 0 0 .25.246h.811a.25.25 0 0 0 .25-.25v-.105c0-.718.273-.927 1.01-1.486.609-.463 1.244-.977 1.244-2.056 0-1.511-1.276-2.241-2.673-2.241-1.267 0-2.655.59-2.75 2.286a.237.237 0 0 0 .241.247m2.325 6.443c.61 0 1.029-.394 1.029-.927 0-.552-.42-.94-1.029-.94-.584 0-1.009.388-1.009.94 0 .533.425.927 1.01.927z" />
</svg>