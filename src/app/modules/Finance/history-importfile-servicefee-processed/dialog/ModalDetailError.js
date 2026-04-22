import React, { useMemo, useState } from "react";
import { Modal } from "react-bootstrap";
import { useIntl } from "react-intl";
import Table from "rc-table";
import { toAbsoluteUrl } from "../../../../../_metronic/_helpers";
import { useQuery, useMutation } from "@apollo/client";
import query_cfGetListFailedImportDetail from "../../../../../graphql/query_cfGetListFailedImportDetail";
import mutate_cfRetryImportShopeeIncome from "../../../../../graphql/mutate_cfRetryImportShopeeIncome";
import LoadingDialog from "../../../Products/product-edit/LoadingDialog";
import PaginationModal from "../../../../../components/PaginationModal";
import { useToasts } from "react-toast-notifications";

const LIMIT = 5;

const ModalDetailError = ({ show, onClose, historyId }) => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const [page, setPage] = useState(1);

    const { data, loading } = useQuery(query_cfGetListFailedImportDetail,
        {
            variables: {
                settImportHistoryId: historyId,
                perPage: LIMIT,
                page,
            },
            skip: !historyId,
            fetchPolicy: "cache-and-network",
        }
    );

    const [retryImport, { loading: retryLoading }] = useMutation(mutate_cfRetryImportShopeeIncome,
        {
            awaitRefetchQueries: true,
            refetchQueries: ['cfGetListHistoryImportIncome']
        }
    );

    const dataSource = useMemo(() => {
        return data?.cfGetListFailedImportDetail?.data || [];
    }, [data]);

    const columns = [
        {
            title: formatMessage({ defaultMessage: "Mã đơn" }),
            dataIndex: "order_ref_id",
            key: "order_ref_id",
            align: "center",
        },
        {
            title: formatMessage({ defaultMessage: "Lỗi" }),
            key: "adjustment_reason",
            align: "center",
            render: value => (
                <span className="text-danger">
                    {formatMessage({ defaultMessage: "Đơn hàng không tồn tại" })}
                </span>
            ),
        },
    ];

    const handleRetry = async () => {
        try {
            const { data } = await retryImport({
                variables: {
                    importHistoryId: historyId,
                    storeId: dataSource?.[0]?.store_id,
                },
            });

            const result = data?.cfRetryImportShopeeIncome;

            if (result?.success) {
                addToast(result?.message || 'Chạy lại đơn lỗi thành công', {
                    appearance: 'success',
                });

            } else {
                addToast(result?.message || 'Chạy lại đơn lỗi thất bại', {
                    appearance: 'error',
                });
            }

            onClose();
        } catch (err) {
            console.error(err);
        }
    }

    const total = data?.cfGetListFailedImportDetail?.metadata?.total || 0;
    const totalPage = data?.cfGetListFailedImportDetail?.metadata?.last_page || 1;
    const count = dataSource?.length;

    return (
        <>
        <LoadingDialog show={loading || retryLoading}/>
        <Modal show={show} onHide={onClose} size="lg" centered>
            <Modal.Header closeButton>
                <Modal.Title>
                    {formatMessage({ defaultMessage: "Thông tin lỗi" })}
                </Modal.Title>
            </Modal.Header>

            <Modal.Body>
                <div className="d-flex justify-content-end mb-3">
                    <button
                        className="btn btn-primary"
                        disabled={retryLoading}
                        onClick={handleRetry}
                    >
                        {formatMessage({ defaultMessage: "Chạy lại đơn lỗi" })}
                    </button>
                </div>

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

                <PaginationModal
                    page={page}
                    totalPage={totalPage}
                    limit={LIMIT}
                    totalRecord={total}
                    count={count}
                    onPanigate={(p) => setPage(p)}
                    emptyTitle={formatMessage({
                        defaultMessage: "Chưa có dữ liệu",
                    })}
                />
            </Modal.Body>

            <Modal.Footer>
                <button
                    type="button"
                    onClick={onClose}
                    className="btn btn-light btn-elevate mr-3"
                    style={{ width: 100 }}
                >
                    {formatMessage({ defaultMessage: 'Đóng' })}
                </button>
            </Modal.Footer>
        </Modal>
        </>
    );
};

export default ModalDetailError;
