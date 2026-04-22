import React, { useMemo, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Field } from "formik";
import { Modal } from 'react-bootstrap';
import { Checkbox, InputVertical } from '../../../../_metronic/_partials/controls';
import Pagination from '../../../../components/Pagination';
import { useQuery } from '@apollo/client';
import { queryGetScProductVariants } from '../../Marketing/Constants';
import query_report_productSoldScByGMV from '../../../../graphql/query_report_productSoldScByGMV';
import dayjs from 'dayjs';
import Select from 'react-select';
import PaginationModal from '../../../../components/PaginationModal';
import query_scGetAffProducts from '../../../../graphql/query_scGetAffProducts';

const TABS_LIST = [
    {
        title: <FormattedMessage defaultMessage="Danh sách sản phẩm" />,
        type: 'list',
    },
    {
        title: <FormattedMessage defaultMessage="Top 20 sản phẩm" />,
        type: 'top20'
    },
];

const ProductSelectionModal = ({ isShow, setIsShow, values, storeList, setFieldValue, setChosenProducts, chosenProducts, optionsProductTag }) => {

    const { formatMessage } = useIntl();
    const [currentTab, setCurrentTab] = useState('list');
    const [page, setPage] = useState(1)
    const [top20Products, setTop20Products] = useState([])
    const [searchQuery, setSearchQuery] = useState('')
    const [currentTags, setCurrentTags] = useState([]);

    const { data, loading, error, refetch } = useQuery(query_scGetAffProducts, {
        variables: {
            connector_channel_code: values?.channels?.value || null,
            store_id: Number(values?.store?.value) || null,
            per_page: 25,
            page: page,
            q: !!searchQuery ? searchQuery : "",
            scProductTag: currentTags?.map((item) => {
                return {
                    id: item?.value,
                    tag_name: item?.label
                }
            })
        },
        fetchPolicy: 'network-only',
    });

    const total = useMemo(() => {
        return data?.ScGetSmeProducts?.total || 0
    }, [data]);

    const currentPageProducts = useMemo(() => {
        return values.campaignType === "0" ? data?.ScGetSmeProducts?.products : [];
    }, [data, values.campaignType]);

    const numberOfProducts = useMemo(() => {
        return data?.ScGetSmeProducts?.products?.length
    }, [data])


    const { data: dataProductGVM, loading: loadingProductGVM } = useQuery(query_report_productSoldScByGMV, {
        variables: {
            limit: 20,
            from: dayjs().subtract(30, 'day').startOf('days').unix(),
            to: dayjs().endOf('days').unix(),
            store_ids: `${values?.store?.value}`
        },
        fetchPolicy: 'cache-and-network',
        skip: currentTab === 'list',
        onCompleted: async (data) => {
            const scProductVariants = await queryGetScProductVariants(data?.report_productSoldScByGMV?.map(item => item?.scVariantId));
            // console.log([...scProductVariants?.map(item => item?.product)])
            setTop20Products([...new Set(scProductVariants?.map(item => item?.product))]);
        }
    });

    const displayedItems = useMemo(() => {
        const commission = values.commission || 0;

        const source = currentTab === 'list' ? currentPageProducts : top20Products;

        return source?.map(item => ({
            ...item,
            commission,
        })) || [];
    }, [currentTab, currentPageProducts, top20Products, values.commission]);

    const isAllSelected = displayedItems?.length > 0 && displayedItems?.every(item =>
        chosenProducts?.some(chosen => chosen.id === item.id)
    );

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            const newItems = displayedItems?.filter(item => !chosenProducts?.some(p => p.id === item.id));
            setChosenProducts(prev => [...prev, ...newItems]);
        } else {
            setChosenProducts(prev => prev.filter(item => !displayedItems?.some(d => d.id === item.id)));
        }
    };

    return (
        <Modal
            show={isShow}
            aria-labelledby="example-modal-sizes-title-sm"
            dialogClassName="max-w-1000px max-h-600px "
            centered
            onHide={() => {
                setIsShow(false)
            }}
            backdrop={true}
        >
            <Modal.Header closeButton className="border-0">
                <h4 className=''>Thêm sản phẩm cho chiến dịch</h4>
            </Modal.Header>

            <Modal.Body className="">
                <div style={{ flex: 1 }} className="mb-4" >
                    <ul className="nav nav-tabs">
                        {TABS_LIST.map((tab, index) => {
                            const { title, type } = tab;
                            return (
                                <li
                                    key={`tab-order-${index}`}
                                    className="nav-item"
                                >
                                    <a className={`nav-link font-weight-normal ${currentTab === type ? 'active' : ''} fs-16`}
                                        onClick={e => {
                                            e.preventDefault();
                                            setCurrentTab(type);
                                            console.log(type)
                                        }}
                                    >
                                        {title}
                                    </a>
                                </li>
                            )
                        })}
                    </ul>
                </div>

                <div className='px-4 form-group row gap-4 z-30'>
                    {
                        currentTab === "list" && (
                            <div className='form-group row' style={{ width: "100%" }}>
                                <div className='col-lg-4 my-2'>
                                    <Field
                                        name="searchInfo"
                                        component={InputVertical}
                                        type="text"
                                        placeholder="Tìm kiếm theo tên hàng hóa / SKU"
                                        value={searchQuery}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter" || e.key === "Tab") {
                                                e.preventDefault();
                                                setSearchQuery(e.target.value)
                                            }
                                        }}
                                        required
                                    />
                                </div>

                                <div className='col-lg-4 my-2'>
                                    <Select
                                        className="w-100"
                                        placeholder={formatMessage({ defaultMessage: "Nhập tags" })}
                                        isMulti
                                        isClearable
                                        value={currentTags}
                                        onChange={(selected) => {
                                            setCurrentTags(selected)
                                        }}
                                        options={optionsProductTag}
                                        isDisabled={values.displayedItems?.length === 0 && values.campaignType === '1'}
                                    />
                                </div>
                            </div>
                        )
                    }

                </div>

                <div className='px-4' style={{ overflow: "scroll", maxHeight: "400px", scrollbarWidth: "none", }}>
                    <table className='table table-borderless product-list table-vertical-center fixed'>
                        <thead style={{
                            // position: "sticky",
                            // top: `45px`,
                            zIndex: 1,
                            background: "#F3F6F9",
                            fontWeight: "bold",
                            fontSize: "14px",
                            borderBottom: "1px solid gray",
                            borderLeft: "1px solid #d9d9d9",
                        }}>
                            <tr>
                                <th width="5%" style={{ textAlign: 'center' }}>
                                    <Checkbox
                                        inputProps={{
                                            'aria-label': 'checkbox',
                                        }}
                                        isSelected={isAllSelected}
                                        onChange={handleSelectAll}
                                    />
                                </th>
                                <th width="20%" style={{ textAlign: 'left' }}>ID</th>
                                <th width="25%" style={{ textAlign: 'left' }}>Tên sản phẩm</th>
                                <th width="20%" style={{ textAlign: 'center' }}>SKU</th>
                                <th width="20%" style={{ textAlign: 'center' }}>Gian Hàng</th>
                                <th width="10%" style={{ textAlign: 'center' }}>Tồn kho</th>
                            </tr>
                        </thead>
                        <tbody>
                            {currentTab === 'list' && (
                                loading ? (
                                    <div className="text-center w-100 mt-4" style={{ position: 'absolute' }}>
                                        <span className="ml-3 spinner spinner-primary"></span>
                                    </div>
                                ) : (
                                    numberOfProducts !== 0 ? (
                                        currentPageProducts?.map((item) => (
                                            <tr key={item.id}>
                                                <td style={{ textAlign: 'center' }}>
                                                    <Checkbox
                                                        inputProps={{ 'aria-label': 'checkbox' }}
                                                        isSelected={chosenProducts?.some(i => i.id === item.id)}
                                                        onChange={() => {
                                                            setChosenProducts(prev => {
                                                                const exists = prev.some(_item => _item.id === item.id);
                                                                return exists
                                                                    ? prev.filter(_item => _item.id !== item.id)
                                                                    : [...prev, { ...item, commission: values.commission }];
                                                            });
                                                        }}
                                                    />
                                                </td>
                                                <td style={{ textAlign: 'left' }}>{item.id}</td>
                                                <td style={{ textAlign: 'left' }}>
                                                    <div>{item.name}</div>
                                                </td>
                                                <td style={{ textAlign: 'left' }}>{item.sku || ''}</td>
                                                <td style={{ textAlign: 'center' }}>
                                                    <div> <img src={storeList?.find(store => store.value === item.store_id)?.logo} style={{ width: 20, height: 20, marginRight: 8 }} /> {storeList?.find(store => store.value === item.store_id)?.label || ''}</div>
                                                </td>
                                                <td style={{ textAlign: 'center' }}>{item.sum_sellable_stock}</td>
                                            </tr>
                                        ))
                                    ) : null
                                )
                            )}

                            {
                                currentTab === 'top20' && (
                                    loadingProductGVM ? (
                                        <div className="text-center w-100 mt-4" style={{ position: 'absolute' }}>
                                            <span className="ml-3 spinner spinner-primary"></span>
                                        </div>
                                    ) : (
                                        top20Products?.map((item) => (
                                            <tr key={item.id}>
                                                <td style={{ textAlign: 'center' }}>
                                                    <Checkbox
                                                        inputProps={{ 'aria-label': 'checkbox' }}
                                                        isSelected={chosenProducts?.some(i => i.id === item.id)}
                                                        onChange={() => {
                                                            setChosenProducts(prev => {
                                                                const exists = prev.some(_item => _item.id === item.id);
                                                                return exists
                                                                    ? prev.filter(_item => _item.id !== item.id)
                                                                    : [...prev, item];
                                                            });
                                                        }}
                                                    />
                                                </td>
                                                <td style={{ textAlign: 'left' }}>{item.id}</td>
                                                <td style={{ textAlign: 'left' }}>
                                                    <div>{item.name}</div>
                                                </td>
                                                <td style={{ textAlign: 'left' }}>{item.sku || ''}</td>
                                                <td style={{ textAlign: 'center' }}>
                                                    <div> <img src={storeList?.find(store => store.value === item.store_id)?.logo} style={{ width: 20, height: 20, marginRight: 8 }} /> {storeList?.find(store => store.value === item.store_id)?.label || ''}</div>
                                                </td>
                                                <td style={{ textAlign: 'center' }}>{item.sum_sellable_stock}</td>
                                            </tr>
                                        ))
                                    )
                                )
                            }
                        </tbody>

                    </table>
                </div>
                {
                    currentTab === 'list' && (
                        <PaginationModal
                            page={page}
                            options={[
                                { label: 25, value: 25 },
                                { label: 50, value: 50 }
                            ]}
                            totalPage={Math.ceil(total / 25)}
                            loading={loading}
                            limit={25}
                            totalRecord={total}
                            onPanigate={(page) => setPage(page)}
                            count={currentPageProducts?.length}
                            basePath={'/affiliate/create-campaign'}
                            emptyTitle={formatMessage({ defaultMessage: 'Không tìm thấy sản phẩm phù hợp' })}
                        />
                    )
                }

                {
                    currentTab === 'top20' && (
                        <PaginationModal
                            page={1}
                            totalPage={1}
                            loading={loadingProductGVM}
                            limit={20}
                            totalRecord={top20Products?.length}
                            count={top20Products?.length}
                            // basePath={'/affiliate/create-campaign'}
                            emptyTitle={formatMessage({ defaultMessage: 'Không tìm thấy sản phẩm phù hợp' })}
                        />
                    )
                }
            </Modal.Body>

            <Modal.Footer className="d-flex justify-content-end">
                <div className="form-group justify-content-end mx-4" style={{ display: "flex", justifyContent: "end", gap: "10px" }}>
                    <button
                        onClick={() => {
                            values.displayedItems ? setChosenProducts([...values.displayedItems]) : null
                            setIsShow(false)
                        }}
                        className="btn btn-secondary btn-elevate"
                    >
                        {formatMessage({ defaultMessage: 'Hủy bỏ' })}
                    </button>
                    <button
                        onClick={() => {
                            setFieldValue("displayedItems", [...chosenProducts])
                            setFieldValue('selectedItems', [...chosenProducts])
                            setIsShow(false)
                        }}
                        className="btn btn-primary btn-elevate"
                    >
                        {formatMessage({ defaultMessage: 'Đồng ý' })}
                    </button>
                </div>
            </Modal.Footer>

        </Modal>
    )
}

export default ProductSelectionModal
