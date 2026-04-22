import { useIntl } from "react-intl";
import RcTable from "rc-table";
import React, { Fragment, useCallback, useMemo, useState } from "react";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import { useToasts } from "react-toast-notifications";
import { useMutation, useQuery } from "@apollo/client";
import { useHistory, useLocation, useParams } from "react-router-dom";
import query_prvListLogisticProviderShop from "../../../../graphql/query_prvListLogisticProviderShop";
import {
    Button
} from "react-bootstrap";
import "react-loading-skeleton/dist/skeleton.css";
import { flatten } from "lodash";
import mutate_prvSaveLogisticProviderShop from "../../../../graphql/mutate_prvSaveLogisticProviderShop";

import dayjs from "dayjs";
import EditableVertical from "./EditableVertical";
import DialogConnect from "../thirdPartyConnection/DialogConnect";
import query_prvProviderConnectedDetail from "../../../../graphql/query_prvProviderConnectedDetail";
import queryString from 'querystring'
import LoadingDialog from "../../FrameImage/LoadingDialog";

const TableProviderProduct = ({ currentBrands, system_code }) => {
    const location = useLocation();
    const { addToast } = useToasts();
    const { formatMessage } = useIntl();
    const [logisticProviderShopInput, setLogisticProviderShopInput] = useState(
        {}
    );
    const [dialogConnect, setDialogConnect] = useState({
        isOpen: false,
    });

    let { id } = useParams();
    const params = queryString.parse(location.search.slice(1, 100000));

    let whereConditions = useMemo(() => {
        return {
            providers_connected_id: Number(id),
        };
    }, [id]);

    const { data: dataProviderConnected } = useQuery(
        query_prvProviderConnectedDetail,
        {
            variables: {
                id: Number(id),
            },
            skip: !id,
        }
    );
    const {
        loading: loadingListProviderShop,
        error,
        data: dataListProviderShop,
        refetch: refetchListProviderShop,
    } = useQuery(query_prvListLogisticProviderShop, {
        variables: {
            ...whereConditions,
        },
    });

    const dataTable = useMemo(() => {
        const data = dataListProviderShop?.prvListLogisticProviderShop?.data?.map(
            (item) => {
                return {
                    id: item?.id,
                    name: item?.name,
                    shop_id: item?.shop_id,
                    sme_id: item?.sme_id,
                    weight: item?.weight,
                    status: item?.status,
                    providers_connected_id: item?.providers_connected_id,
                    active_authorization_id: item?.active_authorization_id,
                    updated_at: item?.updated_at,
                };
            }
        );
        return flatten(data);
    }, [dataListProviderShop]);

    const toast = (status, msg) => {
        addToast(msg, { appearance: !!status ? "success" : "error" });
    };

    const [
        prvSaveLogisticProviderShop,
        { loading: loadingPrvSaveLogisticProviderShop },
    ] = useMutation(mutate_prvSaveLogisticProviderShop, {
        awaitRefetchQueries: true,
        refetchQueries: ["refetchListProviderShop"],
    });

    useMemo(async () => {
        if (!logisticProviderShopInput?.id) {
            return;
        }
        try {
            const { data } = await prvSaveLogisticProviderShop({
                variables: logisticProviderShopInput,
            });
            refetchListProviderShop();
            toast(
                data?.prvSaveLogisticProviderShop?.success,
                data?.prvSaveLogisticProviderShop?.message
            );
            setIds([]);
        } catch (err) { }
    }, [logisticProviderShopInput]);

    const errorView = () => {
        return (
            <div
                className="w-100 text-center mt-8r"
                style={{
                    position: "absolute",
                    zIndex: 100,
                    left: "50%",
                    top: "50%",
                    transform: "translateX(-50%)",
                }}
            >
                <div className="d-flex flex-column justify-content-center align-items-center">
                    <i
                        className="far fa-times-circle text-danger"
                        style={{ fontSize: 48, marginBottom: 8 }}
                    ></i>
                    <p className="mb-6">
                        {formatMessage({
                            defaultMessage: "Xảy ra lỗi trong quá trình tải dữ liệu",
                        })}
                    </p>
                    <button
                        className="btn btn-primary btn-elevate"
                        style={{ width: 100 }}
                        onClick={(e) => {
                            e.preventDefault();
                            refetch();
                        }}
                    >
                        {formatMessage({ defaultMessage: "Tải lại" })}
                    </button>
                </div>
            </div>
        );
    };

    const onUpdateprvSaveLogisticProviderShop = useCallback(
        async (body, callback, type) => {
            const { data } = await prvSaveLogisticProviderShop({
                variables: body,
            });

            callback();
            if (data?.prvSaveLogisticProviderShop?.success) {
                refetchListProviderShop();
                addToast(
                    formatMessage(
                        { defaultMessage: "Cập nhật {mss} thành công" },
                        { mss: "cửa hàng" }
                    ),
                    { appearance: "success" }
                );
            } else {
                addToast(
                    data?.prvSaveLogisticProviderShop?.message ||
                    formatMessage(
                        { defaultMessage: "Cập nhật {mss} thất bại" },
                        { mss: "cửa hàng" }
                    ),
                    { appearance: "error" }
                );
            }
        },
        []
    );

    const ButtonConnect = () => {
        return (
            dataProviderConnected && (
                <Button
                    variant="primary"
                    className="mb-3"
                    onClick={() => {
                        let provider_connected =
                            dataProviderConnected?.prvProviderConnectedDetail;
                        setDialogConnect({
                            isOpen: true,
                            name: provider_connected?.provider_name,
                            code: params?.code,
                            auth_type: params?.auth_type,
                            system_code: provider_connected?.system_code,
                            settings: JSON.parse(provider_connected?.settings || '{}'),
                            providers_connected_id: provider_connected?.id,
                        });
                    }}
                >
                    Thêm cửa hàng
                </Button>
            )
        )
    };
    const columns = [
        {
            title: (
                <div className="d-flex align-items-center">
                    <span className="ml-2">Id cửa hàng</span>
                </div>
            ),
            align: "center",
            width: 6,
            className: "p-0",
            onCell(record, index) {
                if (record?.errorMessage) {
                    return { colSpan: 9 };
                }
            },
            render: (record, item) => {
                return <span>{item?.shop_id}</span>;
            },
        },
        {
            title: formatMessage({ defaultMessage: "Tên cửa hàng" }),
            align: "center",
            width: 15,
            className: "p-0",
            render: (record, item) => {
                return <span>{item?.name}</span>;
            },
        },
        {
            title: formatMessage({ defaultMessage: "Ngày cập nhật" }),
            align: "center",
            width: 10,
            onCell(record, index) {
                if (record?.errorMessage) {
                    return { colSpan: 0 };
                }
            },
            render: (record, item) => {
                if (item?.errorMessage) {
                    return <div></div>;
                }
                return (
                    <span>{dayjs(item?.updated_at)?.format("HH:mm DD/MM/YYYY")}</span>
                );
            },
        },
        {
            title: formatMessage({ defaultMessage: "Trạng thái kích hoạt" }),
            align: "center",
            width: 10,
            onCell(record, index) {
                if (record?.errorMessage) {
                    return { colSpan: 0 };
                }
            },
            render: (record, item) => {
                if (item?.errorMessage) {
                    return <div></div>;
                }
                return (
                    <span
                        className="switch d-flex justify-content-center align-items-center"
                        style={{ transform: "scale(0.8)" }}
                    >
                        <label>
                            <input
                                type={"checkbox"}
                                style={{ background: "#F7F7FA", border: "none" }}
                                onChange={(e) => {
                                    setLogisticProviderShopInput({
                                        id: item?.id,
                                        status: e.target.checked ? 1 : 0,
                                        providers_connected_id: item?.providers_connected_id,
                                        weight: null,
                                    });
                                }}
                                checked={item?.status}
                            />
                            <span></span>
                        </label>
                    </span>
                );
            },
        },
        {
            title: formatMessage({ defaultMessage: "Trọng lượng tối đa" }),

            align: "center",
            width: 15,
            onCell(record, index) {
                if (record?.errorMessage) {
                    return { colSpan: 0 };
                }
            },
            render: (record, item) => {
                if (item?.errorMessage) {
                    return <div></div>;
                }
                return (
                    item?.status == 1 && (
                        <div className="d-flex justify-content-center align-items-center">
                            <EditableVertical
                                item={item}
                                type={"weight"}
                                text={item?.weight}
                                onConfirm={onUpdateprvSaveLogisticProviderShop}
                            />
                        </div>
                    )
                );
            },
        },
    ];

    return (
        <Fragment>
            <LoadingDialog show={loadingListProviderShop || loadingPrvSaveLogisticProviderShop} />

            <div>
                <div className="d-flex justify-content-end">
                    {ButtonConnect()}
                    {dialogConnect.isOpen && (
                        <DialogConnect
                            dataProvider={dialogConnect?.dataProvider || {}}
                            system_code={dialogConnect?.system_code}
                            auth_type={dialogConnect?.auth_type}
                            show={dialogConnect.isOpen}
                            name={dialogConnect?.name}
                            code={dialogConnect?.code}
                            settings={dialogConnect?.settings}
                            providers_connected_id={dialogConnect?.providers_connected_id}
                            onHide={() => { setDialogConnect({ isOpen: false }); refetchListProviderShop(); }}
                        />
                    )}
                </div>
                {!!error && !loadingListProviderShop && errorView()}
                <RcTable
                    style={loadingListProviderShop ? { opacity: 0.4 } : {}}
                    className="upbase-table"
                    columns={columns}
                    data={dataTable || []}
                    emptyText={
                        <div className="d-flex flex-column align-items-center justify-content-center my-10">
                            <img src={toAbsoluteUrl("/media/empty.png")} alt="" width={80} />
                            <span className="mt-4">
                                {formatMessage({ defaultMessage: "Không có dữ liệu" })}
                            </span>
                        </div>
                    }
                    sticky={{ offsetHeader: 43 }}
                />
            </div>
        </Fragment>
    );
};

export default TableProviderProduct;
