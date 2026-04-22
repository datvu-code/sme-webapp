import { useLazyQuery, useMutation, useQuery } from "@apollo/client";
import clsx from "clsx";
import dayjs from "dayjs";
import _ from "lodash";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import "react-bootstrap-table-next/dist/react-bootstrap-table2.min.css";
import query_sme_brands from "../../../../../graphql/query_sme_brands";
import { useLocation } from "react-router-dom";
import queryString from "querystring";
import LoadingDialog from "../../../ProductsStore/product-new/LoadingDialog";
import { useIntl } from "react-intl";
// import AuthorizationWrapper from "../../../../../components/AuthorizationWrapper";
// import { TooltipWrapper } from "../../../Finance/money-to-wallet/common/TooltipWrapper";
import { useSelector } from "react-redux";
import { useToasts } from "react-toast-notifications";
import ConfirmDialog from "../dialogs/ConfirmDialog";
import ModalAddReceiver from "../dialogs/ModalAddReceiver";
import query_pListBankAccount from "../../../../../graphql/query_pListBankAccount";
import ModalSelectBank from "../dialogs/ModalSelectBank";
import mutate_pToggleStatusBankAccount from "../../../../../graphql/mutate_pToggleStatusBankAccount";
import ModalUpdateReceiver from "../dialogs/ModalUpdateReceiver";
import { TableBasic, Button } from "@/ui/common";
import { SwitchStandalone } from "../../../../../ui/common/Switch";

