import React, { memo, useCallback, useMemo, useState, useEffect } from "react";
import ModalConfirm from "../../../FrameImage/dialogs/ModalConfirm";
import { useIntl } from "react-intl";
import { useHistory } from 'react-router-dom';
import { CardBody } from "../../../../../_metronic/_partials/controls";
import { toAbsoluteUrl } from "../../../../../_metronic/_helpers";
import dayjs from "dayjs";
import query_userGetRoles from "../../../../../graphql/query_userGetRoles";
import { useMutation, useQuery } from "@apollo/client";
import mutate_userDeleteRole from "../../../../../graphql/mutate_userDeleteRole";
import { useToasts } from "react-toast-notifications";
import LoadingDialog from "../../../FrameImage/LoadingDialog";
import { TableBasic, DropdownWrapper } from "../../../../../ui/common";
import Button from "../../../../../ui/common/Button";
const PermissionSection = ({ page, limit, onPaginationChange }) => {
    const { formatMessage } = useIntl();
    const history = useHistory();
    const [searchText, setSearchText] = useState(null);
    const [currentIdDelete, setCurrentIdDelete] = useState(null);
    const { addToast } = useToasts();

    const { data, loading } = useQuery(query_userGetRoles, {
        variables: {
            pageSize: limit,
            page,
            searchText: searchText || '',
        },
        fetchPolicy: 'cache-and-network'
    });

    const [deleteUserRole, { loading: loadingDeleteRole }] = useMutation(mutate_userDeleteRole, {
        awaitRefetchQueries: true,
        refetchQueries: ['userGetRoles']
    });

    const onDeleteUserRole = useCallback(async (id) => {
        try {
            const { data } = await deleteUserRole({
                variables: { id }
            });

            if (data?.userDeleteRole?.success) {
                addToast(formatMessage({ defaultMessage: 'Xóa nhóm quyền thành công' }), { appearance: 'success' });
            } else {
                addToast(data?.userDeleteRole?.message || formatMessage({ defaultMessage: 'Xóa nhóm quyền thất bại' }), { appearance: 'error' });
            }
        } catch (error) {
            addToast(formatMessage({ defaultMessage: 'Có lỗi xảy ra, xin vui lòng thử lại' }), { appearance: 'error' });
        }
    }, []);

    const columns = useMemo(() => [
        {
            title: formatMessage({ defaultMessage: 'Tên nhóm phân quyền' }),
            dataIndex: 'name',
            key: 'name',
            align: 'left',
            width: '30%',
            render: (item) => <span>{item}</span>,
        },
        {
            title: formatMessage({ defaultMessage: 'Mô tả' }),
            dataIndex: 'description',
            key: 'description',
            align: 'left',
            width: '35%',
            render: (item) => item,
        },
        {
            title: formatMessage({ defaultMessage: 'Thời gian' }),
            dataIndex: 'createdAt',
            key: 'time',
            align: 'left',
            width: '20%',
            render: (_, record) => (
                <div className="d-flex flex-column">
                    <div className="d-flex flex-column mb-4">
                        <span className="mb-1">{formatMessage({ defaultMessage: 'Thời gian tạo' })}:</span>
                        {dayjs(record.createdAt * 1000).format('DD/MM/YYYY HH:mm')}
                    </div>
                    <div className="d-flex flex-column">
                        <span className="mb-1">{formatMessage({ defaultMessage: 'Thời gian cập nhật' })}:</span>
                        {dayjs(record.updatedAt * 1000).format('DD/MM/YYYY HH:mm')}
                    </div>
                </div>
            ),
        },
        {
            title: formatMessage({ defaultMessage: 'Thao tác' }),
            key: 'actions',
            align: 'center',
            width: '15%',
            render: (_, record) => (
                <div style={{ display: "inline-block", maxWidth: 120, width: "100%" }}>
                    <DropdownWrapper
                        variant="default"
                        toggle={formatMessage({ defaultMessage: 'Chọn' })}
                        style={{ width: "100%" }}
                        toggleProps={{
                            style: { width: "100%" },
                        }}
                        options={[
                            {
                                label: formatMessage({ defaultMessage: 'Chỉnh sửa' }),
                                onClick: (e) => {
                                    e?.preventDefault?.();
                                    history.push(`/setting/users/role/${record?.id}`);
                                },
                            },
                            {
                                label: formatMessage({ defaultMessage: 'Sao chép' }),
                                onClick: (e) => {
                                    e?.preventDefault?.();
                                    history.push({
                                        pathname: '/setting/users/create-role',
                                        state: { role: record },
                                    });
                                },
                            },
                            {
                                label: formatMessage({ defaultMessage: 'Xóa' }),
                                onClick: (e) => {
                                    e?.preventDefault?.();
                                    setCurrentIdDelete(record?.id);
                                },
                            },
                        ]}
                    />
                </div>
            ),
        },
    ], [formatMessage, history]);

    useEffect(() => {
        if (!onPaginationChange) return;
        if (data?.userGetRoles?.items?.length > 0) {
            onPaginationChange({
                page,
                loading,
                limit,
                totalRecord: data?.userGetRoles?.pagination?.total,
                totalPage: data?.userGetRoles?.pagination?.totalPage,
                count: data?.userGetRoles?.items?.length,
                basePath: '/setting/users',
            });
            return;
        }
        onPaginationChange(null);
    }, [onPaginationChange, page, loading, limit, data?.userGetRoles?.pagination?.total, data?.userGetRoles?.pagination?.totalPage, data?.userGetRoles?.items?.length]);

    return (
        <CardBody>
            <LoadingDialog show={loadingDeleteRole} />
            {!!currentIdDelete && <ModalConfirm
                show={!!currentIdDelete}
                title={formatMessage({ defaultMessage: 'Hệ thống sẽ xoá nhóm quyền này, bạn có đồng ý tiếp tục?' })}
                onConfirm={() => {
                    onDeleteUserRole(currentIdDelete);
                    setCurrentIdDelete(null);
                }}
                onHide={() => setCurrentIdDelete(null)}
            />}
            <div className="row ml-0 mx-2 mb-8 d-flex align-items-center justify-content-between">
                <div className="col-6 input-icon pl-0" style={{ height: 'fit-content' }} >
                    <input
                        type="text"
                        className="form-control"
                        style={{ height: 38 }}
                        onBlur={(e) => {
                            setSearchText(e.target.value)
                        }}
                        onKeyDown={e => {
                            if (e.keyCode == 13) {
                                setSearchText(e.target.value)
                            }
                        }}
                        placeholder={formatMessage({ defaultMessage: 'Nhập tên nhóm quyền' })}
                    />
                    <span><i className="flaticon2-search-1 icon-md ml-6 mr-6"></i></span>
                </div>
                <Button
                    variant="primary"
                    onClick={() => history.push('/setting/users/create-role')}
                >
                    {formatMessage({ defaultMessage: 'Thêm nhóm quyền' })}
                </Button>
            </div>

            <div style={{ position: 'relative' }}>
                <TableBasic
                    columns={columns}
                    data={data?.userGetRoles?.items ?? []}
                    loading={loading}
                    headerSticky={true}
                    headerStickyTop={60}
                    emptyMessage={
                        <div className='d-flex flex-column align-items-center justify-content-center my-10'>
                            <img src={toAbsoluteUrl("/media/empty.png")} alt="image" width={80} />
                            <span className='mt-4'>{formatMessage({ defaultMessage: 'Chưa có nhóm quyền' })}</span>
                        </div>
                    }
                />
            </div>
        </CardBody>
    )
};

export default memo(PermissionSection);