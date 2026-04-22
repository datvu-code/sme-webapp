import _ from "lodash";
import queryString from "querystring";
import React from "react";
import { useHistory, useLocation } from "react-router-dom";
import { useIntl } from "react-intl";
import Pagination from "../../../../../../components/Pagination";
import SlotManagementRow from "./SlotManagementRow";

const SlotManagementTable = ({ locationManagerUpdate, setShowDetail, data, loading, error, refetch }) => {
    const location = useLocation();
    const history = useHistory();
    const { formatMessage } = useIntl();
    const params = queryString.parse(location.search.slice(1, 100000));

    return <><div
            style={{
                borderRadius: 6,
                minHeight: 250,
                marginTop: 20,
                overflowX: 'auto'
            }}
        >
            <table className="table table-borderless product-list table-vertical-center fixed" style={{ minWidth: '1980px' }}>
                <thead
                    style={{
                        background: '#F3F6F9', fontWeight: 'bold', fontSize: '14px', zIndex: 1,
                        borderRight: '1px solid #d9d9d9', borderLeft: '1px solid #d9d9d9',
                    }}
                >
                    <tr className="font-size-lg" style={{ zIndex: 1, borderRadius: 6 }}>
                        <th style={{ fontSize: '14px', width: 200 }}>
                            {formatMessage({ defaultMessage: 'Mã vị trí' })}
                        </th>
                        <th style={{ fontSize: '14px', width: 200 }}>
                            {formatMessage({ defaultMessage: 'Tên vị trí' })}
                        </th>
                        <th style={{ fontSize: '14px', width: 200 }}>
                            {formatMessage({ defaultMessage: 'Trạng thái' })}
                        </th>
                        <th style={{ fontSize: '14px', width: 200 }}>
                            {formatMessage({ defaultMessage: 'Trạng thái chứa' })}
                        </th>
                        <th style={{ fontSize: '14px', width: 200 }}>
                            {formatMessage({ defaultMessage: 'Tỷ lệ chứa' })}
                        </th>
                        <th style={{ fontSize: '14px', width: 200 }}>
                            {formatMessage({ defaultMessage: 'Mã khu vực' })}
                        </th>
                        <th style={{ fontSize: '14px', width: 200 }}>
                            {formatMessage({ defaultMessage: 'Mã kệ' })}
                        </th>
                        <th style={{ fontSize: '14px', width: 200 }}>
                            {formatMessage({ defaultMessage: 'Tầng' })}
                        </th>
                        <th style={{ fontSize: '14px', width: 200 }}>
                            {formatMessage({ defaultMessage: 'Mức độ ưu tiên' })}
                        </th>
                        <th style={{ fontSize: '14px', width: 200 }}>
                            {formatMessage({ defaultMessage: 'Thời gian' })}
                        </th>
                        <th style={{ fontSize: '14px', textAlign:"center", width: 200 }}>
                            {formatMessage({ defaultMessage: 'Thao tác' })}
                        </th>
                    </tr>
                </thead>
                <tbody style={{ borderRight: "1px solid #D9D9D9", borderLeft: "1px solid #D9D9D9" }}>
                    {loading && <div className='text-center w-100 mt-12' style={{ position: 'absolute' }} >
                        <span className="spinner spinner-primary"></span>
                    </div>}
                    {!!error && !loading && (
                        <div className="w-100 text-center mt-8" style={{ position: 'absolute' }} >
                            <div className="d-flex flex-column justify-content-center align-items-center">
                                <i className='far fa-times-circle text-danger' style={{ fontSize: 48, marginBottom: 8 }}></i>
                                <p className="mb-6">
                                    {formatMessage({ defaultMessage: 'Xảy ra lỗi trong quá trình tải dữ liệu' })}
                                </p>
                                <button
                                    className="btn btn-primary btn-elevate"
                                    style={{ width: 100 }}
                                    onClick={e => {
                                        e.preventDefault();
                                        refetch();
                                    }}
                                >
                                    {formatMessage({ defaultMessage: 'Tải lại' })}
                                </button>
                            </div>
                        </div>
                    )}
                    {
                        !error && !loading && data?.locationManagerList?.data?.map(location => {
                            return <SlotManagementRow
                                key={`warehouse-bill-${Math.random()}`}
                                location={location}
                                setShowDetail={setShowDetail}
                                locationManagerUpdate={locationManagerUpdate}
                            />
                        })
                    }
                </tbody>
            </table>
            
        </div>
        {!error && !loading && (
            <Pagination
                page={data?.locationManagerList?.meta?.pageNumber}
                totalPage={data?.locationManagerList?.meta?.totalPages}
                loading={loading}
                limit={data?.locationManagerList?.meta?.pageSize}
                totalRecord={data?.locationManagerList?.meta?.totalItems}
                count={data?.locationManagerList?.data?.length}
                basePath={'/products/location-manage'}
                emptyTitle={formatMessage({ defaultMessage: 'Chưa có vị trí lưu kho' })}
            />
        )}
        </>
};

export default SlotManagementTable;
