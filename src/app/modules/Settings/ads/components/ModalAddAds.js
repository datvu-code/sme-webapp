import React, { memo, useMemo, useCallback, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useIntl } from "react-intl";
import { toAbsoluteUrl } from '../../../../../_metronic/_helpers';
import { useLazyQuery } from "@apollo/client";
import scAdsAuthorizationUrl from '../../../../../graphql/scAdsAuthorizationUrl'


const ModalAddAds = ({
    onHide,
    isShow
}) => {
    const {formatMessage} = useIntl()
    const [authorize, { data: dataAuthozie, loading }] = useLazyQuery(scAdsAuthorizationUrl)
    const [selectedChannel, setSelectedChannel] = useState('shopee')

    const _onHide = useMemo(() => {
        if (!!dataAuthozie || loading) {
          return null
        }
        return onHide
      }, [dataAuthozie, loading, onHide])
    
    const saveClick = useCallback(() => {
    authorize({
        variables: {
            connector_channel_code: selectedChannel
        }
    })
    }, [selectedChannel, authorize]);

    useMemo(() => {
    if (!!dataAuthozie && !!dataAuthozie.scAdsAuthorizationUrl && !!dataAuthozie.scAdsAuthorizationUrl.authorization_url) {
        window.location.replace(dataAuthozie.scAdsAuthorizationUrl.authorization_url)
    }

    }, [dataAuthozie])
    return <Modal
        show={isShow}
        aria-labelledby="example-modal-sizes-title-sm"
        dialogClassName="modal-show-connect-product"
        centered
        onHide={() => {
            // setChannelsSelected()
            _onHide()
        }}
        backdrop={true}

    >
        <Modal.Body className="overlay overlay-block cursor-default">
            <p className='mb-4' style={{fontSize: 14, fontWeight: 'bold', textAlign: 'center'}}>{formatMessage({defaultMessage: 'Vui lòng chọn sàn bạn muốn kết nối'})}</p>
            <div className='d-flex justify-content-center mt-8'>
            <div
                className="radio-list"
                style={{ display: 'flex', flexDirection: 'row', gap: '24px' }}
            >
                <label
                    className="radio"
                >
                    <input
                        type="radio"
                        name="channel"
                        value={'shopee'}
                        checked={selectedChannel === 'shopee'}
                        onChange={(e) => setSelectedChannel(e.target.value)}
                    />
                    <span></span>
                    <div style={{ width: 20, height: 20, marginRight: "8px" }}>
                        <img src={toAbsoluteUrl('/media/logo_shopee.png')} alt="Shopee" className={`mr-2`} style={{ width: 20 }} />
                    </div>
                    Shopee
                </label>
                <label
                    className="radio"
                    style = {{marginBottom: "16px"}}
                >
                    <input
                        type="radio"
                        name="channel"
                        value={'tiktok'}
                        checked={selectedChannel === 'tiktok'}
                        onChange={(e) => setSelectedChannel(e.target.value)}
                    />
                    <span></span>
                    <div style={{ width: 20, height: 20, marginRight: "8px"}}>
                        <img src={toAbsoluteUrl('/media/logo_tiktok.png')} alt="TikTok" className={`mr-2`} style={{ width: 20 }} />
                    </div>
                    Tiktok
                </label>
            </div>
            </div>
            <div className="d-flex justify-content-center mt-8">
                <button
                    type="button"
                    onClick={() => {
                        // setChannelsSelected()
                        _onHide()
                      }}
                    disabled={!_onHide}
                    className="btn btn-secondary btn-elevate mr-3"
                    style={{minWidth: 80}}
                >
                    {formatMessage({defaultMessage:"Huỷ"})}
                </button>
                <button
                    type="button"
                    onClick={() => {
                        saveClick()
                    }}
                    className="btn btn-primary btn-elevate ml-3"
                    style={{minWidth: 80}}
                    disabled={loading}
                >
                    {formatMessage({defaultMessage:"Thêm"})}
                </button>
            </div>
        </Modal.Body>
    </Modal>
};

export default memo(ModalAddAds);