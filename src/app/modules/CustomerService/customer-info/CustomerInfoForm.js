import React, { Fragment } from 'react';
import { useIntl } from 'react-intl';
import { Formik, useFormikContext } from 'formik';
import * as Yup from 'yup';
import { useToasts } from 'react-toast-notifications';
import { useHistory } from 'react-router-dom';

import SectionInfoIdentifier from './section-info-identifier';
import SectionInfoCustomer from './section-info-customer';
import SectionInfoAddress from './section-info-address';
import SectionOtherInfo from './section-info-other';

import LoadingDialog from '../../ProductsStore/product-new/LoadingDialog';
import { RouterPrompt } from '../../../../components/RouterPrompt';
import { validateAddressSection, validateTime } from './customer-info-helper';
import { useCustomerInfoContext } from './CustomerInfoContext';

const CustomerForm = ({
    initValues,
    onSaveCustomer,
    type = 'create',
    isLoading = false,
    onCancel
}) => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const { customerInfoSchema } = useCustomerInfoContext();

    const handleSubmitForm = async (
        values,
        validateForm,
        setFieldValue,
        resetForm,
        handleSubmit
    ) => {
        const errors = await validateForm();
        if (Object.keys(errors).length > 0) {
            handleSubmit();
            addToast(
                formatMessage({
                    defaultMessage: 'Vui lòng nhập đầy đủ các trường thông tin được khoanh đỏ',
                }),
                { appearance: 'error' }
            );
            return;
        }

        if (!validateAddressSection(values, addToast, values?.is_new)) return;

        if (!validateTime(values?.birthday, addToast)) return;

        setFieldValue('__changed__', false);

        if (onSaveCustomer) {
            onSaveCustomer(values, resetForm);
            // console.log(values)
        }
    };

    const isEdit = type !== 'create';
    const safeInitialValues = { __changed__: false, ...(initValues || {}) };

    return (
        <Formik
            initialValues={safeInitialValues}
            enableReinitialize={true}
            validationSchema={Yup.object().shape(customerInfoSchema)}
        >
            {({ values }) => (
                <Fragment>
                    <RouterPrompt
                        when={values['__changed__']}
                        title={
                            type === 'create'
                                ? formatMessage({
                                    defaultMessage:
                                        'Bạn đang tạo khách hàng. Mọi thông tin bạn tạo trước đó sẽ bị xoá nếu bạn thoát màn hình này. Bạn có chắc chắn muốn thoát?',
                                })
                                : formatMessage({
                                    defaultMessage:
                                        'Bạn đang cập nhật khách hàng. Mọi thông tin bạn chỉnh sửa trước đó sẽ bị xoá nếu bạn thoát màn hình này. Bạn có chắc chắn muốn thoát?',
                                })
                        }
                        cancelText={formatMessage({ defaultMessage: 'Không' })}
                        okText={formatMessage({ defaultMessage: 'Có, Thoát' })}
                        onOK={() => true}
                        onCancel={() => false}
                    />

                    {!isLoading && (
                        <div>
                            <div className="overlay overlay-block cursor-default">
                                <div className="row">
                                    <div className="col-8">
                                        <SectionInfoIdentifier />
                                        <SectionInfoCustomer />
                                        <SectionInfoAddress />
                                    </div>
                                    <div className="col-4">
                                        <SectionOtherInfo isEdit={isEdit} />
                                    </div>
                                </div>
                            </div>

                            <FooterAction
                                loading={isLoading}
                                onSave={handleSubmitForm}
                                onCancel={onCancel}
                            />
                        </div>
                    )}
                </Fragment>
            )}
        </Formik>
    );
};

const FooterAction = ({ loading, onSave, onCancel }) => {
    const { formatMessage } = useIntl();
    const { values, validateForm, setFieldValue, resetForm, handleSubmit } = useFormikContext();

    return (
        <div
            className="modal-footer form"
            style={{
                borderTop: '1px solid #dbdbdb',
                justifyContent: 'end',
                paddingTop: 10,
                paddingBottom: 10,
            }}
        >
            <LoadingDialog show={loading} />
            <div className="form-group">
                <button
                    type="button"
                    onClick={() => {
                        onCancel();
                    }}
                    className="btn btn-secondary mr-3"
                    style={{ width: 120 }}
                >
                    {formatMessage({ defaultMessage: 'Huỷ' })}
                </button>

                <button
                    type="submit"
                    className="btn btn-primary"
                    onClick={() =>
                        onSave(values, validateForm, setFieldValue, resetForm, handleSubmit)
                    }
                >
                    {formatMessage({
                        defaultMessage: 'Lưu khách hàng',
                    })}
                </button>
            </div>
        </div>
    );
};

export default CustomerForm;
