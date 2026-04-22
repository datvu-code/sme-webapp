import { useIntl } from "react-intl";
import RcTable from "rc-table";
import React, { useMemo, useState } from "react";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import dayjs from "dayjs";
import queryString from "querystring";
import query_prvListProvider from "../../../../graphql/query_prvListProvider";
import { useMutation, useQuery } from "@apollo/client";
import { useHistory, useLocation } from "react-router-dom";
import DialogConnect from "./DialogConnect";
import clsx from "clsx";
import AuthorizationWrapper from "../../../../components/AuthorizationWrapper";
import ModalConfirm from "./ModalConfirm";
import { useToasts } from "react-toast-notifications";
import mutate_prvDeleteSmeToProvider from "../../../../graphql/mutate_prvDeleteSmeToProvider";
import LoadingDialog from "../../Products/product-edit/LoadingDialog";
import DialogConnectAmis from "./DialogConnectAmis";
import Card from "@/ui/common/Card";
import { Tab, TableBasic, DropdownWrapper } from "@/ui/common";

const TableThirdPartyConnection = () => {
    const { formatMessage } = useIntl();
    const history = useHistory();
    const location = useLocation();
    const { addToast } = useToasts();
    const params = queryString.parse(location.search.slice(1, 100000));
    const [dialogConnect, setDialogConnect] = useState({
        isOpen: false,
    });
    const [showConfirm, setShowConfirm] = useState({
        show: false,
    });
    const [dialogConnectAmis, setDialogConnectAmis] = useState({
        isOpen: false,
    });

    const name = useMemo(() => {
        try {
            if (!params?.name) return {};

            return { name: params?.name };
        } catch (error) {
            return {};
        }
    }, [params?.name]);

    const list_category = useMemo(() => {
        try {
            let list_category = params?.list_category || null;
            if (!list_category) {
                return {};
            }
            return {
                list_category: list_category?.split(",")?.map((cate) => +cate),
            };
        } catch (error) {
            return {};
        }
    }, [params?.list_category]);

    const list_status = useMemo(() => {
        try {
            let list_status = params?.list_status || null;
            if (!list_status) {
                return {};
            }
            return {
                list_status: list_status?.split(",")?.map((status) => +status),
            };
        } catch (error) {
            return {};
        }
    }, [params?.list_status]);

    const variables = useMemo(() => {
        return {
            ...name,
            ...list_category,
            ...list_status,
        };
    }, [name, list_category, list_status]);

    const { loading, data, error, refetch } = useQuery(query_prvListProvider, {
        fetchPolicy: "cache-and-network",
        variables,
    });

    const [
        prvDeleteSmeToProvider,
        { loading: loadingPrvDeleteSmeToProvider },
    ] = useMutation(mutate_prvDeleteSmeToProvider, {
        awaitRefetchQueries: true,
        refetchQueries: ["prvListProvider"],
    });

    const thirdPartyConnectData = useMemo(() => {
        return data?.prvListProvider?.data?.map((item) => {
            const status = !!item?.providerConnected?.[0]?.status
                ? "CONNECTED"
                : "LOST_CONNECTION";
            return {
                ...item,
                name: item?.name,
                statusConnect: item?.providerConnected?.length
                    ? status
                    : "DISCONNECT",
                category: item?.category?.name,
                last_connected_at:
                    item?.providerConnected[0]?.last_connected_at,
                link_webhook: item?.providerConnected[0]?.link_webhook,
                provider_name: item?.providerConnected[0]?.provider_name,
                logo: item?.logo,
                code: item?.code,
                id: item?.providerConnected[0]?.id,
                auth_type: item?.auth_type,
                settings: JSON.parse(
                    item?.providerConnected?.[0]?.settings || "{}",
                ),
            };
        });
    }, [data]);

    const buildDropdownOptions = (item) => {
        const options = [];

        //  VIETFUL 
        if (item?.system_code === "vietful") {
            options.push(
            {
                label: formatMessage({ defaultMessage: "Xem chi tiết" }),
                onClick: () => {
                history.push(
                    `/setting/third-party-connection/${item?.name}?system_code=${item?.system_code}&code=${item?.code}&id=${item?.id}&link_webhook=${item?.link_webhook}&provider_name=${item?.provider_name}`
                );
                }
            },
            {
                label: formatMessage({ defaultMessage: "Thêm kết nối" }),
                onClick: () => {
                setDialogConnect({
                    isOpen: true,
                    code: item?.code,
                    name: item?.name,
                    auth_type: item?.auth_type,
                    system_code: item?.system_code,
                    dataProvider: data?.prvListProvider,
                });
                }
            }
            );
        }

        // CONFIG + DISCONNECT
        if (["me_invoice", "hoadon30s", "bkav", "amis"].includes(item?.system_code)) {
            options.push(
            {
                label: formatMessage({ defaultMessage: "Cài đặt" }),
                onClick: () => {
                history.push(`/setting/third-party-connection/config/${item?.id}`);
                }
            },
            {
                label: formatMessage({ defaultMessage: "Ngắt kết nối" }),
                onClick: () => {
                setShowConfirm({
                    show: true,
                    id: item?.id,
                    system_code: item?.system_code,
                });
                }
            }
            );
        }

        return options;
    };

    const statusView = (status) => {
        switch (status) {
            case "CONNECTED":
                return (
                    <span style={{ color: "#3DA153" }}>
                        {formatMessage({ defaultMessage: "Đã kết nối" })}
                    </span>
                );
            case "LOST_CONNECTION":
                return (
                    <div className="d-flex align-items-center justify-content-center">
                        <span style={{ color: "#FF0000" }}>
                            {formatMessage({ defaultMessage: "Mất kết nối" })}
                        </span>
                        <img
                            style={{ cursor: "pointer", marginLeft: "4px" }}
                            src={toAbsoluteUrl("/media/warningsvg.svg")}
                            alt=""
                        ></img>
                    </div>
                );
            default:
                return (
                    <span style={{ color: "#252525" }}>
                        {formatMessage({ defaultMessage: "Chưa kết nối" })}
                    </span>
                );
        }
    };

    const ghnConnectedAction = (provider_connect) => {
        if (
            provider_connect?.system_code !== "ghn" ||
            provider_connect?.statusConnect !== "CONNECTED"
        ) {
            return null;
        }

        const options = [
            {
                label: formatMessage({ defaultMessage: "Xem chi tiết" }),
                onClick: () => {
                    history.push(
                        `/setting/third-party-connection/logistic/${provider_connect?.id}?provider_name=${provider_connect?.name}&code=${provider_connect?.code}&auth_type=${provider_connect?.auth_type}`
                    );
                },
            },
            {
                label: formatMessage({ defaultMessage: "Thêm cửa hàng" }),
                onClick: () => {
                    setDialogConnect({
                        isOpen: true,
                        code: provider_connect?.code,
                        name: provider_connect?.name,
                        auth_type: provider_connect?.auth_type,
                        system_code: provider_connect?.system_code,
                        settings: provider_connect?.settings,
                        providers_connected_id: provider_connect?.id,
                    });
                },
            },
        ];

        return (
            <DropdownWrapper
                toggle={formatMessage({ defaultMessage: "Chọn" })}
                options={options}
                drop="down"
            />
        );
    };

    const columns = [
        {
            title: formatMessage({ defaultMessage: "Tên nhà cung cấp" }),
            align: "left",
            width: "30%",
            className: "p-0",
            render: (record, item) => {
                return (
                    <div className="d-flex align-items-center ">
                        <span className="mx-2">{item?.name}</span>
                        <span>
                            <img
                                style={{
                                    height: 40,
                                    width: 40,
                                    objectFit: "contain",
                                }}
                                src={item?.logo}
                            />
                        </span>
                    </div>
                );
            },
        },
        {
            title: formatMessage({ defaultMessage: "Trạng thái kết nối" }),
            align: "center",
            width: "20%",
            render: (record, item) => {
                return <div>{statusView(item?.statusConnect)}</div>;
            },
        },
        {
            title: formatMessage({ defaultMessage: "Danh mục" }),
            align: "center",
            width: "20%",
            render: (record, item) => {
                return <div>{item?.category}</div>;
            },
        },
        {
            title: formatMessage({ defaultMessage: "Thời gian kết nối" }),
            align: "center",
            width: "20%",
            render: (record, item) => {
                return (
                    <div>
                        {item?.last_connected_at
                            ? dayjs(item?.last_connected_at).format(
                                  "HH:mm DD/MM/YYYY",
                              )
                            : "--"}
                    </div>
                );
            },
        },
        {
            title: formatMessage({ defaultMessage: "Thao tác" }),
            align: "center",
            width: "10%",
            render: (record, item) => {
            if (item?.category === "Enabler") return null;

            const isConnected = item?.statusConnect === "CONNECTED";
            const isSpecialAuth =
                item?.auth_type === "oauth" || item?.auth_type === "bkav";

            const excludedSystems = [
                "vietful",
                "hoadon30s",
                "me_invoice",
                "bkav",
                "loccitane",
                "amis",
                "cegid",
            ];

            const options = buildDropdownOptions(item);

            return (
                <AuthorizationWrapper keys={["setting_third_party_action"]}>
                <div style={{ color: "#FF0000", cursor: "pointer" }}>
                    {isConnected ? (
                    !isSpecialAuth ? (
                        ""
                    ) : !excludedSystems.includes(item?.system_code) ? (
                        <span
                        onClick={() => {
                            history.push(
                            `/setting/third-party-connection/${item?.name}?system_code=${item?.system_code}&code=${item?.code}&id=${item?.id}&link_webhook=${item?.link_webhook}&provider_name=${item?.provider_name}`
                            );
                        }}
                        >
                        {formatMessage({ defaultMessage: "Cài đặt" })}
                        </span>
                    ) : (
                        options.length > 0 && (
                        <DropdownWrapper
                            toggle={formatMessage({ defaultMessage: "Chọn" })}
                            options={options}
                            drop="down"
                        />
                        )
                    )
                    ) : (
                    <span
                        onClick={() => {
                        if (item?.system_code === "amis") {
                            setDialogConnectAmis({ isOpen: true });
                        } else {
                            setDialogConnect({
                            isOpen: true,
                            code: item?.code,
                            name: item?.name,
                            auth_type: item?.auth_type,
                            system_code: item?.system_code,
                            });
                        }
                        }}
                    >
                        {formatMessage({ defaultMessage: "Kết nối" })}
                    </span>
                    )}

                    {ghnConnectedAction(item)}
                </div>
                </AuthorizationWrapper>
            );
            }
        },
    ];

    const tabs = [
        {
            label: "Tất cả",
            value: "",
            isActive: () => {
                return list_status?.list_status
                    ? list_status?.list_status?.includes("")
                    : true;
            },
            onClick: () => {
                history.push(
                    `${location.pathname}?${queryString.stringify({
                        ...params,
                        list_status: "",
                    })}`,
                );
            },
        },
        {
            label: "Đã kết nối",
            value: 1,
            isActive: () => {
                return list_status?.list_status?.includes(1);
            },
            onClick: () => {
                history.push(
                    `${location.pathname}?${queryString.stringify({
                        ...params,
                        list_status: 1,
                    })}`,
                );
            },
        },
    ];

    return (
        <div>
            {showConfirm?.show && (
                <ModalConfirm
                    onHide={() => setShowConfirm({ show: false })}
                    isAmis={showConfirm?.system_code === "amis"}
                    onSubmit={async () => {
                        let { data } = await prvDeleteSmeToProvider({
                            variables: {
                                provider_connected_id: +showConfirm?.id,
                            },
                        });
                        if (data?.prvDeleteSmeToProvider?.success) {
                            addToast(
                                formatMessage({
                                    defaultMessage: "Ngắt kết nối thành công",
                                }),
                                { appearance: "success" },
                            );
                        } else {
                            addToast(
                                data?.prvDeleteSmeToProvider?.message ||
                                    formatMessage({
                                        defaultMessage: "Ngắt kết nối thất bại",
                                    }),
                                { appearance: "error" },
                            );
                        }
                        setShowConfirm({ show: false });
                    }}
                />
            )}
            {dialogConnect.isOpen && (
                <DialogConnect
                    dataProvider={dialogConnect?.dataProvider || {}}
                    system_code={dialogConnect?.system_code}
                    auth_type={dialogConnect?.auth_type}
                    show={dialogConnect.isOpen}
                    name={dialogConnect?.name}
                    code={dialogConnect?.code}
                    settings={dialogConnect?.settings}
                    providers_connected_id={
                        dialogConnect?.providers_connected_id
                    }
                    onHide={() => setDialogConnect({ isOpen: false })}
                />
            )}
            {dialogConnectAmis.isOpen && (
                <DialogConnectAmis
                    show={dialogConnectAmis.isOpen}
                    onHide={() => setDialogConnectAmis({ isOpen: false })}
                />
            )}
            <Card isCardInline className="tw-mt-4">
                <div style={{ flex: 1 }}>
                    <Tab tabs={tabs} />
                </div>
            </Card>
            <div style={{ position: "relative" }}>
                <TableBasic
                    columns={columns}
                    data={thirdPartyConnectData || []}
                    headerSticky
                    error={error}
                    loading={loading || loadingPrvDeleteSmeToProvider}
                />
            </div>
        </div>
    );
};

export default TableThirdPartyConnection;
