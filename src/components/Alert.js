import React, { useEffect, useState } from 'react'
import { useQuery } from '@apollo/client'
import query_stores_expried from '../graphql/query_stores_expried';
import dayjs from 'dayjs';
import { toAbsoluteUrl } from "../_metronic/_helpers";
import { Link } from "react-router-dom";
import { useIntl } from 'react-intl';
import { useDispatch, useSelector } from 'react-redux';
import { actions } from '../redux/alert';
import query_coCheckWarehouseNotProcessPackage from '../graphql/query_coCheckWarehouseNotProcessPackage'
import { useLocation } from "react-router-dom";
import AlertComponent from '../ui/common/Alert';

const STATUS = {
  DISCONNECT: 0,
  CONNECTED: 1,
  LOST_CONNECTED: 2,
}

const Alert = () => {
  const [stores, setStores] = useState([])
  const [storeMissAttribute, setStoreMissAttribute] = useState([])
  const [hideWarehouseAlert, setHideWarehouseAlert] = useState(false)
  const _storeMissAttribute = useSelector((state) => state?.alert?.listMissAttributes || [])
  const location = useLocation()

  useEffect(() => {
    // Chỉ update nếu mảng thực sự thay đổi (so sánh length và id)
    const currentIds = storeMissAttribute.map(s => s?.store?.id).sort().join(',');
    const newIds = _storeMissAttribute.map(s => s?.store?.id).sort().join(',');
    if (currentIds !== newIds) {
      setStoreMissAttribute(_storeMissAttribute)
    }
  }, [_storeMissAttribute, storeMissAttribute])

  const dispatch = useDispatch()
  const { formatMessage } = useIntl()

  function timeStoreExpired(time) {
    return {
      days: Math.floor((dayjs(time).unix() - dayjs().unix()) / (60 * 60 * 24)),
      hours: Math.floor(((dayjs(time).unix() - dayjs().unix()) % (60 * 60 * 24)) / (60 * 60))
    }
  }

  function amountDay(time) {
    if (timeStoreExpired(time)?.days === 0) {
      return timeStoreExpired(time)?.hours < 10 ?
        formatMessage({ defaultMessage: "0{time} giờ" }, { time: timeStoreExpired(time)?.hours })
        : formatMessage({ defaultMessage: "{time} giờ" }, { time: timeStoreExpired(time)?.hours })
    }
    return formatMessage({ defaultMessage: "{time} ngày" }, { time: timeStoreExpired(time)?.days })
  }
  useQuery(query_stores_expried, {
    fetchPolicy: "cache-and-network",
    onCompleted: (data) => {
      const channels = data?.op_connector_channels?.map(channel => {
        return {
          logo: channel?.logo_asset_url,
          code: channel?.code
        }
      })
      const storesExpried = data?.sc_stores?.flatMap(store => {
        const channel = channels?.find(cn => cn?.code == store?.connector_channel_code)
        if (store?.status == STATUS['LOST_CONNECTED']) {
          return {
            ...store,
            logo: channel?.logo
          }
        }
        if (!!store?.authorization_expired_at &&
          timeStoreExpired(store?.authorization_expired_at)?.days < 8 &&
          timeStoreExpired(store?.authorization_expired_at)?.days >= 0) {
          return {
            ...store,
            logo: channel?.logo,
            timeExpired: amountDay(store?.authorization_expired_at)
          }
        }
        return []
      })
      setStores(storesExpried)
    }
  });

  const pathShowError = ['/product-stores/list', '/product-stores/syncs', '/product-stores/edit', '/setting/channels', "/setting/channel"]
  useEffect(() => {
    dispatch(actions.missAttribute())
  }, [location.pathname])
  const pathNotShowAlert = ['/report/dashboard/edit', '/workspace/create']


  const { data: checkWarehouseNotProcessPackage } = useQuery(query_coCheckWarehouseNotProcessPackage)

  const shouldHideAlert = pathNotShowAlert?.some(path =>
    location.pathname === path || location.pathname.startsWith('/workspace/edit/')
  )

  return (
    !shouldHideAlert && <div className={!!stores.length && 'tw-py-6'}>
      {!!stores.length && (
        <div className='mb-2'>
          {stores?.map((store, index) => (
            <AlertComponent
              key={index}
              type="error"
              isNoBorder={true}
              message={
                <span style={{ display: 'inline-flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px', lineHeight: 1.25 }}>
                  {store?.status == STATUS['LOST_CONNECTED'] ?
                    <>
                      <span style={{ display: 'inline-flex', alignItems: 'center' }}>{formatMessage({ defaultMessage: "Gian hàng" })}</span>
                      <strong style={{ margin: '0 5px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <img style={{ width: '15px', height: '15px', objectFit: 'contain', flexShrink: 0, display: 'block' }} src={store?.logo} alt='' />
                        {store?.name}
                      </strong>
                      <span>{formatMessage({ defaultMessage: "bị mất kết nối. Vui lòng đến " })}</span>
                      <Link to="/setting/channels" className="alert-link-channels"> {formatMessage({ defaultMessage: "Kênh bán" })} </Link>
                      <span>{formatMessage({ defaultMessage: "để kết nối lại" })}.</span>
                    </>
                    :
                    <>
                      <span style={{ display: 'inline-flex', alignItems: 'center' }}>{formatMessage({ defaultMessage: "Gian hàng" })}</span>
                      <strong style={{ margin: '0 5px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <img style={{ width: '15px', height: '15px', objectFit: 'contain', flexShrink: 0, display: 'block' }} src={store?.logo} alt='' />
                        {store?.name}
                      </strong>
                      <span>{formatMessage({ defaultMessage: "sẽ hết hạn uỷ quyền trong" })}</span>
                      <strong> {store?.timeExpired} </strong>
                      <span>{formatMessage({ defaultMessage: "nữa. Vui lòng đến" })}</span>
                      <Link to="/setting/channels" className="alert-link-channels"> {formatMessage({ defaultMessage: "Kênh bán" })} </Link>
                      <span>{formatMessage({ defaultMessage: "để kết nối lại" })}.</span>
                    </>
                  }
                </span>
              }
              onClose={() => setStores((prev) => prev.filter((_, i) => i !== index))}
              className="mb-2"
            />
          ))}
        </div>
      )}
      {
        pathShowError.some(_ => location.pathname?.includes(_)) &&
        storeMissAttribute?.map((store, key) => {
          return (
            <AlertComponent
              key={key}
              type="error"
              isNoBorder={true}
              message={
                <span style={{ display: 'inline-flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px', lineHeight: 1.25 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center' }}>{formatMessage({ defaultMessage: 'Gian hàng' })}</span>
                  <strong style={{ margin: '0 4px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <img style={{ width: '15px', height: '15px', objectFit: 'contain', flexShrink: 0, display: 'block' }} src={store?.store?.logo} alt='' />
                    {store?.store?.name}
                  </strong>
                  <span>{formatMessage({ defaultMessage: 'có' })}</span>
                  <strong style={{ margin: '0 4px' }}> {store?.list_category?.length} </strong>
                  <span>{formatMessage({ defaultMessage: "danh mục thiếu thuộc tính," })}</span>
                  <Link to={"/setting/channel/" + store?.store?.id}> {formatMessage({ defaultMessage: "bấm vào đây" })} </Link>
                  <span>{formatMessage({ defaultMessage: "để tải lại thuộc tính cho danh mục" })}.</span>
                </span>
              }
              onClose={() => setStoreMissAttribute((prev) => prev.filter(s => s?.store?.id != store?.store?.id))}
              className="mb-2"
            />
          );
        })
      }
      {
        (checkWarehouseNotProcessPackage?.coCheckWarehouseNotProcessPackage?.exists >= 1 && !hideWarehouseAlert) && (
          <AlertComponent
            type="error"
            message={
              <span style={{ display: 'inline-flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px' }}>
                <span>{formatMessage({ defaultMessage: "Có" })}</span>
                <span>{checkWarehouseNotProcessPackage?.coCheckWarehouseNotProcessPackage?.exists}</span>
                <span>{formatMessage({ defaultMessage: "đơn hàng đang không có kho nhận xử lý." })}</span>
                <a style={{ textDecoration: "underline" }} href='/orders/list?type=not_process_wh_1'>{formatMessage({ defaultMessage: "Xem tại đây" })}</a>
              </span>
            }
            onClose={() => setHideWarehouseAlert(true)}
            className="mb-2"
          />
        )
      }
    </div>
  )
}

export default Alert