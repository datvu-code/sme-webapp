import { useQuery } from '@apollo/client';
import React, { memo } from 'react';
import { Modal } from 'react-bootstrap';
import { useIntl } from 'react-intl';
import query_pGetTransactionDetail from '../../../../../graphql/query_pGetTransactionDetail';
import dayjs from 'dayjs';
import Table from 'rc-table';
import { toAbsoluteUrl } from '../../../../../_metronic/_helpers';
import { formatNumberToCurrency } from '../../../../../utils';

const ModalDetailtransaction = memo(({
    show,
    onHide,
    transaction_id
}) => {
    console.log(transaction_id)
    const { formatMessage } = useIntl();
    const {data: dataDetail, loading: loadingDataDetail} = useQuery(query_pGetTransactionDetail, {
        variables: {
            transaction_id: transaction_id
        },
        fetchPolicy: 'cache-and-network'
    })
    console.log(dataDetail)

    const columns = [
        {
			title: formatMessage({ defaultMessage: "Mã giao dịch" }),
			align: "left",
            className: 'p-0',
			width: "40%",
			render: (item, record) => (
				<span className='p-4'>{record?.ref_id}</span>
			),
		},
        {
			title: formatMessage({ defaultMessage: "Thời gian nhận tiền" }),
			align: "left",
            className: 'p-0',
			width: "30%",
			render: (item, record) => (
				<span className='p-4'>{dayjs(item?.trans_date_time).format('DD/MM/YYYY HH:mm:ss')}</span>
			),
		},
        {
            title: formatMessage({ defaultMessage: "Số tiền" }),
            align: "left",
            className: 'p-0',
            width: "30%",
            render: (_, item) => {
                const amount = Number(item?.transfer_amount || 0);
                const isMoneyOut = item?.type === "out";
                const formattedAmount = formatNumberToCurrency(amount);
                const color = isMoneyOut ? "#dc3545" : "#28a745";
                const prefix = isMoneyOut ? "-" : "+";
                return (
                    <div
                        style={{
                            fontWeight: 600,
                            color,
                        }}
                        className="p-4 d-flex align-items-center"
                    >
                        <span className="mr-3">{`${prefix}${formattedAmount}`}</span>
                    </div>
                );
            },
        },
    ]
    return (
        <Modal
            show={show}
            aria-labelledby="example-modal-sizes-title-sm"
            centered
            onHide={onHide}
            backdrop={true}
            size='lg'
        >
            <Modal.Header>
                <Modal.Title>
                    {formatMessage({ defaultMessage: 'Chi tiết giao dịch' })}
                </Modal.Title>
            </Modal.Header>
            <Modal.Body className="overlay overlay-block cursor-default">
                <i
                    className="fas fa-times"
                    onClick={onHide}
                    style={{ position: 'absolute', top: -45, right: 20, fontSize: 24, cursor: 'pointer' }}
                />
                {!loadingDataDetail && dataDetail?.pGetTransactionDetail?.data && <Table
                    className="upbase-table"
                    columns={columns}
                    data={dataDetail?.pGetTransactionDetail?.data?.transaction_sync_logs || []}
                    emptyText={
                        <div className="d-flex flex-column align-items-center justify-content-center my-10">
                            <img src={toAbsoluteUrl("/media/empty.png")} alt="" width={80} />
                            <span className="mt-4">{formatMessage({ defaultMessage: "Không có dữ liệu" })}</span>
                        </div>
                    }
                    tableLayout="auto"
                />}
            </Modal.Body>
        </Modal>
    )
});

export default ModalDetailtransaction;