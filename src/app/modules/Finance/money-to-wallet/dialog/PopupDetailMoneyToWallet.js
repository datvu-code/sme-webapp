import React, { useMemo } from "react";
import { useIntl } from "react-intl";
import LoadingDialog from "../../../ProductsStore/product-new/LoadingDialog";
import { Modal } from "react-bootstrap";
import Table from "rc-table";
import { toAbsoluteUrl } from "../../../../../_metronic/_helpers";
import { useQuery } from "@apollo/client";
import clsx from 'clsx';
import query_cfGetTransactionDetail from "../../../../../graphql/query_cfGetTransactionDetail";
import { formatNumberToCurrency } from "../../../../../utils";

function CustomExpandIcon({ onExpand, record, expanded }) {
    if (!record?.children?.length) return <span style={{ minWidth: 26 }} />;

    return (
        <span style={{ minWidth: 25, display: 'inline-block', textAlign: 'center' }}>
            <i
                className={clsx('fas text-dark cursor-pointer', expanded ? `fa-chevron-down` : `fa-chevron-right`)}
                style={{ color: '#c4c4c4', fontSize: '0.9rem' }}
                onClick={e => onExpand(record, e)}
            />
        </span>
    );
};

function buildTree(rows) {
    const map = {};
    const roots = [];
  
    rows.forEach(row => {
      map[row.id] = { ...row, children: [] };
    });
  
    rows.forEach(row => {
      if (row.parent_id && map[row.parent_id]) {
        map[row.parent_id].children.push(map[row.id]);
      } else {
        roots.push(map[row.id]);
      }
    });
  
    return roots;
}  

function addLevelCode(nodes, prefix = "", level = 1) {
    return nodes.map((node, index) => {
      const currentIndex = index + 1;
      const newCode = prefix ? `${prefix}.${currentIndex}` : `${currentIndex}`;
  
      return {
        ...node,
        newCode,
        level,
        children: node.children?.length
          ? addLevelCode(node.children, newCode, level + 1)
          : []
      };
    });
  }
  

const getLevel = (position = "") => position.split(".").length;

