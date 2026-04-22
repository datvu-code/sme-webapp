import React, { useMemo } from 'react';
import Modal from 'react-bootstrap/Modal';
import { useIntl } from 'react-intl';

const AlertModal = ({ show, onHide }) => {
    const { formatMessage } = useIntl()
    return <Modal
        size='sm'
        show={show}
        centered
    >
        <Modal.Body>
            <div style={{ textAlign: "center" }}>
                {formatMessage({ defaultMessage: "Vui lòng chọn sản phẩm chính để thực hiện tặng quà" })}
            </div>
        </Modal.Body>
        <Modal.Footer style={{ padding: "6px" }}>
            <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                    onHide()
                }}
                style={{ width: 100, padding: "6px" }}
            >
                {formatMessage({ defaultMessage: 'OK' })}
            </button>
        </Modal.Footer>
    </Modal>
}

const ConfirmModal = ({ show, onHide }) => {
    const { formatMessage } = useIntl()
    return <Modal
        size='sm'
        show={show}
        centered
    >
        <Modal.Body>
            <div style={{ textAlign: "center" }}>
                {formatMessage({ defaultMessage: "Mọi thông tin bạn nhập trước đó sẽ bị xoá nếu bạn sửa cấu hình. Bạn có chắc chắn muốn sửa?" })}
            </div>
        </Modal.Body>
        <Modal.Footer style={{ padding: "6px" }}>
            <button
                type="button"
                onClick={() => {
                    onHide(false)
                }}
                className="btn btn-secondary mr-4"
                style={{ width: 100, padding: "6px" }}
            >
                {formatMessage({ defaultMessage: 'Không' })}
            </button>
            <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                    onHide(true)
                }}
                style={{ width: 100, padding: "6px" }}
            >
                {formatMessage({ defaultMessage: 'Có, sửa' })}
            </button>
        </Modal.Footer>
    </Modal>
}

const ExitModal = ({ show, onHide }) => {
    const { formatMessage } = useIntl()
    return <Modal
        size='sm'
        show={show}
        centered
    >
        <Modal.Body>
            <div style={{ textAlign: "center" }}>
                {formatMessage({ defaultMessage: "Bạn có muốn huỷ quá trình tạo quy tắc" })}
            </div>
        </Modal.Body>
        <Modal.Footer style={{ padding: "6px" }}>
            <button
                type="button"
                onClick={() => {
                    onHide(false)
                }}
                className="btn btn-secondary mr-4"
                style={{ width: 100, padding: "6px" }}
            >
                {formatMessage({ defaultMessage: 'Không' })}
            </button>
            <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                    onHide(true)
                }}
                style={{ width: 100, padding: "6px" }}
            >
                {formatMessage({ defaultMessage: 'Có, huỷ' })}
            </button>
        </Modal.Footer>
    </Modal>
}

const ModalConformAction = ({ action, onHide }) => {
    const { formatMessage } = useIntl()
    const [acceptLabel, cancelLabel, message] = useMemo(() => {
        if (action?.action == 'finish') {
            return [formatMessage({ defaultMessage: "CÓ, KẾT THÚC" }), formatMessage({ defaultMessage: "HUỶ" }), formatMessage({ defaultMessage: "Bạn có chắc chắn muốn kết thúc quy tắc tặng quà?" })]
        }
        if (action?.action == "delete") {
            return [formatMessage({ defaultMessage: "CÓ, XOÁ" }), formatMessage({ defaultMessage: "HUỶ" }), formatMessage({ defaultMessage: "Bạn có chắc chắn muốn xoá quy tắc tặng quà?" })]
        }
        if (action?.action == "delete_cond_item") {
            return [formatMessage({ defaultMessage: "Có, Xoá" }), formatMessage({ defaultMessage: "Huỷ bỏ" }), formatMessage({ defaultMessage: "Bạn có chắc chắn muốn xoá sản phẩm chính?" })]
        }
        if (action?.action == "delete_reward_item") {
            return [formatMessage({ defaultMessage: "Có, Xoá" }), formatMessage({ defaultMessage: "Huỷ bỏ" }), formatMessage({ defaultMessage: "Bạn có chắc chắn muốn xoá sản phẩm chính quà tặng?" })]
        }
        if (action?.action == "exit") {
            return [formatMessage({ defaultMessage: "Có, huỷ" }), formatMessage({ defaultMessage: "Không" }), formatMessage({ defaultMessage: "Bạn có muốn huỷ quá trình tạo quy tắc" })]
        }
        return ['', '', '']
    }, [action])

    return <Modal
        size='sm'
        show={!!action}
        centered
    >
        <Modal.Body>
            <div style={{ textAlign: "center" }}>
                {message}
            </div>
        </Modal.Body>
        <Modal.Footer style={{ padding: "6px" }}>
            <button
                type="button"
                onClick={() => {
                    onHide(false)
                }}
                className="btn btn-secondary mr-4"
                style={{ width: 100, padding: "6px" }}
            >
                {cancelLabel}
            </button>
            <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                    onHide(true)
                }}
                style={{ width: 120, padding: "6px" }}
            >
                {acceptLabel}
            </button>
        </Modal.Footer>
    </Modal>
}
export { AlertModal, ConfirmModal, ExitModal, ModalConformAction }