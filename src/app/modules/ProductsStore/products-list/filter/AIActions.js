import queryString from 'querystring';
import React, { useState } from "react";
import { Modal } from "react-bootstrap";
import Dropdown from "react-bootstrap/Dropdown";
import { useIntl } from "react-intl";
import { useHistory } from "react-router-dom";
import AuthorizationWrapper from "../../../../../components/AuthorizationWrapper";
import { TYPE_COUNT } from "../../ProductsUIHelpers";
import ModalAIContent from "./ModalAIContent";
import ModalCheckSeo from "./ModalCheckSeo";

const getStoresWithoutApplyAi = (ids, dataStore) =>
    Array.from(new Set(ids.map(p => p?.store_id)))
        .map(_ => dataStore?.sc_stores?.find(s => s?.id == _))
        ?.filter(_ => !_?.apply_ai) || [];

const AIActions = ({
    dataStore,
    currentChannel,
    ids,
    setIds,
    keys,
    basePath,
    params,
    is_sync = 1,
    modalOnly = false,
    controlledState = null,
}) => {
    const { formatMessage } = useIntl();
    const history = useHistory();
    const [internalShowPopupCheckSEO, setInternalShowPopupCheckSEO] = useState(false);
    const [internalShowPopupAIContent, setInternalShowPopupAIContent] = useState(false);
    const [internalApplyAIAlert, setInternalApplyAIAlert] = useState(null);

    const isControlled = modalOnly && controlledState;
    const showPopupCheckSEO = isControlled ? controlledState.showPopupCheckSEO : internalShowPopupCheckSEO;
    const setShowPopupCheckSEO = isControlled ? controlledState.setShowPopupCheckSEO : setInternalShowPopupCheckSEO;
    const showPopupAIContent = isControlled ? controlledState.showPopupAIContent : internalShowPopupAIContent;
    const setShowPopupAIContent = isControlled ? controlledState.setShowPopupAIContent : setInternalShowPopupAIContent;
    const applyAIAlert = isControlled ? controlledState.applyAIAlert : internalApplyAIAlert;
    const setApplyAIAlert = isControlled ? controlledState.setApplyAIAlert : setInternalApplyAIAlert;

    const handleOpenCheckSeo = () => {
        const stores = getStoresWithoutApplyAi(ids, dataStore);
        if (stores.length) {
            setApplyAIAlert({
                stores,
                ids: ids?.filter(_ => !stores?.find(__ => __?.id == _?.store_id)),
                typeAction: "kiem_tra_seo",
            });
            return;
        }
        setShowPopupCheckSEO(true);
    };

    const handleOpenAIContent = () => {
        const stores = getStoresWithoutApplyAi(ids, dataStore);
        if (stores.length) {
            setApplyAIAlert({
                stores,
                ids: ids?.filter(_ => !stores?.find(__ => __?.id == _?.store_id)),
                typeAction: "ai_toi_uu_noi_dung",
            });
            return;
        }
        setShowPopupAIContent(true);
    };

    return (
        <>
            {!modalOnly && (
                <AuthorizationWrapper keys={keys}>
                    <>
                        <Dropdown.Item className="mb-1 d-flex" onClick={handleOpenCheckSeo}>
                            {formatMessage({ defaultMessage: 'Kiểm tra SEO' })}
                        </Dropdown.Item>
                        <Dropdown.Item className="mb-1 d-flex" onClick={handleOpenAIContent}>
                            {formatMessage({ defaultMessage: 'AI tối ưu nội dung' })}
                        </Dropdown.Item>
                    </>
                </AuthorizationWrapper>
            )}
            {!!applyAIAlert &&
                <Modal centered size="lg" show={!!applyAIAlert} onHide={() => { setApplyAIAlert(null) }} dialogClassName="w-600px">
                    <Modal.Header style={{ background: "#FFF3E0" }}>
                        <Modal.Title className='d-flex align-items-center justify-content-between w-100' style={{ color: "#CC8A00" }}>
                            <div className='d-flex align-items-center' style={{ fontSize: 16 }}>
                                <WarningIcon fill={"#CC8A00"} />&nbsp; {formatMessage({ defaultMessage: "Gian hàng không đủ điều kiện" })}
                            </div>
                            <X onClick={() => { setApplyAIAlert(null) }} />
                        </Modal.Title>
                    </Modal.Header>
                    <Modal.Body className="pb-0">
                        <div style={{ fontSize: "13px" }}>
                            {formatMessage({ defaultMessage: "Các gian hàng sau chưa đăng ký dịch vụ AI tối ưu nội dung, nên sản phẩm thuộc các gian hàng không thể sử dụng tính năng này:" })}
                        </div>
                        <div style={{ fontSize: "13px", fontWeight: 600 }}>
                            {applyAIAlert.stores?.map(_ =>
                                <strong className="d-block">
                                    •{_?.name}
                                </strong>)}
                        </div>
                        <div style={{ fontSize: "16px" }}>
                            {!!applyAIAlert?.ids?.length && formatMessage({ defaultMessage: "Bạn vẫn có thể tiếp tục với các gian hàng đã đủ điều kiện." })}
                        </div>
                    </Modal.Body>
                    {!!applyAIAlert?.ids?.length ?
                        <Modal.Footer style={{ border: "none", justifyContent: "right" }}>
                            <div
                                className="btn border-primary ml-3 text-primary w-100px"
                                onClick={(e) => {
                                    setApplyAIAlert(null)
                                }}
                            >
                                {formatMessage({ defaultMessage: "Huỷ" })}
                            </div>
                            <div
                                className="btn btn-primary ml-3 w-100px"
                                onClick={(e) => {
                                    setIds(applyAIAlert.ids)
                                    if (applyAIAlert.typeAction == 'ai_toi_uu_noi_dung')
                                        setShowPopupAIContent(true)
                                    if (applyAIAlert.typeAction == 'kiem_tra_seo')
                                        setShowPopupCheckSEO(true)
                                    setApplyAIAlert(null)
                                }}
                            >
                                {formatMessage({ defaultMessage: "Tiếp tục" })}
                            </div>
                        </Modal.Footer> :
                        <Modal.Footer style={{ border: "none", justifyContent: "right" }}>
                            <div
                                className="btn btn-primary w-100px"
                                onClick={(e) => {
                                    setApplyAIAlert(null)
                                }}
                            >
                                {formatMessage({ defaultMessage: "Đóng" })}
                            </div>
                        </Modal.Footer>
                    }
                </Modal>}
            {showPopupCheckSEO &&
                <ModalCheckSeo
                    show={showPopupCheckSEO}
                    onHide={(direct) => {
                        setIds([])
                        history.push(`${basePath}?${queryString.stringify({
                            ...params,
                            page: 1,
                            type: TYPE_COUNT.CAN_TOI_UU_NOI_DUNG,
                            _t: Date.now()
                        })}`)
                        setShowPopupCheckSEO(false);
                    }}
                    ids={ids || []} />}
            {showPopupAIContent &&
                <ModalAIContent
                    is_sync={is_sync}
                    show={showPopupAIContent}
                    onHide={() => { setShowPopupAIContent(false) }}
                    ids={ids || []}
                    dataStore={dataStore}
                    currentChannel={currentChannel}
                    refetchQueries={['ScGetSmeProducts']} // cả 2 màn dùng tính năng này đều dùng api kia
                />}
        </>
    )
}

const WarningIcon = ({ onClick, fill }) => <div className='d-flex' onClick={onClick}>
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill={fill} class="bi bi-exclamation-triangle-fill" viewBox="0 0 16 16">
        <path d="M8.982 1.566a1.13 1.13 0 0 0-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767zM8 5c.535 0 .954.462.9.995l-.35 3.507a.552.552 0 0 1-1.1 0L7.1 5.995A.905.905 0 0 1 8 5m.002 6a1 1 0 1 1 0 2 1 1 0 0 1 0-2" />
    </svg></div>


const X = ({ onClick, fill }) => <div className='d-flex cursor-pointer' onClick={onClick}><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill={fill} class="bi bi-x-lg" viewBox="0 0 16 16">
    <path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z" />
</svg></div>

export { getStoresWithoutApplyAi };
export default AIActions;