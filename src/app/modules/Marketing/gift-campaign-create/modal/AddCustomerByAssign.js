import React, { Fragment, useMemo, useState, useEffect } from 'react'
import Select from 'react-select'
import { useIntl } from 'react-intl'
import { Checkbox } from '../../../../../_metronic/_partials/controls'
import { useQuery } from '@apollo/client';
import Table from 'rc-table';
import 'rc-table/assets/index.css';
import { toAbsoluteUrl } from '../../../../../_metronic/_helpers';
import query_crmGetCustomersUnified from '../../../../../graphql/query_crmGetCustomersUnified';
import { formatNumberToCurrency } from '../../../../../utils';
import query_crmGetTag from '../../../../../graphql/query_crmGetTag';
import { InfoIcon } from '../../../Order/order-v2/Icon';

export const formatCustomerLabel = (customer) => {
    if (!customer) return customer;
    const labelSource = customer?.id;
    if (customer._label === labelSource) {
        return customer;
    }
    return {
        ...customer,
        _label: labelSource
    };
};

export const normalizeCustomers = (list = []) => {
    if (!Array.isArray(list)) return [];
    return list
        .filter(Boolean)
        .map(item => formatCustomerLabel(item));
};

/* -------------------------------------------
    TABLE SELECTED CUSTOMER
-------------------------------------------- */
const SelectedCustomersTable = ({ ids = [], setIds, limit = 5 }) => {
    const { formatMessage } = useIntl();
    const [page, setPage] = useState(1);

    useEffect(() => {
        const totalPage = Math.max(1, Math.ceil((ids?.length || 0) / limit));
        if (page > totalPage) setPage(1);
    }, [ids, page, limit]);

    const totalPage = Math.max(1, Math.ceil((ids?.length || 0) / limit));
    const data = ids.slice((page - 1) * limit, page * limit);

    const columns = [
        {
            title: formatMessage({ defaultMessage: 'Mã khách hàng' }),
            dataIndex: 'customer_code',
            key: 'customer_code',
            render: v => v || '--'
        },
        {
            title: formatMessage({ defaultMessage: 'Tên khách hàng' }),
            dataIndex: 'name',
            key: 'name',
            render: v => v || '--'
        },
        {
            title: formatMessage({ defaultMessage: 'Số điện thoại' }),
            dataIndex: 'phone',
            key: 'phone',
            render: v => v || '--'
        },
        {
            title: formatMessage({ defaultMessage: 'Email' }),
            dataIndex: 'email',
            key: 'email',
            render: v => v || '--'
        },
        {
            title: formatMessage({ defaultMessage: 'Tag' }),
            dataIndex: 'crmTag',
            key: 'crmTag',
            render: tags => (<div className='d-flex align-items-center justify-content-center' style={{ flexWrap: 'wrap' }}>
                {tags?.map(t =>
                    <div className='custom-tag line-clamp-single' key={t.id}>
                        {t.title}
                    </div>
                )}
            </div>)
        },
        {
            title: '',
            dataIndex: 'id',
            key: 'action',
            align: 'center',
            width: 50,
            render: (v, record) =>
                <i className="fas fa-trash cursor-pointer"
                    onClick={() => setIds(ids.filter(i => i.id !== record.id))}
                />
        }
    ];

    return (
        <div style={{ marginTop: 16 }}>
            <Table
                className="upbase-table table-small"
                columns={columns}
                data={data}
                emptyText={
                    <div className='d-flex flex-column align-items-center justify-content-center my-10' style={{ width: '99%' }}>
                        <img src={toAbsoluteUrl("/media/empty.png")} alt="empty" width={80} />
                        <span className='mt-4 text-muted'>
                            {formatMessage({ defaultMessage: 'Chưa có thông tin khách hàng' })}
                        </span>
                    </div>
                }
                scroll={{ x: 'max-content' }}
                tableLayout="auto"
            />

            <div style={{ marginLeft: '-0.75rem', marginRight: '-0.75rem' }}>
                <SimplePagination page={page} totalPage={totalPage} onPageChange={p => setPage(p)} />
            </div>
        </div>
    );
};

