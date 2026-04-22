import React, { useCallback, memo, useState, useMemo } from "react";
import { useIntl } from "react-intl";
import { DropdownWrapper } from "../../../../../ui/common";
import ConfirmModal from "./ConfirmModal";

const Actions = ({ selectedCustomers, onActivate, onDeactivate }) => {
  const { formatMessage } = useIntl();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);

  const handleActivate = useCallback(() => {
    setConfirmAction("activate");
    setShowConfirmModal(true);
  }, []);

  const handleDeactivate = useCallback(() => {
    setConfirmAction("deactivate");
    setShowConfirmModal(true);
  }, []);

  const handleConfirm = useCallback(() => {
    if (confirmAction === "activate" && onActivate) {
      onActivate(selectedCustomers);
    } else if (confirmAction === "deactivate" && onDeactivate) {
      onDeactivate(selectedCustomers);
    }
    setShowConfirmModal(false);
    setConfirmAction(null);
  }, [confirmAction, onActivate, onDeactivate, selectedCustomers]);

  const handleCancel = useCallback(() => {
    setShowConfirmModal(false);
    setConfirmAction(null);
  }, []);

  const dropdownOptions = useMemo(
    () => [
      {
        label: formatMessage({ defaultMessage: "Kích hoạt" }),
        onClick: handleActivate,
      },
      {
        label: formatMessage({ defaultMessage: "Hủy hoạt động" }),
        onClick: handleDeactivate,
      },
    ],
    [formatMessage, handleActivate, handleDeactivate]
  );

  return (
    <>
      <div className="d-flex align-items-center justify-content-between mb-4 mt-6">
        <div className="d-flex align-items-center tw-gap-4">
          <DropdownWrapper
            toggle={formatMessage({ defaultMessage: "Thao tác hàng loạt" })}
            options={dropdownOptions}
            variant={selectedCustomers.length > 0 ? "primary" : "secondary"}
            toggleProps={{
              disabled: selectedCustomers.length === 0,
              style: { minWidth: 120 },
            }}
          />
          <span className="tw-text-sm tw-text-body tw-font-normal">
            <span className="tw-text-body">{formatMessage({ defaultMessage: "Đã chọn" })}: </span>
            <span className={(selectedCustomers?.length ?? 0) > 0 ? "tw-text-primary" : "tw-text-body"}>
              {selectedCustomers?.length ?? 0} {formatMessage({ defaultMessage: "khách hàng" })}
            </span>
          </span>
        </div>
      </div>

      <ConfirmModal
        show={showConfirmModal}
        onHide={handleCancel}
        onConfirm={handleConfirm}
        action={confirmAction}
        message={formatMessage(
          {
            defaultMessage:
              "Bạn có chắc chắn muốn {action} {count} khách hàng thân thiết đã chọn?",
          },
          {
            action:
              confirmAction === "activate"
                ? formatMessage({ defaultMessage: "kích hoạt" })
                : formatMessage({ defaultMessage: "hủy hoạt động" }),
            count: selectedCustomers.length,
          }
        )}
      />
    </>
  );
};

export default memo(Actions);