const PopupDetailMoneyWallet = ({ onHide, isOpen, transactionId }) => {
    const { formatMessage } = useIntl();

    const {data: cfGetTransactionDetail, loading: loadingCfGetTransactionDetail} = useQuery(query_cfGetTransactionDetail, {
        variables: {
            transaction_id: Number(transactionId),
            erp_system: 'amis',
        },
        fetchPolicy: 'network-only'
    })
    const dataPopup = useMemo(() => {
        const rows =
          cfGetTransactionDetail?.cfGetTransactionDetail?.settlement_transactions;
      
        if (!rows?.length) return [];
      
        const sortedRows = [...rows].sort(
            (a, b) => (a.position ?? 0) - (b.position ?? 0)
        );
        const tree = buildTree(sortedRows);
        return addLevelCode(tree);
    }, [cfGetTransactionDetail]);      

    const generalData  = useMemo(() => {
        if(!cfGetTransactionDetail?.cfGetTransactionDetail?.transaction) return {}
        return cfGetTransactionDetail?.cfGetTransactionDetail?.transaction
    }, [cfGetTransactionDetail]);

    const columns = [
        {
            title: "Số thứ tự",
            dataIndex: "position",
            key: "position",
            align: "center",
            width: 90,
            render: (text, record) => {
                const level = getLevel(record?.newCode);
                return (
                    <span style={{ fontWeight: level === 1 ? 700 : 400 }}>
                        {record?.newCode}
                    </span>
                );
            },
        },
        {
            title: "Chỉ tiêu",
            dataIndex: "label",
            key: "label",
            width: 350,
            render: (text, record) => {
                const level = getLevel(record?.newCode);
                const isPushToAmis = record?.push_to_amis === true;

                const incomeStatus = generalData?.erp_push_status_income;
                const expenseStatus = generalData?.erp_push_status_expense;

                // Xác định trạng thái thành công / thất bại
                const isSuccess = incomeStatus === 2 || expenseStatus === 2;
                const isFailed = incomeStatus === 3 || expenseStatus === 3;

                // Chỉ hiển thị icon khi:
                    // 1. push_to_amis === true
                    // 2. có status 2 hoặc 3
                const shouldShowIcon = isPushToAmis && (isSuccess || isFailed);

                return (
                    <div className="d-flex align-items-center">
                        <span
                            style={{
                                fontWeight: level === 1 ? 700 : 400,
                                fontStyle: level >= 3 ? "italic" : "normal",
                            }}
                        >
                            {record?.label}
                        </span>

                        {shouldShowIcon && (
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="16"
                                height="16"
                                fill="currentColor"
                                viewBox="0 0 16 16"
                                className={`ml-2 ${
                                    isSuccess ? "text-success" : "text-danger"
                                }`}
                            >
                                <path d="M15.854.146a.5.5 0 0 1 .11.54l-5.819 14.547a.75.75 0 0 1-1.329.124l-3.178-4.995L.643 7.184a.75.75 0 0 1 .124-1.33L15.314.037a.5.5 0 0 1 .54.11ZM6.636 10.07l2.761 4.338L14.13 2.576zm6.787-8.201L1.591 6.602l4.339 2.76z" />
                            </svg>
                        )}
                    </div>
                );
            },
        },
        {
            title: "Số tiền",
            dataIndex: "amount",
            key: "detail_amount",
            width: 160,
            align: "center",
            render: (value, record) => {
                const level = getLevel(record?.newCode);
                return (
                    <span style={{ fontWeight: level === 1 ? 700 : 400 }}>
                        {formatNumberToCurrency(record?.amount)}
                    </span>
                );
            },
        },
    ];

    return (
        <>
            <LoadingDialog show={loadingCfGetTransactionDetail} />
            <Modal
                show={isOpen}
                onHide={onHide}
                centered
                backdrop
                size="lg"
            >
                <Modal.Header closeButton>
                    <Modal.Title>
                        {formatMessage({ defaultMessage: "Thông tin chi tiết" })}
                    </Modal.Title>
                </Modal.Header>

                <Modal.Body>
                    <div className="row">
                        <div className="col-6">
                            <span  className="mr-2">
                                {formatMessage({
                                    defaultMessage: "Mã giao dịch:",
                                })}
                            </span>
                            <span>{generalData?.ref_transaction_id || '--'}</span>
                        </div>
                        <div className="col-6">
                            <span className="mr-2">
                                {formatMessage({
                                    defaultMessage: "Mã đơn liên quan:",
                                })}
                            </span>
                            <span>{generalData?.order_ref_id || '--'}</span>
                        </div>
                    </div>
        
                    <div
                        className="table-responsive mt-4"
                        style={{
                            maxHeight: 400,
                            overflowY: "auto",
                        }}
                    >
                        <Table
                            columns={columns}
                            loading={loadingCfGetTransactionDetail}
                            data={dataPopup || []}
                            className="upbase-table"
                            expandable={{
                                childrenColumnName: "children",
                                defaultExpandAllRows: true,
                                expandIcon: (item) => CustomExpandIcon(item)
                            }}
                            tableLayout="auto"
                            emptyText={
                                <div className="d-flex flex-column align-items-center my-10">
                                    <img
                                        src={toAbsoluteUrl("/media/empty.png")}
                                        alt="empty"
                                        width={80}
                                    />
                                    <span className="mt-4">
                                        {formatMessage({
                                            defaultMessage: "Chưa có dữ liệu",
                                        })}
                                    </span>
                                </div>
                            }
                        />
                    </div>
                </Modal.Body>

                <Modal.Footer>
                    <button
                        type="button"
                        onClick={onHide}
                        className="btn btn-secondary btn-elevate"
                    >
                        {formatMessage({ defaultMessage: "Đóng" })}
                    </button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default PopupDetailMoneyWallet;
