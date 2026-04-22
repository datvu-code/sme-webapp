import React, { useState, useCallback, useMemo } from "react";
import { useIntl } from "react-intl";
import dayjs from "dayjs";
import ConfirmModal from "./ConfirmModal";
import { CUSTOMER_STATUS } from "../../const";
import { toAbsoluteUrl } from "../../../../../_metronic/_helpers";
import { formatNumberToCurrency } from "../../../../../utils";
import { Checkbox, TableBasic, DropdownWrapper } from "../../../../../ui/common";
import { LoadingDialog } from "../../../../../_metronic/_partials/controls";

function renderStatusCell(status) {
  if (status === CUSTOMER_STATUS.active) {
    return (
      <span style={{ color: "rgb(61,161,83)", fontWeight: 500 }}>
        Đang hoạt động
      </span>
    );
  }
  if (status === CUSTOMER_STATUS.inactive) {
    return (
      <span style={{ color: "rgb(248,13,13)", fontWeight: 500 }}>
        Hủy hoạt động
      </span>
    );
  }
  if (status === "pending") {
    return <span>Chưa kích hoạt</span>;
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
  selectedCustomers = [],
  onSelectAll,
  onSelectRow,
  onRetry,
  onActivate,
  onDeactivate,
  emptyTitle,
  headerStickyTop,
  updatingStatus = false,
}) => {
  const { formatMessage } = useIntl();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [confirmCustomerId, setConfirmCustomerId] = useState(null);
  const isAllSelected =
    data.length > 0 && data.every((c) => selectedCustomers.includes(c.id));

  const handleSelectAll = (e) => {
    if (onSelectAll) {
      onSelectAll(e.target.checked, data);
    }
  };

  const handleSelectRow = (id) => (e) => {
    if (onSelectRow) {
      onSelectRow(id, e.target.checked);
    }
  };

  const handleActivateSingle = (customerId) => {
    setConfirmAction("activate");
    setConfirmCustomerId(customerId);
    setShowConfirmModal(true);
  };

  const handleDeactivateSingle = (customerId) => {
    setConfirmAction("deactivate");
    setConfirmCustomerId(customerId);
    setShowConfirmModal(true);
  };

  const handleConfirm = useCallback(() => {
    if (confirmAction === "activate" && onActivate) {
      onActivate([confirmCustomerId]);
    } else if (confirmAction === "deactivate" && onDeactivate) {
      onDeactivate([confirmCustomerId]);
    }
    setShowConfirmModal(false);
    setConfirmAction(null);
    setConfirmCustomerId(null);
  }, [confirmAction, onActivate, onDeactivate, confirmCustomerId]);

  const handleCancel = useCallback(() => {
    setShowConfirmModal(false);
    setConfirmAction(null);
    setConfirmCustomerId(null);
  }, []);

  const columns = useMemo(() => [
    {
      title: (
        <Checkbox isSelected={isAllSelected} onChange={handleSelectAll} />
      ),
      dataIndex: "select",
      key: "select",
      width: 60,
      align: "left",
      fixed: "left",

      render: (_, record) => (
        <Checkbox
          isSelected={selectedCustomers.includes(record.id)}
          onChange={handleSelectRow(record.id)}
        />
      ),
    },
    {
      title: formatMessage({ defaultMessage: "Tên khách hàng" }),
      dataIndex: "name",
      key: "name",
      width: 200,
      align: "left",
      render: (name) => name || "--",
    },
    {
      title: formatMessage({ defaultMessage: "Mã khách hàng" }),
      dataIndex: "code",
      key: "code",
      width: 150,
      align: "left",
      render: (code) => code || "--",
    },
    {
      title: formatMessage({ defaultMessage: "Số điện thoại" }),
      dataIndex: "phone",
      key: "phone",
      width: 150,
      align: "left",
      render: (phone) => phone || "--",
    },
    {
      title: formatMessage({ defaultMessage: "Ngày tạo" }),
      dataIndex: "createdAt",
      key: "createdAt",
      width: 150,
      align: "left",
      render: (createdAt) =>
        createdAt ? dayjs(createdAt).format("HH:mm DD/MM/YYYY") : "--",
    },
    {
      title: formatMessage({ defaultMessage: "Ngày kích hoạt" }),
      dataIndex: "activeAt",
      key: "activeAt",
      width: 150,
      align: "left",
      render: (activeAt) =>
        activeAt ? dayjs(activeAt).format("HH:mm DD/MM/YYYY") : "--",
    },
    {
      title: formatMessage({ defaultMessage: "Trạng thái" }),
      dataIndex: "status",
      key: "status",
      width: 150,
      align: "left",
      render: (status) => renderStatusCell(status),
    },
    {
      title: formatMessage({ defaultMessage: "Hạng thành viên" }),
      dataIndex: "currentRank",
      key: "currentRank",
      width: 150,
      align: "left",
      render: (currentRank) => {
        if (!currentRank) return "--";
        return (
          <div className="d-flex align-items-center justify-content-left" style={{ gap: 4 }}>
            {!!currentRank?.logo && <img src={currentRank?.logo} alt="" width={22} height={22} />}
            <span>{currentRank?.name || "--"}</span>
          </div>
        )
      }
    },
    {
      title: formatMessage({ defaultMessage: "Điểm hiện tại" }),
      dataIndex: "pointAvailable",
      key: "pointAvailable",
      width: 120,
      align: "left",
      render: (pointAvailable) => formatNumberToCurrency(pointAvailable, 0) || "--",
    },
    {
      title: formatMessage({ defaultMessage: "Điểm tạm giữ" }),
      dataIndex: "pointHoldRedeem",
      key: "pointHoldRedeem",
      width: 120,
      align: "left",
      render: (pointHoldRedeem) => formatNumberToCurrency(pointHoldRedeem, 0) || "--",
    },
    {
      title: formatMessage({ defaultMessage: "Điểm chờ tích" }),
      dataIndex: "pointHoldEarn",
      key: "pointHoldEarn",
      width: 120,
      align: "left",
      render: (pointHoldEarn) => formatNumberToCurrency(pointHoldEarn, 0) || "--",
    },
    {
      title: formatMessage({ defaultMessage: "Tổng điểm tích lũy" }),
      dataIndex: "totalPointEarn",
      key: "totalPointEarn",
      width: 120,
      align: "left",
      render: (totalPointEarn) => formatNumberToCurrency(totalPointEarn, 0) || "--",
    },
    {
      title: formatMessage({ defaultMessage: "Tổng tiền chi tiêu" }),
      dataIndex: "totalSpendingEarn",
      key: "totalSpendingEarn",
      width: 120,
      align: "left",
      render: (totalSpendingEarn) => formatNumberToCurrency(totalSpendingEarn, 0) + 'đ' || "--",
    },
    {
      title: formatMessage({ defaultMessage: "Thao tác" }),
      key: "actions",
      width: 120,
      align: "left",
      fixed: "right",
      render: (_, record) => {
        const options = [
          record.status === CUSTOMER_STATUS.inactive && {
            label: formatMessage({ defaultMessage: "Kích hoạt" }),
            onClick: () => handleActivateSingle(record.id),
          },
          record.status === CUSTOMER_STATUS.active && {
            label: formatMessage({ defaultMessage: "Hủy hoạt động" }),
            onClick: () => handleDeactivateSingle(record.id),
          },
        ].filter(Boolean);
        return (
          <DropdownWrapper
            toggle={formatMessage({ defaultMessage: "Chọn" })}
            options={options}
            size="small"
          />
        );
      },
    },
  ], [formatMessage, isAllSelected, selectedCustomers]);

  return (
    <>
      <LoadingDialog show={updatingStatus} />
      <TableBasic
        columns={columns}
        data={data}
        loading={loading}
        error={error}
        refetch={onRetry}
        headerSticky
        headerStickyTop={60}
        emptyMessage={
          <div className="d-flex flex-column align-items-center justify-content-center my-10">
            <img
              src={toAbsoluteUrl("/media/empty.png")}
              alt=""
              width={80}
            />
            <span className="mt-4">
              {emptyTitle ||
                formatMessage({
                  defaultMessage: "Chưa có dữ liệu khách hàng",
                })}
            </span>
          </div>
        }
        enableHorizontalScroll
      />
      <ConfirmModal
        show={showConfirmModal}
        onHide={handleCancel}
        onConfirm={handleConfirm}
        action={confirmAction}
      />
    </>
  );
};

export default Table;
