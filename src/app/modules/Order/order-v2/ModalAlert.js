import React from 'react'
import { Modal } from 'react-bootstrap'
import { useIntl } from 'react-intl'
import { CircleProgress, CloseIcon, WarningIcon } from './Icon'
import { useMutation } from '@apollo/client'
import mutation_coCancelLogisticProvider from '../../../../graphql/mutation_coCancelLogisticProvider'
import mutation_coCancelWarehouse from '../../../../graphql/mutation_coCancelWarehouse'
import { useToasts } from 'react-toast-notifications'
import mutate_CoCancelLogistic from '../../../../graphql/mutate_ coCancelLogistic'

export const ClearedAlert = ({ isAlert, showAlert, label, callbackCanceled, callbackConfirmed }) => {
    const { formatMessage } = useIntl()

    return (
        <Modal
            aria-labelledby="example-modal-sizes-title-lg"
            centered
            show={!!isAlert}
            onHide={() => {
                !!callbackCanceled && callbackCanceled()
                showAlert(null)
            }}
        >
            <Modal.Body className="overlay overlay-block cursor-default text-center">
                <div className="mb-6">
                    {formatMessage({ defaultMessage: 'Việc thay đổi {label} sẽ làm xóa thông tin hàng hoá bạn đã chọn bên dưới. Bạn vẫn muốn tiếp tục?' }, { label })}
                </div>
                <div>
                    <button
                        className="btn btn-secondary mr-4"
                        style={{ width: 150 }}
                        onClick={() => {
                            !!callbackCanceled && callbackCanceled()
                            showAlert(null)
                        }}
                    >
                        {formatMessage({ defaultMessage: "Đóng" })}
                    </button>
                    <button
                        className="btn btn-primary"
                        style={{ width: 150 }}
                        onClick={() => {
                            !!callbackConfirmed && callbackConfirmed()
                            showAlert(null);
                        }}
                    >
                        {formatMessage({ defaultMessage: "Xác nhận" })}
                    </button>
                </div>
            </Modal.Body>
        </Modal>
    )
}

export const CancelWMSAlert = ({ isAlert, onHide, packageId }) => {
    const { formatMessage } = useIntl()
    const { addToast } = useToasts()
    const [cancel, { loading }] = useMutation(mutation_coCancelWarehouse)

    return (
        <Modal
            aria-labelledby="example-modal-sizes-title-lg"
            centered
            show={!!isAlert}
            onHide={() => {
                onHide()
            }}
        >
            <Modal.Header className='d-flex align-items-center justify-content-between' style={{ background: "#FFF3E0" }}>
                <strong style={{ color: "#CC8A00", fontSize: 16 }} className="d-flex align-items-center">
                    <WarningIcon fill={"#CC8A00"} /> &nbsp;{formatMessage({ defaultMessage: 'Xác nhận sửa kiện hàng' })} {loading && <CircleProgress />}
                </strong>
                <CloseIcon onClick={() => { onHide() }} />
            </Modal.Header>
            <Modal.Body className="overlay overlay-block cursor-default">
                <div className="mb-6">
                    {formatMessage({ defaultMessage: 'Khi sửa kiện, hệ thống sẽ hủy kiện hàng đang có trong WMS. Thao tác này không thể hoàn tác.' })}
                </div>
                <div className="">
                    {formatMessage({ defaultMessage: 'Bạn có chắc chắn muốn tiếp tục?' })}
                </div>
            </Modal.Body>
            <Modal.Footer className='d-flex justify-content-right p-3'>
                <button
                    className="btn btn-secondary mr-4"
                    style={{ width: 100 }}
                    onClick={() => {
                        onHide()
                    }}
                >
                    {formatMessage({ defaultMessage: "Huỷ" })}
                </button>
                <button
                    className="btn btn-primary"
                    onClick={async () => {
                        const { data } = await cancel({
                            variables: {
                                package_id: packageId
                            }
                        })
                        if (!!data?.coCancelWarehouse?.success) {
                            addToast(formatMessage({ defaultMessage: "Huỷ kiện trong WMS thành công" }), { appearance: "success" })
                            onHide(data?.coCancelWarehouse?.package);
                        }
                        else {
                            addToast(data?.coCancelWarehouse?.message || formatMessage({ defaultMessage: "Huỷ kiện trong WMS không thành công" }), { appearance: "error" })
                            onHide()
                        }
                    }}
                >
                    {formatMessage({ defaultMessage: "Tiếp tục sửa" })}
                </button>
            </Modal.Footer>
        </Modal>
    )
}


