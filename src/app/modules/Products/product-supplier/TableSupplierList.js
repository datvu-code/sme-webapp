import React, { useState } from "react";
import { useIntl } from "react-intl";
import { useQuery, useMutation } from "@apollo/client";
import { useMemo } from "react";
import { useLocation, useHistory } from "react-router-dom";
import queryString from "querystring";
import { useToasts } from "react-toast-notifications";
import LoadingDialog from "../../ProductsStore/product-new/LoadingDialog";
import query_sme_suppliers from "../../../../graphql/query_sme_suppliers";
import Card from "@/ui/common/Card";
import { Button, TableBasic, Input } from "@/ui/common";
import mutate_updateSupplier from "@/graphql/mutate_updateSupplier";
import { SwitchStandalone } from "@/ui/common/Switch";

const DefaultSupplierSwitch = ({ supplier, refetch }) => {
    const { addToast } = useToasts();

    const [updateSupplier, { loading }] = useMutation(mutate_updateSupplier, {
        awaitRefetchQueries: true,
        refetchQueries: [
            "sme_suppliers",
            "sme_suppliers_aggregate",
            "sme_suppliers_by_pk",
        ],
    });

    const handleChange = async (checked) => {
        const { data } = await updateSupplier({
            variables: {
                id: +supplier?.id,
                name: supplier?.name,
                address: supplier?.address,
                code: supplier?.code,
                phone: supplier?.phone,
                isDefault: checked,
            },
        });

        if (data?.updateSupplier?.success) {
            addToast("Cập nhật nhà cung cấp thành công", {
                appearance: "success",
            });
            refetch();
        } else {
            addToast(
                data?.updateSupplier?.message ||
                    "Cập nhật nhà cung cấp không thành công",
                { appearance: "error" },
            );
        }
    };

    return (
        <>
            <LoadingDialog show={loading} />

            <SwitchStandalone
                name={`default-supplier-${supplier?.id}`}
                checked={!!supplier?.is_default}
                disabled={!!supplier?.is_default}
                size="small"
                onChange={handleChange}
            />
        </>
    );
};

const TableSupplierList = () => {
    const { addToast } = useToasts();

    const { formatMessage } = useIntl();
    const location = useLocation();
    const history = useHistory();
    const params = queryString.parse(location.search.slice(1, 100000));
    const [search, setSearch] = useState("");

    const limit = useMemo(() => {
        return params?.limit ? +params?.limit : 25;
    }, [params?.limit]);

    const page = useMemo(() => {
        return params?.limit ? +params?.page : 1;
    }, [params?.page]);

    const searchText = useMemo(() => {
        if (params?.q) {
            setSearch(params?.q);
            return { name: { _ilike: `%${params?.q}%` } };
        }
        return {};
    }, [params.q]);

    const { data: dataSupplier, loading, error, refetch } = useQuery(
        query_sme_suppliers,
        {
            fetchPolicy: "network-only",
            variables: {
                limit,
                offset: (page - 1) * limit,
                order_by: {
                    created_at: "desc",
                },
                where: { ...searchText },
            },
        },
    );

    let totalRecord =
        dataSupplier?.sme_suppliers_aggregate?.aggregate?.count || 0;
    let totalPage = Math.ceil(totalRecord / limit);

    const columns = [
        {
            title: formatMessage({ defaultMessage: "Tên nhà cung cấp" }),
            dataIndex: "name",
            key: "name",
            align: "left",
            width: "20%",
        },
        {
            title: formatMessage({ defaultMessage: "Số điện thoại" }),
            dataIndex: "phone",
            key: "phone",
            align: "left",
            width: "15%",
            render: (phone) => phone || "--",
        },
        {
            title: formatMessage({ defaultMessage: "Địa chỉ" }),
            dataIndex: "address",
            key: "address",
            align: "left",
            width: "20%",
            render: (address) => address || "--",
        },
        {
            title: formatMessage({ defaultMessage: "Số phiếu nhập" }),
            dataIndex: "total_purchase_order",
            key: "total_purchase_order",
            align: "left",
            width: "15%",
            render: (val) => val || "0",
        },
        {
            title: formatMessage({ defaultMessage: "Cấu hình mặc định" }),
            dataIndex: "is_default",
            key: "is_default",
            align: "left",
            width: "15%",
            render: (is_default, record) => (
                <DefaultSupplierSwitch supplier={record} refetch={refetch} />
            ),
        },
        {
            title: formatMessage({ defaultMessage: "Thao tác" }),
            key: "action",
            align: "left",
            width: "15%",
            render: (_, record) => (
                <span
                    className="text-primary cursor-pointer"
                    onClick={() =>
                        history.push("/products/supplier-mutate", {
                            title: formatMessage({
                                defaultMessage: "Cập nhật nhà cung cấp",
                            }),
                            typeAction: "UPDATE_SUPPLIER",
                            id: record?.id,
                        })
                    }
                >
                    {formatMessage({ defaultMessage: "Cập nhật" })}
                </span>
            ),
        },
    ];

    return (
        <>
            <div className="tw-flex tw-flex-col tw-gap-4">
                <div className="d-flex tw-justify-end">
                    <Button
                        onClick={() =>
                            history.push("/products/supplier-mutate", {
                                typeAction: "CREATE_SUPPLIER",
                                title: formatMessage({
                                    defaultMessage: "Thêm nhà cung cấp",
                                }),
                                id: null,
                            })
                        }
                    >
                        {formatMessage({ defaultMessage: "Thêm nhà cung cấp" })}
                    </Button>
                </div>
                <Card>
                    <div className="d-flex justify-content-between row">
                        <div
                            className="input-icon col-4"
                            style={{
                                height: "fit-content",
                                width: "100%",
                                position: "relative",
                            }}
                        >
                            <Input
                                type="text"
                                // className="form-control"
                                placeholder={formatMessage({
                                    defaultMessage: "Tìm tên nhà cung cấp",
                                })}
                                leftIcon={<i className="flaticon2-search-1 icon-md" />}
                                size="medium"
                                onBlur={(e) => {
                                    history.push(
                                        `${
                                            location?.pathname
                                        }?${queryString.stringify({
                                            ...params,
                                            page: 1,
                                            q: e?.target?.value,
                                        })}`,
                                    );
                                }}
                                value={search || ""}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                }}
                                onKeyDown={(e) => {
                                    if (e.keyCode == 13) {
                                        history.push(
                                            `${
                                                location?.pathname
                                            }?${queryString.stringify({
                                                ...params,
                                                page: 1,
                                                q: e?.target?.value,
                                            })}`,
                                        );
                                    }
                                }}
                            />
                            <span>
                                <i className="flaticon2-search-1 icon-md ml-6"></i>
                            </span>
                        </div>
                    </div>
                </Card>

                <TableBasic
                    columns={columns}
                    data={dataSupplier?.sme_suppliers || []}
                    loading={loading}
                    error={error}
                    refetch={refetch}
                    headerSticky
                    // headerStickyTop={45}
                    pagination={{
                        page,
                        totalPage,
                        limit,
                        totalRecord,
                        count: dataSupplier?.sme_suppliers?.length,
                        loading,
                        basePath: "/products/supplier",
                    }}
                />
            </div>
        </>
    );
};

export default TableSupplierList;
