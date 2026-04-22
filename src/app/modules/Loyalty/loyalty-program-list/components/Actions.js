import React, { useCallback, memo, useState, useMemo } from "react";
import { useIntl } from "react-intl";
import { DropdownWrapper } from "../../../../../ui/common";
import ConfirmModal from "./ConfirmModal";
import { PROGRAM_TYPES } from "../../const";

const Actions = ({ selectedPrograms, onComplete, programType = PROGRAM_TYPES.earn }) => {
  const { formatMessage } = useIntl();
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const handleComplete = useCallback(() => {
    setShowConfirmModal(true);
  }, []);

  const handleConfirm = useCallback(() => {
    if (onComplete) {
      onComplete(selectedPrograms);
    }
    setShowConfirmModal(false);
  }, [onComplete, selectedPrograms]);

  const handleCancel = useCallback(() => {
    setShowConfirmModal(false);
  }, []);

  const dropdownOptions = useMemo(
    () => [
      {
        label: formatMessage({ defaultMessage: "Kết thúc" }),
        onClick: handleComplete,
      },
    ],
    [formatMessage, handleComplete]
  );

  return (
    <>
      {/* <div className="d-flex align-items-center justify-content-between mt-4 mb-6">
        <div className="d-flex align-items-center tw-gap-2">
          <DropdownWrapper
            toggle={formatMessage({ defaultMessage: "Thao tác hàng loạt" })}
            options={dropdownOptions}
            variant={selectedPrograms.length > 0 ? "primary" : "secondary"}
            toggleProps={{
              disabled: selectedPrograms.length === 0,
              style: { minWidth: 120 },
            }}
          />
          <div className="mr-4 text-primary" style={{ fontSize: 14 }}>
            {formatMessage(
              { defaultMessage: "Đã chọn {selected}" },
              { selected: selectedPrograms?.length }
            )}
          </div>
        </div>
      </div> */}

      <ConfirmModal
        show={showConfirmModal}
        onHide={handleCancel}
        onConfirm={handleConfirm}
        action="complete"
        programType={programType}
        message={formatMessage(
          {
            defaultMessage:
              "Bạn có chắc chắn muốn kết thúc {count} chương trình {programType} đã chọn?",
          },
          {
            count: selectedPrograms.length,
            programType: programType === PROGRAM_TYPES.redeem ? "đổi điểm" : "tích điểm",
          }
        )}
      />
    </>
  );
};

export default memo(Actions); 