/* ======================================
   MAIN SCREEN
====================================== */
const AddCustomerByAssign = ({ selectedCustomers = [], setSelectedCustomers = () => { } }) => {
    const { formatMessage } = useIntl();

    const [keyword, setKeyword] = useState("");
    const [searchKeyword, setSearchKeyword] = useState("");
    const [selectedTags, setSelectedTags] = useState([]);
    const [selectedCustomerTypes, setSelectedCustomerTypes] = useState([]);

    const [page, setPage] = useState(1);
    const [totalRecord, setTotalRecord] = useState(0);
    const limit = 5;

    /* =============================
        GET TAG LIST
    ============================== */
    const { data: dataTags } = useQuery(query_crmGetTag, { fetchPolicy: "cache-and-network" });

    const tagOptions = useMemo(() => {
        const options = dataTags?.crmGetTag?.map(tag => ({
            value: String(tag.id),
            label: tag.title
        })) || [];
        return [
            {
                value: 'all',
                label: formatMessage({ defaultMessage: 'Tất cả' })
            },
            ...options
        ];
    }, [dataTags, formatMessage]);

    const tagOptionIds = useMemo(
        () => (dataTags?.crmGetTag || []).map(tag => Number(tag.id)).filter(v => !isNaN(v)),
        [dataTags]
    );

    const selectedTagIds = useMemo(() => {
        const selections = selectedTags || [];
        const hasAll = selections.some(t => t?.value === 'all');
        if (hasAll) return tagOptionIds;
        return selections
            .map(t => Number(t.value))
            .filter(v => !isNaN(v));
    }, [selectedTags, tagOptionIds]);

    // ================== CUSTOMER TYPE OPTIONS ==================
    const TYPE_CUSTOMER_OPTIONS = useMemo(() => ([
        { label: formatMessage({ defaultMessage: "Tất cả" }), value: "all" },
        { label: formatMessage({ defaultMessage: "Khách hàng mới" }), value: "1" },
        { label: formatMessage({ defaultMessage: "Khách hàng cũ" }), value: "0" },
    ]), [formatMessage]);

    const selectedCustomerTypeValues = useMemo(() => {
        const selections = selectedCustomerTypes || [];
        const hasAll = selections.some(t => t?.value === 'all');
        if (hasAll) return [1, 0];
        return selections
            .map(t => Number(t.value))
            .filter(v => !isNaN(v));
    }, [selectedCustomerTypes]);

    /* =============================
        RESET PAGE & TOTAL WHEN FILTER CHANGE
    ============================== */
    useEffect(() => {
        setPage(1);
        setTotalRecord(0);
    }, [searchKeyword, selectedTagIds, selectedCustomerTypeValues]);

    const ids = useMemo(() => normalizeCustomers(selectedCustomers), [selectedCustomers]);
    const handleSearch = () => setSearchKeyword(keyword);

    /* =============================
        BUILD SEARCH PAYLOAD
    ============================== */
    const searchPayload = useMemo(() => {
        const payload = {
            search_type: "unified"
        };

        if (selectedTagIds.length > 0) {
            payload.list_tag = selectedTagIds;
        }

        if (selectedCustomerTypeValues.length > 0) {
            payload.unified_version = selectedCustomerTypeValues;
        }

        if (!payload.list_tag && !payload.unified_version && searchKeyword?.trim()) {
            payload.q = searchKeyword.trim();
        }

        return payload;
    }, [selectedTagIds, selectedCustomerTypeValues, searchKeyword]);

    /* =============================
        QUERY CUSTOMERS
    ============================== */
    const { loading, data } = useQuery(query_crmGetCustomersUnified, {
        fetchPolicy: "cache-and-network",
        variables: {
            page,
            per_page: limit,
            search: searchPayload
        },
        onCompleted: (res) => {
            setTotalRecord(res?.crmGetCustomersUnified?.total || 0);
        }
    });

    const customers = data?.crmGetCustomersUnified?.customers || [];
    const totalPage = Math.ceil(totalRecord / limit);

    return (
        <div style={{ padding: 12 }}>
            <FieldSearch
                keyword={keyword}
                setKeyword={setKeyword}
                onSearch={handleSearch}
                selectedTags={selectedTags}
                setSelectedTags={setSelectedTags}
                tagOptions={tagOptions}
                selectedCustomerTypes={selectedCustomerTypes}
                setSelectedCustomerTypes={setSelectedCustomerTypes}
                customerTypeOptions={TYPE_CUSTOMER_OPTIONS}
            />

            <div style={{ marginTop: 20 }}>
                <div className='mb-2' style={{ fontSize: 14, fontWeight: 600 }}>
                    {formatMessage({ defaultMessage: "Kết quả tìm kiếm" })} ({totalRecord})
                </div>

                <TableCustomerAssign
                    searchKeyword={searchKeyword}
                    ids={ids}
                    setIds={(u) => setSelectedCustomers(p => normalizeCustomers(typeof u === "function" ? u(p) : u))}
                    customers={customers}
                    totalRecord={totalRecord}
                    totalPage={totalPage}
                    loading={loading}
                    page={page}
                    setPage={setPage}
                />

                <div className='mt-4 d-flex align-items-center justify-content-between flex-wrap'>
                    <span style={{ fontSize: 14, fontWeight: 600 }}>
                        {formatMessage({ defaultMessage: "Danh sách khách hàng đã chọn" })} ({ids.length})
                    </span>
                    {ids.length > 0 && (
                        <button
                            type="button"
                            className='btn btn-primary btn-sm m-0'
                            onClick={() => setSelectedCustomers([])}
                        >
                            {formatMessage({ defaultMessage: "Xóa tất cả" })}
                        </button>
                    )}
                </div>
                <SelectedCustomersTable
                    ids={ids}
                    setIds={(u) => setSelectedCustomers(p => normalizeCustomers(typeof u === "function" ? u(p) : u))}
                />
            </div>
        </div>
    );
};

