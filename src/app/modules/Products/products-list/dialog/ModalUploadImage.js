import { useQuery } from "@apollo/client";
import 'rc-table/assets/index.css';
import React, { Fragment, memo, useEffect, useMemo, useRef, useState } from 'react';
import { Modal, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { FormattedMessage, useIntl } from 'react-intl';
// import { useHistory } from "react-router-dom";
import Select from "react-select";
import query_sme_brands from "../../../../../graphql/query_sme_brands";
import ModalAddFrames from "./ModalAddFrames";
import ModalResultUploadImage from "./ModalResultUploadImage";
// import { useToasts } from 'react-toast-notifications';
// import { toAbsoluteUrl } from '../../../../_metronic/_helpers';

const ModalUploadImage = ({
    show,
    onHide,
}) => {
    // const history = useHistory()
    // const { addToast } = useToasts();
    const { formatMessage } = useIntl();
    const [currentBrands, setCurrentBrands] = useState(null);
    const [showBrandModal, setShowBrandModal] = useState(true);
    const inputFileRef = useRef(null);
    const [showAddFrames, setShowAddFrames] = useState(false);
    const [dataResults, setDataResults] = useState(null);
    const [dataFiles, setDataFiles] = useState([]);

    const { data: dataBrand, loading: loadingBrand } = useQuery(query_sme_brands, {
        fetchPolicy: 'cache-and-network'
    });

    const optionBrands = useMemo(() => {
        if(!dataBrand?.sme_brands?.length) return []
        let _options = dataBrand?.sme_brands?.map(brand => {
            return { label: brand.name, value: brand.id}
        })
        return _options
    }, [dataBrand])

    useEffect(() => {
        if(!dataBrand?.sme_brands?.length) return
        let _brands = dataBrand?.sme_brands?.filter(brand => {
            return brand?.is_default
        })?.map(brand => {
            return { label: brand.name, value: brand.id}
        })
        setCurrentBrands(_brands?.[0])
    }, [dataBrand])
    return (
        <Fragment>
            {showAddFrames && <ModalAddFrames
                dataFiles={dataFiles}
                show={showAddFrames}
                setShowAddFrames={setShowAddFrames}
                onHide={() => {
                    setDataFiles([]);
                    setShowAddFrames(false);
                    onHide();
                }}
                setDataResults={setDataResults}
                sme_brand_id={currentBrands?.value}
            />}
            {dataResults && <ModalResultUploadImage 
                dataResults={dataResults} 
                setDataResults={setDataResults}
                onHide={() => {
                    setDataResults(null)
                    onHide()
                }} />}
            <Modal
                size="sm"
                show={showBrandModal}
                aria-labelledby="example-modal-sizes-title-sm"
                dialogClassName="modal-show-connect-product"
                centered
                onHide={onHide}
                backdrop={true}
            >
                <Modal.Header closeButton={true}>
                    <Modal.Title>
                        {formatMessage({ defaultMessage: 'Thêm ảnh gốc hàng loạt' })}
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body className="overlay overlay-block cursor-default pb-0">
                    <div className='d-flex align-items-center mb-4'>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="text-info bi bi-lightbulb mr-2" viewBox="0 0 16 16">
                            <path d="M2 6a6 6 0 1 1 10.174 4.31c-.203.196-.359.4-.453.619l-.762 1.769A.5.5 0 0 1 10.5 13a.5.5 0 0 1 0 1 .5.5 0 0 1 0 1l-.224.447a1 1 0 0 1-.894.553H6.618a1 1 0 0 1-.894-.553L5.5 15a.5.5 0 0 1 0-1 .5.5 0 0 1 0-1 .5.5 0 0 1-.46-.302l-.761-1.77a1.964 1.964 0 0 0-.453-.618A5.984 5.984 0 0 1 2 6zm6-5a5 5 0 0 0-3.479 8.592c.263.254.514.564.676.941L5.83 12h4.342l.632-1.467c.162-.377.413-.687.676-.941A5 5 0 0 0 8 1z" />
                        </svg>
                        <span className='text-info'>
                            {formatMessage({ defaultMessage: 'Hệ thống giới hạn 100 ảnh gốc/ 1 lần tải lên' })}
                        </span>
                    </div>
                    <div className='row mb-4 d-flex align-items-center'>
                        <div className='col-4'>
                            {formatMessage({ defaultMessage: 'Nhãn hàng' })}
                        </div>
                        <div className='col-8'>
                            <Select
                                placeholder={formatMessage({defaultMessage: 'Chọn nhãn hàng'})}
                                value={currentBrands}
                                options={optionBrands}
                                onChange={value => {
                                    if (!value?.value) {
                                        return
                                    }
                                    setCurrentBrands(value)
                                }}
                            />
                        </div>
                    </div>
                    <input
                        ref={inputFileRef}
                        style={{ display: 'none' }}
                        multiple
                        type="file"
                        accept={".png, .jpg, .jpeg"}
                        onChange={e => {
                            const filesUpload = [...e.target.files];

                            setShowAddFrames(true);
                            setDataFiles(filesUpload?.slice(0, 100));
                            setShowBrandModal(false);
                        }}
                    />
                </Modal.Body>
                <Modal.Footer className="form" style={{ borderTop: '1px solid #dbdbdb', justifyContent: 'end', paddingTop: 10, paddingBottom: 10 }} >
                    <div className="form-group">
                        <button
                            type="button"
                            onClick={onHide}
                            className="btn btn-secondary mr-4"
                            style={{ width: 120 }}
                        >
                            {formatMessage({ defaultMessage: 'Hủy' })}
                        </button>
                        <button
                            type="button"
                            className="btn btn-primary"
                            disabled={!currentBrands?.value}
                            onClick={() => {
                                inputFileRef.current.click()
                            }}
                            style={{ width: 120 }}
                        >
                            {formatMessage({ defaultMessage: 'Thêm ảnh' })}
                        </button>
                    </div>
                </Modal.Footer>
            </Modal>
        </Fragment>
    )
};

export default memo(ModalUploadImage);