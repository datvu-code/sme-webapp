import React, { useMemo, memo } from "react";
import { Modal } from "react-bootstrap";
import { useToasts } from "react-toast-notifications";
import { useIntl } from "react-intl";
import Select from "react-select";
import Table from "rc-table";
import { toAbsoluteUrl } from "../../../../../_metronic/_helpers";
import { useMutation } from "@apollo/client";
import mutate_pAddBeneficiaryAccount from "../../../../../graphql/mutate_pAddBeneficiaryAccount";
import LoadingDialog from "../../../ProductsStore/product-new/LoadingDialog";

export const PAYMENT_METHOD = [
	{ value: 1, label: "Chuyển khoản qua ngân hàng", }
];

const ModalAddSepayPaymentMethod = ({ onHide, isShow, pListProviderBankAccounts, bankMethodId }) => {
	const { formatMessage } = useIntl();
	const { addToast } = useToasts();

	const [pAddBeneficiaryAccount, { loading: loadingAddBeneficiaryAccount }] =
		useMutation(mutate_pAddBeneficiaryAccount, {
			awaitRefetchQueries: true,
			refetchQueries: ["pListProviderBankAccounts", "prvListProviderConnected", 'pBankAccountMethod'],
		});

	const columns = [
		{
			title: <span>{formatMessage({ defaultMessage: "Tên ngân hàng" })}</span>,
			dataIndex: "name",
			key: "name",
			align: "left",
			width: 200,
			render: (_, record) => (
				<div className="d-flex align-items-center">
					<img src={record?.bank_logo} style={{ height: 20, objectFit: "contain" }} />
					<strong className="ml-2">{record?.bank_name}</strong>
				</div>
			),
		},
		{
			title: <span>{formatMessage({ defaultMessage: "Số tài khoản" })}</span>,
			dataIndex: "account_number",
			key: "account_number",
			align: "left",
		},
		{
			title: <span>{formatMessage({ defaultMessage: "Tên tài khoản" })}</span>,
			dataIndex: "account_name",
			key: "account_name",
			align: "left",
			width: 200,
		},
		{
			title: <span>{formatMessage({ defaultMessage: "Thêm vào danh sách" })}</span>,
			key: "actions",
			align: "center",
			render: (_, record) => (
				<div className="d-flex justify-content-center">
					<button
						type="button"
						className="btn btn-primary btn-elevate"
						onClick={async () => {
							const { data } = await pAddBeneficiaryAccount({
								variables: {
									account_name: record?.account_name,
									account_number: record?.account_number,
									bank_code: record?.bank_code,
									bank_name: record?.bank_name,
									bank_short_name: record?.bank_short_name,
									bank_method_id: bankMethodId,
									provider_code: record?.provider_code || "sepay",
								},
							});

							if (data?.pAddBeneficiaryAccount?.success) {
								addToast(formatMessage({ defaultMessage: "Thêm tài khoản thành công" }), {
									appearance: "success",
								});
								onHide();
							} else {
								addToast(
									data?.pAddBeneficiaryAccount?.message ||
										formatMessage({ defaultMessage: "Thêm tài khoản thất bại" }),
									{ appearance: "error" }
								);
							}
						}}
					>
						{formatMessage({ defaultMessage: "Thêm" })}
					</button>
				</div>
			),
		},
	];

	const dataTable = useMemo(() => {
		return pListProviderBankAccounts?.filter(item => !item?.is_registered_beneficiary) || [];
	}, [pListProviderBankAccounts]);

	return (
		<>
			<LoadingDialog show={loadingAddBeneficiaryAccount} />
			<Modal
				show={isShow}
				centered
				onHide={onHide}
				backdrop={true}
				size="lg"
				dialogClassName="modal-show-connect-product"
			>
				<Modal.Header closeButton>
					<Modal.Title>{formatMessage({ defaultMessage: "Chọn tài khoản thụ hưởng" })}</Modal.Title>
				</Modal.Header>
				<Modal.Body className="overlay overlay-block cursor-default">
					<div className="row mb-4 mt-4 px-4">
						<p>{formatMessage({ defaultMessage: "Chọn phương thức thanh toán" })}</p>
						<Select
							placeholder={formatMessage({ defaultMessage: "Chọn phương thức thanh toán" })}
							className="w-100 custom-select-warehouse"
							theme={(theme) => ({
								...theme,
								borderRadius: 0,
								colors: { ...theme.colors, primary: "#ff5629" },
							})}
							options={PAYMENT_METHOD}
							defaultValue={PAYMENT_METHOD[0]}
						/>
					</div>

					<Table
						style={loadingAddBeneficiaryAccount ? { opacity: 0.4 } : { borderBottom: "1px solid #d9d9d9" }}
						className="upbase-table"
						columns={columns}
						data={dataTable}
						emptyText={
							<div className="d-flex flex-column align-items-center justify-content-center my-10">
								<img src={toAbsoluteUrl("/media/empty.png")} alt="empty" width={80} />
								<span className="mt-4">{formatMessage({ defaultMessage: "Chưa có dữ liệu" })}</span>
							</div>
						}
						tableLayout="auto"
						sticky={{ offsetHeader: 45 }}
						scroll={{ y: 300 }}
					/>
				</Modal.Body>

				<Modal.Footer
					className="form"
					style={{ borderTop: "1px solid #dbdbdb", justifyContent: "end", paddingTop: 10, paddingBottom: 10 }}
				>
					<button
						type="button"
						disabled={loadingAddBeneficiaryAccount}
						onClick={onHide}
						className="btn btn-primary btn-elevate"
					>
						{formatMessage({ defaultMessage: "Đóng" })}
					</button>
				</Modal.Footer>
			</Modal>
		</>
	);
};

export default memo(ModalAddSepayPaymentMethod);
