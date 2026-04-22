import React, { useEffect, useMemo, useState } from 'react';
import { Formik } from 'formik';
import { useIntl } from 'react-intl';
import * as Yup from 'yup';
import { useToasts } from 'react-toast-notifications';
import client from '../../../../../apollo';
import { useHistory } from 'react-router-dom'
import query_sme_suppliers from '../../../../../graphql/query_sme_suppliers';
import SupplierFields from './SupplierFields';
import { useQuery } from '@apollo/client';
import query_sme_suppliers_by_pk from '../../../../../graphql/query_sme_suppliers_by_pk';
import LoadingDialog from '../../../FrameImage/LoadingDialog';

const SupplierMutateView = ({ mutate, supplier, setSupplier }) => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const history = useHistory();
    const [initialValues, setInitialValues] = useState({});
    const [schemaValidate, setSchemaValidate] = useState({});
    const {data: dataSupplier, loading: loadingDataSupplier} = useQuery(query_sme_suppliers_by_pk, {
        variables: {
            id: +supplier?.id
        },
        fetchPolicy: 'cache-and-network',
        skip: supplier?.typeAction == 'CREATE_SUPPLIER' || !supplier?.id
    })

    useEffect(() => {
        if (dataSupplier?.sme_suppliers_by_pk) {
            setSupplier({
                ...supplier,
                inforSupplier: {
                    ...dataSupplier?.sme_suppliers_by_pk
                }
            })
        }
    }, [dataSupplier])

    const checkExistSupplier = async (nameSupplier) => {
        let { data } = await client.query({
            query: query_sme_suppliers,
            fetchPolicy: 'network-only',
            variables: {
                where: {
                    code: { _eq: nameSupplier },
                },
            },
        });
        return !!data?.sme_suppliers_aggregate?.aggregate?.count;
    };

    useMemo(() => {
        let schema = [];

        schema['nameSupplier'] = Yup.string()
            .required('Vui lòng nhập tên nhà cung cấp.')
            .max(
                160,
                formatMessage({ defaultMessage: 'Tên nhà cung cấp tối đa 160 ký tự.' })
            )
            .test(
                'chua-ky-tu-space-o-dau-cuoi',
                formatMessage({
                    defaultMessage:
                        'Tên nhà cung cấp không được chứa dấu cách ở đầu và cuối',
                }),
                (value, context) => {
                    if (!!value) {
                        return value.length == value.trim().length;
                    }
                    return false;
                }
            )
            .test(
                'chua-ky-tu-2space',
                formatMessage({
                    defaultMessage:
                        'Tên nhà cung cấp không được chứa 2 dấu cách liên tiếp',
                }),
                (value, context) => {
                    if (!!value) {
                        return !/\s\s+/g.test(value);
                    }
                    return false;
                }
            )

        schema['codeSupplier'] = Yup.string()
            .required('Vui lòng nhập mã nhà cung cấp.')
            .max(
                35,
                formatMessage({ defaultMessage: 'Mã nhà cung cấp tối đa 35 ký tự.' })
            )
            .matches(
                /^[A-Za-z0-9!@#$%^&*(),.?":{}|<>~`_+-=]+$/,
                formatMessage({ defaultMessage: 'Mã nhà cung cấp không được chứa dấu cách và dấu tiếng Việt.' })
            )
            .when(`isNameExist`, {
                is: (values) => {
                    return !!values && values !== supplier?.inforSupplier?.code;
                },
                then: Yup.string().oneOf(
                    [`nameExist`],
                    formatMessage({ defaultMessage: 'Tên nhà cung cấp đã tồn tại' })
                ),
            });


        schema['phone_num'] = Yup.string()
            .nullable()
            .required('Vui lòng nhập số điện thoại')
            .max(
                15,
                formatMessage({ defaultMessage: 'Số điện thoại tối đa 15 số.' })
            ),
        schema['address'] = Yup.string()
            .max(
                225,
                formatMessage({ defaultMessage: 'Địa chỉ tối đa 225 ký tự.' })
            )
            .test(
                'chua-ky-tu-space-o-dau-cuoi',
                formatMessage({
                    defaultMessage:
                        'Địa chỉ không được chứa dấu cách ở đầu và cuối',
                }),
                (value, context) => {
                    if (value === undefined || value === '') {
                        return true;
                    }
                    return value.length == value.trim().length;
                }
            )
            .test(
                'chua-ky-tu-2space',
                formatMessage({
                    defaultMessage:
                        'Địa chỉ không được chứa 2 dấu cách liên tiếp',
                }),
                (value, context) => {
                    if (value === undefined || value === '') {
                        return true; // Allow empty or undefined values
                    }
                    return !/\s\s+/g.test(value);
                }
            );

        setSchemaValidate(schema);
    }, [supplier]);

    useMemo(() => {
        setInitialValues({
            ...initialValues,
            codeSupplier: supplier?.inforSupplier?.code || '',
            nameSupplier: supplier?.inforSupplier?.name || '',
            phone_num: supplier?.inforSupplier?.phone || '',
            address: supplier?.inforSupplier?.address || ''
        });
    }, [
        supplier,
    ]);
    return (
        <Formik
            enableReinitialize
            initialValues={initialValues}
            onSubmit={async (values) => {
                let { data } = await mutate({
                    variables:
                        supplier.typeAction == 'CREATE_SUPPLIER'
                            ? 
                            { 
                                address: values?.address,
                                code: values?.codeSupplier,
                                name: values?.nameSupplier,
                                phone: values?.phone_num
                            }
                            : {
                                address: values?.address,
                                code: values?.codeSupplier,
                                name: values?.nameSupplier,
                                phone: values?.phone_num,
                                id: +supplier?.id,
                                isDefault: supplier?.inforSupplier?.is_default
                            },
                });
                if (data?.updateSupplier) {
                    if (data?.updateSupplier?.success) {
                        addToast(
                            'Cập nhật nhà cung cấp thành công',
                            { appearance: 'success' }
                        );
                        history.push('/products/supplier')
                        return;
                    } else {
                        addToast(
                            data?.updateSupplier?.message ||
                            'Cập nhật nhà cung cấp không thành công',
                            { appearance: 'error' }
                        );
                        return;
                    }
                }

                if (data?.createSupplier?.success) {
                    addToast(
                        'Thêm nhà cung cấp thành công',
                        { appearance: 'success' }
                    );
                    history.push('/products/supplier')
                    return;
                } else {
                    addToast(
                        data?.createSupplier?.message ||
                        'Thêm kho thất bại',
                        { appearance: 'error' }
                    );
                }
            }}
            validationSchema={Yup.object().shape(schemaValidate)}
        >
            {({
                values,
                handleSubmit,
                isSubmitting,
                setFieldValue,
                errors,
            }) => {
                return (
                    <>
                        <LoadingDialog show={loadingDataSupplier} />
                        <SupplierFields
                            supplier={supplier}
                            checkExistSupplier={checkExistSupplier}
                        />
                        <div className="form-group text-right">
                            <button
                                onClick={() => {
                                    history.push('/products/supplier')
                                }}
                                type="button"
                                className="btn mr-3"
                                style={{
                                    width: 100,
                                    background: 'gray',
                                    color: '#fff',
                                }}
                            >
                                Hủy
                            </button>
                            <button
                                type="submit"
                                onClick={handleSubmit}
                                className="btn btn-primary btn-elevate mr-3"
                                style={{ width: 100 }}
                            >
                                {formatMessage({ defaultMessage: 'Lưu lại' })}
                            </button>
                        </div>
                    </>
                );
            }}
        </Formik>
    );
};

export default SupplierMutateView;
