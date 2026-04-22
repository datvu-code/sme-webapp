import React, { memo, useEffect, useMemo, useRef, useState } from "react";
import { Modal } from "react-bootstrap";
import { useToasts } from "react-toast-notifications";
import { useIntl } from "react-intl";
import Select from "react-select";
import { useMutation, useQuery } from "@apollo/client";
import PaginationModal from "../../../../../components/PaginationModal";
import query_pListBankAccount from "../../../../../graphql/query_pListBankAccount";
import Table from "rc-table";
import { toAbsoluteUrl } from "../../../../../_metronic/_helpers";
import { Checkbox, LoadingDialog } from "../../../../../_metronic/_partials/controls";
import mutate_pUpsertBankAccountMethod from "../../../../../graphql/mutate_pUpsertBankAccountMethod";

export const PAYMENT_METHOD = [
	{
		value: 1,
		label: "Thanh toán qua tài khoản ngân hàng",
	},
	{
		value: 2,
		label: "Thanh toán qua thẻ",
	},
];

const ModalAddPaymentMethod = ({ onHide, isShow, pBankAccountMethod, portal, method }) => {
	const { formatMessage } = useIntl();
	const [paymentMethod, setpaymentMethod] = useState(1);
	const {addToast} = useToasts()
	const { data, loading, error, refetch } = useQuery(query_pListBankAccount, {
		fetchPolicy: "cache-and-network",
        variables: {
            type: paymentMethod
        }
	});

    const [pUpsertBankAccountMethod, {loading: loadingUpsert}] = useMutation(mutate_pUpsertBankAccountMethod,{
        awaitRefetchQueries: true,
        refetchQueries: ['pBankAccountMethod']
    })
	
    const listActiveBankAccount = useMemo(() => {
        return pBankAccountMethod?.filter(account => account?.portal?.code == portal?.code && account?.method?.type == paymentMethod)
    }, [paymentMethod, pBankAccountMethod, portal])


	const columns = [
		{
			title: <span>{formatMessage({ defaultMessage: "Tên ngân hàng hàng" })}</span>,
			dataIndex: "name",
			key: "name",
			align: "left",
            width: 200,
			render: (item, record) => {
				return (
					<div className="d-flex align-items-center">
						<span className="ml-2">
							<img src={record?.bank?.logo} style={{ height: 20, objectFit: "contain" }} />
							<strong className="ml-1">{record?.bank?.name}</strong>
						</span>
					</div>
				);
			},
		},
		{
			title: <span>{formatMessage({ defaultMessage: "Số tài khoản" })}</span>,
			dataIndex: "account_no",
			key: "account_no",
			align: "left",
			render: (item, record) => {
				return <div>{record?.account_number}</div>;
			},
		},
		{
			title: <span>{formatMessage({ defaultMessage: "Tên tài khoản" })}</span>,
			dataIndex: "account_name",
			key: "account_name",
			align: "left",
			width: 200,
			render: (item, record) => {
				return <div>{record?.account_name}</div>;
			},
		},
		{
			title: <span>{formatMessage({ defaultMessage: "Thêm vào danh sách" })}</span>,
			dataIndex: "name",
			key: "name",
			align: "center",
			render: (item, record) => {
				return (
					<div className="d-flex justify-content-center">
						<button
                            type="button"
                            onClick={async () => {
								let {data} = await pUpsertBankAccountMethod({
									variables: {
										status: 1,
										bank_account_id: record?.id,
										method_id: portal?.code != 'manual' ? paymentMethod : method?.id,
										portal_id: portal?.id
									}
								})
								if(data?.pUpsertBankAccountMethod?.success) {
									addToast(formatMessage({defaultMessage: 'Thêm tài khoản thành công'}), {appearance: 'success'})
									onHide()
								} else {
									addToast(data?.pUpsertBankAccountMethod?.message || formatMessage({defaultMessage: 'Thêm tài khoản thất bại'}), {appearance: 'error'})
								}
                            }}
                            className="btn btn-primary btn-elevate"
                        >
                            {formatMessage({defaultMessage:"Thêm"})}
                        </button>
					</div>
				);
			},
		},
	];

    let dataTable = useMemo(() => {
        return data?.pListBankAccount?.data?.filter(account => {
            return !listActiveBankAccount?.map(item => item?.bank_account_id)?.includes(account?.id) && !!account?.status
        })
    }, [data?.pListBankAccount?.data, listActiveBankAccount])
	return (
		<>
			<Modal show={isShow} aria-labelledby="example-modal-sizes-title-sm" dialogClassName="modal-show-connect-product" centered onHide={onHide} backdrop={true} size="lg">
				<Modal.Header closeButton={true}>
					<Modal.Title>{formatMessage({ defaultMessage: "Chọn tài khoản thụ hưởng" })}</Modal.Title>
				</Modal.Header>
				<Modal.Body className="overlay overlay-block cursor-default">
					{portal?.code != 'manual' &&<div className="row mb-4 mt-4 px-4">
						<p>{formatMessage({ defaultMessage: "Chọn phương thức thanh toán" })}</p>
						<Select
							placeholder={formatMessage({ defaultMessage: "Chọn phương thức thanh toán" })}
							className="w-100 custom-select-warehouse"
							theme={(theme) => ({
								...theme,
								borderRadius: 0,
								colors: {
									...theme.colors,
									primary: "#ff5629",
								},
							})}
							value={PAYMENT_METHOD?.find((option) => option?.value == paymentMethod)}
							options={PAYMENT_METHOD}
							onChange={(value) => {
								setpaymentMethod(value?.value);
							}}
						/>
					</div>}
					<div>
						{!loading && !error && (
							<Table
								style={(loading || loadingUpsert) ? { opacity: 0.4 } : { borderBottom: "1px solid #d9d9d9" }}
								className="upbase-table"
								columns={columns}
								data={dataTable || []}
								emptyText={
									<div className="d-flex flex-column align-items-center justify-content-center my-10">
										<img src={toAbsoluteUrl("/media/empty.png")} alt="image" width={80} />
										<span className="mt-4">{formatMessage({ defaultMessage: "Chưa có dữ liệu" })}</span>
									</div>
								}
								tableLayout="auto"
								sticky={{ offsetHeader: 45 }}
								scroll={{
									y: 300
								}}
							/>
						)}
					</div>
				</Modal.Body>
				<Modal.Footer className="form" style={{ borderTop: "1px solid #dbdbdb", justifyContent: "end", paddingTop: 10, paddingBottom: 10 }}>
					<button type="button" disabled={loading || loadingUpsert} onClick={onHide} className="btn btn-primary btn-elevate">
						{formatMessage({ defaultMessage: "Đóng" })}
					</button>
				</Modal.Footer>
			</Modal>
		</>
	);
};

export default memo(ModalAddPaymentMethod);
