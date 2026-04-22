import { Modal } from "react-bootstrap";
import { useIntl } from "react-intl";
import { useState } from "react";
import RankForm from "./RankForm";
import useCreateRank from "../../hooks/useCreateRank";
import { useToasts } from "react-toast-notifications";
import ConfirmModalCreateRanks from "./ConfirmModalCreateRanks";

const DEFAULT_INITIAL_VALUES = {
  name: "",
  description: "",
  minAccumulatedValue: "",
  logo: "",
  color: "",
};

const ModalCreateRanks = ({ show, onHide, refetchRanks }) => {
  const { formatMessage } = useIntl();
  const { addToast } = useToasts();
  const { createRank, isCreatingRank } = useCreateRank();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [pendingCreateValues, setPendingCreateValues] = useState(null);

  const handleSubmit = (values) => {
    setPendingCreateValues(values);
    setShowConfirmModal(true);
  };

  const handleConfirmCreate = async () => {
    try {
      const createRankInput = { 
        name: pendingCreateValues.name,
        description: pendingCreateValues.description || "",
        minAccumulatedValue: +(pendingCreateValues.minAccumulatedValue),
        logo: pendingCreateValues.logo,
        color: pendingCreateValues.color || "",
      };
      const result = await createRank(createRankInput);

      if (result.errors && result.errors.length > 0) {
        const errorMessage = result.errors[0]?.message || formatMessage({ defaultMessage: "Tạo hạng thành viên thất bại" });
        addToast(errorMessage, { appearance: "error" });
      } else if (result.data?.lsCreateRank?.success) {
        addToast(formatMessage({ defaultMessage: "Tạo hạng thành viên thành công" }), { appearance: "success" });
        refetchRanks();
        setShowConfirmModal(false);
        setPendingCreateValues(null);
        onHide();
      } else {
        addToast(formatMessage({ defaultMessage: "Tạo hạng thành viên thất bại" }), { appearance: "error" });
      }
    } catch (error) {
      const errorMessage = error.message || formatMessage({ defaultMessage: "Tạo hạng thành viên thất bại" });
      addToast(errorMessage, { appearance: "error" });
    }
  };

  const handleBackToCreate = () => {
    setShowConfirmModal(false);
    // Keep the modal open and preserve form data
  };

  return (
    <>
      <Modal
        show={show && !showConfirmModal}
        onHide={() => {
          setPendingCreateValues(null);
          onHide();
        }}
        centered
        backdrop="static"
        style={{ fontSize: "14px" }}
        dialogClassName = "max-w-600px"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <div style={{ fontSize: "16px", fontWeight: "500" }}>
              {formatMessage({ defaultMessage: "Thêm hạng" })}
            </div>
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ padding: "24px", paddingTop: "0" }}>
          <RankForm
            initialValues={pendingCreateValues || DEFAULT_INITIAL_VALUES}
            onSubmit={handleSubmit}
            isSubmitting={isCreatingRank}
            formId="createRanksForm"
            submitButtonText={formatMessage({ defaultMessage: "Lưu" })}
            submitButtonLoadingText={formatMessage({ defaultMessage: "Đang lưu..." })}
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
              form="createRanksForm"
              disabled={isCreatingRank}
            >
              {isCreatingRank ? (
                <>
                  <span
                    className="spinner-border spinner-border-sm"
                    role="status"
                    aria-hidden="true"
                  ></span>
                  {formatMessage({ defaultMessage: "Đang lưu..." })}
                </>
              ) : (
                formatMessage({ defaultMessage: "Lưu" })
              )}
            </button>
          </div>
        </Modal.Footer>
      </Modal>
      
      {showConfirmModal && (
        <ConfirmModalCreateRanks
          show={showConfirmModal}
          onHide={handleBackToCreate}
          onConfirm={handleConfirmCreate}
          rankData={pendingCreateValues}
        />
      )}
    </>
  );
};

export default ModalCreateRanks;