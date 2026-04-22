import { useMutation, useQuery } from "@apollo/client";
import dayjs from "dayjs";
import React, { useCallback, useMemo, useState } from "react";
import "react-bootstrap-table-next/dist/react-bootstrap-table2.min.css";
import query_sme_brands from "../../../../../graphql/query_sme_brands";
import { useLocation } from "react-router-dom";
import queryString from "querystring";
import LoadingDialog from "../../../ProductsStore/product-new/LoadingDialog";
import { useIntl } from "react-intl";
import { Button } from "@/ui/common";
import Pagination from "@/ui/common/Pagination";
import { SwitchStandalone } from "@/ui/common/Switch";
import { TableBasic } from "@/ui/common/TableBasic";
import ModalUpdateBrand from "./ModalUpdateBrand";
import ModalConfirm from "./ModalConfirm";
import AuthorizationWrapper from "../../../../../components/AuthorizationWrapper";
import ModalAddBrands from "./ModalAddBrands";
import mutate_userUpdateBrandDefault from "../../../../../graphql/mutate_userUpdateBrandDefault";
import ConfirmDialog from "./ConfirmDialog";
import { useToasts } from "react-toast-notifications";
import { useSelector } from "react-redux";


export default function BrandTable() {
    const params = queryString.parse(useLocation().search.slice(1, 100000))
    const { user } = useSelector((state) => state.auth);
    const {formatMessage} = useIntl()
    const [dialogConfirm, setDialogConfirm] = useState({
        isOpen: false,
        id: null,
        title: '',
    })
    const [showUpdate, setShowUpdate] =  useState(false)
    const [showConfirm, setShowConfirm] =  useState(false)
    const [brand, setBrand] =  useState(null)
    const [showAdd, setShowAdd] = useState(false)
    const {addToast} = useToasts()

    let page = useMemo(() => {
        try {
          let _page = Number(params.page)
          if (!Number.isNaN(_page)) {
            return Math.max(1, _page)
          } else {
            return 1
          }
        } catch (error) {
          return 1
        }
      }, [params.page])
    let limit = useMemo(() => {
        try {
          let _value = Number(params.limit)
          if (!Number.isNaN(_value)) {
            return Math.max(25, _value)
          } else {
            return 25
          }
        } catch (error) {
          return 25
        }
    }, [params.limit]);
    const { data, loading, error, refetch } = useQuery(query_sme_brands, {
            variables: {
                limit,
                offset: (page - 1) * limit,
            },
            fetchPolicy: 'cache-and-network'
    });

    const [mutateDefaultBrand, { loading: loadingSetBrandDefault }] = useMutation(mutate_userUpdateBrandDefault, {
        awaitRefetchQueries: true,
    });
    const totalRecord = data?.sme_brands_aggregate?.aggregate?.count
    const totalPage = Math.ceil(totalRecord / limit)

    const setDefaultBrand = useCallback(async () => {
        const { data } = await mutateDefaultBrand({
            variables: { id: dialogConfirm.id },
        });
        if (data?.userUpdateBrandDefault?.success) {
            addToast(data?.userUpdateBrandDefault?.message, { appearance: 'success' });
            refetch();
            setDialogConfirm({
                isOpen: false,
                idWh: null,
                title: '',
            });
        } else {
            addToast(data?.userUpdateBrandDefault?.message || 'Có lỗi xảy ra', { appearance: 'error' });
        }
    }, [dialogConfirm.id, addToast, mutateDefaultBrand, refetch]);
    const columns = useMemo(
        () => [
            {
                title: formatMessage({ defaultMessage: "ID" }),
                dataIndex: "id",
                key: "id",
                width: "15%",
                onCell: () => ({
                    style: { borderLeft: "1px solid #d9d9d9" },
                }),
                render: (value) => <span>{value}</span>,
            },
            {
                title: formatMessage({ defaultMessage: "Tên nhãn hàng" }),
                dataIndex: "name",
                key: "name",
                width: "35%",
                render: (_value, record) => (
                    <span>
                        <span>{record?.name}</span>
                        <AuthorizationWrapper keys={['brand_management_action']}>
                            <i
                                role="button"
                                className="ml-2 text-dark far fa-edit"
                                onClick={() => {
                                    setBrand(record);
                                    setShowUpdate(true);
                                }}
                            />
                        </AuthorizationWrapper>
                    </span>
                ),
            },
            {
                title: formatMessage({ defaultMessage: "Ngày cập nhật" }),
                dataIndex: "updated_at",
                key: "updated_at",
                width: "20%",
                render: (value) =>
                    value ? dayjs(value).format("HH:mm DD/MM/YYYY") : "--",
            },
            {
                title: formatMessage({ defaultMessage: "Cấu hình" }),
                key: "config",
                width: "30%",
                render: (_value, record) => (
                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "40% auto",
                            gap: "12px 12px",
                        }}
                    >
                        <div className="d-flex align-items-center justify-content-start">
                            <span className="text-left">
                                {formatMessage({
                                    defaultMessage: "Nhãn hàng mặc định",
                                })}
                            </span>
                        </div>
                        <div className="d-flex align-items-center">
                            <SwitchStandalone
                                name={`brand_default_${record?.id}`}
                                checked={!!record?.is_default}
                                disabled={!!record?.is_default || (!!user?.is_subuser && !user?.permissions?.includes('brand_management_action'))}
                                size="sm"
                                onChange={() => {
                                    setDialogConfirm({
                                        isOpen: true,
                                        id: record?.id,
                                        title: formatMessage({
                                            defaultMessage:
                                                "Chú ý: Bạn chỉ có thể chọn một nhãn hàng mặc định tại một thời điểm. Khi bạn chọn một nhãn hàng mới, nhãn hàng mặc định trước đó sẽ tự động bị tắt.",
                                        }),
                                    });
                                }}
                            />
                        </div>
                    </div>
                ),
            },
        ],
        [formatMessage, setShowUpdate, setBrand, setDialogConfirm]
    );

    const tableData = useMemo(
        () => data?.sme_brands ?? [],
        [data?.sme_brands]
    );

    return (
        <>
        <LoadingDialog show={loading || loadingSetBrandDefault} />
        {dialogConfirm?.isOpen && (
            <ConfirmDialog
                action={setDefaultBrand}
                onHide={() => setDialogConfirm({ isOpen: false, id: null })}
                show={dialogConfirm.isOpen}
                title={dialogConfirm.title}
            />
        )}
        {showUpdate && !!brand && (
            <ModalUpdateBrand
                isShow={showUpdate}
                onHide={() => {
                    setShowUpdate(false);
                    setBrand(null);
                }}
                brand={brand}
            />
        )}
        {showConfirm && !!brand && (
            <ModalConfirm
                show={showConfirm}
                onHide={() => {
                    setShowConfirm(false);
                    setBrand(null);
                }}
                brand={brand}
            />
        )}
        {!!showAdd && (
            <ModalAddBrands
                isShow={showAdd}
                onHide={() => {
                    setShowAdd(false);
                }}
            />
        )}

        {/* Button thêm nhãn hàng nằm trên cùng, bên ngoài khối bảng */}
        <div className="d-flex justify-content-end tw-mb-4">
            <AuthorizationWrapper keys={['brand_management_action']}>
                {totalRecord < 20 && (
                    <Button
                        variant="primary"
                        onClick={() => setShowAdd(true)}
                    >
                        {formatMessage({ defaultMessage: 'Thêm nhãn hàng' })}
                    </Button>
                )}
            </AuthorizationWrapper>
        </div>

        {/* Khối nội dung chính: tiêu đề + bảng */}
        <div className="tw-bg-white tw-rounded-lg tw-shadow-sm">
            <div className="tw-p-4">
                <p style={{ fontSize: 14 }}>
                    <strong>{formatMessage({ defaultMessage: "Danh sách nhãn hàng" })}</strong>
                </p>
            </div>

            <TableBasic
                columns={columns}
                data={!loading ? tableData : []}
                loading={loading}
                error={error}
                emptyMessage={formatMessage({ defaultMessage: "Chưa có nhãn hàng nào" })}
                rowKey="id"
                headerSticky
                headerStickyTop={44}
                innerPaddingX={24}
                tableLayout="fixed"
            />
        </div>
        {!error && !loading && (
            <div className="tw-mt-4">
                <Pagination
                    page={page}
                    totalPage={totalPage}
                    limit={limit}
                    totalRecord={totalRecord}
                    count={tableData?.length}
                    loading={loading}
                    basePath="/setting/brands"
                    showOptions
                    pageParamName="page"
                    limitParamName="limit"
                />
            </div>
        )}
        </>
    )
}
