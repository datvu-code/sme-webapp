import React, { Fragment, useState } from 'react';
import { useIntl } from 'react-intl';
import { Field, useFormikContext } from 'formik';
import {
    Card,
    CardBody,
    CardHeader,
    Input,
    InputVertical,
    TextArea,
} from '../../../../../_metronic/_partials/controls';

const SupplierFields = ({
    supplier,
    checkExistSupplier,
}) => {
    const { formatMessage } = useIntl();
    const { values, setFieldValue, setValues } = useFormikContext();

    return (
        <Fragment>
            <div>
                <Card>
                    <CardHeader>
                        <div style={{fontSize: 16, height: 'auto'}} className='d-flex align-items-center'>
                            <strong>{formatMessage({defaultMessage: 'Thông tin nhà cung cấp'})}</strong>
                        </div>
                    </CardHeader>
                    <CardBody>
                        {supplier?.typeAction == 'UPDATE_SUPPLIER' && <div
                            className={`my-2 ml-4`}
                            style={{ position: 'relative' }}
                        >
                            <strong className="text-left">
                                {formatMessage({ defaultMessage: 'ID:' })}
                            </strong>
                            <span className='ml-4'>{supplier?.id}</span>
                        </div>}
                        <div
                            className={`my-2 row ml-4`}
                            style={{ position: 'relative' }}
                        >
                            <div className='col-6'>
                                <p>
                                    {formatMessage({ defaultMessage: 'Tên nhà cung cấp' })}
                                    <span className="text-primary">*</span>
                                </p>
                                <div>
                                    <Field
                                        name={`nameSupplier`}
                                        component={InputVertical}
                                        value={values['nameSupplier']}
                                        placeholder={formatMessage({
                                            defaultMessage: 'Nhập tên nhà cung cấp',
                                        })}
                                        label={''}
                                        required={false}
                                        customFeedbackLabel={' '}
                                        cols={['col-0', 'col-12']}
                                        countChar
                                        rows={2}
                                        minChar={'10'}
                                        maxChar={'160'}
                                    />
                                </div>
                            </div>
                            <div className="col-6">
                                <p>
                                    <span>{formatMessage({ defaultMessage: 'Mã nhà cung cấp' })}</span>
                                    <span className="text-primary ml-2">*</span>
                                </p>
                                <div>
                                    <Field
                                        name={`codeSupplier`}
                                        component={InputVertical}
                                        value={values['codeSupplier']}
                                        placeholder={formatMessage({
                                            defaultMessage: 'Nhập mã nhà cung cấp',
                                        })}
                                        onBlurChange={async () => {
                                            const checkExisWh = await checkExistSupplier(
                                                values['codeSupplier']
                                            );
                                            if (checkExisWh) {
                                                setFieldValue(
                                                    'isNameExist',
                                                    values['codeSupplier']
                                                );
                                                setFieldValue(
                                                    'nameExist',
                                                    values['codeSupplier']
                                                );
                                            } else {
                                                setFieldValue('isNameExist', false);
                                                setFieldValue('nameExist', '');
                                            }
                                        }}
                                        label={''}
                                        required={false}
                                        customFeedbackLabel={' '}
                                        cols={['col-0', 'col-12']}
                                        countChar
                                        rows={2}
                                        minChar={'10'}
                                        maxChar={'35'}
                                    />
                                </div>
                            </div>
                        </div>
                        
                        
                        <div className="mb-2 row ml-4">
                            <div className='col-6'>
                                <p>
                                    <span>{formatMessage({defaultMessage: 'Số điện thoại'})}</span>
                                    <span className="text-primary">*</span>
                                </p>
                                <div>
                                    <Field
                                        name={`phone_num`}
                                        value={values['phone_num']}
                                        component={Input}
                                        placeholder={formatMessage({
                                            defaultMessage: 'Nhập số điện thoại',
                                        })}
                                        label={''}
                                        required
                                        customFeedbackLabel={' '}
                                        cols={['col-0', 'col-12']}
                                    />
                                </div>
                            </div>
                            <div className="col-6">
                                <p>
                                    <span>{formatMessage({ defaultMessage: 'Địa chỉ' })}</span>
                                    {/* <span className="text-primary">*</span> */}
                                </p>
                                <div>
                                    <Field
                                        name={`address`}
                                        value={values['address']}
                                        component={TextArea}
                                        placeholder={formatMessage({
                                            defaultMessage: 'Nhập địa chỉ',
                                        })}
                                        label={''}
                                        required={false}
                                        customFeedbackLabel={' '}
                                        cols={['col-0', 'col-12']}
                                        countChar
                                        rows={4}
                                        minChar={'10'}
                                        maxChar={'225'}
                                    />
                                </div>
                            </div>
                        </div>               
                    </CardBody>
                </Card>
            </div>
        </Fragment>
    );
};

export default SupplierFields;
