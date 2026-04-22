import React from "react";
import LoyaltyProgramTabs from "../../LoyaltyProgramTabs";
import Filter from "./Filter";
import Actions from "./Actions";
import { Button } from "../../../../../ui/common";

const ProgramHeader = ({
  programType,
  onProgramTypeChange,
  search,
  onSearch,
  selectedPrograms,
  onComplete,
  onCreateProgram,
  formatMessage,
  showFilter = true,
  showActions = true,
  // Filter props
  channel,
  store,
  status,
  onChannelChange,
  onStoreChange,
  onStatusChange,
}) => {
  return (
    <>
      <LoyaltyProgramTabs
        programType={programType}
        onProgramTypeChange={onProgramTypeChange}
      />
      {showFilter && (
        <Filter
          search={search}
          onSearch={onSearch}
          values={{ channel, store, status }}
          onChannelChange={onChannelChange}
          onStoreChange={onStoreChange}
          onStatusChange={onStatusChange}
        />
      )}
      {showActions && (
        <Actions
          selectedPrograms={selectedPrograms}
          onComplete={onComplete}
          programType={programType}
        />
      )}

      <div className="d-flex justify-content-end align-items-center mt-4 mb-0">
        <Button variant="primary" onClick={onCreateProgram}>
          {programType === "earn"
            ? formatMessage({ defaultMessage: "TẠO CHƯƠNG TRÌNH TÍCH ĐIỂM" })
            : formatMessage({ defaultMessage: "TẠO CHƯƠNG TRÌNH ĐỔI ĐIỂM" })}
        </Button>
      </div>
    </>
  );
};

export default ProgramHeader;
