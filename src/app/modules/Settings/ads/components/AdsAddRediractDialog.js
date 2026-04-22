import React, { useMemo, useState, useEffect, useRef } from "react";
import { Modal } from "react-bootstrap";
import { FormattedMessage, useIntl } from "react-intl";
import scAdsAuthorizationUrl from '../../../../../graphql/scAdsAuthorizationUrl'
import scAdsAuthorizationGrant from '../../../../../graphql/mutate_scAdsAuthorizationGrant'
import { useLazyQuery, useMutation } from "@apollo/client";
import { useLocation, useRouteMatch } from "react-router";
import queryString from 'querystring'
import { useToasts } from 'react-toast-notifications';
import ModalSelectAdvertisers from './ModalSelectAdvertisers';

function AdsAddRedirectDialog({ show, onHide }) {
  const [error, setError] = useState('')
  const [showSelectAdvertisers, setShowSelectAdvertisers] = useState(false)
  const [storeId, setStoreId] = useState(null)
  const { formatMessage } = useIntl()
  const hasGrantedRef = useRef(false) // Flag để chỉ gọi mutation 1 lần
  const [grant, { loading, data, error: errorGrant }] = useMutation(scAdsAuthorizationGrant, {
    onError: (err) => {
      setError(err.message || formatMessage({ defaultMessage: 'Có lỗi xảy ra khi kết nối' }));
    }
  })
  const [authorize, { data: dataAuthozie, loading: loadingAuthozie, error: errorAuthorize }] = useLazyQuery(scAdsAuthorizationUrl)
  const location = useLocation()
  const route = useRouteMatch()
  const { addToast } = useToasts();
  const params = queryString.parse(location.search.slice(1, location.search.length));
  const { channel } = (route || {}).params || {}
  
  useEffect(() => {
    if (show && !hasGrantedRef.current && channel) {
      hasGrantedRef.current = true;
      grant({
        variables: {
          connector_channel_code: channel,
          params: Object.keys(params).map(key => ({ key, value: params[key] }))
        },
        awaitRefetchQueries: true,
        // refetchQueries: ['sc_ads', 'query_sc_ads'] 
      }).catch((err) => {
        console.error('Grant error:', err);
      });
    }
    
    if (!show) {
      hasGrantedRef.current = false;
    }
  }, [show, channel, grant, params]);
  useEffect(() => {
    if (!!show) {
      if (!!data && data?.scAdsAuthorizationGrant?.success === 1) {

        const returnedStoreId = data?.scAdsAuthorizationGrant?.store_id;
        console.log('check returnedStoreId', returnedStoreId);
        console.log('check channel', channel);
        if (returnedStoreId && channel === 'tiktok') {
          setStoreId(returnedStoreId);
          setShowSelectAdvertisers(true);
        } else {
          addToast(formatMessage({ defaultMessage: 'Đã kết nối thành công!' }), { appearance: 'success' });
          onHide();
        }
      }
      if (!!data && data?.scAdsAuthorizationGrant?.success === 2) {
        setError(data?.scAdsAuthorizationGrant?.message)
      }
      if (!!data && !data?.scAdsAuthorizationGrant?.success) {
        setError(data?.scAdsAuthorizationGrant?.message)
      }
    }
  }, [data, show, channel, addToast, formatMessage, onHide])

  useMemo(() => {
    if (!!dataAuthozie && !!dataAuthozie.scAdsAuthorizationUrl && !!dataAuthozie.scAdsAuthorizationUrl.authorization_url) {
      window.location.replace(dataAuthozie.scAdsAuthorizationUrl.authorization_url)
    }

  }, [dataAuthozie])
  useMemo(() => {
    if (!!errorGrant) {
      setError(errorGrant.message)
    }

  }, [errorGrant])
  useMemo(() => {
    if (!!errorAuthorize) {
      setError(errorAuthorize.message)
    }

  }, [errorAuthorize])
  const handleAdvertisersConfirm = useMemo(() => {
    return () => {
      addToast(formatMessage({ defaultMessage: 'Đã kết nối thành công!' }), { appearance: 'success' });
      setShowSelectAdvertisers(false);
      setStoreId(null);
      onHide();
    };
  }, [addToast, formatMessage, onHide]);

  const handleSelectAdvertisersClose = useMemo(() => {
    return () => {
      setShowSelectAdvertisers(false);
      setStoreId(null);
      onHide();
    };
  }, [onHide]);

  return (
    <>
      <Modal
        show={show && !showSelectAdvertisers}
        aria-labelledby="example-modal-sizes-title-lg"
        centered
        backdrop={'static'}
        dialogClassName='width-fit-content'
      >
        <Modal.Body className="overlay overlay-block cursor-default text-center" style={(loading || loadingAuthozie) && !error ? { width: 200 } : { width: 400 }} >
          {
            (loading || loadingAuthozie) && !error && <>
              <div className="mb-4" ><FormattedMessage defaultMessage="Đang kết nối" /></div>
              <div className="mb-8"><span className="spinner spinner-primary mb-8"></span></div>
            </>
          }
          {
            (!!error) && <>
              <i className='far fa-times-circle text-danger' style={{ fontSize: 48, marginBottom: 8 }}></i>
              <div className="mb-4" style={{ wordBreak: 'break-word' }}>
                {error}
              </div>
              <div className="mb-4" ><FormattedMessage defaultMessage="Bạn vui lòng kết nối lại hoặc liên hệ với CSKH qua số hotline 0868.747.247 để được hỗ trợ." /></div>
              <div  >
                <button
                  type="button"
                  onClick={onHide}
                  className="btn btn-light btn-elevate mr-3"
                  style={{ width: 150 }}
                >
                  <span className="font-weight-boldest"><FormattedMessage defaultMessage="ĐÓNG" /></span>
                </button>
                <button
                  id="kt_login_signin_submit"
                  className={`btn btn-primary font-weight-bold px-9 `}
                  style={{ width: 150 }}
                  onClick={e => {
                    setError(null)
                    authorize({
                      variables: {
                        connector_channel_code: channel
                      }
                    })
                  }}
                >
                  <span className="font-weight-boldest"><FormattedMessage defaultMessage="KẾT NỐI LẠI" /></span>
                </button>
              </div>
            </>
          }
        </Modal.Body>
      </Modal >
      {showSelectAdvertisers && storeId && (
        <ModalSelectAdvertisers
          show={showSelectAdvertisers}
          onHide={handleSelectAdvertisersClose}
          storeId={storeId}
          connectorChannelCode={channel}
          onConfirm={handleAdvertisersConfirm}
        />
      )}
    </>
  );
}

export default AdsAddRedirectDialog;