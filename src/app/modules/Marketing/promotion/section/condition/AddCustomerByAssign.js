import React, { useEffect, useState } from 'react'
import { useIntl } from 'react-intl'
import { CircleProgress } from '../../../../Order/order-v2/Icon'
import { useLazyQuery } from '@apollo/client';
import { useDebouncedValue } from '../../../../../../hooks/useDebouncedValue';
import { useClickOutside } from '../../../../../../hooks/useClickOutside';
import { Checkbox } from '../../../../../../_metronic/_partials/controls';
import { get_crm_customer_option } from '../../promotion-helper';
import query_crmGetCustomersUnified2 from '../../../../../../graphql/query_crmGetCustomersUnified2';
import { SEARCH_TYPE } from '../../../../CustomerService/customer-info/components/FilterUnifiedCustomerInfo';

const AddCustomerByAssign = ({ show, listCustomerSelected, setListCustomerSelected, customer_data }) => {
    const { formatMessage } = useIntl()
    const [selected, setSelected] = useState([])

    useEffect(() => {
        setSelected(customer_data)
    }, [customer_data])

    if (!show) return null

    return (
        <>
            <AssignSearchUnit
                setListCustomer={(ctm) => {
                    setListCustomerSelected(prev => {
                        if (!prev.some(_ => _?.id == ctm?.id)) return prev.concat(ctm);
                        return prev
                    });
                    setSelected(prev => {
                        if (!prev.some(_ => _?.id == ctm?.id)) return prev.concat(ctm);
                        return prev
                    })
                }}
                selected={selected}
            />

            <div style={{ maxHeight: "400px", overflow: "scroll" }}>
                {selected.map((ctm, index) => (
                    <div
                        key={index}
                        style={{ borderBottom: "1px solid #00000026" }}
                        className='px-5 py-4 cursor-pointer d-flex align-items-center'
                        onMouseEnter={(e) => { e.currentTarget.style.background = "#FF56291A" }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = "#fff" }}
                    >
                        <Checkbox
                            size='checkbox-sm'
                            isSelected={listCustomerSelected.some(s => s?.id == ctm?.id)}
                            onChange={(e) => {
                                if (e.target.checked) {
                                    setListCustomerSelected(prev => prev.concat(ctm))
                                } else {
                                    setListCustomerSelected(prev => prev.filter(p => p?.id != ctm?.id))
                                }
                            }}
                            disabled={false}
                        />
                        <div className='ml-4'>
                            <div className='d-flex align-items-center' style={{ fontSize: 13 }}>
                                <span className='line-clamp-single' style={{ maxWidth: "400px" }}>
                                    {ctm?.name}
                                </span>
                                <span
                                    style={{
                                        fontSize: 12,
                                        border: "1px solid #E9E9E9",
                                        background: "#F9F9F9",
                                        padding: "4px 10px",
                                        borderRadius: "20px",
                                        lineHeight: "14px",
                                        marginLeft: 10
                                    }}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation()
                                        window.open("/customer-service/customer-info/" + ctm?.id, "_blank")
                                    }}
                                >
                                    {formatMessage({ defaultMessage: "ID: {customer_id}" }, { customer_id: ctm?.id || "--" })}
                                </span>
                            </div>
                            <div className='line-clamp-single' style={{ fontSize: 13, marginTop: 4 }}>
                                {ctm?.phone || "--"}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </>
    )
}

const AssignSearchUnit = ({ setListCustomer, selected }) => {
    const { formatMessage } = useIntl()
    const [getDataCustomer, { loading: loadingCustomers, data: dataCustomers }] = useLazyQuery(query_crmGetCustomersUnified2);
    const ref = useClickOutside(() => setShowSearchData(false));
    const [search, setSearch] = useState("")
    const [showSearchData, setShowSearchData] = useState(false);
    const [debounced] = useDebouncedValue(search, 500);

    useEffect(() => {
        if (showSearchData) {
            onSearch(debounced)
        }
    }, [debounced, showSearchData])

    const onSearch = () => {
        getDataCustomer({
            fetchPolicy: "cache-first",
            variables: {
                page: 1,
                per_page: 25,
                search: {
                    ...(!!search ? { q: search } : {}),
                    search_type: SEARCH_TYPE.UNIFIED
                },
            }
        })
    }

    const selectCustomer = (ctm) => {
        setListCustomer(ctm)
        setShowSearchData(false)
    }

    const customers = (dataCustomers?.crmGetCustomersUnified?.customers || [])?.map((_) => get_crm_customer_option(_))

    return (
        <div ref={ref} style={{ height: "fit-content", position: "relative" }}>
            <div className="d-flex pl-0">
                <input
                    type="text"
                    className="form-control"
                    placeholder={formatMessage({ defaultMessage: "Tìm thông tin khách hàng (tên, số điện thoại, mã khách hàng, email, mã tham chiếu)" })}
                    style={{ height: 37, borderRadius: 0, paddingRight: "50px" }}
                    onFocus={() => setShowSearchData(true)}
                    value={search || ""}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <span
                    style={{ position: "absolute", right: 0, display: "flex", alignItems: "center", height: 37, cursor: "pointer" }}
                    onClick={() => onSearch()}
                >
                    <i className="flaticon2-search-1 icon-md mr-6"></i>
                </span>
            </div>

            {showSearchData && (
                <div
                    className='mt-4 w-100'
                    style={{
                        boxShadow: "0px 14px 28px 0px #00000026",
                        top: '100%',
                        position: 'absolute',
                        zIndex: 10,
                        background: "#fff"
                    }}
                >
                    {loadingCustomers ? (
                        <div className='p-4'><CircleProgress /></div>
                    ) : !customers?.length ? (
                        <div className='py-4 px-5' style={{ borderTop: "1px solid #00000026" }}>
                            {formatMessage({ defaultMessage: "Không có kết quả tìm kiếm" })}
                        </div>
                    ) : (
                        <div style={{ height: "385px", overflowY: "auto" }}>
                            {customers.map((ctm, index) => {
                                const isSelected = !!selected?.some(_ => _?.id == ctm?.id)
                                return (
                                    <div
                                        key={index}
                                        style={{
                                            borderTop: "1px solid #00000026",
                                            background: isSelected ? "#FF56291A" : "#fff"
                                        }}
                                        className='px-5 py-4 cursor-pointer'
                                        onClick={() => selectCustomer(ctm)}
                                        onMouseEnter={(e) => { if (!isSelected) e.currentTarget.style.background = "#FF56291A" }}
                                        onMouseLeave={(e) => { if (!isSelected) e.currentTarget.style.background = "#fff" }}
                                    >
                                        <div className='d-flex align-items-center' style={{ fontSize: 13 }}>
                                            <span className='line-clamp-single' style={{ maxWidth: "400px" }}>
                                                {ctm?.name}
                                            </span>
                                            <span
                                                style={{
                                                    fontSize: 12,
                                                    border: "1px solid #E9E9E9",
                                                    background: "#F9F9F9",
                                                    padding: "4px 10px",
                                                    borderRadius: "20px",
                                                    lineHeight: "14px",
                                                    marginLeft: 10
                                                }}
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    e.stopPropagation()
                                                    window.open("/customer-service/customer-info/" + ctm?.id, "_blank")
                                                }}
                                            >
                                                {formatMessage({ defaultMessage: "ID: {customer_id}" }, { customer_id: ctm?.id || "--" })}
                                            </span>
                                        </div>
                                        <div className='line-clamp-single' style={{ fontSize: 13, marginTop: 4 }}>
                                            {ctm?.phone || "--"}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}

export default AddCustomerByAssign
