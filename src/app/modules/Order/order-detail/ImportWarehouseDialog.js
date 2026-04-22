import React, { useMemo } from "react";
import { Modal } from "react-bootstrap";
import { useIntl } from "react-intl";
import WarehouseModal from "../../Order/refund-order/ModalReason/WarehouseModal/";

import query_sc_stores_basic from "../../../../graphql/query_sc_stores_basic";
import { useQuery } from "@apollo/client";
import query_scGetReturnOrders1 from "../../../../graphql/query_scGetReturnOrders1";
import { CircleProgress } from "../order-v2/Icon";

// xử lý trả hàng đơn hoàn
const ImportWarehouseDialog = ({ refetchDetail, show, order, onHide }) => {
  const { formatMessage } = useIntl();
  const { data: dataStore } = useQuery(query_sc_stores_basic, { fetchPolicy: "cache-and-network" });

  let whereCondition = useMemo(() => {
    return {
      q: order?.order?.ref_id,
      search_type: "ref_order_id",
      is_connected: 1,
      // is_tracking_number: 1,
      // screen: "for_import_wh",
    };
  }, [order]);

  const { data, loading: loadingOrder } = useQuery(query_scGetReturnOrders1, {
    variables: {
      page: 1,
      per_page: 1,
      search: whereCondition,
    },
    fetchPolicy: "cache-and-network",
  });

  const returnData = data?.scGetReturnOrders?.[0]

  return (
    <Modal
      size="lg"
      show={show}
      className="overwriteModal"
      aria-labelledby="example-modal-sizes-title-sm"
      dialogClassName="modal-show-connect-product"
      centered
      onHide={onHide}
      backdrop={true}
    >
      <Modal.Header>
        <Modal.Title>
          {formatMessage({ defaultMessage: "Xử lý trả hàng" })}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div>
          {loadingOrder ?
            <CircleProgress /> :
            !!returnData ? <WarehouseModal
              refetchDetail={refetchDetail}
              setOpenModal={() => onHide()}
              orderProcess={returnData}
              dataStore={dataStore?.sc_stores}
            /> : <>
              {formatMessage({ defaultMessage: "Không tìm thấy dữ liệu đơn hoàn" })}
            </>}
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default ImportWarehouseDialog;