export default AddCustomerByAssign;

/* ======================================
   SEARCH FIELD
====================================== */
export const FieldSearch = ({ keyword, setKeyword, onSearch, selectedTags, setSelectedTags, tagOptions, selectedCustomerTypes, setSelectedCustomerTypes, customerTypeOptions }) => {
    const { formatMessage } = useIntl();

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') onSearch();
    };

    const selectAllOption = (options = [], value = 'all') =>
        options.find(opt => opt?.value === value) || null;

    const handleMultiSelectWithAll = (options, setState, listOptions) => {
        const selections = options || [];
        const hasAll = selections.some(opt => opt?.value === 'all');
        if (hasAll) {
            const allOption = selectAllOption(listOptions);
            setState(allOption ? [allOption] : []);
            return;
        }
        setState(selections.filter(opt => opt?.value !== 'all'));
    };

    return (
        <div className="d-flex row pb-3" style={{ borderBottom: '1px solid #E4E6EF', paddingBottom: 16, marginBottom: 12, zIndex: 99 }}>
            <div className='col-6'>
                <input
                    type="text"
                    className="form-control"
                    style={{ height: 42, borderRadius: 6 }}
                    placeholder={formatMessage({ defaultMessage: "Tìm kiếm theo Họ tên, Số điện thoại, Email, Mã số thuế, Mã khách hàng" })}
                    value={keyword}
                    onChange={e => setKeyword(e.target.value)}
                    onKeyPress={handleKeyPress}
                />
            </div>

            <div className='col-6'>
                <Select
                    placeholder={formatMessage({ defaultMessage: "Tag" })}
                    isMulti
                    isClearable
                    styles={{ control: base => ({ ...base, minHeight: 42, borderRadius: 6 }) }}
                    value={selectedTags}
                    onChange={(v) => handleMultiSelectWithAll(v, setSelectedTags, tagOptions)}
                    options={tagOptions}
                />
            </div>

            <div className='col-6 mt-3'>
                <Select
                    styles={{ control: base => ({ ...base, minHeight: 42, borderRadius: 6 }) }}
                    placeholder={formatMessage({ defaultMessage: "Loại khách hàng" })}
                    isMulti
                    isClearable
                    value={selectedCustomerTypes}
                    onChange={(v) => handleMultiSelectWithAll(v, setSelectedCustomerTypes, customerTypeOptions)}
                    options={customerTypeOptions}
                />
            </div>

            <div className='col-6 d-flex justify-content-end mt-3'>
                <button
                    className='btn btn-primary'
                    style={{ padding: '8px 16px', borderRadius: 6 }}
                    onClick={onSearch}
                >
                    <i className="flaticon2-search-1 icon-md mr-2"></i>
                    {formatMessage({ defaultMessage: "Tìm kiếm" })}
                </button>
            </div>
        </div>
    );
};

