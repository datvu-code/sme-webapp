import React from "react";
import { Modal } from "react-bootstrap";
import { useIntl } from "react-intl";
import DetailForm from "./DetailForm";
import UpsertReasonForm from "./UpsertReasonForm";
import AuthorizationWrapper from "../../../../../../components/AuthorizationWrapper";
import { SOURCE } from "../../../source";

const TYPES = {
  DETAIL: "detail",
  UPSERT: "upsert",
};

const SHOW_SCREENS = {
  [TYPES.DETAIL]: DetailForm,
  [TYPES.UPSERT]: UpsertReasonForm,
};

const ModalUpsertReason = ({ onHide, type, data, setStateUpsertReason }) => {
  const [isEditFromDetail, setIsEditFromDetail] = React.useState(false);
  const ScreenComponent = type ? SHOW_SCREENS[type] : null;
  const { formatMessage } = useIntl();

  const isShowActionEdit = data?.source !== SOURCE.MANUAL;
  return (
    <Modal
      show={true}
      onHide={onHide}
      backdrop={true}
      dialogClassName={"body-dialog-connect"}
      centered
    >
      <Modal.Header>
        <Modal.Title className="title__modal">
          {formatMessage({ defaultMessage: "Bổ sung nguyên nhân" })}
        </Modal.Title>
        {type === TYPES.DETAIL && isShowActionEdit && (
          <AuthorizationWrapper keys={["refund_order_add_cancel_note"]}>
            <i
              style={{ marginLeft: "auto", width: "14px", cursor: "pointer" }}
              role="button"
              onClick={() => {
                setIsEditFromDetail(true);
                setStateUpsertReason((prev) => ({
                  ...prev,
                  type: TYPES.UPSERT,
                }));
              }}
              className="ml-4 text-dark  far fa-edit"
            />
          </AuthorizationWrapper>
        )}
        {type === TYPES.UPSERT && (
          <i
            className="fas fa-times"
            onClick={() => onHide()}
            style={{
              fontSize: 20,
              cursor: "pointer",
            }}
          />
        )}
      </Modal.Header>

      <Modal.Body>
        {ScreenComponent && (
          <ScreenComponent
            data={data}
            setStateUpsertReason={setStateUpsertReason}
            isEditFromDetail={isEditFromDetail}
            onHide={onHide}
          />
        )}
      </Modal.Body>
    </Modal>
  );
};

export default ModalUpsertReason;
