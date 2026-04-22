import { useIntl } from "react-intl";
import { useLocation } from "react-router-dom";
import { toAbsoluteUrl } from "../../../../../_metronic/_helpers";
import { formatNumberToCurrency } from "../../../../../utils";
import { useLoyaltyConfigForm } from "../../hooks/useLoyaltyConfigForm";
import { TableBasic, DropdownWrapper } from "../../../../../ui/common";

const TableRanks = ({
  page,
  totalPage,
  loading,
  limit,
  totalRecord,
  handleDeleteRank,
  handleEditRank,
  dataRanks,
  refetch,
}) => {
  const { formatMessage } = useIntl();
  const location = useLocation();
  const { loyaltyConfigData } = useLoyaltyConfigForm();
  const rankType = loyaltyConfigData?.lsGetLoyaltyConfig?.data?.rankType;

  const columns = [
    {
      title: formatMessage({ defaultMessage: "Tên hạng" }),
      dataIndex: "name",
      key: "name",
      align: "start",
      width: '20%',
      render: (name, record) => (
        <div className="d-flex align-items-center" style={{ gap: 8 }}>
          <img src={record.logo} alt="" width={22} height={22} />
          <span>{name}</span>
        </div>
      ),
    },
    {
      title: formatMessage({ defaultMessage: "Mô tả" }),
      dataIndex: "description",
      key: "description",
      align: "center",
      width: '40%',
    },
    {
      title:
        rankType === "spending"
          ? formatMessage({ defaultMessage: "Chi tiêu tối thiểu" })
          : formatMessage({ defaultMessage: "Điểm tối thiểu" }),
      dataIndex: "minAccumulatedValue",
      key: "minAccumulatedValue",
      align: "center",
      width: '20%',
      render: (minAccumulatedValue, record) => {
        const formatted = formatNumberToCurrency(minAccumulatedValue, 0);
        return rankType === "spending" ? `${formatted} VND` : `${formatted} đ`;
      },
    },
    {
      title: formatMessage({ defaultMessage: "Số lượng thành viên" }),
      dataIndex: "memberCount",
      key: "memberCount",
      align: "center",
      width: '12%',
      render: (memberCount, record) => {
        return `${formatNumberToCurrency(memberCount, 0)}`;
      },
    },
    {
      title: formatMessage({ defaultMessage: "Thao tác" }),
      key: "actions",
      width: "7%",
      align: "center",
      fixed: "right",
      render: (_, record, index) => {
        const lowerRank = dataRanks[index - 1]?.minAccumulatedValue ?? null;
        const higherRank = dataRanks[index + 1]?.minAccumulatedValue ?? null;
        const options = [
          {
            label: formatMessage({ defaultMessage: "Chỉnh sửa" }),
            onClick: () => handleEditRank(record, lowerRank, higherRank),
          },
          {
            label: formatMessage({ defaultMessage: "Xóa" }),
            onClick: () => handleDeleteRank(record),
            className: "text-danger",
          },
        ];
        return (
          <DropdownWrapper
            toggle={formatMessage({ defaultMessage: "Chọn" })}
            options={options}
            variant="secondary"
            size="small"
          />
        );
      },
    },
  ];

  return (
    <TableBasic
      columns={columns}
      data={dataRanks ?? []}
      loading={loading}
      refetch={refetch}
      wrapperStyle={{ marginTop: 0 }}
      emptyMessage={
        <div className="d-flex flex-column align-items-center justify-content-center my-10">
          <img src={toAbsoluteUrl("/media/empty.png")} alt="" width={80} />
          <span className="mt-4">
            {formatMessage({
              defaultMessage: "Vui lòng tạo chương trình hạng.",
            })}
          </span>
        </div>
      }
      headerStickyTop={45}
      pagination={
        totalRecord > 0 && totalPage > 0
          ? {
              page,
              totalPage,
              limit,
              totalRecord,
              count: dataRanks?.length ?? 0,
              loading,
              basePath: location.pathname,
              showOptions: true,
            }
          : undefined
      }
    />
  );
};

export default TableRanks;
