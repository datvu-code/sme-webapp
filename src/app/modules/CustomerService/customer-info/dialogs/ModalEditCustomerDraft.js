import React, { useEffect, useMemo, useState } from 'react'
import { Modal } from 'react-bootstrap'
import { useIntl } from 'react-intl'
import { CloseIcon } from '../../../Order/order-v2/Icon'
import { CustomerInfoProvider, useCustomerInfoContext } from '../CustomerInfoContext'
import CustomerForm from '../CustomerInfoForm'
import { CustomerInfoScriptProvider } from '../CustomerInfoScript'
import { formatFullAddress } from '../customer-info-helper'
import { get_init_section_info_address, get_init_section_info_customer, get_init_section_info_identifier, get_init_section_other_info } from '../customer-info-init'
import { CUSTOMER_INFO_SCRIPT } from '../customer-info-script'
import dayjs from 'dayjs'

const ModalEditCustomerDraft = ({ show, handleClose, detail, idCustomer }) => {
    const { formatMessage } = useIntl()

    const handleSaveCustomer = (values, resetForm) => {
        const fullAddress = formatFullAddress(values);
        handleClose({
            ...detail,
            address: fullAddress,
            assigned_staff: values[CUSTOMER_INFO_SCRIPT.assigned_staff]?.value,
            birthday: values[CUSTOMER_INFO_SCRIPT.birthday] ? dayjs(values[CUSTOMER_INFO_SCRIPT.birthday]).format('YYYY-MM-DD') : null,
            district_code: values[CUSTOMER_INFO_SCRIPT.district_code]?.value,
            email: values[CUSTOMER_INFO_SCRIPT.email],
            global_fb_id: values[CUSTOMER_INFO_SCRIPT.global_fb_id],
            is_blacklist: values[CUSTOMER_INFO_SCRIPT.is_blacklist] ? 1 : 0,
            is_new: values[CUSTOMER_INFO_SCRIPT.is_new] ? 1 : 0,
            marital_status: values[CUSTOMER_INFO_SCRIPT.marital_status]?.value,
            name: values[CUSTOMER_INFO_SCRIPT.name],
            note: values[CUSTOMER_INFO_SCRIPT.note],
            personal_id_code: values[CUSTOMER_INFO_SCRIPT.personal_id_code],
            phone: values[CUSTOMER_INFO_SCRIPT.phone],
            province_code: values[CUSTOMER_INFO_SCRIPT.province_code]?.value,
            sex: values[CUSTOMER_INFO_SCRIPT.sex]?.value,
            status: values[CUSTOMER_INFO_SCRIPT.status] ? 10 : 0,
            crmTag: values[CUSTOMER_INFO_SCRIPT.tags]?.map(tag => ({ id: tag?.value, title: tag?.label })),
            tax_code: values[CUSTOMER_INFO_SCRIPT.tax_code],
            ward_code: values[CUSTOMER_INFO_SCRIPT.ward_code]?.value,
        })
    }

    return <Modal show={!!show} size="lg" centered className="overwriteModal">
        <Modal.Header className='justify-content-between'>
            <Modal.Title className='d-flex align-items-center'>
                {formatMessage({ defaultMessage: "Sửa thông tin khách hàng" })}
            </Modal.Title>
            <div className='d-flex align-items-center cursor-pointer' onClick={() => { handleClose() }}><CloseIcon /></div>
        </Modal.Header>
        <Modal.Body className='py-4'>
            <CustomerInfoScriptProvider>
                <CustomerInfoProvider>
                    <Container idCustomer={idCustomer} handleSaveCustomer={handleSaveCustomer} detail={detail} handleClose={handleClose} />
                </CustomerInfoProvider>
            </CustomerInfoScriptProvider>
        </Modal.Body>
    </Modal>
}

const Container = ({ idCustomer, handleSaveCustomer, detail, handleClose }) => {
    const { getProvince, getDistrict, getWard, tagsOption, onGetSubUser } = useCustomerInfoContext();

    const sectionInfoIdentifier = useMemo(() => {
        if (detail) return get_init_section_info_identifier(detail);
        return {};
    }, [detail]);

    const sectionInfoCustomer = useMemo(() => {
        if (detail) return get_init_section_info_customer(detail);
        return {};
    }, [detail]);

    const [sectionInfoAddress, setSectionInfoAddress] = useState({});
    useEffect(() => {
        const fetchAddress = async () => {
            if (!detail) return;
            try {
                const data = await get_init_section_info_address(
                    detail,
                    getProvince,
                    getDistrict,
                    getWard
                );
                setSectionInfoAddress(data);
            } catch (err) {
                console.error('Error fetching address info:', err);
                setSectionInfoAddress({});
            }
        };

        fetchAddress();
    }, [detail, getProvince, getDistrict, getWard]);

    const [sectionOtherInfo, setSectionOtherInfo] = useState({});
    useEffect(() => {
        (async () => {
            if (detail) {
                const _optionSubUsers = await onGetSubUser();
                setSectionOtherInfo(get_init_section_other_info(detail, _optionSubUsers, tagsOption));
                return;
            }
        })();
    }, [detail, tagsOption]);

    const mergedInitValues = useMemo(() => {
        return {
            ...sectionInfoIdentifier,
            ...sectionInfoAddress,
            ...sectionInfoCustomer,
            ...sectionOtherInfo,
        };
    }, [sectionInfoIdentifier, sectionInfoAddress, sectionInfoCustomer, sectionOtherInfo]);

    return <CustomerForm
        type="edit"
        idCustomer={idCustomer}
        initValues={mergedInitValues}
        onSaveCustomer={handleSaveCustomer}
        isLoading={false}
        onCancel={() => {
            handleClose();
        }}
    />

}

export default ModalEditCustomerDraft