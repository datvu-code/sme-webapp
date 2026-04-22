import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { useIntl } from 'react-intl';
import { useMutation } from '@apollo/client';
import { useToasts } from 'react-toast-notifications';
import { useHistory } from 'react-router-dom';

import CustomerForm from '../CustomerInfoForm';
import {
    get_init_section_info_address,
    get_init_section_info_customer,
    get_init_section_info_identifier,
    get_init_section_other_info,
} from '../customer-info-init';
import { useCustomerInfoContext } from '../CustomerInfoContext';
import { formatFullAddress, hasAddressChanged, mapTagsToIdTitle, trimString } from '../customer-info-helper';
import mutate_crmSaveCustomerUnified from '../../../../../graphql/mutate_crmSaveCustomerUnified';
import dayjs from 'dayjs';

const InnerEditCustomer = ({ detail, idCustomer }) => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const history = useHistory();

    const {
        getProvince,
        getDistrict,
        getWard,
        onGetSubUser,
        tagsOption,
    } = useCustomerInfoContext();

    const [sectionInfoAddress, setSectionInfoAddress] = useState({});

    const [crmSaveCustomerUnified, { loading }] = useMutation(mutate_crmSaveCustomerUnified, {
        awaitRefetchQueries: true,
        refetchQueries: ['crmGetCustomersUnified', 'crmFindCustomerUnified'],
    });

    const sectionInfoIdentifier = useMemo(() => {
        if (detail) return get_init_section_info_identifier(detail);
        return {};
    }, [detail]);

    const sectionInfoCustomer = useMemo(() => {
        if (detail) return get_init_section_info_customer(detail);
        return {};
    }, [detail]);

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

    useEffect(() => {
        if (sectionInfoAddress && Object.keys(sectionInfoAddress).length > 0) {
            setSectionInfoAddress(sectionInfoAddress);
        }
    }, [sectionInfoAddress]);

    const handleSaveCustomer = useCallback(
        async (values, resetForm) => {
            try {
                const isAddressChanged = hasAddressChanged(values, sectionInfoAddress);

                const variables = {
                    id: idCustomer,
                    assigned_staff: values?.assigned_staff?.value || null,
                    birthday: values?.birthday ? dayjs(values?.birthday).format('YYYY-MM-DD') : null,
                    email: values?.email || null,
                    global_fb_id: values?.global_fb_id || null,
                    is_blacklist: values?.is_blacklist ? 1 : 0,
                    marital_status: values?.marital_status?.value || null,
                    name: trimString(values?.name),
                    note: values?.note || null,
                    personal_id_code: values?.personal_id_code || null,
                    phone: values?.phone || null,
                    sex: values?.sex?.value || null,
                    status: values?.status ? 10 : 0,
                    tag: mapTagsToIdTitle(values?.tags) || [],
                    tax_code: values?.tax_code || null,
                };

                if (isAddressChanged) {
                    Object.assign(variables, {
                        address: formatFullAddress(values),
                        is_new: values?.is_new || 0,
                        province_code: values?.province_code?.value || null,
                        district_code: values?.district_code?.value || null,
                        ward_code: values?.ward_code?.value || null,
                    });
                }

                console.log('variables', variables.birthday, 'dddddddđ');
                const { data, errors } = await crmSaveCustomerUnified({ variables });

                if (errors?.length) {
                    const msg = errors?.[0]?.extensions?.debugMessage || errors?.[0]?.message;
                    throw new Error(msg);
                }

                const result = data?.crmSaveCustomerUnified;
                if (!result?.success) {
                    throw new Error(result?.message || 'Cập nhật thất bại');
                }

                addToast(formatMessage({ defaultMessage: 'Cập nhật khách hàng thành công' }), {
                    appearance: 'success',
                });

                

                resetForm();
                history.push(`/customer-service/customer-info/${result?.customer?.id}`);
            } catch (err) {
                console.error(err);
                addToast(err.message || formatMessage({ defaultMessage: 'Đã có lỗi xảy ra' }), {
                    appearance: 'error',
                });
            }
        },
        [crmSaveCustomerUnified, idCustomer, addToast, formatMessage, history, sectionInfoAddress]
    );

    const mergedInitValues = useMemo(() => {
        return {
            ...sectionInfoIdentifier,
            ...sectionInfoAddress,
            ...sectionInfoCustomer,
            ...sectionOtherInfo,
        };
    }, [sectionInfoIdentifier, sectionInfoAddress, sectionInfoCustomer, sectionOtherInfo]);

    return (
        <CustomerForm
            type="edit"
            idCustomer={idCustomer}
            initValues={mergedInitValues}
            onSaveCustomer={handleSaveCustomer}
            isLoading={loading}
            onCancel={() => {
                history.push(`/customer-service/customer-info`);
            }}
        />
    );
};

export default InnerEditCustomer;
