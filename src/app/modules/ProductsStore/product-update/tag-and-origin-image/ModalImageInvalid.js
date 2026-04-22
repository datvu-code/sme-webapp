import { useIntl } from "react-intl";
import ImageView from "../../../../../components/ImageView";
import { Modal } from "react-bootstrap";

const ModalImageInvalid = ({ setImageInvalid, imageInvalid }) => {
    const { formatMessage } = useIntl();

    return <Modal
        show={imageInvalid.length > 0}
        aria-labelledby="example-modal-sizes-title-lg"
        centered
        size='lg'
        onHide={() => setImageInvalid([])}
    >
        <Modal.Body className="overlay overlay-block cursor-default text-center">
            <div className="mb-4 row" >
                {imageInvalid.map((_img, _index) => {
                    return (
                        <div className='col-12' key={`_index-img-${_index}`} >
                            <div style={{
                                alignItems: 'center', display: 'flex',
                                flexDirection: 'row', marginBottom: 16
                            }}>
                                <div style={{
                                    backgroundColor: '#F7F7FA',
                                    width: 50, height: 50,
                                    borderRadius: 8,
                                    overflow: 'hidden',
                                    minWidth: 50
                                }} className='mr-6' >
                                    <ImageView file={_img.file} style={{ width: 50, height: 50, objectFit: 'contain' }} />
                                </div>
                                <p className='font-weight-normal mb-1' style={{ textAlign: 'left' }} >{_img.message}</p>
                            </div>
                        </div>
                    )
                })}
            </div>
            <div className="form-group mb-0">
                <button
                    type="button"
                    className={`btn btn-primary font-weight-bold`}
                    style={{ width: 180 }}
                    onClick={async () => {
                        setImageInvalid([])
                    }}
                >
                    <span className="font-weight-boldest">{formatMessage({ defaultMessage: 'Xác nhận' })}</span>
                </button>
            </div>
        </Modal.Body>
    </Modal >
}

export default ModalImageInvalid