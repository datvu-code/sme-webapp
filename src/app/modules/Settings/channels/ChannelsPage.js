import { useLazyQuery, useMutation, useQuery } from "@apollo/client";
import clsx from "clsx";
import dayjs from 'dayjs';
import _ from 'lodash';
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Dropdown } from "react-bootstrap";
import 'react-bootstrap-table-next/dist/react-bootstrap-table2.min.css';
import { Helmet } from 'react-helmet-async';
import { FormattedMessage, useIntl } from "react-intl";
import { useLocation } from "react-router-dom";
import { useToasts } from "react-toast-notifications";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import AuthorizationWrapper from "../../../../components/AuthorizationWrapper";
import ModalTrackingLoadOrder from "../../../../components/ModalTrackingLoadOrder";
import mutate_scDisconnectStoreChannelOther from "../../../../graphql/mutate_scDisconnectStoreChannelOther";
import mutate_scProductLoad from "../../../../graphql/mutate_scProductLoad";
import mutate_scSyncCategory from "../../../../graphql/mutate_scSyncCategory";
import query_ScGetActiveProductSyncJob from "../../../../graphql/query_ScGetActiveProductSyncJob";
import query_scFindStoreProductSync from "../../../../graphql/query_scFindStoreProductSync";
import query_scGetTrackingLoadOrder from "../../../../graphql/query_scGetTrackingLoadOrder";
import query_stores_channel from '../../../../graphql/query_stores_channel';
import scSaleAuthorizationUrl from '../../../../graphql/scSaleAuthorizationUrl';
import { TooltipWrapper } from "../../Finance/payment-reconciliation/common/TooltipWrapper";
import LoadingDialog from "../../ProductsStore/products-list/dialog/LoadingDialog";
import ChannelsConfirmUnlinkDialog from "./ChannelsConfirmUnlinkDialog";
import ConfirmDeleteStoreDialog from "./ConfirmDeleteStoreDialog";
import ModalDownloadBrand from "./ModalDownloadBrand";
import ModalDownloadBrandProcess from "./ModalDownloadBrandProcess";
import ReloadProductModal from "./components/ReloadProductModal";
import query_scGetLastJobTracking from "../../../../graphql/query_scGetLastJobTracking";
import query_scJobTracking from "../../../../graphql/query_scJobTracking";
import mutate_scSyncBrandByCategory from "../../../../graphql/mutate_scSyncBrandByCategory";
import ModalUpdateBrand from "./components/ModalUpdateBrand";
import query_sme_brands from "../../../../graphql/query_sme_brands";
import ModalTrackingLoadRating from "./components/ModalTrackingLoadRating"
import DialogConnectChannelAuthTypeKey from "./DialogConnectChannelAuthTypeKey";
import mutate_scLoadAttributeMissing from "../../../../graphql/mutate_scLoadAttributeMissing";
import ModalLoadAttributeMissing from "./components/ModalLoadAttributeMissing";
import { useSelector } from "react-redux";
import { CHANNEL_FACEBOOK } from '../../../../constants'
import { get_on_boarding_key, store_button_action, store_button_action_reload_orders_option, store_button_action_reload_products_option } from "../../../../utils/onboardingKey";
import { TableBasic, DropdownWrapper } from "@/ui/common";
const POLL_TIME = 5000;

