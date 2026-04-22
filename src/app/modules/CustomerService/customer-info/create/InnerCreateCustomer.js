import React, { useCallback, useState } from 'react';
import { useIntl } from 'react-intl';
import { useMutation } from '@apollo/client';
import { useToasts } from 'react-toast-notifications';
import { useHistory } from 'react-router-dom';

import CustomerForm from '../CustomerInfoForm';
import { formatFullAddress, mapTagsToIdTitle, trimString } from '../customer-info-helper';
import mutate_crmSaveCustomer from '../../../../../graphql/mutate_crmSaveCustomer';
import dayjs from 'dayjs';

const InnerCreateCustomer = () => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const history = useHistory();

    const [crmSaveCustomer, { loading }] = useMutation(mutate_crmSaveCustomer, {
        awaitRefetchQueries: true,
        refetchQueries: ['crmGetCustomers'],
    });

    const handleSaveCustomer = useCallback(
        async (values, resetForm) => {
            try {
                const variables = {
                    address: formatFullAddress(values),
                    assigned_staff: values?.assigned_staff?.value || null,
                    birthday: values?.birthday ? dayjs(values?.birthday).format('YYYY-MM-DD') : null,
                    district_code: values?.district_code?.value || null,
                    email: values?.email || null,
                    global_fb_id: values?.global_fb_id || null,
                    is_blacklist: values?.is_blacklist ? 1 : 0,
                    is_new: values?.is_new || 0,
                    is_validate: 1,
                    marital_status: values?.marital_status?.value || null,
                    name: trimString(values?.name),
                    note: values?.note || null,
                    personal_id_code: values?.personal_id_code || null,
                    phone: values?.phone || null,
                    province_code: values?.province_code?.value || null,
                    ref_customer_id: values?.ref_customer_id || null,
                    seller_username: values?.seller_username || null,
                    sex: values?.sex?.value || null,
                    status: values?.status ? 10 : 0,
                    tag: mapTagsToIdTitle(values?.tags) || [],
                    tax_code: values?.tax_code || null,
                    ward_code: values?.ward_code?.value || null,
                    connector_channel_code: values?.connector_channel_code?.value || null,
                    list_store_id: values?.list_store_id?.value
                        ? [Number(values?.list_store_id?.value)]
                        : [],
                };

                console.log(variables.birthday, 'scscwscws')

                const { data, errors } = await crmSaveCustomer({ variables });

                if (errors?.length) {
                    const msg = errors?.[0]?.extensions?.debugMessage || errors?.[0]?.message;
                    throw new Error(msg);
                }

                const result = data?.crmSaveCustomer;
                if (!result?.success) {
                    throw new Error(result?.message || 'Tạo khách hàng thất bại');
                }

                addToast(formatMessage({ defaultMessage: 'Thêm khách hàng thành công' }), {
                    appearance: 'success',
                });

                resetForm();
                history.push(`/customer-service/customer-info/${result?.customer_unified?.id}`);
            } catch (err) {
                console.error(err);
                addToast(err.message || formatMessage({ defaultMessage: 'Đã có lỗi xảy ra' }), {
                    appearance: 'error',
                });
            }
        },
        [crmSaveCustomer, addToast, formatMessage, history]
    );

    const initValues = {
        is_new: 0,
        status: 1,
    };

    return (
        <CustomerForm
            initValues={initValues}
            type="create"
            onSaveCustomer={handleSaveCustomer}
            isLoading={loading}
            onCancel={() => {
                history.push(`/customer-service/customer-info`);
            }}
        />
    );
};

export default InnerCreateCustomer;
