import React, { useMemo, useState, useCallback, useEffect } from "react";
import { useIntl } from "react-intl";
import { useHistory, useLocation } from "react-router-dom";
import { PROGRAM_STATUS, PROGRAM_TYPES } from "../../const";
import { toAbsoluteUrl } from "../../../../../_metronic/_helpers";
import { useSelector } from "react-redux";
import { TableBasic } from "../../../../../ui/common";
import { LoadingDialog } from "../../../../../_metronic/_partials/controls";
import getEarnColumns from "./earnColumns";
import getRedeemColumns from "./redeemColumns";

function renderStatusCell(status) {
  if (status === PROGRAM_STATUS.pending) {
    return (
      <span style={{ color: "#BA9605", fontWeight: 500 }}>Sắp diễn ra</span>
    );
  }
  if (status === PROGRAM_STATUS.active) {
    return (
      <span style={{ color: "rgb(61,161,83)", fontWeight: 500 }}>
        Đang diễn ra
      </span>
    );
  }
  if (status === PROGRAM_STATUS.completed) {
    return <span style={{ color: "rgb(248,13,13)" }}>Đã kết thúc</span>;
  }
  return <span>Không xác định</span>;
}

const Table = ({
  search = "",
  loading = false,
  error = null,
  data = [],
  page = 1,
  pageSize = 25,
  total = 0,
  totalPage = 0,
  onRetry,
  onComplete,
  onEdit,
  onPaginationChange,
  emptyTitle,
  stickyTop = "60px",
  completingProgram = false,
  programType = PROGRAM_TYPES.earn,
  channels = [],
  stores = [],
  allStores = [],
  channel = "",
  store = "",
}) => {
  const [expands, setExpands] = useState([]);
  const { formatMessage } = useIntl();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmProgramId, setConfirmProgramId] = useState(null);
  const history = useHistory();
  const location = useLocation();
  const user = useSelector((state) => state.auth.user);

  const handleCompleteSingle = (programId) => {
    setConfirmProgramId(programId);
    setShowConfirmModal(true);
  };

  const handleEditProgram = (programId) => {
    history.push(`/loyalty/program-edit/${programId}`);
  };

  const handleViewDetail = (programId) => {
    history.push(`/loyalty/program-detail/${programId}`);
  };

  const handleConfirm = useCallback(() => {
    if (onComplete) {
      onComplete([confirmProgramId]);
    }
    setShowConfirmModal(false);
    setConfirmProgramId(null);
  }, [onComplete, confirmProgramId]);

  const handleCancel = useCallback(() => {
    setShowConfirmModal(false);
    setConfirmProgramId(null);
  }, []);

  const dataColumns = useMemo(() => {
    if (programType === PROGRAM_TYPES.redeem) {
      return getRedeemColumns(
        formatMessage,
        renderStatusCell,
        handleViewDetail,
        handleEditProgram,
        handleCompleteSingle,
        user,
        channels,
        allStores,
        expands,
        setExpands,
      );
    }
    return getEarnColumns(
      formatMessage,
      renderStatusCell,
      handleViewDetail,
      handleEditProgram,
      handleCompleteSingle,
      channels,
      allStores,
      expands,
      setExpands,
    );
  }, [formatMessage, programType, user, channels, allStores, expands]);

  const columns = useMemo(() => dataColumns, [dataColumns]);

  useEffect(() => {
    if (onPaginationChange) {
      if (!error && totalPage > 0) {
        onPaginationChange({
          page,
          totalPage,
          limit: pageSize,
          totalRecord: total,
          count: data.length,
          loading,
          basePath: location.pathname,
          showOptions: true,
        });
      } else {
        onPaginationChange(null);
      }
    }
  }, [onPaginationChange, error, totalPage, page, pageSize, total, data.length, loading, location.pathname]);

  const ConfirmModalComponent = require("./ConfirmModal").default;

  return (
    <>
      <LoadingDialog show={completingProgram} />
      <TableBasic
        columns={columns}
        data={data}
        loading={loading}
        error={error}
        refetch={onRetry}
        wrapperStyle={{ marginTop: 0 }}
        emptyMessage={
          <div className="d-flex flex-column align-items-center justify-content-center my-10">
            <img src={toAbsoluteUrl("/media/empty.png")} alt="" width={80} />
            <span className="mt-4">
              {emptyTitle ||
                formatMessage({
                  defaultMessage: "Không có chương trình tích điểm nào",
                })}
            </span>
          </div>
        }
        headerStickyTop={stickyTop}
        enableHorizontalScroll
      />
      <ConfirmModalComponent
        show={showConfirmModal}
        onHide={handleCancel}
        onConfirm={handleConfirm}
        action="complete"
        programType={programType}
      />
    </>
  );
};

export default Table;
