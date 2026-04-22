import React, { useState } from "react";
import { useIntl } from "react-intl";
import Table from "rc-table";
import dayjs from "dayjs";
import { saveAs } from "file-saver";
import Pagination from "../../../../components/Pagination";
import ModalDetailError from "./dialog/ModalDetailError";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import { Popover, OverlayTrigger, Tooltip} from "react-bootstrap";

const MainTable = ({
    dataStores,
    dataSource,
    page,
    limit,
    totalPage,
    totalRecord
}) => {
    const { formatMessage } = useIntl();
    const [showModalError, setShowModalError] = useState(false);
    const [historyId, setHistoryId] = useState(null);

    const renderStatus = (status, record) => {
        switch (status) {
            case 0:
                return <span>{formatMessage({ defaultMessage: "Chưa xử lý" })}</span>;

            case 1:
                return (
                    <span style={{ color: "#FFA800" }}>
                        {formatMessage({ defaultMessage: "Đang xử lý" })}
                    </span>
                );

            case 2:
                return (
                    <span className="text-success">
                        {formatMessage({ defaultMessage: "Thành công" })}
                    </span>
                );

            case 3: {
                const popover = (
                    <Popover id={`popover-error-${record?.id}`} className="mt-2" style={{ minWidth: 280 }}>
                        <Popover.Title className="p-3" as="h6">
                            {formatMessage({ defaultMessage: "Chi tiết lỗi" })}
                        </Popover.Title>
                        <Popover.Content>
                            <div>
                                {formatMessage({ defaultMessage: "Lỗi:" })}{" "}
                                <span className="text-danger">
                                    {record?.message}
                                </span>
                            </div>
                        </Popover.Content>
                    </Popover>
                );

                return (
                    <OverlayTrigger trigger="click" placement="top" overlay={popover} rootClose>
                        <span className="text-danger cursor-pointer">
                            {formatMessage({ defaultMessage: "Lỗi" })}
                        </span>
                    </OverlayTrigger>
                );
            }

            default:
                return (
                    <span style={{ color: "#A1A5B7" }}>
                        {formatMessage({ defaultMessage: "Chưa xử lý" })}
                    </span>
                );
        }
    };

    const columns = [
        {
            title: "Thời gian yêu cầu",
            dataIndex: "import_date",
            key: "import_date",
            align: "center",
            render: (value) =>
                value ? dayjs(value).format("DD/MM/YYYY HH:mm") : "--",
        },
        {
            title: "Gian hàng",
            key: "store",
            align: "center",
            render: (_, record) => {
                const store = dataStores?.find(
                    item => item?.value === record?.store_id
                );

                if (!store) return "--";

                return (
                    <div className="d-flex align-items-center justify-content-center">
                        {store?.logo && (
                            <img
                                src={store?.logo}
                                alt=""
                                style={{ width: 24, height: 24, marginRight: 6 }}
                            />
                        )}
                        <span>{store?.label}</span>
                    </div>
                );
            },
        },
        {
            title: "Trạng thái tải file",
            dataIndex: "status",
            key: "status",
            align: "center",
            render: renderStatus,
        },
        {
            title: "File đã upload",
            dataIndex: "file_url",
            key: "file_url",
            align: "center",
            render: (value) =>
                value ? (
                    <span
                        role="button"
                        className="text-primary"
                        style={{ cursor: "pointer" }}
                        onClick={() => saveAs(value)}
                    >
                        Tải về
                    </span>
                ) : (
                    "--"
                ),
        },
        {
            title: (
                <div className="d-flex align-items-center justify-content-center">
                    <span>{formatMessage({ defaultMessage: "Thời gian income"})}</span>

                    <OverlayTrigger
                        placement="top"
                        overlay={
                            <Tooltip id="tooltip-income-time">
                                <span>{formatMessage({ defaultMessage: "Thời gian quyết toán của các đơn hàng trong file income"})}</span>
                            </Tooltip>
                        }
                    >
                        <i className="fas fa-info-circle fs-14 ml-2 cursor-pointer" />
                    </OverlayTrigger>
                </div>
            ),
            key: "income_time",
            align: "center",
            render: (_, record) => {
                const from = record?.from_date;
                const to = record?.to_date;

                if (!from && !to) return "--";

                return (
                    <span>
                        {from ? dayjs(from).format("DD/MM/YYYY") : "--"}{" "}
                        -{" "}
                        {to ? dayjs(to).format("DD/MM/YYYY") : "--"}
                    </span>
                );
            },
        },
        {
            title: "Kết quả",
            key: "result",
            align: "center",
            render: (_, record) => (
                <div className="d-flex flex-column">
                    <div>
                        {formatMessage({ defaultMessage: "Thành công:" })}
                        <span className="text-success ml-1">
                            {record?.total_success}
                        </span>
                    </div>

                    <div>
                        {formatMessage({ defaultMessage: "Lỗi:" })}
                        <span
                            className={record?.total_error > 0 ? "text-danger ml-1 cursor-pointer" : "text-danger ml-1"}
                            role="button"
                            onClick={() => {
                                if (!record?.total_error) return;

                                setHistoryId(record?.id);
                                setShowModalError(true);
                            }}
                        >
                            {record?.total_error}
                        </span>
                    </div>
                </div>
            ),
        },
    ];

    const count = dataSource?.length;

    return (
        <>
            {showModalError && <ModalDetailError
                show={showModalError}
                historyId={historyId}
                onClose={() => {
                    setShowModalError(false);
                    setHistoryId(null);
                }}
            />}
            <Table
                columns={columns}
                data={dataSource || []}
                rowKey="id"
                className="upbase-table"
                emptyText={<div className='d-flex flex-column align-items-center justify-content-center my-10'>
                    <img src={toAbsoluteUrl("/media/empty.png")} alt="image" width={80} />
                    <span className='mt-4'>{formatMessage({ defaultMessage: 'Chưa có dữ liệu' })}</span>
                </div>}
            />

            <Pagination
                page={page}
                limit={limit}
                totalPage={totalPage}
                totalRecord={totalRecord}
                count={count}
                basePath="/finance/importfile-servicefee-processed"
                loading={false}
            />
        </>
    );
};

export default MainTable;
