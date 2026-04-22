import React, { memo } from "react";
import { useIntl } from "react-intl";
import Table from "rc-table";
import { Modal } from "react-bootstrap";
import { useQuery } from "@apollo/client";
import dayjs from "dayjs";
import query_cfGetHistoriesFeeConfig from "../../../../../graphql/query_cfGetHistoriesFeeConfig";

const ModalHistoriesFee = memo(({ show, onHide, store_id, fee_code }) => {
    const { formatMessage } = useIntl();

    const { data } = useQuery(query_cfGetHistoriesFeeConfig, {
        variables: {
            store_id,
            fee_code,
        },
        fetchPolicy: 'cache-and-network',
    });

    // Mới nhất -> cũ nhất
    const sorted = [...data?.cfGetHistoriesFeeConfig?.data || []].sort(
        (a, b) => new Date(b?.created_at) - new Date(a?.created_at)
    );

    const dataSource = [
        {
            key: "value",
            label: formatMessage({ defaultMessage: "Tỷ lệ" }),
            ...Object.fromEntries(
                sorted.map((item, index) => [
                    `col_${index}`,
                    `${item?.value}%`,
                ])
            ),
        },
        {
            key: "username_created",
            label: formatMessage({ defaultMessage: "Tài khoản" }),
            ...Object.fromEntries(
                sorted.map((item, index) => [
                    `col_${index}`,
                    item?.username_created,
                ])
            ),
        },
    ];

    const columns = [
        {
            title: formatMessage({ defaultMessage: "Ngày ghi nhận" }),
            dataIndex: "label",
            key: "label",
            align: 'left',
            fixed: "left",
            width: 220,
        },
        ...sorted.map((item, index) => ({
            title: dayjs(item.created_at).format("D/M/YYYY"),
            dataIndex: `col_${index}`,
            key: `col_${index}`,
            align: "center",
            width: 120,
        })),
    ]

    return (
        <>
            <Modal show={show} onHide={onHide} centered backdrop={true} size="lg" >
                <Modal.Header closeButton>
                    <Modal.Title>
                        {formatMessage({ defaultMessage: "Cập nhật tỷ lệ thay đổi" })}
                    </Modal.Title>
                </Modal.Header>

                <Modal.Body style={{ overflowX: "auto" }}>
                    <div style={{ maxHeight: "500px", overflow: "auto" }}>
                        <Table
                            columns={columns}
                            data={dataSource || []}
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
        </>
    )
});

export default ModalHistoriesFee;