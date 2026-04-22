import React, { useMemo } from 'react';
import Modal from 'react-bootstrap/Modal';
import { useIntl } from 'react-intl';


const ModalConformAction = ({ action, onHide }) => {
    const { formatMessage } = useIntl()
    const [acceptLabel, cancelLabel, message] = useMemo(() => {
        if (action?.action == 'finish') {
            return [formatMessage({ defaultMessage: "Có, kết thúc" }), formatMessage({ defaultMessage: "HUỶ" }), formatMessage({ defaultMessage: "Bạn có chắc chắn muốn kết thúc chương trình?" })]
        }
        if (action?.action == "delete") {
            return [formatMessage({ defaultMessage: "Có, xoá" }), formatMessage({ defaultMessage: "HUỶ" }), formatMessage({ defaultMessage: "Bạn có chắc chắn muốn xoá chương trình?" })]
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
        <Modal.Footer style={{ padding: "6px" }} className='d-flex justify-content-center'>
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
export { ModalConformAction }