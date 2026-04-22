import { Modal } from "react-bootstrap";
import { useIntl } from "react-intl";
import { useMemo } from "react";
import RankForm from "./RankForm";
import useUpdateRank from "../../hooks/useUpdateRank";
import { useToasts } from "react-toast-notifications";

const ModalUpdateRanks = ({ show, onHide, onCloseForConfirm, refetchRanks, rankData, setShowConfirmModalEditRank, setPendingUpdateValues, pendingUpdateValues, lowerRank, higherRank }) => {
  const { formatMessage } = useIntl();
  const { addToast } = useToasts();
  const { updateRank, isUpdatingRank } = useUpdateRank();
  const initialValues = useMemo(
    () => ({
      id: rankData?.id,
      name: (pendingUpdateValues?.name ?? rankData?.name) || "",
      description: (pendingUpdateValues?.description ?? rankData?.description) || "",
      minAccumulatedValue: (pendingUpdateValues?.minAccumulatedValue ?? rankData?.minAccumulatedValue) || "",
      logo: (pendingUpdateValues?.logo ?? rankData?.logo) || "",
      color: (pendingUpdateValues?.color ?? rankData?.color) || "",
    }),
    [pendingUpdateValues, rankData]
  );

  const handleSubmit = (values) => {
    setPendingUpdateValues(values);
    setShowConfirmModalEditRank(true);
    if (onCloseForConfirm) {
      onCloseForConfirm();
    } else if (onHide) {
      onHide();
    }
  };

  return (
    <Modal
      show={show}
      onHide={onHide}
      centered
      backdrop="static"
      style={{ fontSize: "14px" }}
      dialogClassName = "max-w-600px"
    >
      <Modal.Header closeButton>
        <Modal.Title>
          <div style={{ fontSize: "16px", fontWeight: "500" }}>
            {formatMessage({ defaultMessage: "Chỉnh sửa hạng" })}
          </div>
        </Modal.Title>
      </Modal.Header>
      <Modal.Body style={{ padding: "24px", paddingTop: "0" }}>
        <RankForm
          key={pendingUpdateValues ? 'pending' : (rankData?.id || 'new')}
          initialValues={initialValues}
          onSubmit={handleSubmit}
          isSubmitting={isUpdatingRank}
          formId="updateRanksForm"
          submitButtonText={formatMessage({ defaultMessage: "Chỉnh sửa" })}
          submitButtonLoadingText={formatMessage({
            defaultMessage: "Đang Chỉnh sửa...",
          })}
          lowerRank={lowerRank}
          higherRank={higherRank}
        />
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
          <button
            type="button"
            className="btn btn-secondary btn-elevate"
            onClick={onHide}
          >
            {formatMessage({ defaultMessage: "Hủy" })}
          </button>
        </div>
        <div className="form-group">
          <button
            type="submit"
            className="btn btn-primary btn-elevate"
            form="updateRanksForm"
            // disabled={isUpdatingRank}
          >
            {/* {isUpdatingRank ? (
              <>
                <span
                  className="spinner-border spinner-border-sm"
                  role="status"
                  aria-hidden="true"
                ></span>
                {formatMessage({ defaultMessage: "Đang Chỉnh sửa..." })}
              </>
            ) : (
            )} */}
            {formatMessage({ defaultMessage: "Chỉnh sửa" })}
          </button>
        </div>
      </Modal.Footer>
    </Modal>
  );
};

export default ModalUpdateRanks;
