import React, { memo, useState, useEffect, useMemo } from 'react';
import { Modal } from 'react-bootstrap';
import { useIntl } from 'react-intl';
import Select from "react-select"; 

const ModalSelectErp = memo(({
    show,
    onHide,
    onConfirm,
    options = [] // Prop để nhận data từ OrderFilter
}) => {
    const { formatMessage } = useIntl();
    const [selectedProvider, setSelectedProvider] = useState(null);

    // Reset lại lựa chọn khi modal bị đóng
    useEffect(() => {
        if (!show) {
            setSelectedProvider(null);
        }
    }, [show]);

    const selectOptions = useMemo(() => {
        const connectedProviders = options.filter(p => 
            p.providerConnected && p.providerConnected.length > 0 && p.providerConnected.some(conn => conn.status === 1)
        );

        return connectedProviders.map(provider => {
            // Lấy kết nối đầu tiên đang active
            const activeConnection = provider.providerConnected.find(conn => conn.status === 1);
            return {
                value: activeConnection.id, // Đây là `erp_provider_connected_id`
                label: provider.name,
                logo: provider.logo,
                // Lưu lại provider gốc để truyền về cho onConfirm
                originalProvider: provider 
            };
        });
    }, [options]);

    // Hàm tùy chỉnh để render logo và tên trong react-select
    const formatOptionLabel = ({ label, logo }) => (
        <div className="d-flex align-items-center">
            {logo && (
                <img
                    src={logo}
                    alt={label}
                    style={{
                        width: 24,
                        height: 24,
                        marginRight: 10,
                        borderRadius: '4px',
                        objectFit: 'contain',
                        border: '1px solid #eee'
                    }}
                />
            )}
            <span>{label}</span>
        </div>
    );

    // Hàm xử lý khi nhấn nút "Chọn"
    const handleConfirm = () => {
        if (selectedProvider) {
            // Truyền về provider GỐC, vì OrderFilter cần cả 'name' và 'providerConnected[0].id'
            onConfirm(selectedProvider.originalProvider);
        }
    };

    return (
        <Modal
            show={show}
            aria-labelledby="modal-select-erp-title"
            centered
            onHide={onHide}
            backdrop={true}
        >
            <Modal.Header closeButton>
                <Modal.Title id="modal-select-erp-title">
                    {formatMessage({ defaultMessage: "Chọn hệ thống bạn cần đẩy" })}
                </Modal.Title>
            </Modal.Header>
            
            <Modal.Body className="overlay overlay-block cursor-default mb-2">
                {selectOptions.length === 0 ? (
                     <p className="text-muted text-center">
                        {formatMessage({ defaultMessage: "Không tìm thấy hệ thống ERP nào đang hoạt động." })}
                    </p>
                ) : (
                    <Select
                        options={selectOptions}
                        value={selectedProvider}
                        onChange={(selected) => setSelectedProvider(selected)}
                        formatOptionLabel={formatOptionLabel}
                        placeholder={formatMessage({ defaultMessage: "Chọn hệ thống bạn cần đẩy" })}
                        // styles={{
                        //    // Thêm zIndex để dropdown không bị che khuất trong modal
                        //    menu: (provided) => ({ ...provided, zIndex: 9999 }) 
                        // }}
                    />
                )}
            </Modal.Body>

            <Modal.Footer>
                 <div className="form-group mb-0">
                    <button
                        className="btn btn-light btn-elevate mr-3"
                        style={{ width: 120 }}
                        onClick={e => {
                            e.preventDefault();
                            onHide();
                        }}
                    >
                        <span className="font-weight-boldest">
                            {formatMessage({ defaultMessage: 'Hủy' })}
                        </span>
                    </button>
                    <button
                        className={`btn btn-primary font-weight-bold`}
                        style={{ width: 120 }}
                        onClick={handleConfirm}
                        // Vô hiệu hóa nút "Chọn" nếu chưa chọn gì
                        disabled={!selectedProvider}
                    >
                        <span className="font-weight-boldest">
                            {formatMessage({ defaultMessage: 'Chọn' })}
                        </span>
                    </button>
                </div>
            </Modal.Footer>
        </Modal>
    )
});

export default ModalSelectErp;