/* ======================================
   TABLE LIST CUSTOMER
====================================== */
export const TableCustomerAssign = ({ ids = [], setIds = () => { }, customers = [], totalPage = 1, loading = false, page = 1, setPage = () => { } }) => {
    const { formatMessage } = useIntl();

    const isSelectAll =
        ids.length > 0 &&
        ids.filter(x => customers.some(c => c.id === x.id)).length === customers.length;

    const columns = useMemo(() => [
        {
            title: (
                <div className='d-flex align-items-center'>
                    <Checkbox
                        size="checkbox-md"
                        isSelected={isSelectAll}
                        onChange={() => {
                            if (isSelectAll) {
                                setIds(ids.filter(x => !customers.some(c => c.id === x.id)));
                            } else {
                                const newArr = [...ids];
                                customers.forEach(c => {
                                    if (!newArr.some(i => i.id === c.id)) newArr.push(c);
                                });
                                setIds(newArr);
                            }
                        }}
                    />
                    <span className='ml-2'>{formatMessage({ defaultMessage: 'Mã khách hàng' })}</span>
                </div>
            ),
            dataIndex: 'customer_code',
            key: 'customer_code',
            width: 170,
            render: (value, record) => (
                <div className='d-flex align-items-center'>
                    <Checkbox
                        size="checkbox-md"
                        isSelected={ids.some(x => x.id === record.id)}
                        onChange={() => {
                            if (ids.some(x => x.id === record.id)) {
                                setIds(ids.filter(x => x.id !== record.id));
                            } else {
                                setIds([...ids, record]);
                            }
                        }}
                    />
                    <span className='ml-2'>{value || '--'}</span>
                </div>
            )
        },
        {
            title: formatMessage({ defaultMessage: 'Tên khách hàng' }),
            dataIndex: 'name',
            key: 'name',
            align: 'center',
            width: 180,
        },
        {
            title: formatMessage({ defaultMessage: 'Số điện thoại' }),
            dataIndex: 'phone',
            key: 'phone',
            align: 'center',
            width: 140,
            render: v => <div className='line-clamp-single'>{v || '--'}</div>
        },
        {
            title: formatMessage({ defaultMessage: 'Email' }),
            dataIndex: 'email',
            key: 'email',
            align: 'center',
            width: 200,
            render: v => <div className='line-clamp-single'>{v || '--'}</div>
        },
        {
            title: formatMessage({ defaultMessage: 'Tag' }),
            dataIndex: 'crmTag',
            key: 'crmTag',
            align: 'center',
            width: 200,
            render: tags =>
                <div className='d-flex align-items-center justify-content-center' style={{ flexWrap: 'wrap' }}>
                    {tags?.map(t =>
                        <div className='custom-tag line-clamp-single' key={t.id}>
                            {t.title}
                        </div>
                    )}
                </div>
        },
        {
            title: (
                <div className='d-flex align-items-center'>
                    {formatMessage({ defaultMessage: 'Đơn hàng hiệu quả' })}
                    <InfoIcon text={formatMessage({ defaultMessage: "Tổng đơn hàng hiệu quả khách hàng đã đặt không bao gồm đơn hoàn và đơn hủy." })} />
                </div>),
            dataIndex: 'count_order',
            key: 'count_order',
            align: 'center',
            width: 140,
            render: value => formatNumberToCurrency(value)
        },
        {
            title: formatMessage({ defaultMessage: 'Địa chỉ' }),
            dataIndex: 'address',
            key: 'address',
            align: 'center',
            width: 260,
            render: v => <div className='line-clamp-single'>{v || '--'}</div>
        },

    ], [ids, customers, isSelectAll, formatMessage, setIds]);

    return (
        <Fragment>
            <div style={{ position: 'relative', minHeight: 120 }}>
                {loading && (
                    <div
                        style={{
                            position: 'absolute',
                            inset: 0,
                            background: 'rgba(255,255,255,0.7)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            zIndex: 99,
                            borderRadius: 6
                        }}
                    >
                        <span className="spinner spinner-primary" />
                    </div>
                )}

                <Table
                    className="upbase-table table-small"
                    style={{ opacity: loading ? 0.4 : 1, borderRadius: 6 }}
                    columns={columns}
                    data={customers}
                    emptyText={
                        <div className='d-flex flex-column align-items-center justify-content-center my-10'>
                            <img src={toAbsoluteUrl("/media/empty.png")} alt="empty" width={80} />
                            <span className='mt-4 text-muted'>
                                {formatMessage({ defaultMessage: 'Chưa có thông tin khách hàng' })}
                            </span>
                        </div>
                    }
                    scroll={{ x: 'max-content' }}
                    tableLayout="auto"
                />
            </div>

            {customers?.length > 0 && (
                <div style={{ marginLeft: '-0.75rem', marginRight: '-0.75rem' }}>
                    <SimplePagination page={page} totalPage={totalPage} onPageChange={p => setPage(p)} />
                </div>
            )}
        </Fragment>
    );
};

/* ======================================
   SIMPLE PAGINATION
====================================== */
export const SimplePagination = ({ page = 1, totalPage = 1, onPageChange = () => { } }) => {
    const canPrev = page > 1;
    const canNext = page < totalPage;

    return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'end', padding: '16px 0' }}>
            <button className="btn btn-primary btn-sm mr-3" style={{ borderRadius: 6 }} disabled={!canPrev} onClick={() => onPageChange(1)}>
                &laquo;
            </button>

            <button className="btn btn-primary btn-sm mr-3" style={{ borderRadius: 6 }} disabled={!canPrev} onClick={() => onPageChange(page - 1)}>
                &lt;
            </button>

            <span className="mx-2 font-weight-bold">
                {page} / {totalPage}
            </span>

            <button className="btn btn-primary btn-sm ml-3" style={{ borderRadius: 6 }} disabled={!canNext} onClick={() => onPageChange(page + 1)}>
                &gt;
            </button>

            <button className="btn btn-primary btn-sm ml-3" style={{ borderRadius: 6 }} disabled={!canNext} onClick={() => onPageChange(totalPage)}>
                &raquo;
            </button>
        </div>
    );
};
