import { useLazyQuery } from '@apollo/client'
import { useFormikContext } from 'formik'
import React, { useEffect, useMemo, useState } from 'react'
import { useIntl } from 'react-intl'
import query_crmGetCustomersUnified2 from '../../../../../../graphql/query_crmGetCustomersUnified2'
import query_crmGetRecipientAddressByUnified2 from '../../../../../../graphql/query_crmGetRecipientAddressByUnified2'
import { useClickOutside } from '../../../../../../hooks/useClickOutside'
import { useDebouncedValue } from '../../../../../../hooks/useDebouncedValue'
import { CircleProgress, PlusIcon } from '../../Icon'
import { customer_recipient_address, customer_unit } from '../../scripts'
import ModalCreateUnifiedCustomer from './ModalCreateUnifiedCustomer'

export const SEARCH_TYPE = {
    UNIFIED: 'unified',
    CUSTOMER: 'channel'
}

const SearchUnit = ({ onSelectedCustomer }) => {
    const { formatMessage } = useIntl()
    const { setFieldValue, values } = useFormikContext()
    const [showModalCreateCtm, setShowModalCreateCtm] = useState(false);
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
        // if (showSearchData) return; // đang load thì phải chờ
        getDataCustomer({
            fetchPolicy: "cache-and-network",
            variables: {
                page: 1,
                per_page: 10,
                search: {
                    ...(!!search ? {
                        q: search,
                        search_type: SEARCH_TYPE.UNIFIED
                    } : {})
                }
            }
        })
    }

    const [queryGetRecipientAddressByUnified] = useLazyQuery(query_crmGetRecipientAddressByUnified2);
    const selectCustomer = async (ctm, addr) => {
        let customerRecipientAddress = {
            address: '',
            district_code: '',
            district_name: '',
            name: '',
            phone: '',
            province_code: '',
            province_name: '',
            ward_code: '',
            ward_name: '',
            sc_recipient_address_id: null,
            id: null,
            is_new: null,
        }
        const customer = JSON.parse(JSON.stringify(ctm));
        const unifiedId = ctm?.id;
        if (!addr) {// case chọn từ response
            if (!!unifiedId) {
                try {
                    const { data: dataRecipientAddressByUnified } = await queryGetRecipientAddressByUnified({
                        fetchPolicy: "cache-and-network",
                        variables: {
                            unified_id: unifiedId,
                            per_page: 1000,
                            page: 1,
                        }
                    })
                    const recipientAddressByUnified = dataRecipientAddressByUnified?.crmGetRecipientAddressByUnified?.data || []
                    let _c = recipientAddressByUnified?.[0];
                    for (let c of recipientAddressByUnified) {
                        if (new Date(_c?.created_at).getTime() < new Date(c?.created_at).getTime())
                            _c = c
                    }
                    customer.crmCustomerRecipientAddress = recipientAddressByUnified;
                    customerRecipientAddress = _c
                } catch (error) {
                    console.log(error);
                }
            }
        }
        else { // case tạo mới
            customer.crmCustomerRecipientAddress = addr;
            customerRecipientAddress = addr[0];
        }
        console.log('selectCustomer', customerRecipientAddress);

        setFieldValue(customer_unit, customer);
        setFieldValue(customer_recipient_address, customerRecipientAddress)
        onSelectedCustomer(customer, values, setFieldValue)
        setFieldValue("customer_address_changed", true)
        setShowSearchData(false)
    }
    const customers = useMemo(() => dataCustomers?.crmGetCustomersUnified?.customers || [], [dataCustomers]);

    return <div ref={ref} style={{ height: "fit-content", position: "relative" }}>
        <div className="d-flex pl-0">
            <input
                type="text"
                className="form-control"
                placeholder={formatMessage({ defaultMessage: "Tìm thông tin khách hàng (tên, số điện thoại, mã khách hàng, email, mã tham chiếu)" })}
                style={{ height: 37, borderRadius: 0, paddingRight: "50px" }}
                onFocus={() => {
                    setShowSearchData(true)
                }}
                value={search || ""}
                onChange={(e) => {
                    setSearch(e.target.value);
                }} />
            <span style={{ position: "absolute", right: 0, display: "flex", alignItems: "center", height: 37, cursor: "pointer" }}
                onClick={() => { onSearch() }}>
                <i className="flaticon2-search-1 icon-md mr-6"></i>
            </span>
        </div>

        {showSearchData &&
            <div className='mt-4 w-100'
                style={{
                    boxShadow: "0px 14px 28px 0px #00000026",
                    top: '100%',
                    position: 'absolute',
                    zIndex: 10,
                    background: "#fff"
                }}>
                <div className='p-4 d-flex align-items-center text-primary  cursor-pointer'
                    onClick={() => {
                        setShowModalCreateCtm(true)
                        setShowSearchData(false)
                    }}>
                    <PlusIcon /> &nbsp;
                    {formatMessage({ defaultMessage: "Tạo mới thông tin khách hàng" })}
                </div>
                {(loadingCustomers) ?
                    <div className='p-4'><CircleProgress /></div> :
                    !customers?.length ? <div className='py-4 px-5' style={{ borderTop: "1px solid #00000026" }}>{formatMessage({ defaultMessage: "Chưa có dữ liệu" })}</div> :
                        <div style={{ height: "385px", overflowY: "auto" }}>
                            {customers?.map((ctm, index) => {
                                return <div key={index} style={{ borderTop: "1px solid #00000026" }} className='px-5 py-4 cursor-pointer'
                                    onClick={() => {
                                        setFieldValue('__changed__', true)
                                        selectCustomer(ctm)
                                    }}
                                    onMouseEnter={(e) => { e.currentTarget.style.background = "#FF56291A" }}
                                    onMouseLeave={(e) => { e.currentTarget.style.background = "#fff" }}
                                >
                                    <div className='d-flex align-items-center' style={{ fontSize: 13 }}>
                                        <span className='line-clamp-single' style={{ maxWidth: "400px" }}>{ctm?.name}</span>
                                        <span style={{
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
                                            {formatMessage({ defaultMessage: "Mã khách hàng: {customer_code}" }, { customer_code: ctm?.customer_code || "--" })}</span>
                                    </div>
                                    <div className='line-clamp-single' style={{ fontSize: 13, marginTop: 4 }}>{ctm?.phone || "--"}</div>
                                </div>
                            })}
                        </div>
                }
            </div>}
        {showModalCreateCtm &&
            <ModalCreateUnifiedCustomer
                show={showModalCreateCtm}
                handleClose={() => { setShowModalCreateCtm(false) }}
                createSuccess={(ctm, addr) => {
                    selectCustomer(ctm, addr)
                }}
            />}
    </div>
}

export default SearchUnit