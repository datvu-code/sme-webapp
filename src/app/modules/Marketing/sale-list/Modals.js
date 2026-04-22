import React, { memo } from 'react';
import { Modal } from 'react-bootstrap';

const ModalConfirmDelete = memo(({ show, onHide, onConfirm }) => (
    <Modal
        show={show}
        aria-labelledby="example-modal-sizes-title-lg"
        centered
        backdrop="static"
    >
        <Modal.Body className="overlay overlay-block cursor-default text-center">
            <div className="mb-4">Bạn có chắc chắn muốn xóa chương trình khuyến mại ?</div>

            <div className="form-group mb-0">
                <button
                    type="button"
                    className="btn btn-light btn-elevate mr-3"
                    style={{ minWidth: 100 }}
                    onClick={onHide}
                >
                    <span className="font-weight-boldest">Huỷ</span>
                </button>
                <button
                    type="button"
                    className="btn btn-primary font-weight-bold"
                    style={{ minWidth: 100 }}
                    onClick={onConfirm}
                >
                    <span className="font-weight-boldest">Có, Xoá</span>
                </button>
            </div>
        </Modal.Body>
    </Modal>
));

const ModalConfirmEnd = memo(({ show, onHide, onConfirm }) => (
    <Modal
        show={show}
        aria-labelledby="example-modal-sizes-title-lg"
        centered
        backdrop="static"
    >
        <Modal.Body className="overlay overlay-block cursor-default text-center">
            <div className="mb-4">Bạn có chắc chắn muốn kết thúc chương trình khuyến mại?</div>

            <div className="form-group mb-0">
                <button
                    type="button"
                    className="btn btn-light btn-elevate mr-3"
                    style={{ minWidth: 100 }}
                    onClick={onHide}
                >
                    <span className="font-weight-boldest">Huỷ</span>
                </button>
                <button
                    type="button"
                    className="btn btn-primary font-weight-bold"
                    style={{ minWidth: 100 }}
                    onClick={onConfirm}
                >
                    <span className="font-weight-boldest">Có, Kết thúc</span>
                </button>
            </div>
        </Modal.Body>
    </Modal>
));

export { ModalConfirmDelete, ModalConfirmEnd };
