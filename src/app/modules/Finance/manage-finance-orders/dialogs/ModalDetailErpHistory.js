import React, { memo } from "react";
import { useIntl } from "react-intl";
import dayjs from "dayjs";
import { Modal } from "react-bootstrap";
import Table from "rc-table";

const ModalDetailErpHistory = memo(({ show, onHide, erpHistories }) => {
    const { formatMessage } = useIntl();

    if (!erpHistories || erpHistories?.length === 0) return null;

    // Lọc ra tên công ty
    const parseBranchInfo = (branch_info) => {
        try {
            const parsed = JSON.parse(branch_info);
            return parsed?.organization_unit_name || '--';
        } catch {
            return '--';
        }
    };

    // Hàm parse lỗi từ response JSON
    const parseErrorMessage = (responseString, errorMessage) => {
        try {
            const response = responseString ? JSON.parse(responseString) : null;
            if (!response) return 'Lỗi hệ thống';

            // Check lỗi AMIS
            if (response?.ErrorMessage) {
                return response?.ErrorMessage;
            }
            
            // Check lỗi Cegid
            if (response?.fault?.details?.messages) {
                return response.fault.details.messages.join('; ');
            }
            if (errorMessage) {
                return errorMessage;
            }
            return 'Lỗi không xác định';
        } catch {
            return "Không thể đọc phản hồi lỗi.";
        }
    };

    // Định nghĩa danh sách field
    const rows = [
        {
            key: "branch",
            label: formatMessage({
                defaultMessage: "Tên công ty nhận dữ liệu",
            }),
            getValue: (e) => parseBranchInfo(e?.branch_info),
        },
        {
            key: "lastSend",
            label: formatMessage({ defaultMessage: "Thời gian đẩy dữ liệu" }),
            getValue: (e) =>
                e.last_send_at
                    ? dayjs(e.last_send_at).format("DD/MM/YYYY HH:mm")
                    : "--",
        },
        {
            key: "status",
            label: formatMessage({ defaultMessage: "Trạng thái đẩy" }),
            getValue: (e) => {
                switch (e?.status) {
                    case 2:
                        return (
                            <span style={{ color: "green" }}>{formatMessage({ "defaultMessage": "Thành công" })}</span>
                        );
                    case 3:
                        return (
                            <span style={{ color: "red" }}>
                                {formatMessage({ "defaultMessage": "Lỗi" })} <br /> &lt; {parseErrorMessage(e?.response, e?.error_message)}{" "}
                                &gt;
                            </span>
                        );
                    default:
                        return "--";
                }
            },
        },
        {
            key: "updated",
            label: formatMessage({
                defaultMessage: "Thông tin cập nhật gần nhất",
            }),
            getValue: (e) =>
                e.updated_at
                    ? dayjs(e.updated_at).format("DD/MM/YYYY HH:mm")
                    : "--",
        },
    ];

    const dataSource = rows.map((row) => {
        const record = { label: row.label };
        erpHistories.forEach((item, index) => {
            record[`col_${index}`] = row.getValue(item);
        });
        return record;
    });

    const columns = [
        {
            title: formatMessage({ defaultMessage: "Tên Hệ thống quản lý" }),
            dataIndex: "label",
            key: "label",
            align: 'left',
            fixed: "left",
            width: 220,
            className: "font-semibold bg-light",
        },
        ...erpHistories.map((item, index) => ({
            title: item.erp_system?.toUpperCase() || "--",
            dataIndex: `col_${index}`,
            key: `col_${index}`,
            align: "center",
            width: 180,
        })),
    ];

    return (
        <Modal show={show} onHide={onHide} centered backdrop={true} size="lg">
            <Modal.Header closeButton>
                <Modal.Title>
                    {formatMessage({ defaultMessage: "Thông tin dữ liệu" })}
                </Modal.Title>
            </Modal.Header>

            <Modal.Body style={{ overflowX: "auto" }}>
                <div style={{ maxHeight: "400px", overflow: "auto" }}>
                    <Table
                        columns={columns}
                        data={dataSource}
                        scroll={{ x: "max-content" }}
                        sticky
                        className="upbase-table"
                    />
                </div>
            </Modal.Body>

            <Modal.Footer>
                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={onHide}
                >
                    {formatMessage({ defaultMessage: "Đóng" })}
                </button>
            </Modal.Footer>
        </Modal>
    );
});

export default ModalDetailErpHistory;
