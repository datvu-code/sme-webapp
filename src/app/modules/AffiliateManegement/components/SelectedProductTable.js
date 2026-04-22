import React, { useEffect, useMemo, useState } from 'react';
import { Field } from 'formik';
import { Checkbox, InputVertical } from '../../../../_metronic/_partials/controls';
import Pagination from '../../../../components/Pagination';
import { formatNumberToCurrency } from '../../../../utils';
import { toAbsoluteUrl } from '../../../../_metronic/_helpers';
import PaginationModal from '../../../../components/PaginationModal';

const SelectedProductTable = ({
    values,
    errors,
    isForStore,
    setChosenProducts,
    setFieldValue,
    currentLimit,
    formatMessage,
    touched,
    currentTags
}) => {

    const [page, setPage] = useState(1)

    useEffect(() => {
        values?.selectedFilter !== '' ? setPage(1) : null
    }, [values?.selectedFilter])

    const filteredDisplayedItems = useMemo(() => {
        const keyword = values?.selectedFilter?.toLowerCase().trim() || '';

        const items = Array.isArray(values.displayedItems) ? values.displayedItems : [];

        return items.filter(item => {
            const matchesKeyword =
                item?.name?.toLowerCase().includes(keyword) ||
                item?.sku?.toLowerCase().includes(keyword);

            const matchesTags = currentTags?.length === 0 || !currentTags || currentTags?.some(tag =>
                item?.scProductTag?.some(i => i.id === tag.value)
            );

            return matchesKeyword && matchesTags;
        });
    }, [values.selectedFilter, values.displayedItems, currentTags]);

    const paginatedProducts = useMemo(() => {
        const start = (page - 1) * currentLimit;
        const end = start + currentLimit;
        return filteredDisplayedItems?.slice(start, end);
    }, [filteredDisplayedItems, page, currentLimit]);

    console.log("paginatedProducts", paginatedProducts)

    return (
        <div className='px-2'>
            {errors?.displayedItems && values.displayedItems?.length === 0 && touched?.displayedItems && values.campaignType === '0' && (
                <div className="fv-plugins-message-container mb-2 mx-4">
                    <div className="fv-help-block">
                        <span style={{ color: 'red' }}>{errors?.displayedItems}</span>
                    </div>
                </div>
            )}

            <table className="table table-borderless product-list table-vertical-center fixed px-2">
                <thead style={{
                    position: "sticky",
                    top: `45px`,
                    zIndex: 1,
                    background: "#F3F6F9",
                    fontWeight: "bold",
                    fontSize: "14px",
                    borderBottom: "1px solid gray",
                    borderLeft: "1px solid #d9d9d9",
                    borderRight: "1px solid #d9d9d9",
                }}>
                    <tr>
                        <th width="5%" style={{ textAlign: 'center', color: values.campaignType === '1' ? '#888484' : '#000' }}>
                            <Checkbox
                                inputProps={{ 'aria-label': 'checkbox' }}
                                isSelected={
                                    values.displayedItems?.length !== 0 &&
                                    values.campaignType === '0' &&
                                    values.displayedItems?.every(p => values.selectedItems.some(s => s.id === p.id))
                                }
                                onChange={(e) => {
                                    if (e.target.checked) {
                                        const newItems = values.displayedItems?.filter(
                                            product => !values.selectedItems.some(p => p.id === product.id)
                                        );
                                        setFieldValue('selectedItems', [...values.selectedItems, ...newItems]);
                                    } else {
                                        const remainingItems = values.selectedItems.filter(
                                            p => !values.displayedItems?.some(d => d.id === p.id)
                                        );
                                        setFieldValue('selectedItems', remainingItems);
                                    }
                                }}
                            />
                        </th>
                        <th width="25%" style={{ textAlign: 'left', color: values.campaignType === '1' ? '#888484' : '#000' }}>Hàng hóa</th>
                        <th width="15%" style={{ textAlign: 'center', color: values.campaignType === '1' ? '#888484' : '#000' }}>Giá bán sau giảm giá</th>
                        <th width="15%" style={{ textAlign: 'center', color: values.campaignType === '1' ? '#888484' : '#000' }}>% Hoa hồng</th>
                        <th width="15%" style={{ textAlign: 'center', color: values.campaignType === '1' ? '#888484' : '#000' }}>Tổng Hoa hồng</th>
                        <th width="10%" style={{ textAlign: 'center', color: values.campaignType === '1' ? '#888484' : '#000' }}>Có sẵn</th>
                        <th width="20%" style={{ textAlign: 'center', color: values.campaignType === '1' ? '#888484' : '#000' }}>Thao tác</th>
                    </tr>
                </thead>
                <tbody>
                    {values.campaignType === '0' &&
                        paginatedProducts?.map((item, index) => (
                            <tr key={item.id}>
                                <td style={{ textAlign: 'center' }}>
                                    <Checkbox
                                        inputProps={{ 'aria-label': 'checkbox' }}
                                        isSelected={values.selectedItems.some(product => product.id === item.id)}
                                        onChange={() => {
                                            const isSelected = values.selectedItems.some(product => product.id === item.id);
                                            if (!isSelected) {
                                                const productWithCommission = {
                                                    ...item,
                                                    commission: values.commission || 0
                                                };
                                                setFieldValue('selectedItems', [...values.selectedItems, productWithCommission]);
                                            } else {
                                                setFieldValue('selectedItems', values.selectedItems.filter(p => p.id !== item.id));
                                            }
                                        }}

                                    />
                                </td>
                                <td>
                                    <div style={{ display: 'flex', gap: '4px' }}>
                                        <div
                                            style={{
                                                backgroundColor: '#F7F7FA',
                                                width: 68, height: 68,
                                                borderRadius: 8,
                                                overflow: 'hidden',
                                                minWidth: 68,
                                                cursor: 'pointer'
                                            }}
                                            className='mr-6'
                                        >
                                            {
                                                !!(item.productAssets || item.image) && <img style={{ width: '60px', height: '60px' }} src={item.image || item.productAssets[0]?.origin_image_url} alt={item.name} />
                                            }
                                        </div>
                                        <div>
                                            {

                                            }
                                        </div>
                                        <div className="flex col">
                                            <p>{item.name}</p>
                                            {item.sku && (
                                                <div style={{ display: 'flex', flexDirection: 'row', gap: '8px' }}>
                                                    <img src={toAbsoluteUrl('/media/ic_sku.svg')} style={{ width: '30px', height: '20px' }} alt="SKU icon" />
                                                    <p>{item.sku}</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </td>
                                <td style={{ textAlign: 'center' }}>{formatNumberToCurrency(item.price)} đ</td>
                                <td style={{ textAlign: 'left' }}>
                                    <div style={{ display: 'flex', alignItems: 'center' }}>
                                        <Field
                                            component={InputVertical}
                                            type="number"
                                            decimalScale={1}
                                            name={`displayedItems[${values.displayedItems.findIndex(p => p.id === item.id)}].commission`}
                                            style={{ flex: 1 }}
                                        />
                                        <span style={{ marginLeft: 8 }}>%</span>
                                    </div>
                                    {
                                        touched.displayedItems?.[index]?.commission && errors.displayedItems?.[index]?.commission && (
                                            <div style={{ color: 'red', fontSize: 12, marginTop: '4px' }}>{errors.displayedItems[index].commission}</div>
                                        )
                                    }
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                    {values.displayedItems[index]?.commission
                                        ? `${formatNumberToCurrency(item.price * values.displayedItems[index]?.commission / 100)} đ`
                                        : '_'}
                                </td>
                                <td style={{ textAlign: 'center' }}>{item.sum_sellable_stock}</td>
                                <td style={{ textAlign: 'center', cursor: 'pointer', color: 'red', fontSize: '20px' }}>
                                    <div
                                        onClick={() => {
                                            setFieldValue('displayedItems', values.displayedItems.filter(_item => _item.id !== item.id));
                                            setChosenProducts(prev => prev.filter(_item => _item.id !== item.id));
                                            setFieldValue('selectedItems', values.selectedItems.filter(_item => _item.id !== item.id));
                                        }}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-trash-fill text-danger" viewBox="0 0 16 16">
                                            <path d="M2.5 1a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1H3v9a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V4h.5a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1H10a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1zm3 4a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 .5-.5M8 5a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7A.5.5 0 0 1 8 5m3 .5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 1 0" />
                                        </svg>
                                    </div>
                                </td>
                            </tr>
                        ))}
                </tbody>
            </table>

            <PaginationModal
                page={page}
                optionPagination={[
                    { label: 25, value: 25 },
                    { label: 50, value: 50 }
                ]}
                totalPage={Math.ceil(filteredDisplayedItems?.length / 25)}
                limit={25}
                totalRecord={filteredDisplayedItems?.length}
                count={paginatedProducts?.length || 0}
                onPanigate={(page) => setPage(page)}
                // basePath={'/affiliate/create-campaign'}
                emptyTitle={formatMessage({ defaultMessage: 'Chưa có sản phẩm nào' })}
            />
        </div>
    );
};

export default SelectedProductTable;