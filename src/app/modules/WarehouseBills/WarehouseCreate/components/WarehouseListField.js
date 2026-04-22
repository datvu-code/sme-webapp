import React, { Fragment, useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import { Field, useFormikContext } from 'formik';
import { typesAction } from '../constant';
import {
    Card,
    CardBody,
    CardHeader,
    CardHeaderTitle,
    Input,
    InputVertical,
    Select,
    TextArea,
} from '../../../../../_metronic/_partials/controls';
import { RadioGroup } from '../../../../../_metronic/_partials/controls/forms/RadioGroup';
import { Switch } from '../../../../../_metronic/_partials/controls/forms/Switch';
import { TooltipWrapper } from '../../../Finance/payment-reconciliation/common/TooltipWrapper';
import { ReSelect } from '../../../../../_metronic/_partials/controls/forms/ReSelect';
import { ReSelectVertical } from '../../../../../_metronic/_partials/controls/forms/ReSelectVertical';
import query_crmGetWards from '../../../../../graphql/query_crmGetWards';
import { useQuery } from '@apollo/client';
import { Modal } from 'react-bootstrap';

const WarehouseListField = ({
    dialogWh,
    setDialogWh,
    provides,
    optionsDistrict,
    optionsProvince,
    optionsWarehouseProvider,
    checkExisWarehouse,
    setProvider,
    refetchProvider,
    setProviderWmsCode,
}) => {
    const { formatMessage } = useIntl();
    const { values, setFieldValue, setValues } = useFormikContext();
    const [showConfirmScan, setShowConfirmScan] = useState(null);

    const { data: dataWards } = useQuery(query_crmGetWards, {
        fetchPolicy: 'cache-and-network',
        variables: {
            district_code: values?.district?.value,
        },
        skip: !values?.district?.value,
        onCompleted: (data) => {
            if (dialogWh?.infoWh?.ward_code) {
                let foundWard = data?.crmGetWards?.find(
                    (item) => item?.code == dialogWh?.infoWh?.ward_code
                );
                let selectedWard = {
                    value: foundWard?.code,
                    label: foundWard?.name,
                };
                setFieldValue('ward', selectedWard);
                setDialogWh({
                    ...dialogWh,
                    infoWh: {
                        ...dialogWh?.infoWh,
                        ward_code: null,
                    },
                });
            }
        },
    });
    const optionProvider = useMemo(() => {
        switch (values['fulfillment_by']) {
            case '2':
                return provides?.filter(item => item?.system_code == 'vietful');
            case '3':
                return provides?.filter(item => item?.system_code == 'kiotviet');
            case '4':
                return provides?.filter(item => item?.system_code == 'upbase_agency');
            default:
                return []
        }
    }, [values['fulfillment_by'], provides])
    return (
        <Fragment>
            <Modal
                show={!!showConfirmScan}
                aria-labelledby="example-modal-sizes-title-sm"
                centered
                size="md"
                backdrop={true}
                onHide={() => setShowConfirmScan(false)}
            >
                <Modal.Body className="overlay overlay-block cursor-default">
                    <div className="text-center">
                        <div className="mb-6">
                            <p>
                                {showConfirmScan == 1
                                    ? formatMessage({
                                          defaultMessage:
                                              'Sau khi Quét xác nhận đóng gói, bạn cần nhấn "Sẵn sàng giao" để đơn hàng chuyển trạng thái "Chờ lấy hàng". Bạn có muốn tắt tính năng này không?',
                                      })
                                    : formatMessage({
                                          defaultMessage:
                                              'Sau khi Quét xác nhận đóng gói, hệ thống sẽ ghi nhận xuất kho thành công, đơn hàng chuyển trạng thái "Chờ lấy hàng". Bạn có muốn bật tính năng này không?',
                                      })}
                            </p>
                        </div>
                        <div className="form-group mb-0">
                            <button
                                id="kt_login_signin_submit"
                                className="btn btn-light btn-elevate mr-3"
                                style={{ width: 100 }}
                                onClick={(e) => {
                                    e.preventDefault();
                                    setShowConfirmScan(null);
                                }}
                            >
                                <span className="font-weight-boldest">
                                    {formatMessage({ defaultMessage: 'KHÔNG' })}
                                </span>
                            </button>
                            <button
                                className={`btn btn-primary font-weight-bold`}
                                onClick={async () => {
                                    setFieldValue(
                                        'scan_warehouse',
                                        showConfirmScan == 1 ? 2 : 1
                                    );
                                    setShowConfirmScan(null);
                                }}
                            >
                                <span className="font-weight-boldest">
                                    {showConfirmScan == 1
                                        ? formatMessage({
                                              defaultMessage: 'CÓ, TẮT',
                                          })
                                        : formatMessage({
                                              defaultMessage: 'CÓ, KÍCH HOẠT',
                                          })}
                                </span>
                            </button>
                        </div>
                    </div>
                </Modal.Body>
            </Modal>

            <div>
                <Card>
                    <CardHeader>
                        <div style={{fontSize: 16, height: 'auto'}} className='d-flex align-items-center'>
                            <strong>{formatMessage({defaultMessage: 'Thông tin cơ bản'})}</strong>
                        </div>
                    </CardHeader>
                    <CardBody>
                        {dialogWh?.typeAction == typesAction['UPDATE_WAREHOUSE'] && <div
                            className={`my-2 row ml-4`}
                            style={{ position: 'relative' }}
                        >
                            <strong className="col-1 text-left">
                                {formatMessage({ defaultMessage: 'ID:' })}
                            </strong>
                            <span className='ml-4'>{dialogWh?.infoWh?.id}</span>
                        </div>}
                        <div
                            className={`my-2 row ml-4`}
                            style={{ position: 'relative' }}
                        >
                            <strong className="col-1 text-left">
                                {formatMessage({ defaultMessage: 'Loại kho' })}
                                <span className="text-primary">*</span>
                            </strong>
                            <div className="col-6">
                                <Field
                                    name="fulfillment_by"
                                    className="mb-0"
                                    disabled={
                                        dialogWh.typeAction !==
                                        typesAction['CREATE_WAREHOUSE']
                                    }
                                    component={RadioGroup}
                                    required
                                    customFeedbackLabel={' '}
                                    options={[
                                        {
                                            value: 1,
                                            label: formatMessage({
                                                defaultMessage: 'Kho nhà bán',
                                            }),
                                        },
                                        {
                                            value: 2,
                                            label: formatMessage({
                                                defaultMessage: 'Kho dịch vụ',
                                            }),
                                        },
                                        {
                                            value: 3,
                                            label: formatMessage({
                                                defaultMessage: 'Kho đối tác',
                                            }),
                                        },
                                        {
                                            value: 4,
                                            label: formatMessage({
                                                defaultMessage: 'Kho Smart',
                                            }),
                                        }
                                    ]}
                                    onChangeState={() => {
                                        const mockValue = {...values,
                                            fulfillment_provider: null,
                                            fulfillment_provider_wms_code: null,
                                            nameWarehouse: '',
                                            codeWarehouse: '',
                                            address: ''
                                        }
                                        setValues(mockValue)
                                    }}
                                />
                            </div>
                        </div>
                        {[2, 3, 4].includes(Number(values['fulfillment_by'])) && (
                            <>
                                <div className="my-2 ml-4 row">
                                    <div className="col-6" style={{ display: 'flex', flexDirection: 'column' }}> 
                                        <div className="text-left">
                                            <strong>{formatMessage({defaultMessage: 'Chọn nhà cung cấp'})}</strong>
                                            <span className="text-primary">*</span>
                                        </div>
                                        <div>
                                            <Field
                                                name="fulfillment_provider"
                                                component={ReSelect}
                                                isDisabled={
                                                    dialogWh?.typeAction !==
                                                    'CREATE_WAREHOUSE'
                                                }
                                                placeholder={formatMessage({
                                                    defaultMessage:
                                                        'Chọn nhà cung cấp dịch vụ',
                                                })}
                                                options={optionProvider}
                                                className="w-100 custom-select-order mb-0"
                                                cols={['col-3', 'col-12']}
                                                isClear={false}
                                                onChanged={(value) => {
                                                    if (value) {
                                                        setProvider(value);
                                                        refetchProvider();
                                                    }
                                                }}
                                            />
                                        </div>
                                    </div>
                                    <div className="col-6" style={{ display: 'flex', flexDirection: 'column' }}>
                                        <div>
                                            <strong>{formatMessage({defaultMessage: 'Chọn kho'})}</strong>
                                            <span className="text-primary">*</span>
                                        </div>
                                        <div>
                                            <Field
                                                name="fulfillment_provider_wms_code"
                                                component={ReSelect}
                                                // Diable chỉnh sửa với loại kho Smart
                                                isDisabled={dialogWh?.typeAction !== 'CREATE_WAREHOUSE' && values?.fulfillment_by == 4}
                                                placeholder={formatMessage({
                                                    defaultMessage: 'Chọn kho',
                                                })}
                                                options={
                                                    optionsWarehouseProvider || []
                                                }
                                                className="w-100 custom-select-order mb-0"
                                                cols={['col-3', 'col-12']}
                                                isClear={false}
                                                onChanged={async (value) => {
                                                    if (!!value) {
                                                        setProviderWmsCode(value);
                                                        const checkExisWh = await checkExisWarehouse(
                                                            value?.name
                                                        );
                                                        if (checkExisWh) {
                                                            setFieldValue(
                                                                'isNameExist',
                                                                value?.name
                                                            );
                                                            setFieldValue(
                                                                'nameExist',
                                                                value?.name
                                                            );
                                                        } else {
                                                            setFieldValue(
                                                                'isNameExist',
                                                                false
                                                            );
                                                            setFieldValue(
                                                                'nameExist',
                                                                ''
                                                            );
                                                        }
                                                    }
                                                }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}

                        <div className="mb-2 row ml-4">
                            <div className='col-6 w-100' style={{ display: 'flex', flexDirection: 'column' }}>
                                <span>
                                    <strong>{formatMessage({ defaultMessage: 'Tên kho' })}</strong>
                                    <span className="text-primary ml-2">*</span>
                                </span>
                                <Field
                                    name={`nameWarehouse`}
                                    component={InputVertical}
                                    value={values['nameWarehouse']}
                                    placeholder={formatMessage({
                                        defaultMessage: 'Nhập tên kho',
                                    })}
                                    label={''}
                                    onBlurChange={async () => {
                                        const checkExisWh = await checkExisWarehouse(
                                            values['nameWarehouse']
                                        );
                                        if (checkExisWh) {
                                            setFieldValue(
                                                'isNameExist',
                                                values['nameWarehouse']
                                            );
                                            setFieldValue(
                                                'nameExist',
                                                values['nameWarehouse']
                                            );
                                        } else {
                                            setFieldValue('isNameExist', false);
                                            setFieldValue('nameExist', '');
                                        }
                                    }}
                                    required={false}
                                    customFeedbackLabel={' '}
                                    cols={['col-0', 'col-12']}
                                    countChar
                                    rows={2}
                                    minChar={'10'}
                                    maxChar={'120'}
                                />
                            </div>
                            <div className='col-6' style={{ display: 'flex', flexDirection: 'column' }}>
                                <span>
                                    <strong>{formatMessage({ defaultMessage: 'Mã kho' })}</strong>
                                    <span className="text-primary ml-2">*</span>
                                </span>
                                <Field
                                    name={`codeWarehouse`}
                                    component={InputVertical}
                                    value={values['codeWarehouse']}
                                    placeholder={formatMessage({
                                        defaultMessage: 'Nhập mã kho',
                                    })}
                                    label={''}
                                    required={false}
                                    customFeedbackLabel={' '}
                                    cols={['col-0', 'col-12']}
                                    countChar
                                    rows={2}
                                    minChar={'10'}
                                    maxChar={'120'}
                                />
                            </div>
                        </div>
                        <div className="mb-2 row ml-4">
                            <div className='col-6'>
                                <span>
                                    <strong>{formatMessage({defaultMessage: 'Nhân viên phụ trách'})}</strong>
                                    <span className="text-primary">*</span>
                                </span>
                                <div>
                                    <Field
                                        name={`staff_name`}
                                        value={values['staff_name']}
                                        component={Input}
                                        placeholder={formatMessage({
                                            defaultMessage:
                                                'Nhập tên nhân viên phụ trách',
                                        })}
                                        label={''}
                                        required={false}
                                        customFeedbackLabel={' '}
                                        cols={['col-0', 'col-12']}
                                        countChar
                                        minChar={'0'}
                                        maxChar={'100'}
                                    />
                                </div>
                            </div>
                            <div className='col-6'>
                                <span>
                                    <strong>{formatMessage({defaultMessage: 'Số điện thoại gửi hàng'})}</strong>
                                    <span className="text-primary">*</span>
                                </span>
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
                        </div>
                        <div className="mb-2 row ml-4">
                            <div className='col-4' style={{ display: 'flex', flexDirection: 'column' }}>
                                <span>
                                    <strong>{formatMessage({defaultMessage: 'Tỉnh/Thành phố'})}</strong>
                                    <span className="text-primary ml-2">*</span>
                                </span>
                                    <Field
                                        className="mb-0"
                                        name={`province`}
                                        component={ReSelectVertical}
                                        placeholder={formatMessage({
                                            defaultMessage: 'Chọn Tỉnh/ Thành phố',
                                        })}
                                        onChanged={(value) => {
                                            setFieldValue('district', '');
                                            setFieldValue('ward', '');
                                        }}
                                        label={''}
                                        required
                                        customFeedbackLabel={' '}
                                        options={optionsProvince}
                                        formatOptionLabel={(option, labelMeta) => {
                                            return (
                                                <div className="d-flex align-items-center">
                                                    <span>{option.label}</span>
                                                </div>
                                            );
                                        }}
                                    />
                            </div>
                            <div className='col-4' style={{ display: 'flex', flexDirection: 'column' }}>
                                <span>
                                    <strong>{formatMessage({defaultMessage: 'Quận/huyện'})}</strong>
                                    <span className="text-primary">*</span>
                                </span>
                                <Field
                                    className="mb-0"
                                    name={`district`}
                                    component={ReSelectVertical}
                                    placeholder={formatMessage({
                                        defaultMessage: 'Chọn Quận/huyện',
                                    })}
                                    onChanged={(district) => {
                                        setFieldValue('ward', '');
                                    }}
                                    label={''}
                                    required
                                    customFeedbackLabel={' '}
                                    options={
                                        optionsDistrict[values?.province?.value]
                                    }
                                    formatOptionLabel={(option, labelMeta) => {
                                        return (
                                            <div className="d-flex align-items-center">
                                                <span>{option.label}</span>
                                            </div>
                                        );
                                    }}
                                />
                            </div>
                            <div className='col-4' style={{ display: 'flex', flexDirection: 'column' }}>
                                <span>
                                    <strong>{formatMessage({ defaultMessage: 'Xã/Phường' })}</strong>
                                    <span className="text-primary">*</span>
                                </span>
                                <Field
                                    className="mb-0"
                                    name={`ward`}
                                    component={ReSelectVertical}
                                    placeholder={formatMessage({
                                        defaultMessage: 'Chọn Xã/Phường',
                                    })}
                                    label={''}
                                    required
                                    customFeedbackLabel={' '}
                                    options={dataWards?.crmGetWards?.map(
                                        (item) => {
                                            return {
                                                value: item?.code,
                                                label: item?.name,
                                            };
                                        }
                                    )}
                                    formatOptionLabel={(option, labelMeta) => {
                                        return (
                                            <div className="d-flex align-items-center">
                                                <span>{option.label}</span>
                                            </div>
                                        );
                                    }}
                                />
                            </div>
                        </div>
                        <div className="mb-2 row ml-4">
                            <div className="col-4" style={{display: 'flex', flexDirection: 'column'}}>
                                <span>
                                    <strong>{formatMessage({ defaultMessage: 'Địa chỉ' })}</strong>
                                    <span className="text-primary">*</span>
                                </span>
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
                                        maxChar={'255'}
                                    />
                                </div>
                            </div>
                            <div className='col-4' style={{display:'flex', flexDirection: 'column'}}>
                                <strong>
                                    {formatMessage({ defaultMessage: 'Vĩ độ' })}
                                </strong>
                                <div>
                                    <Field
                                        name={`latitude`}
                                        value={values['latitude']}
                                        component={InputVertical}
                                        placeholder={formatMessage({
                                            defaultMessage: 'Nhập vĩ độ',
                                        })}
                                        type={'number'}
                                        allowNegative={true}
                                        decimalScale={10}
                                        label={''}
                                        required={false}
                                        customFeedbackLabel={' '}
                                        cols={['col-0', 'col-12']}
                                        rows={4}
                                    />
                                </div>
                            </div>
                            <div className='col-4' style={{ display:'flex', flexDirection:'column'}}>
                                <strong>
                                    {formatMessage({ defaultMessage: 'Kinh độ' })}
                                </strong>
                                <div>
                                    <Field
                                        name={`longtitude`}
                                        value={values['longtitude']}
                                        component={InputVertical}
                                        placeholder={formatMessage({
                                            defaultMessage: 'Nhập kinh độ',
                                        })}
                                        type={'number'}
                                        allowNegative={true}
                                        decimalScale={10}
                                        label={''}
                                        required={false}
                                        customFeedbackLabel={' '}
                                        cols={['col-0', 'col-12']}
                                        rows={4}
                                    />
                                </div>
                            </div>
                        </div>
               
                    </CardBody>
                </Card>
                {![2, 4].includes(Number(values['fulfillment_by'])) && <Card>
                    <CardHeader>
                        <div style={{fontSize: 16, height: 'auto'}} className='d-flex align-items-center'>
                            <strong>{formatMessage({defaultMessage: 'Cấu hình'})}</strong>
                        </div>
                    </CardHeader>
                    <CardBody>
                        <div className="mb-2 row ml-4">
                            {dialogWh.typeAction ==
                                typesAction['CREATE_WAREHOUSE'] &&
                                ![2, 4].includes(Number(values['fulfillment_by'])) && (
                                    <div className='col-3 d-flex align-items-center'>
                                        <span>
                                            <strong>{formatMessage({defaultMessage: 'Tồn âm'})}</strong>
                                            <TooltipWrapper
                                                note={formatMessage({
                                                    defaultMessage:
                                                        'Khi hàng hoá tạm thời không còn trong kho, đơn hàng vẫn sẽ được tiếp tục xử lý.',
                                                })}
                                            >
                                                <i className="fas fa-info-circle fs-14 ml-2"></i>
                                            </TooltipWrapper>
                                        </span>
                                        <div>
                                            <Field
                                                name={`isPreallocate`}
                                                value={values['isPreallocate']}
                                                component={Switch}
                                            />
                                        </div>
                                    </div>
                                )}
                                {![2, 4].includes(Number(values['fulfillment_by'])) && (
                                    <div className="col-4  d-flex align-items-center">
                                        <span>
                                            <strong>{formatMessage({defaultMessage: 'Quét sản phẩm đóng gói'})}</strong>
                                        </span>
                                        <div className="d-flex">
                                            <span
                                                className="switch"
                                                style={{ transform: 'scale(0.8)' }}
                                            >
                                                <label>
                                                    <input
                                                        type={'checkbox'}
                                                        style={{
                                                            background: '#F7F7FA',
                                                            border: 'none',
                                                        }}
                                                        onChange={() =>
                                                            setFieldValue(
                                                                'fulfillment_scan_pack_mode',
                                                                values[
                                                                    `fulfillment_scan_pack_mode`
                                                                ] == 1
                                                                    ? 2
                                                                    : 1
                                                            )
                                                        }
                                                        checked={
                                                            values[
                                                                `fulfillment_scan_pack_mode`
                                                            ] == 1
                                                        }
                                                    />
                                                    <span></span>
                                                </label>
                                            </span>
                                        </div>
                                    </div>
                                )}
                                {![2, 4].includes(Number(values['fulfillment_by'])) && (
                                    <div className="col-3 d-flex align-items-center">
                                        <span>
                                            <strong>{formatMessage({ defaultMessage: 'Quét xuất kho' })}</strong>
                                            <TooltipWrapper
                                                note={formatMessage({
                                                    defaultMessage: `Sau khi Quét xác nhận đóng gói, hệ thống sẽ ghi nhận xuất kho thành công, đơn hàng chuyển trạng thái "Chờ lấy hàng".`,
                                                })}
                                            >
                                                <i className="fas fa-info-circle fs-14 ml-2"></i>
                                            </TooltipWrapper>
                                        </span>
                                        <div className="d-flex">
                                            <span
                                                className="switch"
                                                style={{ transform: 'scale(0.8)' }}
                                            >
                                                <label>
                                                    <input
                                                        type={'checkbox'}
                                                        style={{
                                                            background: '#F7F7FA',
                                                            border: 'none',
                                                        }}
                                                        onChange={() =>
                                                            setShowConfirmScan(
                                                                values[`scan_warehouse`]
                                                            )
                                                        }
                                                        checked={values[`scan_warehouse`] == 1}
                                                    />
                                                    <span></span>
                                                </label>
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        {![2, 4].includes(Number(values['fulfillment_by'])) && (
                                <div className="mb-2 row ml-4">
                                    <div className='col-6 d-flex' style={{flexDirection: 'column'}}>
                                        <strong>{formatMessage({defaultMessage: 'Tiền tố phiếu nhập'})}</strong>
                                        <div>
                                            <Field
                                                name={`inboundPrefix`}
                                                value={values['inboundPrefix']}
                                                component={Input}
                                                placeholder={formatMessage({
                                                    defaultMessage:
                                                        'Nhập tiền tố phiếu nhập',
                                                })}
                                                label={''}
                                                required={false}
                                                customFeedbackLabel={' '}
                                                cols={['col-0', 'col-12']}
                                                countChar
                                                rows={2}
                                                minChar={'0'}
                                                maxChar={'5'}
                                            />
                                        </div>
                                    </div>
                                    <div className='col-6 d-flex' style={{flexDirection: 'column'}}>
                                        <strong>
                                            {formatMessage({
                                                defaultMessage:
                                                    'Tiền tố phiếu xuất',
                                            })}
                                        </strong>
                                        <div>
                                            <Field
                                                name={`outboundPrefix`}
                                                value={values['outboundPrefix']}
                                                component={Input}
                                                placeholder={formatMessage({
                                                    defaultMessage:
                                                        'Nhập tiền tố phiếu xuất',
                                                })}
                                                label={''}
                                                required={false}
                                                customFeedbackLabel={' '}
                                                cols={['col-0', 'col-12']}
                                                countChar
                                                rows={2}
                                                minChar={'0'}
                                                maxChar={'5'}
                                            />
                                        </div>
                                    </div>
                                </div>
                        )}
                        
                        {![2, 4].includes(Number(values['fulfillment_by'])) && (
                            <Fragment>
                                <div className="ml-4 mb-4 row">
                                    <div className="col-12">
                                        <strong>
                                            {formatMessage({
                                                defaultMessage:
                                                    'Thiết lập số kiện hàng tối đa trong phiếu nhặt hàng',
                                            })}
                                        </strong>
                                    </div>
                                </div>
                                <div className="mb-2 row ml-4">
                                    <div className='col-4 d-flex' style={{flexDirection: 'column'}}>
                                        <strong>
                                            {formatMessage({
                                                defaultMessage: 'Một sản phẩm',
                                            })}
                                        </strong>
                                        <div>
                                            <Field
                                                name={'max_sio'}
                                                component={InputVertical}
                                                type="number"
                                                placeholder={formatMessage({
                                                    defaultMessage: 'Nhập GT ',
                                                })}
                                                addOnRight={''}
                                                required
                                                customFeedbackLabel={' '}
                                            />
                                        </div>
                                    </div>
                                    <div className='col-4 d-flex' style={{flexDirection: 'column'}}>
                                        <strong>
                                            {formatMessage({
                                                defaultMessage:
                                                    'Nhiều sản phẩm',
                                            })}
                                        </strong>
                                        <div>
                                            <Field
                                                name={'max_mio'}
                                                component={InputVertical}
                                                type="number"
                                                placeholder={formatMessage({
                                                    defaultMessage:
                                                        'Nhập GT',
                                                })}
                                                addOnRight={''}
                                                required
                                                customFeedbackLabel={' '}
                                            />
                                        </div>
                                    </div>
                                    <div className='col-4 d-flex' style={{flexDirection: 'column'}}>
                                        <strong>
                                            {formatMessage({
                                                defaultMessage:
                                                    'Đơn hỗn hợp',
                                            })}
                                        </strong>
                                        <div>
                                            <Field
                                                name={'max_mixio'}
                                                component={InputVertical}
                                                type="number"
                                                placeholder={formatMessage({
                                                    defaultMessage:
                                                        'Nhập GT',
                                                })}
                                                addOnRight={''}
                                                required
                                                customFeedbackLabel={' '}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </Fragment>
                        )}
                    </CardBody>
                </Card>}
            </div>
        </Fragment>
    );
};

export default WarehouseListField;