export default function ReceiverTable() {
    const params = queryString.parse(useLocation().search.slice(1, 100000));
    const { formatMessage } = useIntl();
    const user = useSelector((state) => state.auth.user);
    const [dialogConfirm, setDialogConfirm] = useState({
        isOpen: false,
        id: null,
        title: "",
    });
    const [showUpdate, setShowUpdate] = useState(null);
    const [showAdd, setShowAdd] = useState(false);
    const [showCreate, setShowCreate] = useState(null);
    const { addToast } = useToasts();

    const { data, loading, error, refetch } = useQuery(query_pListBankAccount, {
        fetchPolicy: "cache-and-network",
    });

    const [
        pToggleStatusBankAccount,
        { loading: loadingPToggleStatusBankAccount },
    ] = useMutation(mutate_pToggleStatusBankAccount, {
        awaitRefetchQueries: true,
        refetchQueries: ["pListBankAccount"],
    });

    const totalRecord = data?.pListBankAccount?.data?.length;

    const handleActive = useCallback(async () => {
        let { data } = await pToggleStatusBankAccount({
            variables: {
                id: dialogConfirm?.id,
            },
        });
        if (data?.pToggleStatusBankAccount?.success) {
            addToast(
                formatMessage({
                    defaultMessage:
                        "Cập nhật trạng thái hoạt động tài khoản thụ hưởng thành công.",
                }),
                { appearance: "success" },
            );
            setDialogConfirm({
                isOpen: false,
                id: null,
                title: "",
            });
        } else {
            addToast(
                data?.pToggleStatusBankAccount?.message ||
                    formatMessage({
                        defaultMessage:
                            "Cập nhật trạng thái hoạt động tài khoản thụ hưởng thất bại.",
                    }),
                { appearance: "error" },
            );
        }
    }, [dialogConfirm.id]);

    const columns = useMemo(
        () => [
            {
                title: formatMessage({ defaultMessage: "Tên ngân hàng" }),
                dataIndex: "bank",
                key: "bank",
                width: 250,
                render: (bank) => (
                    <div className="fs-14 d-flex align-items-center">
                        <img
                            src={bank?.logo}
                            style={{ height: 30, objectFit: "contain" }}
                        />
                        <span className="ml-2">{bank?.name}</span>
                    </div>
                ),
            },
            {
                title: formatMessage({ defaultMessage: "Số tài khoản/Số thẻ" }),
                dataIndex: "account_number",
                key: "account_number",
                align: "center",
                width: 200,
            },
            {
                title: formatMessage({
                    defaultMessage: "Tên tài khoản/Tên thẻ",
                }),
                dataIndex: "account_name",
                key: "account_name",
                align: "center",
                width: 250,
            },
            {
                title: formatMessage({ defaultMessage: "Hoạt động" }),
                dataIndex: "status",
                key: "status",
                align: "center",
                width: 150,
                render: (status, record) => (
                    <SwitchStandalone
                        checked={!!status}
                        // size="sm"
                        onChange={async (checked) => {
                            if (!checked) {
                                setDialogConfirm({
                                    id: record?.id,
                                    isOpen: true,
                                    title: formatMessage({
                                        defaultMessage:
                                            "Hệ thống sẽ không hiển thị tài khoản thụ hưởng này trong luồng thanh toán. Bạn có muốn tắt tài khoản này?",
                                    }),
                                });
                                return;
                            }

                            const { data } = await pToggleStatusBankAccount({
                                variables: { id: record?.id },
                            });

                            if (data?.pToggleStatusBankAccount?.success) {
                                addToast(
                                    formatMessage({
                                        defaultMessage:
                                            "Cập nhật trạng thái hoạt động tài khoản thụ hưởng thành công.",
                                    }),
                                    { appearance: "success" },
                                );
                            } else {
                                addToast(
                                    data?.pToggleStatusBankAccount?.message ||
                                        formatMessage({
                                            defaultMessage:
                                                "Cập nhật trạng thái hoạt động tài khoản thụ hưởng thất bại.",
                                        }),
                                    { appearance: "error" },
                                );
                            }
                        }}
                    />
                    // <span
                    // 	className="switch justify-content-center"
                    // 	style={{ transform: "scale(0.8)" }}
                    // >
                    // 	<label>
                    // 		<input
                    // 			type="checkbox"
                    // 			checked={!!status}
                    // 			onChange={async () => {
                    // 			if (status) {
                    // 				setDialogConfirm({
                    // 				id: record?.id,
                    // 				isOpen: true,
                    // 				title: formatMessage({
                    // 					defaultMessage:
                    // 					"Hệ thống sẽ không hiển thị tài khoản thụ hưởng này trong luồng thanh toán. Bạn có muốn tắt tài khoản này?",
                    // 				}),
                    // 				});
                    // 				return;
                    // 			}

                    // 			let { data } = await pToggleStatusBankAccount({
                    // 				variables: { id: record?.id },
                    // 			});

                    // 			if (data?.pToggleStatusBankAccount?.success) {
                    // 				addToast(
                    // 				formatMessage({
                    // 					defaultMessage:
                    // 					"Cập nhật trạng thái hoạt động tài khoản thụ hưởng thành công.",
                    // 				}),
                    // 				{ appearance: "success" }
                    // 				);
                    // 			} else {
                    // 				addToast(
                    // 				data?.pToggleStatusBankAccount?.message ||
                    // 					formatMessage({
                    // 					defaultMessage:
                    // 						"Cập nhật trạng thái hoạt động tài khoản thụ hưởng thất bại.",
                    // 					}),
                    // 				{ appearance: "error" }
                    // 				);
                    // 			}
                    // 			}}
                    // 		/>
                    // 		<span></span>
                    // 	</label>
                    // </span>
                ),
            },
            {
                title: formatMessage({ defaultMessage: "Thao tác" }),
                key: "action",
                align: "center",
                width: 120,
                render: (_, record) => (
                    <span
                        className="text-primary cursor-pointer"
                        onClick={() =>
                            setShowUpdate({
                                show: true,
                                bank: record,
                            })
                        }
                    >
                        {formatMessage({ defaultMessage: "Chỉnh sửa" })}
                    </span>
                ),
            },
        ],
        [pToggleStatusBankAccount],
    );

    return (
        <>
            <LoadingDialog show={loading || loadingPToggleStatusBankAccount} />
            {dialogConfirm?.isOpen && (
                <ConfirmDialog
                    action={handleActive}
                    onHide={() =>
                        setDialogConfirm({
                            isOpen: false,
                            id: null,
                            title: "",
                        })
                    }
                    show={dialogConfirm.isOpen}
                    title={dialogConfirm.title}
                />
            )}
            {showUpdate?.show && !!showUpdate?.bank && (
                <ModalUpdateReceiver
                    isShow={showUpdate?.show}
                    onHide={() => {
                        setShowUpdate(null);
                    }}
                    bank={showUpdate?.bank}
                />
            )}
            {!!showAdd && (
                <ModalSelectBank
                    isShow={showAdd}
                    onHide={() => {
                        setShowAdd(false);
                    }}
                    onChoose={(data) => {
                        setShowCreate({
                            show: true,
                            id: data?.id,
                            name: data?.name,
                            logo: data?.logo,
                        });
                        setShowAdd(false);
                    }}
                />
            )}
            {!!showCreate?.show && (
                <ModalAddReceiver
                    isShow={showCreate?.show}
                    onHide={() => {
                        setShowCreate(null);
                    }}
                    bank={{
                        id: showCreate?.id,
                        name: showCreate?.name,
                        logo: showCreate?.logo,
                    }}
                />
            )}
            <div className="d-flex justify-content-end my-3">
                {totalRecord < 100 && (
                    <Button className="tw-m-2" onClick={() => setShowAdd(true)}>
                        {formatMessage({
                            defaultMessage: "Thêm thông tin thụ hưởng",
                        })}
                    </Button>
                )}
            </div>

            <TableBasic
                columns={columns}
                data={data?.pListBankAccount?.data || []}
                loading={loading || loadingPToggleStatusBankAccount}
                error={error}
                refetch={refetch}
                headerSticky
                // headerStickyTop={44}
                enableHorizontalScroll
            />
            {/* <table className="table table-borderless table-vertical-center fixed">
				<thead
					style={{
						borderBottom: "1px solid #F0F0F0",
						borderRight: "1px solid #d9d9d9",
						borderLeft: "1px solid #d9d9d9",
						background: "#F3F6F9",
						fontWeight: "bold",
						fontSize: "14px",
						position: "sticky",
						top: 44,
						zIndex: 10,
					}}
				>
					<tr className="font-size-lg">
						<th style={{ fontSize: "14px", width: "20%" }} className="pl-6">
							{formatMessage({ defaultMessage: "Tên ngân hàng" })}
						</th>
						<th className="text-center" style={{ fontSize: "14px", width: "15%" }}>
							{formatMessage({ defaultMessage: "Số tài khoản/Số thẻ" })}
						</th>
						<th className="text-center" style={{ fontSize: "14px", width: "20%" }}>
							{formatMessage({ defaultMessage: "Tên tài khoản/Tên thẻ" })}
						</th>
						<th style={{ width: "15%", fontSize: "14px" }} className="text-center">
							{formatMessage({ defaultMessage: "Hoạt động" })}
						</th>
						<th style={{ width: "10%", fontSize: "14px" }} className="text-center">
							{formatMessage({ defaultMessage: "Thao tác" })}
						</th>
					</tr>
				</thead>
				<tbody>
					{!loading &&
						data?.pListBankAccount?.data?.map((account) => {
							return (
								<tr className="borderRight" style={{ borderBottom: "0.5px solid #d9d9d9" }}>
									<td className="p-2" style={{ borderLeft: "1px solid #d9d9d9" }}>
										<div className="fs-14">
											<span className="ml-2">
												<img src={account?.bank?.logo} style={{ height: 30, objectFit: "contain" }} />
												<span className="ml-1">{account?.bank?.name}</span>
											</span>
										</div>
									</td>
									<td className="text-center">{account?.account_number}</td>
									<td className="text-center">{account?.account_name}</td>
									<td className="text-center">
										<span className="switch justify-content-center" style={{ transform: "scale(0.8)" }}>
											<label>
												<input
													type={"checkbox"}
													// disabled={!!brand?.is_default}
													style={{ background: "#F7F7FA", border: "none" }}
													checked={!!account?.status}
													onChange={async () => {
														if (!!account?.status) {
															setDialogConfirm({
																id: account?.id,
																isOpen: true,
																title: formatMessage({
																	defaultMessage: "Hệ thống sẽ không hiển thị tài khoản thụ hưởng này trong luồng thanh toán. Bạn có muốn tắt tài khoản này?",
																}),
															});
															return;
														}
														let { data } = await pToggleStatusBankAccount({
															variables: {
																id: account?.id
															},
														});
														if (data?.pToggleStatusBankAccount?.success) {
															addToast(formatMessage({ defaultMessage: "Cập nhật trạng thái hoạt động tài khoản thụ hưởng thành công." }), { appearance: "success" });
														} else {
															addToast(
																data?.pToggleStatusBankAccount?.message || formatMessage({ defaultMessage: "Cập nhật trạng thái hoạt động tài khoản thụ hưởng thất bại." }),
																{ appearance: "error" }
															);
														}
													}}
												/>
												<span></span>
											</label>
										</span>
									</td>
									<td className="text-center">
										<span className="text-primary cursor-pointer" onClick={() => {
                                            setShowUpdate({
                                                show: true,
                                                bank: account
                                            })
                                        }}>{formatMessage({ defaultMessage: "Chỉnh sửa" })}</span>
									</td>
								</tr>
							);
						})}
				</tbody>
			</table> */}
        </>
    );
}
