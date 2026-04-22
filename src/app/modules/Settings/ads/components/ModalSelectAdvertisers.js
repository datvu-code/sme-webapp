import React, { useMemo, useState, useCallback } from 'react';
import { Modal } from 'react-bootstrap';
import { useIntl } from 'react-intl';
import { useQuery, useMutation } from '@apollo/client';
import { useToasts } from 'react-toast-notifications';
import query_scAdsGetAdvertisers from '../../../../../graphql/query_scAdsGetAdvertisers';
import mutate_adsUpsertAdvertisers from '../../../../../graphql/mutate_adsUpsertAdvertisers';

function ModalSelectAdvertisers({ show, onHide, storeId, connectorChannelCode, onConfirm }) {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();

    const [searchText, setSearchText] = useState('');
    const [selectedAdvertisers, setSelectedAdvertisers] = useState([]);
    const [granting, setGranting] = useState(false);

    const businessRowId = useMemo(() => parseInt(storeId, 10) || null, [storeId]);
    const scConnectedId = useMemo(() => parseInt(storeId, 10) || null, [storeId]);

    const { data, loading, error } = useQuery(query_scAdsGetAdvertisers, {
        variables: {
            business_row_id: businessRowId
        },
        skip: !show || !businessRowId,
        fetchPolicy: 'network-only'
    });

    const [upsertAdvertisers] = useMutation(mutate_adsUpsertAdvertisers, {
        refetchQueries: ['getAdsAdvertisers']
    });

    const advertisers = data?.scAdsGetAdvertisers || [];

    const listAdvertiser = useMemo(() => {
        return selectedAdvertisers.map(refId => {
            const advertiser = advertisers.find(ad => ad.ref_id === refId);
            if (!advertiser) return null;
            return {
                ref_id: advertiser.ref_id,
                name: advertiser.name || null,
                owner_bc_name: advertiser.owner_bc_name || null,
                payload: advertiser.payload || null
            };
        }).filter(Boolean);
    }, [selectedAdvertisers, advertisers]);

    const filteredAdvertisers = useMemo(() => {
        if (!searchText) return advertisers;
        const lowerSearch = searchText.toLowerCase();
        return advertisers.filter(ad =>
            ad.name?.toLowerCase().includes(lowerSearch) ||
            ad.ref_id?.toString().includes(lowerSearch) ||
            ad.owner_bc_name?.toLowerCase().includes(lowerSearch)
        );
    }, [advertisers, searchText]);

    const handleToggleAdvertiser = useCallback((refId) => {
        setSelectedAdvertisers(prev => {
            if (prev.includes(refId)) {
                return prev.filter(id => id !== refId);
            } else {
                return [...prev, refId];
            }
        });
    }, []);

    const handleSelectAll = useCallback(() => {
        if (selectedAdvertisers.length === filteredAdvertisers.length) {
            setSelectedAdvertisers([]);
        } else {
            setSelectedAdvertisers(filteredAdvertisers.map(ad => ad.ref_id));
        }
    }, [filteredAdvertisers, selectedAdvertisers.length]);

    const handleConfirm = useCallback(async () => {
        if (selectedAdvertisers.length === 0) {
            addToast(formatMessage({ defaultMessage: 'Vui lòng chọn ít nhất một tài khoản quảng cáo' }), { appearance: 'warning' });
            return;
        }

        if (!connectorChannelCode || !scConnectedId) {
            addToast(formatMessage({ defaultMessage: 'Thiếu thông tin kết nối' }), { appearance: 'error' });
            return;
        }

        setGranting(true);
        try {
            const result = await upsertAdvertisers({
                variables: {
                    connector_channel_code: connectorChannelCode,
                    list_advertiser: listAdvertiser,
                    sc_connected_id: scConnectedId
                }
            });

            const response = result?.data?.adsUpsertAdvertisers;
            const results = response?.results || [];

            const errorResults = results.filter(item => item.status === "error");
            
            if (errorResults.length > 0) {
                errorResults.forEach(item => {
                    const advertiser = advertisers.find(ad => ad.ref_id === item.ref_id);
                    const advertiserName = advertiser?.name || item.ref_id;
                    addToast(
                        `${advertiserName}: ${item.reason}`,
                        { appearance: 'error', autoDismissTimeout: 10000 }
                    );
                });
            }

            if (response?.success) {
                if (onConfirm) onConfirm();
                onHide();
            } else if (errorResults.length === 0) {
                addToast(response?.message || formatMessage({ defaultMessage: 'Cấp quyền không thành công' }), { appearance: 'error' });
            }
        } catch (err) {
            addToast(formatMessage({ defaultMessage: 'Có lỗi xảy ra khi cấp quyền' }), { appearance: 'error' });
        } finally {
            setGranting(false);
        }
    }, [selectedAdvertisers, listAdvertiser, connectorChannelCode, scConnectedId, upsertAdvertisers, advertisers, onConfirm, onHide, addToast, formatMessage]);

    const handleClose = useCallback(() => {
        if (!granting) {
            setSelectedAdvertisers([]);
            setSearchText('');
            onHide();
        }
    }, [granting, onHide]);

    return (
        <Modal
            show={show}
            onHide={handleClose}
            aria-labelledby="modal-select-advertisers-title"
            centered
            size="lg"
            backdrop={granting ? 'static' : true}
        >
            <Modal.Header closeButton={!granting}>
                <Modal.Title id="modal-select-advertisers-title">
                    {formatMessage({ defaultMessage: 'Chọn tài khoản quảng cáo muốn cấp quyền' })}
                </Modal.Title>
            </Modal.Header>
            <Modal.Body className="overlay overlay-block cursor-default">
                <div className="mb-4">
                    <p style={{ fontSize: 14, marginBottom: 8 }}>
                        {formatMessage({
                            defaultMessage: 'Vui lòng chọn tài khoản quảng cáo bạn muốn quản lý trên UpS. Các tài khoản không được chọn sẽ không hiển thị trên hệ thống.'
                        })}
                    </p>
                    <p style={{ fontSize: 14, marginBottom: 0 }}>
                        {formatMessage({
                            defaultMessage: 'Để thêm chúng sau này, bạn cần thực hiện lại thao tác Thêm kết nối.'
                        })}
                    </p>
                </div>

                <div className="mb-4">
                    <div className="input-icon">
                        <input
                            type="text"
                            className="form-control"
                            placeholder={formatMessage({ defaultMessage: 'Nhập tên tài khoản quảng cáo' })}
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            disabled={granting}
                        />
                        <span>
                            <i className="flaticon2-search-1 icon-md"></i>
                        </span>
                    </div>
                </div>

                {loading && (
                    <div className="text-center py-8">
                        <span className="spinner spinner-primary"></span>
                        <div className="mt-4">{formatMessage({ defaultMessage: 'Đang tải danh sách...' })}</div>
                    </div>
                )}

                {error && (
                    <div className="text-center py-8 text-danger">
                        <i className="far fa-times-circle" style={{ fontSize: 48, marginBottom: 8 }}></i>
                        <div>{formatMessage({ defaultMessage: 'Có lỗi xảy ra khi tải danh sách tài khoản' })}</div>
                    </div>
                )}

                {!loading && !error && (
                    <>
                        <div className="table-responsive">
                            <table className="table table-bordered table-vertical-center">
                                <thead style={{ background: '#F3F6F9', fontWeight: 'bold' }}>
                                    <tr>
                                        <th style={{ width: 50, textAlign: 'center' }}>
                                            <input
                                                type="checkbox"
                                                checked={filteredAdvertisers.length > 0 && selectedAdvertisers.length === filteredAdvertisers.length}
                                                onChange={handleSelectAll}
                                                disabled={granting || filteredAdvertisers.length === 0}
                                            />
                                        </th>
                                        <th style={{ fontSize: '14px' }}>
                                            {formatMessage({ defaultMessage: 'ID tài khoản quảng cáo' })}
                                        </th>
                                        <th style={{ fontSize: '14px' }}>
                                            {formatMessage({ defaultMessage: 'Tên tài khoản quảng cáo' })}
                                        </th>
                                        <th style={{ fontSize: '14px' }}>
                                            {formatMessage({ defaultMessage: 'Trung tâm doanh nghiệp' })}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredAdvertisers.length === 0 ? (
                                        <tr>
                                            <td colSpan="4" className="text-center py-8">
                                                {formatMessage({ defaultMessage: 'Không tìm thấy tài khoản nào' })}
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredAdvertisers.map((advertiser) => (
                                            <tr key={advertiser.ref_id}>
                                                <td style={{ textAlign: 'center' }}>
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedAdvertisers.includes(advertiser.ref_id)}
                                                        onChange={() => handleToggleAdvertiser(advertiser.ref_id)}
                                                        disabled={granting}
                                                    />
                                                </td>
                                                <td>{advertiser.ref_id}</td>
                                                <td>{advertiser.name}</td>
                                                <td>{advertiser.owner_bc_name}</td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </Modal.Body>
            <Modal.Footer>
                <button
                    type="button"
                    className="btn btn-light btn-elevate"
                    onClick={handleClose}
                    disabled={granting}
                >
                    {formatMessage({ defaultMessage: 'Hủy' })}
                </button>
                <button
                    type="button"
                    className="btn btn-primary btn-elevate"
                    onClick={handleConfirm}
                    disabled={granting || selectedAdvertisers.length === 0}
                >
                    {granting ? (
                        <>
                            <span className="spinner spinner-sm spinner-primary mr-2"></span>
                            {formatMessage({ defaultMessage: 'Đang xử lý...' })}
                        </>
                    ) : (
                        formatMessage({ defaultMessage: 'Xác nhận' })
                    )}
                </button>
            </Modal.Footer>
        </Modal>
    );
}

export default ModalSelectAdvertisers;