export const CancelProviderAlert = ({ isAlert, onHide, packageId }) => {
    const { formatMessage } = useIntl()
    const [cancel, { loading }] = useMutation(mutation_coCancelLogisticProvider)
    const { addToast } = useToasts()
    return (
        <Modal
            aria-labelledby="example-modal-sizes-title-lg"
            centered
            show={!!isAlert}
            onHide={() => {
                onHide()
            }}
        >
            <Modal.Header className='d-flex align-items-center justify-content-between' style={{ background: "#FFF3E0" }}>
                <strong style={{ color: "#CC8A00", fontSize: 16 }} className="d-flex align-items-center">
                    <WarningIcon fill={"#CC8A00"} /> &nbsp;{formatMessage({ defaultMessage: 'Xác nhận sửa đơn vị vận chuyển' })}
                    {loading && <CircleProgress />}
                </strong>
                <CloseIcon onClick={() => { onHide() }} />
            </Modal.Header>
            <Modal.Body className="overlay overlay-block cursor-default">
                <div className="mb-6">
                    {formatMessage({ defaultMessage: 'Khi sửa thông tin đơn vị, hệ thống sẽ hủy kiện hàng sang đơn vị vận chuyển. Thao tác này không thể hoàn tác.' })}
                </div>
                <div className="">
                    {formatMessage({ defaultMessage: 'Bạn có chắc chắn muốn tiếp tục?' })}
                </div>
            </Modal.Body>
            <Modal.Footer className='d-flex justify-content-right p-3'>
                <button
                    className="btn btn-secondary mr-4"
                    style={{ width: 100 }}
                    onClick={() => {
                        onHide()
                    }}
                >
                    {formatMessage({ defaultMessage: "Huỷ" })}
                </button>
                <button
                    className="btn btn-primary"
                    onClick={async () => {
                        const { data } = await cancel({
                            variables: {
                                package_id: packageId
                            }
                        })
                        if (!!data?.coCancelLogisticProvider?.success) {
                            addToast(formatMessage({ defaultMessage: "Huỷ kiện sang đơn vị vận chuyển thành công" }), { appearance: "success" })
                            onHide(data?.coCancelLogisticProvider?.package);
                        }
                        else {
                            addToast(data?.coCancelLogisticProvider?.message || formatMessage({ defaultMessage: "Huỷ kiện sang đơn vị vận chuyển không thành công" }), { appearance: "error" })
                            onHide()
                        }
                    }}
                >
                    {formatMessage({ defaultMessage: "Tiếp tục sửa" })}
                </button>
            </Modal.Footer>
        </Modal>
    )
}

export const CancelLogisticAlert = ({ isAlert, onHide, source_id, source_type }) => {
    const { formatMessage } = useIntl()
    const [cancel, { loading }] = useMutation(mutate_CoCancelLogistic)
    const { addToast } = useToasts()
    return (
        <Modal
            aria-labelledby="example-modal-sizes-title-lg"
            centered
            show={!!isAlert}
            onHide={() => {
                onHide()
            }}
        >
            <Modal.Header className='d-flex align-items-center justify-content-between' style={{ background: "#FFF3E0" }}>
                <strong style={{ color: "#CC8A00", fontSize: 16 }} className="d-flex align-items-center">
                    <WarningIcon fill={"#CC8A00"} /> &nbsp;{formatMessage({ defaultMessage: 'Xác nhận sửa đơn vị vận chuyển' })}
                    {loading && <CircleProgress />}
                </strong>
                <CloseIcon onClick={() => { onHide() }} />
            </Modal.Header>
            <Modal.Body className="overlay overlay-block cursor-default">
                <div className="mb-6">
                    {formatMessage({ defaultMessage: 'Khi sửa thông tin đơn vị, hệ thống sẽ hủy kiện hàng sang đơn vị vận chuyển. Thao tác này không thể hoàn tác.' })}
                </div>
                <div className="">
                    {formatMessage({ defaultMessage: 'Bạn có chắc chắn muốn tiếp tục?' })}
                </div>
            </Modal.Body>
            <Modal.Footer className='d-flex justify-content-right p-3'>
                <button
                    className="btn btn-secondary mr-4"
                    style={{ width: 100 }}
                    onClick={() => {
                        onHide()
                    }}
                >
                    {formatMessage({ defaultMessage: "Huỷ" })}
                </button>
                <button
                    className="btn btn-primary"
                    onClick={async () => {
                        const { data } = await cancel({
                            variables: {
                                source_id: parseInt(source_id, 10),
                                source_type: source_type
                            }
                        })
                        if (!!data?.coCancelLogistic?.success) {
                            addToast(formatMessage({ defaultMessage: "Huỷ kiện sang đơn vị vận chuyển thành công" }), { appearance: "success" })
                            onHide(data?.coCancelLogistic?.logistic_provider);
                        }
                        else {
                            addToast(data?.coCancelLogistic?.message || formatMessage({ defaultMessage: "Huỷ kiện sang đơn vị vận chuyển không thành công" }), { appearance: "error" })
                            onHide()
                        }
                    }}
                >
                    {formatMessage({ defaultMessage: "Tiếp tục sửa" })}
                </button>
            </Modal.Footer>
        </Modal>
    )
}