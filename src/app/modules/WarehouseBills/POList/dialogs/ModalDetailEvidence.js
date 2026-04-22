import React, { useRef, useState, memo, useCallback } from "react";
import { Modal } from "react-bootstrap";
import { useIntl } from "react-intl";
import LoadingDialog from "../../../Products/product-edit/LoadingDialog";

const ModalDetailEvidence = ({ onHide, show, onEdit, dataPOBill }) => {
    const { formatMessage } = useIntl();
    return (
        <>
            <LoadingDialog show={false} />
            <Modal size="lg" show={show} centered onHide={onHide} backdrop={true}>
                <Modal.Header closeButton={true}>
                    <Modal.Title>{formatMessage({ defaultMessage: "Phiếu đã được cập nhật hoá đơn " })}</Modal.Title>
                </Modal.Header>

                <Modal.Body className="overlay overlay-block cursor-default px-10 pb-15">
                    <div className="d-flex justify-content-center">{formatMessage({defaultMessage: 'Thông tin hoá đơn đã cập nhật'})}</div>
                    <div className="d-flex flex-column align-items-center" style={{gap: 10}}>
                        {dataPOBill?.sme_purchase_order_invoices?.filter(item => !item?.deleted_at)?.map((inv) => {
							return (
								<span
									className="text-primary cursor-pointer"
									style={{ textDecoration: "underline" }}
									onClick={() => {
										saveAs(inv?.file_url, inv?.file_name);
									}}
								>
									{inv?.file_name}
								</span>
							);
						})}
                    </div>
                </Modal.Body>

                <Modal.Footer
                    className="form"
                    style={{
                        borderTop: "1px solid #dbdbdb",
                        justifyContent: "end",
                        paddingTop: 10,
                        paddingBottom: 10,
                    }}
                >
                    <div className="form-group">
                        <button type="button" onClick={onHide} className="btn btn-secondary mr-5" style={{ width: 100 }}>
                            {formatMessage({ defaultMessage: "Huỷ" })}
                        </button>
                        <button type="button" onClick={onEdit} className="btn btn-primary btn-elevate mr-3">
                            {formatMessage({ defaultMessage: "Cập nhật lại chứng từ" })}
                        </button>
                    </div>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default memo(ModalDetailEvidence);
