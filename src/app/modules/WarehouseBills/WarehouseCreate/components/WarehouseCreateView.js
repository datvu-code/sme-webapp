import React, { useMemo, useState } from 'react';
import { Formik } from 'formik';
import { useIntl } from 'react-intl';
import * as Yup from 'yup';
import { useToasts } from 'react-toast-notifications';
import { preallocateStatus, typesAction } from '../constant';
import client from '../../../../../apollo';
import query_prvListProvider from '../../../../../graphql/query_prvListProvider';
import { useQuery } from '@apollo/client';
import query_userGetListWarehouseFullfillment from '../../../../../graphql/query_userGetListWarehouseFullfillment';
import query_crmGetProvince from '../../../../../graphql/query_crmGetProvince';
import query_crmGetDistrict from '../../../../../graphql/query_crmGetDistrict';
import { find, groupBy } from 'lodash';
import WarehouseListField from './WarehouseListField';
import AuthorizationWrapper from '../../../../../components/AuthorizationWrapper';
import { useHistory } from 'react-router-dom'
import query_sme_brands from '../../../../../graphql/query_sme_brands';
import query_smeWarehouse from '../../../../../graphql/query_smeWarehouse';

const WarehouseCreateView = ({ mutate, dialogWh, onHide, setDialogWh }) => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const history = useHistory();
    const [initialValues, setInitialValues] = useState({});
    const [provider, setProvider] = useState({
        value: dialogWh?.infoWh?.fulfillment_provider_connected_id,
    });
    const [schemaValidate, setSchemaValidate] = useState({});
    const [fulFillmentBy, setFulfillmentBy] = useState(1);
    const [providerWmsCode, setProviderWmsCode] = useState({
        value: dialogWh?.infoWh?.fulfillment_provider_wms_code,
    });
    const MAX_NAME_WAREHOUSE = 120;
    const MIN_NAME_WAREHOUSE = 10;
    const MIN_ADDRESS = 10;
    const MAX_ADDRESS = 255;
    const CATEGORY_FULLFILMENT = 1;

    const { data: providerList } = useQuery(query_prvListProvider, {
        fetchPolicy: 'cache-and-network',
        variables: {
            connected: 1,
            list_category: [CATEGORY_FULLFILMENT],
        },
    });

    const { data: dataBrand } = useQuery(query_sme_brands, {
        fetchPolicy: 'cache-and-network',
    });

    const { data: dataWarehouse, refetch: refetchProvider } = useQuery(
        query_userGetListWarehouseFullfillment,
        {
            fetchPolicy: 'cache-and-network',
            variables: {
                connectedProviderId: provider?.value,
                fulfillmentBy: 'partner'
            },
            skip:
                !provider?.value && dialogWh?.typeAction == 'CREATE_WAREHOUSE',
        }
    );

    const { data: dataCrmGetProvince } = useQuery(query_crmGetProvince, {
        fetchPolicy: 'cache-and-network',
    });

    const { data: dataCrmGetDistrict } = useQuery(query_crmGetDistrict, {
        fetchPolicy: 'cache-and-network',
    });

    const optionsProvince = useMemo(() => {
        return dataCrmGetProvince?.crmGetProvince?.map((province) => ({
            value: province?.code,
            label: province?.name,
        }));
    }, [dataCrmGetProvince]);

    const optionsDistrict = useMemo(() => {
        const opsParse = dataCrmGetDistrict?.crmGetDistrict?.map(
            (district) => ({
                value: district?.code,
                label: district?.full_name,
                province_code: district?.province_code,
            })
        );

        return groupBy(opsParse, 'province_code');
    }, [dataCrmGetDistrict]);

    const optionsWarehouseProvider = useMemo(() => {
        return dataWarehouse?.userGetListWarehouseFullfillment?.data?.map(
            (wh) => ({ value: wh?.code, label: wh?.name, ...wh })
        );
    }, [dataWarehouse]);

    const warehouseProvider = useMemo(() => {
        return optionsWarehouseProvider?.find(
            (wh) =>
                wh?.code == (providerWmsCode?.value || dialogWh?.infoWh?.code)
        );
    }, [optionsWarehouseProvider, providerWmsCode, dialogWh?.infoWh?.code]);

    const provides = useMemo(() => {
        return providerList?.prvListProvider?.data?.flatMap((provider) =>{
            return provider?.providerConnected?.map((connected) => {
                const brand = dataBrand?.sme_brands?.length ? dataBrand?.sme_brands?.find(brand => brand?.id == connected?.sme_brand_id) : {}
                const label = brand?.id
                    ? `${brand?.name} - ${provider?.name}`
                    : provider?.name;
    
                return {
                    id: provider?.id,
                    label: label,
                    value: connected?.id,
                    system_code: provider?.system_code
                };
            }) || []
        }
        );
    }, [providerList, dataBrand]);

    const checkExisWarehouse = async (nameWarehouse) => {
        let { data } = await client.query({
            query: query_smeWarehouse,
            fetchPolicy: 'network-only',
            variables: {
                where: {
                    name: { _eq: nameWarehouse },
                    status: { _eq: 10 },
                },
            },
        });
        return !!data?.smeWarehouse?.meta?.total;
    };

    useMemo(() => {
        let schema = [];

        schema['nameWarehouse'] = Yup.string()
            .required('Vui lòng nhập tên kho.')
            .max(
                MAX_NAME_WAREHOUSE,
                formatMessage({ defaultMessage: 'Tên kho tối đa 120 ký tự.' })
            )
            .min(
                MIN_NAME_WAREHOUSE,
                formatMessage({ defaultMessage: 'Tên kho tối thiểu 10 ký tự.' })
            )
            .test(
                'chua-ky-tu-space-o-dau-cuoi',
                formatMessage({
                    defaultMessage:
                        'Tên kho không được chứa dấu cách ở đầu và cuối',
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
                        'Tên kho không được chứa 2 dấu cách liên tiếp',
                }),
                (value, context) => {
                    if (!!value) {
                        return !/\s\s+/g.test(value);
                    }
                    return false;
                }
            )
            .when(`isNameExist`, {
                is: (values) => {
                    return !!values && values !== dialogWh?.infoWh?.name;
                },
                then: Yup.string().oneOf(
                    [`nameExist`],
                    formatMessage({ defaultMessage: 'Tên kho đã tồn tại' })
                ),
            });

        schema['staff_name'] = Yup.string()
            .nullable()
            .required('Vui lòng nhập tên nhân viên phụ trách')
            .max(
                100,
                formatMessage({
                    defaultMessage: 'Tên nhân viên phụ trách tối đa 100 ký tự.',
                })
            )
            .min(
                5,
                formatMessage({
                    defaultMessage:
                        'Tên nhân viên phụ trách tối thiểu 5 ký tự.',
                })
            )
            .test(
                'chua-ky-tu-space-o-dau-cuoi',
                formatMessage({
                    defaultMessage:
                        'Tên nhân viên không được chứa dấu cách ở đầu và cuối',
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
                        'Tên nhân viên phụ trách không được chứa 2 dấu cách liên tiếp',
                }),
                (value, context) => {
                    if (!!value) {
                        return !/\s\s+/g.test(value);
                    }
                    return false;
                }
            );

        schema['province'] = Yup.string().required(
            'Vui lòng chọn Tỉnh/Thành phố'
        );

        schema['district'] = Yup.string().required('Vui lòng chọn Quận/Huyện');

        schema['ward'] = Yup.string().required('Vui lòng chọn Xã Phường');

        schema['phone_num'] = Yup.string()
            .nullable()
            .required('Vui lòng nhập số điện thoại')
            .max(
                15,
                formatMessage({ defaultMessage: 'Số điện thoại tối đa 15 số.' })
            );
        schema['codeWarehouse'] = Yup.string()
            .required('Vui lòng nhập mã kho.')
            .max(
                MAX_NAME_WAREHOUSE,
                formatMessage({ defaultMessage: 'Mã kho tối đa 120 ký tự.' })
            );

        schema['address'] = Yup.string()
            .required('Vui lòng nhập địa chỉ.')
            .max(
                MAX_ADDRESS,
                formatMessage({ defaultMessage: 'Địa chỉ tối đa 255 ký tự.' })
            )
            .min(
                MIN_ADDRESS,
                formatMessage({ defaultMessage: 'Địa chỉ tối thiểu 10 ký tự.' })
            );

        schema['inboundPrefix'] = Yup.string()
            .notRequired()
            .max(
                5,
                formatMessage({
                    defaultMessage: 'Tiền tố phiếu nhập tối đa 5 ký tự.',
                })
            );

        schema['outboundPrefix'] = Yup.string()
            .notRequired()
            .max(
                5,
                formatMessage({
                    defaultMessage: 'Tiền tố phiếu xuất tối đa 5 ký tự.',
                })
            );

        if (fulFillmentBy == 2) {
            schema['fulfillment_provider'] = Yup.string()
                .required('Vui lòng chọn nhà cung cấp.')
                .nullable();
            schema['fulfillment_provider_wms_code'] = Yup.string()
                .required('Vui lòng chọn kho.')
                .nullable();
        }
        schema[`longtitude`] = Yup.number()
            .nullable()
            .min(
                -180,
                formatMessage({
                    defaultMessage: 'Kinh độ tối thiểu là -180 độ.',
                })
            )
            .max(
                180,
                formatMessage({ defaultMessage: 'Kinh độ tối đa là 180 độ.' })
            );
        schema[`latitude`] = Yup.number()
            .nullable()
            .min(
                -90,
                formatMessage({ defaultMessage: 'Vĩ độ tối thiểu là -90 độ.' })
            )
            .max(
                90,
                formatMessage({ defaultMessage: 'Vĩ độ tối đa là 90 độ.' })
            );

        if (fulFillmentBy == 1) {
            schema[`max_mio`] = Yup.number()
                .nullable()
                .min(
                    2,
                    formatMessage(
                        {
                            defaultMessage:
                                'Số đơn tối đa trong một danh sách xử lý phải lớn hơn 1 và nhỏ hơn hoặc bằng 500',
                        },
                        { min: 2, max: 500 }
                    )
                )
                .max(
                    500,
                    formatMessage(
                        {
                            defaultMessage:
                                'Số đơn tối đa trong một danh sách xử lý phải lớn hơn 1 và nhỏ hơn hoặc bằng 500',
                        },
                        { min: 2, max: 500 }
                    )
                );
            schema[`max_sio`] = Yup.number()
                .nullable()
                .min(
                    2,
                    formatMessage(
                        {
                            defaultMessage:
                                'Số đơn tối đa trong một danh sách xử lý phải lớn hơn 1 và nhỏ hơn hoặc bằng 500',
                        },
                        { min: 2, max: 500 }
                    )
                )
                .max(
                    500,
                    formatMessage(
                        {
                            defaultMessage:
                                'Số đơn tối đa trong một danh sách xử lý phải lớn hơn 1 và nhỏ hơn hoặc bằng 500',
                        },
                        { min: 2, max: 500 }
                    )
                );
            schema[`max_mixio`] = Yup.number()
                .nullable()
                .min(
                    2,
                    formatMessage(
                        {
                            defaultMessage:
                                'Số đơn tối đa trong một danh sách xử lý phải lớn hơn 1 và nhỏ hơn hoặc bằng 500',
                        },
                        { min: 2, max: 500 }
                    )
                )
                .max(
                    500,
                    formatMessage(
                        {
                            defaultMessage:
                                'Số đơn tối đa trong một danh sách xử lý phải lớn hơn 1 và nhỏ hơn hoặc bằng 500',
                        },
                        { min: 2, max: 500 }
                    )
                );
        }

        setSchemaValidate(schema);
    }, [fulFillmentBy, dialogWh?.infoWh?.name, dialogWh?.typeAction]);

    const detailWarehouse = useMemo(() => {
        const update = dialogWh.typeAction !== typesAction['CREATE_WAREHOUSE'];
        const create = dialogWh.typeAction == typesAction['CREATE_WAREHOUSE'];
        if (
            create ||
            (update &&
                providerWmsCode?.value !==
                dialogWh?.infoWh?.fulfillment_provider_wms_code)
        ) {
            return {
                nameWarehouse: warehouseProvider?.name,
                address: warehouseProvider?.fullAddress,
                codeWarehouse: warehouseProvider?.code ? `${warehouseProvider?.code}` : '',
            };
        }
        if (update) {
            return {
                nameWarehouse: dialogWh?.infoWh?.name || '',
                address: dialogWh?.infoWh?.address || '',
                codeWarehouse: dialogWh?.infoWh?.code || '',
            };
        }
    }, [dialogWh, providerWmsCode, warehouseProvider]);

    useMemo(() => {
        setInitialValues({
            ...initialValues,
            scan_warehouse: dialogWh?.infoWh?.fulfillment_scan_export_mode || 2,
            fulfillment_by: dialogWh?.infoWh?.fulfillment_by || fulFillmentBy,
            fulfillment_scan_pack_mode:
                dialogWh?.infoWh?.fulfillment_scan_pack_mode || 1,
            fulfillment_provider:
                provides?.find((prv) => prv?.value == provider?.value) || null,
            fulfillment_provider_wms_code: warehouseProvider || null,
            ...detailWarehouse,
            isPreallocate: false,
            warehouseExist: false,
            max_mio: dialogWh?.infoWh?.max_mio || null,
            max_sio: dialogWh?.infoWh?.max_sio || null,
            max_mixio: dialogWh?.infoWh?.max_mixio || null,
            inboundPrefix: dialogWh?.infoWh?.inbound_prefix || '',
            outboundPrefix: dialogWh?.infoWh?.outbound_prefix || '',
            staff_name: dialogWh?.infoWh?.contact_name,
            phone_num: dialogWh?.infoWh?.contact_phone,
            district: optionsDistrict[dialogWh?.infoWh?.province_code]?.find(
                (item) => item?.value == dialogWh?.infoWh?.district_code
            ),
            province: optionsProvince?.find(
                (item) => item?.value == dialogWh?.infoWh?.province_code
            ),
            longtitude: dialogWh?.infoWh?.longtitude,
            latitude: dialogWh?.infoWh?.latitude,
            fulfillmentWarehouseId: providerWmsCode?.id || null,
            isLocationManage: providerWmsCode?.isLocationManage || false
        });
    }, [
        dialogWh,
        provides,
        warehouseProvider,
        detailWarehouse,
        optionsDistrict,
        optionsProvince,
        providerWmsCode
    ]);
    return (
        <Formik
            enableReinitialize
            initialValues={initialValues}
            onSubmit={async (values) => {
                console.log(values)
                const variablesFulfieldment = {
                    fulfillment_by: +values['fulfillment_by'],
                    fulfillment_provider_connected_id:
                        values['fulfillment_provider']?.value,
                    fulfillment_provider_wms_code: values[
                        'fulfillment_provider_wms_code'
                    ]?.value.toString(),
                    fulfillment_provider_wms_name:  values[
                        'fulfillment_provider_wms_code'
                    ]?.label || '',
                };
                const userCreateWarehouseInput = {
                    address: values['address'],
                    allow_preallocate: values['isPreallocate']
                        ? preallocateStatus['ALLOW_PREALLOCATE']
                        : preallocateStatus['NOT_ALLOW_PREALLOCATE'],
                    code: values['codeWarehouse'],
                    name: values['nameWarehouse'],
                    lng: values['longtitude'],
                    lat: values['latitude'],
                    inbound_prefix: values['inboundPrefix'],
                    outbound_prefix: values['outboundPrefix'],
                    contact_name: values['staff_name'],
                    contact_phone: values['phone_num'],
                    district_code: values['district']?.value,
                    province_code: values['province']?.value,
                    ward_code: values['ward']?.value,
                    ...(![2, 3].includes(Number(values['fulfillment_by']))
                        ? {
                            fulfillment_scan_export_mode:
                                values['scan_warehouse'],
                        }
                        : {}),
                    ...(![2, 3].includes(Number(values['fulfillment_by']))
                        ? {
                            fulfillment_scan_pack_mode:
                                values['fulfillment_scan_pack_mode'],
                        }
                        : {}),
                    ...([2,3,4].includes(Number(values['fulfillment_by']))
                        ? variablesFulfieldment
                        : {}),
                    ...(![2, 3].includes(Number(values['fulfillment_by']))
                        ? {
                            max_mio: values?.max_mio || 0,
                            max_sio: values?.max_sio || 0,
                            max_mixio: values?.max_mixio || 0,
                        }
                        : {}),
                    ...([4].includes(Number(values['fulfillment_by']))
                    ? {
                        fulfillment_warehouse_id: values?.fulfillmentWarehouseId || null,
                        is_location_manage: !!values?.isLocationManage || false,
                    }
                    : {}),
                };
                const userUpdateWarehouseInput = {
                    id: dialogWh?.infoWh?.id,
                    address: values['address'],
                    code: values['codeWarehouse'],
                    lng: values['longtitude'] || 0,
                    lat: values['latitude'] || 0,
                    name: values['nameWarehouse'],
                    inbound_prefix: values['inboundPrefix'],
                    outbound_prefix: values['outboundPrefix'],
                    contact_name: values['staff_name'],
                    contact_phone: values['phone_num'],
                    district_code: values['district']?.value,
                    province_code: values['province']?.value,
                    ward_code: values['ward']?.value,
                    ...(![2, 3].includes(Number(values['fulfillment_by']))
                        ? {
                            fulfillment_scan_export_mode:
                                values['scan_warehouse'],
                        }
                        : {}),
                    ...(![2, 3].includes(Number(values['fulfillment_by']))
                        ? {
                            fulfillment_scan_pack_mode:
                                values['fulfillment_scan_pack_mode'],
                        }
                        : {}),
                    ...([2,3,4].includes(values['fulfillment_by'])
                        ? variablesFulfieldment
                        : {}),
                    ...(![2, 3].includes(Number(values['fulfillment_by']))
                        ? {
                            max_mio: values?.max_mio || 0,
                            max_sio: values?.max_sio || 0,
                            max_mixio: values?.max_mixio || 0,
                        }
                        : {}),
                    ...([4].includes(Number(values['fulfillment_by']))
                        ? {
                            fulfillment_warehouse_id: values?.fulfillmentWarehouseId || null,
                            is_location_manage: !!values?.isLocationManage || false,
                        }
                        : {}),
                };

                let { data } = await mutate({
                    variables:
                        dialogWh.typeAction == typesAction['CREATE_WAREHOUSE']
                            ? { userCreateWarehouseInput }
                            : {
                                userUpdateWarehouseInput: userUpdateWarehouseInput,
                            },
                });
                if (data?.userUpdateWarehouse) {
                    if (data?.userUpdateWarehouse?.success) {
                        addToast(
                            data?.userUpdateWarehouse?.message ||
                            'Cập nhật kho thành công',
                            { appearance: 'success' }
                        );
                        history.push('/products/warehouselist')
                        return;
                    } else {
                        addToast(
                            data?.userUpdateWarehouse?.message ||
                            'Cập nhật kho không thành công',
                            { appearance: 'error' }
                        );
                        return;
                    }
                }

                if (data?.userCreateWarehouse?.success) {
                    addToast(
                        data?.userCreateWarehouse?.message ||
                        'Thêm kho thành công',
                        { appearance: 'success' }
                    );
                    history.push('/products/warehouselist')
                    return;
                } else {
                    addToast(
                        data?.userCreateWarehouse?.message ||
                        'Thêm kho thất bại',
                        { appearance: 'error' }
                    );
                    onHide();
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
                setFulfillmentBy(values['fulfillment_by']);

                return (
                    <>
                        <WarehouseListField
                            dialogWh={dialogWh}
                            provides={provides}
                            optionsDistrict={optionsDistrict}
                            optionsProvince={optionsProvince}
                            optionsWarehouseProvider={optionsWarehouseProvider}
                            checkExisWarehouse={checkExisWarehouse}
                            refetchProvider={refetchProvider}
                            setProviderWmsCode={setProviderWmsCode}
                            setProvider={setProvider}
                            setDialogWh={setDialogWh}
                        />
                        <div className="form-group text-right">
                            <button
                                onClick={() => {
                                    history.push('/products/warehouselist')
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
                            <AuthorizationWrapper keys={['warehouse_action']}>
                                <button
                                    disabled={isSubmitting}
                                    type="submit"
                                    onClick={handleSubmit}
                                    className="btn btn-primary btn-elevate mr-3"
                                    style={{ width: 100 }}
                                >
                                    {formatMessage({ defaultMessage: 'Lưu lại' })}
                                </button>
                            </AuthorizationWrapper>
                        </div>
                    </>
                );
            }}
        </Formik>
    );
};

export default WarehouseCreateView;
