import { useMutation } from "@apollo/client";
import React from "react";
import { Modal } from "react-bootstrap";
import { useIntl } from "react-intl";
import { Link, useParams } from "react-router-dom";
import mutate_scProductSyncDown from "../../../../graphql/mutate_scProductSyncDown";


function ChannelsSyncConfirmDialog({ show, onHide, path }) {
  const params = useParams()
  const { formatMessage } = useIntl()
  const [scProductSyncDown] = useMutation(mutate_scProductSyncDown, {
    refetchQueries: ['sc_store', 'sc_stores'],
    awaitRefetchQueries: true
  })
  return (
    <Modal
      show={show}
      onHide={onHide}
      aria-labelledby="example-modal-sizes-title-lg"
      centered
      dialogClassName='width-fit-content'
    >
      <Modal.Body className="overlay overlay-block cursor-default text-center" style={{ width: 500 }} >
        <div className="mb-6" >{formatMessage({ defaultMessage: 'Bạn muốn lưu tất cả các sản phẩm hay chỉ lưu 1 số sản phẩm của gian hàng xuống UpS' })}?</div>
        <div  >
          <Link
            type="button"
            className="btn btn-light mr-3"
            style={{ flex: 1 }}
            to={(path || "").replace(':id', params.shopID || params.id)}
          >
            <span className="font-weight-boldest" style={{ textTransform: 'uppercase' }} >{formatMessage({ defaultMessage: 'Lưu xuống UpS 1 phần' })}</span>
          </Link>
          <button
            className={`btn btn-primary font-weight-bold px-9 `}
            style={{ flex: 1 }}
            onClick={() => {
              scProductSyncDown({
                variables: {
                  store_id: parseInt(params.shopID || params.id),
                  products: []
                }
              })
              onHide()
            }}
          >
            <span className="font-weight-boldest" style={{ textTransform: 'uppercase' }}>{formatMessage({ defaultMessage: 'Lưu xuống UpS tất cả' })}</span>
          </button>
        </div>
      </Modal.Body>
    </Modal >
  );
}

export default ChannelsSyncConfirmDialog;