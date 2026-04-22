import { Modal, Button } from "react-bootstrap";
import { useIntl } from "react-intl";
import usePreviewRankChanges from "../../hooks/useGetPreviewRankChanges";

const RankConfirmModal = ({ 
  show, 
  onHide, 
  onConfirm, 
  action, // "create", "update", "delete"
  rankData, 
  newMinAccumulatedValue,
  isUpdatingRank 
}) => {
  const { formatMessage } = useIntl();

  const {
    previewRankChangesData,
    isPreviewRankChangesLoading,
    previewRankChangesError,
  } = usePreviewRankChanges({
    action,
    id: +rankData?.id,
    minAccumulatedValue: newMinAccumulatedValue,
  });

  const preview = previewRankChangesData?.lsPreviewRankChanges?.data;
  const affectedCustomers = preview?.affectedCustomers ?? 0;
  const firstChange = preview?.rankChanges?.[0];
  const fromName = firstChange?.fromRankName || "";
  const toName = firstChange?.toRankName || "";

  const getTitle = () => {
    switch (action) {
      case "create":
        return formatMessage({ defaultMessage: "Tạo hạng thành viên" });
      case "update":
        return formatMessage({ defaultMessage: "Sửa hạng thành viên" });
      case "delete":
        return formatMessage({ defaultMessage: "Bạn chắc chắn muốn xóa hạng thành viên này" });
      default:
        return formatMessage({ defaultMessage: "Xác nhận" });
    }
  };

  const getMessage = () => {
    switch (action) {
      case "create":
        return (
          <span>
            Sau khi tạo, <strong>{affectedCustomers}</strong> thành viên có thể thay đổi hạng. 
            Thao tác này sẽ ảnh hưởng đến quyền lợi của thành viên.
          </span>
        );
      case "update":
        return (
          <span>
            Sau khi cập nhật, <strong>{affectedCustomers}</strong> thành viên có thể thay đổi hạng. 
            Thao tác này sẽ ảnh hưởng đến quyền lợi của thành viên.
          </span>
        );
      case "delete":
        if (affectedCustomers === 0) {
          return (
            <span>
              Sau khi xoá sẽ không có thành viên nào bị ảnh hưởng. Thao tác này sẽ không thể hoàn tác.
            </span>
          );
        }
        if (fromName && toName) {
          return (
            <span>
              Sau khi xoá, <strong>{affectedCustomers}</strong> thành viên sẽ được chuyển từ hạng <strong>{fromName}</strong> sang hạng <strong>{toName}</strong>. Thao tác này sẽ không thể hoàn tác.
            </span>
          );
        }
        return (
          <span>
            Sau khi xoá, <strong>{affectedCustomers}</strong> thành viên sẽ được chuyển từ hạng. Thao tác này sẽ không thể hoàn tác.
          </span>
        );
      default:
        return null;
    }
  };

  const getConfirmButtonText = () => {
    switch (action) {
      case "create":
        return formatMessage({ defaultMessage: "Tạo" });
      case "update":
        return formatMessage({ defaultMessage: "Xác nhận" });
      case "delete":
        return formatMessage({ defaultMessage: "Đồng ý" });
      default:
        return formatMessage({ defaultMessage: "Xác nhận" });
    }
  };

  const getCancelButtonClass = () => {
    switch (action) {
      case "delete":
        return "btn btn-secondary btn-elevate mr-3";
      default:
        return "btn btn-secondary btn-elevate mr-3";
    }
  };

  return (
    <Modal
      show={show}
      onHide={onHide}
      centered
      aria-labelledby={`confirm-${action}-modal`}
      backdrop="static"
    >
      <Modal.Header closeButton>
        <Modal.Title>
          {getTitle()}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {getMessage()}
      </Modal.Body>
      <Modal.Footer>
        <Button className={getCancelButtonClass()} onClick={onHide}>
          {formatMessage({ defaultMessage: "Hủy" })}
        </Button>
        <Button className="btn btn-primary btn-elevate" onClick={onConfirm}>
          {getConfirmButtonText()}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default RankConfirmModal;
