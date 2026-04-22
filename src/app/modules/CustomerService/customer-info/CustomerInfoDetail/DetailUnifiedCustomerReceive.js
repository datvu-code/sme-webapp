import React, { Fragment, useMemo, useState, memo, useCallback } from 'react'
import { useIntl } from 'react-intl';
import { useParams } from "react-router-dom";
import Table from 'rc-table';
import { toAbsoluteUrl } from '../../../../../_metronic/_helpers';
import PaginationModal from '../../../../../components/PaginationModal';
import { useToasts } from 'react-toast-notifications';
import EditableVertical from '../components/EditableVertical';
import { useMutation, useQuery } from '@apollo/client';
import mutate_crmUpdateCustomerRecipientAddress from '../../../../../graphql/mutate_crmUpdateCustomerRecipientAddress';
import AddressDialog from '../dialogs/AddressDialog';
import query_crmGetRecipientAddressByUnified from '../../../../../graphql/query_crmGetRecipientAddressByUnified';
// đã check
const DetailUnifiedCustomerReceive = ({ optionsProvince, optionsDistrict, show }) => {
    const params = useParams();
    const { addToast } = useToasts();
    const { formatMessage } = useIntl();
    const [currentData, setCurrentData] = useState(null);

    const [limit, setLimit] = useState(25);
    const [page, setPage] = useState(1);

    const { loading: loadingRecipientAddressByCustomer, data: dataRecipientAddressByCustomer } = useQuery(query_crmGetRecipientAddressByUnified, {
        fetchPolicy: "cache-and-network",
        variables: {
            unified_id: Number(params?.id),
            per_page: Number(limit),
            page,
        }
    });

    const [crmGetRecipientAddressByUnified, total] = useMemo(() => {
        return [dataRecipientAddressByCustomer?.crmGetRecipientAddressByUnified?.data || [], dataRecipientAddressByCustomer?.crmGetRecipientAddressByUnified?.total || 0];
    }, [dataRecipientAddressByCustomer]);

    const [crmUpdateCustomerRecipientAddress] = useMutation(mutate_crmUpdateCustomerRecipientAddress, {
        awaitRefetchQueries: true,
        refetchQueries: ['crmGetRecipientAddressByUnified']
    });

    const onUpdateCustomer = useCallback(async (body, callback, type) => {
        try {
            const mss = {
                ['name']: formatMessage({ defaultMessage: 'tên người nhận' }),
                ['phone']: formatMessage({ defaultMessage: 'số điện thoại' }),
            };

            const { data } = await crmUpdateCustomerRecipientAddress({
                variables: body
            });

            callback();
            if (!!data?.crmUpdateCustomerRecipientAddress?.success) {
                addToast(formatMessage({ defaultMessage: 'Cập nhật {mss} thành công' }, { mss: mss[type] }), { appearance: "success" });
            } else {
                addToast(data?.crmUpdateCustomerRecipientAddress?.message || formatMessage({ defaultMessage: 'Cập nhật {mss} thất bại' }, { mss: mss[type] }), { appearance: "error" });
            }
        } catch (error) {
            callback();
            addToast(formatMessage({ defaultMessage: 'Đã có lỗi xảy ra, xin vui lòng thử lại' }), { appearance: "error" });
        }
    }, []);

    const columns = useMemo(() => {
        return [
            {
                title: formatMessage({ defaultMessage: 'Tên người nhận' }),
                dataIndex: 'name',
                key: 'name',
                width: 200,
                fixed: 'left',
                align: 'left',
                render: (item, record) => {
                    return <EditableVertical
                        type="name"
                        text={item}
                        id={record?.id}
                        onConfirm={onUpdateCustomer}
                    />
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Số điện thoại' }),
                dataIndex: 'phone',
                key: 'phone',
                width: 200,
                align: 'left',
                render: (item, record) => {
                    return <EditableVertical
                        type={"phone"}
                        id={record?.id}
                        text={item}
                        secondText={record?.phone}
                        onConfirm={onUpdateCustomer}
                    />
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Tỉnh/Thành phố' }),
                dataIndex: 'province_code',
                key: 'province_code',
                width: 150,
                align: 'center',
                render: (item, record) => {
                    const province = optionsProvince?.find(pr => pr?.value == item)?.label;
                    return <span>{province || '--'}</span>
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Quận/Huyện' }),
                dataIndex: 'district_code',
                key: 'district_code',
                width: 150,
                align: 'center',
                render: (item, record) => {
                    const district = optionsDistrict[record?.province_code]?.find(dt => dt?.value == item)?.label;
                    return <span>{district || '--'}</span>
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Phường/Xã' }),
                dataIndex: 'district_code',
                key: 'district_code',
                width: 150,
                align: 'center',
                render: (item, record) => {
                    return <span>{record?.wards_name || '--'}</span>
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Địa chỉ đầy đủ' }),
                dataIndex: 'address',
                key: 'address',
                width: 500,
                align: 'center',
                render: (item, record) => {
                    return <div className='d-flex algin-items-center' style={{ maxWidth: "500px" }}>
                        <span style={{ wordBreak: "break-all", maxWidth: "460px" }}>{item || '--'}</span>
                        <i
                            role="button"
                            className="ml-2 text-dark far fa-edit"
                            onClick={() => setCurrentData(record)}
                        />
                    </div>
                }
            },
        ]
    }, [optionsProvince, optionsDistrict, show]);

    return (
        <Fragment>
            <AddressDialog
                show={!!currentData}
                onHide={() => setCurrentData(null)}
                id={currentData?.id}
                data={currentData}
                type="recipient"
                optionsProvince={optionsProvince}
                optionsDistrict={optionsDistrict}
            />
            <div style={{ position: 'relative' }}>
                {loadingRecipientAddressByCustomer && (
                    <div style={{ position: 'absolute', top: '50%', left: '50%', zIndex: 99 }}>
                        <span className="spinner spinner-primary" />
                    </div>
                )}
                <Table
                    className="upbase-table"
                    style={loadingRecipientAddressByCustomer ? { opacity: 0.4 } : {}}
                    columns={columns}
                    data={crmGetRecipientAddressByUnified}
                    emptyText={<div className='d-flex flex-column align-items-center justify-content-center my-10'>
                        <img src={toAbsoluteUrl("/media/empty.png")} alt="image" width={80} />
                        <span className='mt-4'>{formatMessage({ defaultMessage: 'Chưa có thông tin nhận hàng' })}</span>
                    </div>}
                    tableLayout="auto"
                    sticky={{ offsetHeader: 45 }}
                    scroll={{ x: 'max-content' }}
                />
            </div>
            {total > 0 && (
                <PaginationModal
                    page={page}
                    limit={limit}
                    onPanigate={(page) => setPage(page)}
                    onSizePage={(limit) => {
                        setPage(1);
                        setLimit(limit);
                    }}
                    totalPage={Math.ceil(total / limit)}
                    totalRecord={total || 0}
                    count={crmGetRecipientAddressByUnified?.length}
                    emptyTitle={formatMessage({ defaultMessage: 'Chưa có dữ liệu' })}
                />
            )}
        </Fragment>
    )
};

export default memo(DetailUnifiedCustomerReceive);