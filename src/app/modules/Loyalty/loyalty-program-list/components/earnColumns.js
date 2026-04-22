import dayjs from "dayjs";
import { EVENT_OPTIONS, PROGRAM_STATUS } from "../../const";
import { ChannelStoreDisplay } from "./ChannelStoreDisplay";
import { formatNumberToCurrency } from "../../../../../utils";
import { DropdownWrapper } from "../../../../../ui/common";

const getEarnColumns = (
  formatMessage,
  renderStatusCell,
  handleViewDetail,
  handleEditProgram,
  handleCompleteSingle,
  channels = [],
  allStores = [],
  expands = [],
  setExpands = null
) => [
  {
    title: formatMessage({ defaultMessage: "Tên chương trình" }),
    dataIndex: "name",
    key: "name",
    width: 300,
    align: "left",
    fixed: "left",
    render: (name, record) => (
      <>
      <span>{name}</span>
      <ChannelStoreDisplay
        record={record}
        channels={channels}
        allStores={allStores}
        expands={expands}
        setExpands={setExpands}
        formatMessage={formatMessage}
        maxDisplay={2}
      />
      </>
    ),
  },
  {
    title: formatMessage({ defaultMessage: "Loại chương trình" }),
    dataIndex: "ruleType",
    key: "ruleType",
    width: 150,
    align: "center",
    render: (ruleType) => {
      const eventOption = EVENT_OPTIONS.find(
        (option) => option.code == ruleType
      );
      return eventOption?.label || "--";
    },
  },
  {
    title: formatMessage({ defaultMessage: "Trạng thái" }),
    dataIndex: "status",
    key: "status",
    width: 150,
    align: "center",
    render: (status) => renderStatusCell(status),
  },
  {
    title: formatMessage({ defaultMessage: "Công thức điểm" }),
    dataIndex: "pointsFormula",
    key: "pointsFormula",
    width: 200,
    align: "center",
    render: (pointsFormula) => {
      if (!pointsFormula) return "--";
      try {
        const formula =
          typeof pointsFormula === "string"
            ? JSON.parse(pointsFormula)
            : pointsFormula;
        return formula.description || "--";
      } catch (error) {
        return pointsFormula || "--";
      }
    },
  },
  {
    title: formatMessage({ defaultMessage: "Thiết lập nâng cao" }),
    dataIndex: "isEnableRank",
    key: "isEnableRank",
    width: 150, 
    align: "center",
    render: (isEnableRank, record) => {
      return isEnableRank ? "Tích điểm theo hạng" : formatNumberToCurrency(record?.pointsFormula?.amount, 0);
    },
  },
  { 
    title: formatMessage({ defaultMessage: "Ngày tạo" }),
    dataIndex: "createdAt",
    key: "createdAt",
    width: 150,
    align: "center",
    render: (createdAt) =>
      createdAt ? dayjs(createdAt).format("HH:mm DD/MM/YYYY") : "--",
  },
  {
    title: formatMessage({ defaultMessage: "Hiệu lực từ" }),
    dataIndex: "effectiveFrom",
    key: "effectiveFrom",
    width: 150,
    align: "center",
    render: (effectiveFrom) =>
      effectiveFrom ? dayjs(effectiveFrom).format("HH:mm DD/MM/YYYY") : "--",
  },
  {
    title: formatMessage({ defaultMessage: "Hiệu lực đến" }),
    dataIndex: "effectiveUntil",
    key: "effectiveUntil",
    width: 150,
    align: "center",
    render: (effectiveUntil) =>
      effectiveUntil
        ? dayjs(effectiveUntil).format("HH:mm DD/MM/YYYY")
        : "Không có thời hạn",
  },
  {
    title: formatMessage({ defaultMessage: "Thao tác" }),
    key: "actions",
    width: 120,
    align: "center",
    fixed: "right",
    render: (_, record) => {
      const options = [
        {
          label: formatMessage({ defaultMessage: "Xem chi tiết" }),
          onClick: () => handleViewDetail(record.id),
        },
        record.status === PROGRAM_STATUS.pending && {
          label: formatMessage({ defaultMessage: "Chỉnh sửa" }),
          onClick: () => handleEditProgram(record.id),
        },
        (record.status === PROGRAM_STATUS.pending || record.status === PROGRAM_STATUS.active) && {
          label: formatMessage({ defaultMessage: "Kết thúc" }),
          onClick: () => handleCompleteSingle(record.id),
        },
      ].filter(Boolean);
      return (
        <DropdownWrapper
          toggle={formatMessage({ defaultMessage: "Chọn" })}
          options={options}
          variant="secondary"
        />
      );
    },
  },
];

export default getEarnColumns;