export default function ChannelsPage() {
  const location = useLocation()
  const { formatMessage } = useIntl()
  const [storeUnlinkCurrent, setStoreUnlinkCurrent] = useState()
  const [authorize, { data: dataAuthozie }] = useLazyQuery(scSaleAuthorizationUrl)
  const { addToast } = useToasts();
  const [typeLoadOrder, setTypeLoadOrder] = useState(null);
  const [dataDeleteStoreDialog, setDataDeleteStoreDialog] = useState({
    isOpen: false,
    idStore: null
  });
  const [loadingReload, setLoadingReload] = useState(false);
  const [addStoreDialog, setAddStoreDialog] = useState(null)
  const listMissAttributes = useSelector((state) => state?.alert?.listMissAttributes || [])
  const [trackingLoaderOrderModal, setshowModalTrackingAndLoadOrder] = useState(false);
  const [reloadProductModal, setReloadProductModal] = useState(false);
  const [storeLoadRating, setStoreLoadRating] = useState(null)
  const [currentInfoStore, setCurrentInfoStore] = useState(null);
  const [idTrackingOrder, setIdTrackingOrder] = useState(null);
  const [idProductSync, setIdProductSync] = useState(null);
  const [showModalLoadAttribute, setShowModalLoadAttribute] = useState({ open: false, store: null }); //]
  const [pollTime, setPoolTime] = useState(0);
  const [popupDownloadBrand, setPopupDownloadBrand] = useState({
    open: false, // mở popup chọn ngành hàng
    store: null, // currentStore
    openProcessPopup: false, // mở popup tải thương hiệu (openProcessPopup & open = false)
  })
  const [reloadProductData, setReloadProductData] = useState({
    progressBar: 0,
    totalProductSuccess: 0,
    totalProductFailures: 0
  });

  const [pollTimeJobTracking, setPollTimeJobTracking] = useState(0);
  const [trackingId, setTrackingId] = useState(0);
  const [progressBar, setProgress] = useState({ success: 0, failed: 0, progress: 0 })
  const [updateBrand, setUpdateBrand] = useState(false)
  const [id, setId] = useState(null)
  const [syncBrandByCategory] = useMutation(mutate_scSyncBrandByCategory)
  const [getLastJobTracking] = useLazyQuery(query_scGetLastJobTracking)
  const [scSyncCategory] = useMutation(mutate_scSyncCategory, {
  });
  const [scProductLoad, { loading: loadingProductload }] = useMutation(mutate_scProductLoad);
  const [loadAttribute] = useMutation(mutate_scLoadAttributeMissing);
  const [deleteStoreOther, { loading: loadingDeleteStoreOther }] = useMutation(mutate_scDisconnectStoreChannelOther, {
    refetchQueries: ['sc_store', 'sc_stores'],
    awaitRefetchQueries: true
  });

  const { data: dataTrackingOrder, loading: loadingTrackingOrder, refetch: refetchGetTrackingSme } = useQuery(query_scGetTrackingLoadOrder, {

  });

  const { data: dataBrand, loading: loadingBrand } = useQuery(query_sme_brands, {
    fetchPolicy: 'cache-and-network'
  });

  useEffect(() => {

    // Hàm để gọi lại API
    if (dataTrackingOrder?.scGetTrackingLoadOrder?.trackingLoadOrder?.length > 0) {
      const callAPI = () => {

        refetchGetTrackingSme(); // Gọi lại API bằng cách sử dụng refetch
      };

      if (!idTrackingOrder) {
        setIdTrackingOrder(dataTrackingOrder?.scGetTrackingLoadOrder?.trackingLoadOrder?.find(element => (element.store_id == currentInfoStore?.id && element.type == typeLoadOrder))?.id)
      }


      // Sử dụng setInterval để gọi lại hàm callAPI cách nhau 2s
      const interval = setInterval(callAPI, 1000);

      // Trả về một hàm từ useEffect để dọn dẹp khi component unmount
      return () => clearInterval(interval);
    }


  }, [dataTrackingOrder, refetchGetTrackingSme, loadingTrackingOrder, currentInfoStore]);

  const { data, loading, refetch } = useQuery(query_stores_channel, {
    fetchPolicy: 'network-only',
    variables: {
      context: 'order'
    }
  })

  useEffect(() => {
    if (location.state?.reloadStore) {
      setTimeout(() => {
        refetch()
      }, 500);
    }
  }, [location.state?.reloadStore])

  // ============ Reload Product ===============
  const [getActiveProductSyncJob] = useLazyQuery(query_ScGetActiveProductSyncJob)
  const onReloadProduct = async (store_id) => {
    if (!store_id) return
    const { data: dataScGetActiveProductSyncJob } = await getActiveProductSyncJob({
      fetchPolicy: "cache-and-network",
      variables: {
        st_sync_store_id: store_id
      }
    })
    if (dataScGetActiveProductSyncJob?.scGetActiveProductSyncJob?.id) { // nếu có tiến trình đang chạy thì hiện lại tiến trình đó
      setIdProductSync(+dataScGetActiveProductSyncJob?.scGetActiveProductSyncJob?.id)
      setPoolTime(2000)
      return
    }
    let { data: dataProductLoad, errors } = await scProductLoad({ variables: { store_id: store_id } })
    if (dataProductLoad?.scProductLoad?.success && store_id) {
      onReloadProduct(store_id) // thực hiện lại để lấy tiến trình
      addToast(dataProductLoad?.scProductLoad?.message || 'Đang tải lại sản phẩm', { appearance: 'success' });
    } else {
      addToast(dataProductLoad?.scProductLoad?.message || errors[0].message, { appearance: 'error' });
    }

  }
  // const [getActiveProductSyncJob, { data: dataScGetActiveProductSyncJob, error }] = useLazyQuery(query_ScGetActiveProductSyncJob, {
  //   fetchPolicy: "cache-and-network",
  //   variables: {
  //     st_sync_store_id: currentInfoStore?.id
  //   },
  //   onCompleted: async () => {
  //     if (!currentInfoStore?.id) return
  //     if (dataScGetActiveProductSyncJob?.scGetActiveProductSyncJob?.id) {
  //       setIdProductSync(+dataScGetActiveProductSyncJob?.scGetActiveProductSyncJob?.id)
  //       setPoolTime(2000)
  //       return
  //     }
  //     let { data: dataProductLoad, errors } = await scProductLoad({ variables: { store_id: currentInfoStore?.id } })
  //     if (dataProductLoad?.scProductLoad?.success && currentInfoStore?.id) {
  //       getActiveProductSyncJob({
  //         variables: {
  //           st_sync_store_id: currentInfoStore?.id
  //         }
  //       })
  //       addToast(dataProductLoad?.scProductLoad?.message || 'Đang tải lại sản phẩm', { appearance: 'success' });
  //     } else {
  //       addToast(dataProductLoad?.scProductLoad?.message || errors[0].message, { appearance: 'error' });
  //     }
  //   }
  // })

  //============= tải lại thương hiệu =================
  async function _syncBrandByCategory(connector_channel_code, list_category_id, store_id) {
    const { data } = await syncBrandByCategory({
      variables: {
        connector_channel_code,
        list_category_id,
        store_id
      }
    })

    if (data?.scSyncBrandByCategory?.tracking_id) {
      setTrackingId(data.scSyncBrandByCategory.tracking_id);
      setPollTimeJobTracking(POLL_TIME);
    }

  }

  const { data: dataJobTrackingSync } = useQuery(query_scJobTracking,
    {
      fetchPolicy: "no-cache",
      variables: {
        id: trackingId
      },
      pollInterval: !!trackingId ? pollTimeJobTracking : 0,
      skip: !trackingId
    }
  )

  useMemo(() => {
    if (!dataJobTrackingSync) return;
    let failedJob = dataJobTrackingSync?.sc_job_tracking?.failed_job;
    let successJob = dataJobTrackingSync?.sc_job_tracking?.success_job;
    let totalJob = dataJobTrackingSync?.sc_job_tracking?.total_job;

    if (totalJob > 0) {
      let _progressBar = Math.floor(((successJob + failedJob) / totalJob) * 100);
      if (_progressBar > progressBar.progress)
        setProgress({
          success: successJob,
          failed: failedJob,
          progress: _progressBar > 100 ? 100 : _progressBar
        })
    }

    if (successJob + failedJob >= totalJob) {
      setPollTimeJobTracking(0); //
    }
  }, [dataJobTrackingSync])
  //==============================

  const handleReloadProduct = async (row) => {
    setCurrentInfoStore(row)
    onReloadProduct(row?.id)
    // getActiveProductSyncJob({
    //   variables: {
    //     st_sync_store_id: row?.id
    //   }
    // })
    setReloadProductModal(true)
  }

  const { data: dataFindStoreProductSync } = useQuery(query_scFindStoreProductSync, {
    fetchPolicy: "cache-and-network",
    variables: {
      id: idProductSync
    },
    pollInterval: (pollTime && !!idProductSync) ? pollTime : 0,
  })

  useMemo(() => {
    if (!dataFindStoreProductSync) return;

    const totalProduct = dataFindStoreProductSync?.scFindStoreProductSync?.st_sync_total_product
    const totalProductProcessed = dataFindStoreProductSync?.scFindStoreProductSync?.st_sync_total_product_processed
    const progressBar = ((totalProductProcessed / totalProduct) * 100).toFixed()
    const totalProductSuccess = dataFindStoreProductSync?.scFindStoreProductSync?.total_product_success
    const totalProductFailures = dataFindStoreProductSync?.scFindStoreProductSync?.total_product_fail
    if (dataFindStoreProductSync?.scFindStoreProductSync?.st_sync_status == 2) {
      setReloadProductData({
        progressBar: 100,
        totalProductSuccess,
        totalProductFailures,
      })
      setPoolTime(0);
    }
    else {
      setReloadProductData({
        progressBar,
        totalProductSuccess,
        totalProductFailures
      })
    }

  }, [dataFindStoreProductSync])


  // ============ Reload Product ===============
  useMemo(() => {
    if (!!dataAuthozie && !!dataAuthozie.scSaleAuthorizationUrl && !!dataAuthozie.scSaleAuthorizationUrl.authorization_url) {
      window.location.replace(dataAuthozie.scSaleAuthorizationUrl.authorization_url)
    }

  }, [dataAuthozie]);


  const nameStore = (row) => {
    let channel = (data?.op_connector_channels || []).find(_channel => _channel.code == row.connector_channel_code)
    return (
      <div style={{ cursor: 'pointer' }} onClick={() => window.open(`/setting/channel/${row.id}`, '_blank')}>
        {!!channel && <img src={channel.logo_asset_url} className={` mr-3`} style={{ width: 24, height: 24 }} />}
        <span className={`font-size-h7`}>
          {row.name}
        </span>
      </div>
    );
  }

  const setInfoLoadOrder = (data_store, type) => {
    setCurrentInfoStore(data_store)
    setTypeLoadOrder(type)
    setshowModalTrackingAndLoadOrder(true)
  }

  const STATUS = {
    DISCONNECT: 0,
    CONNECTED: 1,
    LOST_CONNECTED: 2,
  }


  const statusStore = useCallback((row) => {

    switch (row?.status) {
      case STATUS['CONNECTED']:
        return <span style={{ color: '#3DA153' }}><FormattedMessage defaultMessage="Đã kết nối" /></span>
      case STATUS['LOST_CONNECTED']:
        return <div className="d-flex align-items-center justify-content-center">
          <span style={{ color: '#FF0000' }}><FormattedMessage defaultMessage="Mất kết nối" /></span>
          <TooltipWrapper note={formatMessage({ defaultMessage: "Gian hàng bị hết hạn uỷ quyền, vui lòng kết nối lại." })}>
            <img style={{ cursor: 'pointer', marginLeft: '4px' }} src={toAbsoluteUrl("/media/warningsvg.svg")}></img>
          </TooltipWrapper>

        </div>
      default:
        return <span style={{ color: '#FF0000' }}><FormattedMessage defaultMessage="Ngắt kết nối" /></span>
    }
  }, [data])


  const formatAuthorizeTime = useCallback((authorization_expired_at) => {
    let view;

    if (!authorization_expired_at) {
      view = <span>
        {formatMessage({ defaultMessage: 'Không giới hạn' })}
      </span>
    }

    if (!!authorization_expired_at) {
      let [daysStill, hoursStill] = [
        dayjs(authorization_expired_at).diff(dayjs(), 'days'),
        dayjs(authorization_expired_at).diff(dayjs(), 'hours'),
      ];
      const hours = hoursStill - daysStill * 24
      const textStill = formatMessage({ defaultMessage: `còn {time} {date_type}` }, {
        time: daysStill > 0 ? daysStill : (hours <= 0 ? '0' : hours > 10 ? hours : `0${hours}`),
        date_type: (daysStill > 0 || hours <= 0) ? 'ngày' : 'giờ'
      })

      view = <div className="d-flex align-items-center justify-content-center">
        <span className="mr-2">
          {dayjs(authorization_expired_at).format('DD/MM/YYYY HH:mm')}
        </span>
        (<span className={clsx(daysStill < 8 && 'text-danger')}>
          {textStill}
        </span>)
      </div>
    }

    return view;
  }, []);

      const columns = [
      {
        title: formatMessage({ defaultMessage: "Tên gian hàng" }),
        dataIndex: "name",
        key: "name",
        render: (_, store) => nameStore(store),
        width: 250,
      },
      {
        title: formatMessage({ defaultMessage: "Trạng thái" }),
        key: "status",
        align: "center",
        width: 120,
        render: (_, store) =>
          store?.connector_channel_code === "other"
            ? "--"
            : <span>{statusStore(store)}</span>,
      },
      {
        title: formatMessage({ defaultMessage: "Quốc gia" }),
        key: "country",
        align: "center",
        width: 100,
        render: (_, store) =>
          converCountryCode(store?.country_code) || "--",
      },
      {
        title: formatMessage({ defaultMessage: "Thời gian hết hạn ủy quyền" }),
        key: "expired",
        align: "center",
        width: 200,
        render: (_, store) =>
          store?.connector_channel_code === "other"
            ? "--"
            : formatAuthorizeTime(store?.authorization_expired_at),
      },
      {
        title: formatMessage({ defaultMessage: "Nhãn hàng" }),
        key: "brand",
        align: "center",
        width: 150,
        render: (_, store) =>
          dataBrand?.sme_brands?.find(item => item?.id == store?.sme_brand_id)?.name || "--",
      },
      {
        title: formatMessage({ defaultMessage: "Thao tác" }),
        key: "action",
        align: "center",
        width: 120,
        render: (_, store) => {
          const isLastConnected = id_store_last_connected == store?.id;
          return actionStore(store, listMissAttributes, isLastConnected);
        },
      },
    ];

    const actionStore = useCallback((row, listMissAttributes, isLastConnected) => {
      const miss = listMissAttributes?.find(_ => _?.store?.id == row?.id)

      const isFacebook = row?.connector_channel_code == CHANNEL_FACEBOOK
      const is_fb_bussiness = isFacebook && !!row?.fb_business_id

      const options = [
        // Xem chi tiết
        {
          label: formatMessage({ defaultMessage: 'Xem chi tiết' }),
          authKeys: ['setting_channel_detail'],
          onClick: (e) => {
            e.preventDefault()
            window.open(`/setting/channel/${row.id}`, '_blank')
          }
        },

        // Cập nhật nhãn hàng
        {
          label: formatMessage({ defaultMessage: 'Cập nhật nhãn hàng' }),
          authKeys: ['setting_channel_action'],
          onClick: () => {
            setUpdateBrand(true)
            setId(row)
          }
        },

        // Kết nối lại
        {
          label: <FormattedMessage defaultMessage="Kết nối lại" />,
          authKeys: ['setting_channel_action'],
          condition: row?.connector_channel_code !== 'other',
          onClick: () => {
            if (row?.connector_channel_code === 'upbase') {
              setAddStoreDialog({
                channelSelected: row?.connector_channel_code,
                name: row?.connector_channel_code
              })
            } else {
              authorize({
                variables: {
                  connector_channel_code: row.connector_channel_code
                }
              })
            }
          }
        },

        // Ngắt kết nối
        {
          label: <FormattedMessage defaultMessage="Ngắt kết nối" />,
          authKeys: ['setting_channel_action'],
          condition: row?.connector_channel_code !== 'other' && !!row.status,
          onClick: () => setStoreUnlinkCurrent(row.id)
        },

        // Tải lại danh mục
        {
          label: formatMessage({ defaultMessage: 'Tải lại danh mục' }),
          authKeys: ['setting_channel_action'],
          condition:
            row.status !== STATUS['LOST_CONNECTED'] &&
            row?.connector_channel_code !== 'other' &&
            row.connector_channel_code !== 'lazada' &&
            row.connector_channel_code !== 'haravan' &&
            !isFacebook &&
            row.status != 0,
          onClick: async (e) => {
            e.preventDefault()
            addToast(formatMessage({ defaultMessage: 'Hệ thống đang thực hiện tải lại danh mục' }), { appearance: 'success' })

            setLoadingReload(true)
            const res = await scSyncCategory({
              variables: {
                connector_channel_code: row.connector_channel_code,
                store_id: row.id,
              }
            })
            setLoadingReload(false)

            if (res?.data?.scSyncCategory?.success) {
              addToast(formatMessage({ defaultMessage: 'Đã tải lại danh mục' }), { appearance: 'success' })
            } else {
              addToast(res?.data?.scSyncCategory?.message || res.errors[0].message, { appearance: 'error' })
            }
          }
        },

        // Tải lại đơn hàng
        {
          label: formatMessage({ defaultMessage: 'Tải lại đơn hàng' }),
          authKeys: ['setting_channel_action'],
          condition:
            (row?.connector_channel_code !== 'other' || is_fb_bussiness) &&
            row.status !== STATUS['LOST_CONNECTED'] &&
            !!row.status,
          onClick: () => setInfoLoadOrder(row, 1)
        },

        // Tải lại đơn hoàn
        {
          label: formatMessage({ defaultMessage: 'Tải lại đơn hoàn' }),
          authKeys: ['setting_channel_action'],
          condition:
            row?.connector_channel_code !== 'other' &&
            row.connector_channel_code !== 'haravan' &&
            row.connector_channel_code !== 'upbase' &&
            row.connector_channel_code !== 'tiki' &&
            !isFacebook &&
            row.status !== STATUS['LOST_CONNECTED'] &&
            !!row.status,
          onClick: () => setInfoLoadOrder(row, 2)
        },

        // Xóa gian hàng
        {
          label: formatMessage({ defaultMessage: 'Xóa gian hàng' }),
          authKeys: ['setting_channel_action'],
          condition: row?.connector_channel_code === 'other',
          onClick: () => {
            setDataDeleteStoreDialog({
              isOpen: true,
              idStore: row?.id
            })
          }
        },

        // Tải lại sản phẩm
        {
          label: formatMessage({ defaultMessage: 'Tải lại sản phẩm' }),
          authKeys: ['setting_channel_action'],
          condition:
            (row?.connector_channel_code !== 'other' || is_fb_bussiness) &&
            row.status !== STATUS['LOST_CONNECTED'],
          onClick: () => handleReloadProduct(row)
        },

        // Tải thuộc tính
        {
          label: formatMessage({ defaultMessage: 'Tải thuộc tính' }),
          authKeys: ['setting_channel_action'],
          condition: !!miss && !isFacebook,
          onClick: async () => {
            const { data } = await loadAttribute({ variables: { store_id: row?.id } })
            const tracking_id = data?.scLoadAttributeMissing?.tracking_id

            setTrackingId(tracking_id)
            setPollTimeJobTracking(2000)
            setShowModalLoadAttribute({ open: true, store: row })
          }
        },

        // Tải thương hiệu
        {
          label: formatMessage({ defaultMessage: 'Tải thương hiệu' }),
          authKeys: ['setting_channel_action'],
          condition:
            row?.connector_channel_code !== 'other' &&
            row?.status !== STATUS['LOST_CONNECTED'] &&
            (row?.connector_channel_code === 'shopee' ||
              row?.connector_channel_code === 'tiktok' ||
              row?.connector_channel_code === 'upbase') &&
            row?.status != 0,
          onClick: async (e) => {
            e.preventDefault();

            const { data: dataLastJobStracking } = await getLastJobTracking({
              variables: {
                store_id: row.id
              },
              fetchPolicy: "no-cache"
            });

            let activeTrackingId = dataLastJobStracking?.scGetLastJobTracking?.id;
            let total_job = dataLastJobStracking?.scGetLastJobTracking?.total_job;
            let success_job = dataLastJobStracking?.scGetLastJobTracking?.success_job;
            let failed_job = dataLastJobStracking?.scGetLastJobTracking?.failed_job;

            if (total_job == success_job + failed_job) activeTrackingId = 0;

            if (activeTrackingId) {
              setPopupDownloadBrand({
                open: false,
                store: row,
                openProcessPopup: true
              });
              setTrackingId(activeTrackingId);
              setPollTimeJobTracking(POLL_TIME);
            } else {
              if (
                row.connector_channel_code === 'shopee' ||
                row.connector_channel_code === 'tiktok' ||
                row.connector_channel_code === 'upbase'
              ) {
                setPopupDownloadBrand({
                  open: true,
                  store: row,
                  openProcessPopup: false
                });
              }
            }
          }
        },

        // Tải đánh giá
        {
          label: formatMessage({ defaultMessage: 'Tải đánh giá' }),
          authKeys: ['setting_channel_action'],
          condition:
            row.status == STATUS['CONNECTED'] &&
            row?.connector_channel_code !== 'other' &&
            row.connector_channel_code !== 'tiktok' &&
            row.connector_channel_code !== 'haravan' &&
            row.connector_channel_code !== 'upbase' &&
            row.connector_channel_code !== 'tiki' &&
            !isFacebook,
          onClick: () => {
            setStoreLoadRating(row)
          }
        }
      ]

      return (
        <DropdownWrapper
          toggle={formatMessage({ defaultMessage: 'Chọn' })}
          drop="down"
          toggleProps={{
            id: isLastConnected
              ? get_on_boarding_key(location.pathname, store_button_action)
              : ""
          }}
          options={options}
        />
      )
    }, [data])

  function converCountryCode(code) {
    try {
      return new Intl.DisplayNames(['vi'], { type: 'region' }).of(code?.toUpperCase())
    } catch (err) {

    }
  }
  const [list_stores, id_store_last_connected] = useMemo(() => {
    let _list_store = _.sortBy(data?.sc_stores || [], _store => 1 - (_store.status || 0));
    let last_connected_at = 0;
    let _id_store_last_connected = null;
    _list_store.forEach(s => {
      if (new Date(s?.last_connected_at).getTime() > last_connected_at && s?.status == STATUS.CONNECTED) {
        last_connected_at = new Date(s?.last_connected_at).getTime();
        _id_store_last_connected = s?.id;
      }
    })
    return [_list_store, _id_store_last_connected]
  }, [data?.sc_stores])

  return (
    <>
      <LoadingDialog show={loadingProductload || loadingDeleteStoreOther} />
      {updateBrand && <ModalUpdateBrand showDialog={updateBrand}
        refetch={refetch}
        id={id}
        onHide={() => {
          setUpdateBrand(false)
          setId(null)
        }} />}
      <Helmet
        titleTemplate={formatMessage({ defaultMessage: "Kênh bán" }) + "- UpS"}
        defaultTitle={formatMessage({ defaultMessage: "Kênh bán" }) + "- UpS"}
      >
        <meta name="description" content={formatMessage({ defaultMessage: "Kênh bán" }) + "- UpS"} />
      </Helmet>

      <TableBasic
        columns={columns}
        data={list_stores}
        loading={loading}
        headerSticky
        // headerStickyTop={44}
        rowKey="id"
      />

      {loading && <div className='text-center w-100 mt-4' style={{ position: 'absolute' }} >
        <span className="ml-3 spinner spinner-primary"></span>
      </div>
      }

      <LoadingDialog show={loadingReload} />

      {!!storeUnlinkCurrent && <ChannelsConfirmUnlinkDialog
        refetch={refetch}
        show={!!storeUnlinkCurrent}
        storeUnlinkCurrent={storeUnlinkCurrent}
        onHide={() => {
          setStoreUnlinkCurrent(null)
        }}
      />
      }

      <ReloadProductModal
        reloadProductData={reloadProductData}
        show={reloadProductModal}
        onHide={() => {
          setReloadProductData({
            progressBar: 0,
            totalProductSuccess: 0,
            totalProductFailures: 0,
          })
          setIdProductSync(null)
          setPoolTime(0)
          setReloadProductModal(false)
        }}
        currentInfoStore={currentInfoStore} />

      <ConfirmDeleteStoreDialog onDeleteStore={async () => {
        const { data } = await deleteStoreOther({
          variables: {
            store_id: dataDeleteStoreDialog.idStore
          }
        })
        if (!!data?.scDisconnectStoreChannelOther?.success) {
          addToast(formatMessage({ defaultMessage: 'Xoá gian hàng thành công' }), { appearance: 'success' })
          setDataDeleteStoreDialog({ isOpen: false, idStore: null })
          refetch()
        } else {
          addToast('Xoá gian hàng thất bại' || '', { appearance: 'error' })
          setDataDeleteStoreDialog({ isOpen: false, idStore: null })
        }
      }} show={dataDeleteStoreDialog.isOpen}
        onHide={() => setDataDeleteStoreDialog({ isOpen: false, idStore: null })}
      />
      <ModalTrackingLoadOrder
        show={trackingLoaderOrderModal}
        idTrackingOrder={idTrackingOrder}
        onHide={() => { setshowModalTrackingAndLoadOrder(false); setCurrentInfoStore(null); setIdTrackingOrder(null) }}
        refetchGetTrackingSme={() => refetchGetTrackingSme()}
        type={typeLoadOrder}
        currentInfoStore={currentInfoStore}
        onChoosed={_channel => {
        }}
      />

      <ModalDownloadBrand
        show={popupDownloadBrand.open}
        onHide={(list_category_id) => {
          if (!list_category_id) setPopupDownloadBrand({ open: false, isLazada: false, store: null })
          else {
            setPopupDownloadBrand({ ...popupDownloadBrand, openProcessPopup: true, open: false })
            _syncBrandByCategory(popupDownloadBrand.store.connector_channel_code, list_category_id, popupDownloadBrand.store.id)
          }
        }}
        currentInfoStore={popupDownloadBrand.store}
        nameStore={nameStore}
      />

      <ModalDownloadBrandProcess
        show={popupDownloadBrand.openProcessPopup}
        onHide={() => {
          setPopupDownloadBrand({ open: false, store: null, openProcessPopup: false });
          setPollTimeJobTracking(0);
          setTrackingId(0);
          setProgress({ success: 0, failed: 0, progress: 0 })
        }}
        currentInfoStore={popupDownloadBrand.store}
        nameStore={nameStore}
        progressBar={progressBar.progress}
      />

      <ModalTrackingLoadRating
        show={!!storeLoadRating}
        onHide={() => { setStoreLoadRating(null) }}
        store={storeLoadRating}
      />

      {!!addStoreDialog &&
        <DialogConnectChannelAuthTypeKey
          show={!!addStoreDialog}
          onHide={(e) => {
            setAddStoreDialog(null);
          }}
          code={addStoreDialog?.channelSelected}
          name={addStoreDialog?.name}
        />}

      <ModalLoadAttributeMissing
        show={showModalLoadAttribute?.open}
        onHide={() => {
          setShowModalLoadAttribute({ open: false, store: null });
          setPollTimeJobTracking(0);
          setTrackingId(0);
          setProgress({ success: 0, failed: 0, progress: 0 })
        }}
        currentInfoStore={showModalLoadAttribute?.store}
        nameStore={nameStore}
        progressBar={progressBar} />
    </>
  )
}
