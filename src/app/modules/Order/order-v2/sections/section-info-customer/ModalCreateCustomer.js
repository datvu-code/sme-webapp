import { useLazyQuery, useMutation, useQuery } from '@apollo/client'
import dayjs from 'dayjs'
import { Field, Formik } from 'formik'
import { groupBy } from 'lodash'
import React, { useEffect, useMemo } from 'react'
import { Modal } from 'react-bootstrap'
import { useIntl } from 'react-intl'
import { useToasts } from 'react-toast-notifications'
import DatePicker from 'rsuite/DatePicker'
import * as Yup from "yup"
import { InputVertical } from '../../../../../../_metronic/_partials/controls'
import { RadioGroup } from '../../../../../../_metronic/_partials/controls/forms/RadioGroup'
import { ReSelectVertical } from '../../../../../../_metronic/_partials/controls/forms/ReSelectVertical'
import mutate_crmCreateCustomer2 from '../../../../../../graphql/mutate_crmCreateCustomer2'
import query_crmGetDistrict from '../../../../../../graphql/query_crmGetDistrict'
import query_crmGetProvince from '../../../../../../graphql/query_crmGetProvince'
import query_crmGetWards from '../../../../../../graphql/query_crmGetWards'
import query_sc_stores_basic from '../../../../../../graphql/query_sc_stores_basic'
import { CloseIcon } from '../../Icon'
import useOrderV2 from '../../useOrderV2'
import { NEW_ADDRESS } from '../../helpers'

const DEFAULT_HEIGHT = 110;
const MALE = 1;
const FEMALE = 2;
const OTHER = 3;
const HUNDRED_YEARS_AGO = -1400000000000;

const ModalCreateCustomer = ({ show, handleClose, createSuccess }) => {
    const { formatMessage } = useIntl()
    const { addToast } = useToasts()
    const { OPTION_TYPE_ADDRESS } = useOrderV2();
    const [queryCrmGetProvince, { data: dataCrmGetProvince, loading: loadingProvince }] = useLazyQuery(query_crmGetProvince);
    const { data: dataCrmGetDistrict, loading: loadingDistrict } = useQuery(query_crmGetDistrict, {
        fetchPolicy: "cache-and-network",
    });

    const { data: dataStoreAndChannel, loading: loadingStoreAndChannel } = useQuery(query_sc_stores_basic, {
        variables: {
            context: 'order',
            context_channel: 'order'
        }
    });

    const [queryGetWards, { data: dataCrmGetWard, loading: loadingWard }] = useLazyQuery(query_crmGetWards);
    const [crmCreateCustomer, { loading: loadingCrmCreateCustomer }] = useMutation(mutate_crmCreateCustomer2);

    useEffect(() => {
        queryCrmGetProvince();
    }, []);

    const provinces = useMemo(() => {
        return (dataCrmGetProvince?.crmGetProvince || [])?.map(province => ({
            value: province?.code,
            label: province?.name
        }))
    }, [dataCrmGetProvince]);

    const districts = useMemo(() => {
        const opsParse = (dataCrmGetDistrict?.crmGetDistrict || [])?.map(district => ({
            value: district?.code,
            label: district?.full_name,
            province_code: district?.province_code,
        }));
        return groupBy(opsParse, 'province_code')
    }, [dataCrmGetDistrict]);

    const optionsWard = useMemo(() => {
        return (dataCrmGetWard?.crmGetWards || [])?.map(ward => ({
            value: ward?.code,
            label: ward?.full_name
        }));
    }, [dataCrmGetWard]);

    const [stores, channels] = useMemo(() => {
        const sc_stores = dataStoreAndChannel?.sc_stores || [];
        const op_connector_channels = dataStoreAndChannel?.op_connector_channels || [];

        return [
            sc_stores.map(s => ({ value: s?.id, label: s?.name, logo: op_connector_channels?.find(channel => channel?.code == s?.connector_channel_code)?.logo_asset_url, connector_channel_code: s?.connector_channel_code })),
            op_connector_channels.map(c => ({ value: c?.code, label: c?.name, logo: c?.logo_asset_url }))
        ]
    }, [dataStoreAndChannel])

    const SEX = [
        { value: FEMALE, label: formatMessage({ defaultMessage: "Nữ" }) },
        { value: MALE, label: formatMessage({ defaultMessage: "Nam" }) },
        { value: OTHER, label: formatMessage({ defaultMessage: "Khác" }) },
    ]

    const schema = useMemo(() => {
        const _schema = {
            name: Yup.string()
                .nullable()
                .max(120, formatMessage({ defaultMessage: "{name} tối đa {length} ký tự" }, { length: 120, name: formatMessage({ defaultMessage: "Họ và tên" }) }))
                .min(3, formatMessage({ defaultMessage: "{name} tối thiểu {length} ký tự" }, { length: 3, name: formatMessage({ defaultMessage: "Họ và tên" }) }))
                .required(formatMessage({ defaultMessage: "Vui lòng nhập {name}" }, { name: formatMessage({ defaultMessage: "Họ và tên" }).toLowerCase() }))
                .test('chua-ky-tu-space-o-dau-cuoi', formatMessage({ defaultMessage: 'Họ và tên không được chứa dấu cách ở đầu và cuối' }),
                    (value, context) => {
                        if (!!value) {
                            return value.length == value.trim().length;
                        }
                        return true;
                    },
                )
                .test('chua-ky-tu-2space', formatMessage({ defaultMessage: 'Họ và tên không được chứa 2 dấu cách liên tiếp' }),
                    (value, context) => {
                        if (!!value) {
                            return !(/\s\s+/g.test(value))
                        }
                        return true;
                    },
                ),
            ref_customer_id: Yup.string()
                .nullable()
                .max(50, formatMessage({ defaultMessage: "{name} tối đa {length} ký tự" }, { length: 50, name: formatMessage({ defaultMessage: "Mã tham chiếu" }) }))
                .test('chua-ky-tu-space-o-dau-cuoi', formatMessage({ defaultMessage: 'Mã tham chiếu không được chứa dấu cách ở đầu và cuối' }),
                    (value, context) => {
                        if (!!value) {
                            return value.length == value.trim().length;
                        }
                        return true;
                    },
                )
                .test('chua-ky-tu-2space', formatMessage({ defaultMessage: 'Mã tham chiếu không được chứa 2 dấu cách liên tiếp' }),
                    (value, context) => {
                        if (!!value) {
                            return !(/\s\s+/g.test(value))
                        }
                        return true;
                    },
                ),
            phone: Yup.string()
                .nullable()
                .test(
                    'valid-phone-format',
                    formatMessage({ defaultMessage: "Số điện thoại chỉ được chứa số và có thể bắt đầu bằng +" }),
                    (value) => {
                        if (!value) return true
                        return /^[+0-9]+$/.test(value)
                    }
                )
                .test(
                    'valid-phone-length',
                    formatMessage({ defaultMessage: "Số điện thoại phải có độ dài hợp lệ" }),
                    (value) => {
                        if (!value) return true
                        if (value.startsWith("+")) {
                            return value.length >= 11 && value.length <= 13
                        } else if (value.startsWith("0")) {
                            return value.length >= 9 && value.length <= 11
                        }
                        return false
                    }
                )
                .test(
                    'valid-vietnam-prefix',
                    formatMessage({ defaultMessage: "Đầu số điện thoại không hợp lệ" }),
                    (value) => {
                        if (!value) return true
                        let normalized = value
                        if (normalized.startsWith("+84")) {
                            normalized = "0" + normalized.slice(3)
                        }
                        const validPrefixes = ["03", "05", "07", "08", "09"]
                        return validPrefixes.some((prefix) => normalized.startsWith(prefix))
                    }
                ),
            address: Yup.string()
                .nullable()
                .max(120, formatMessage({ defaultMessage: "{name} tối đa {length} ký tự" }, { length: 225, name: formatMessage({ defaultMessage: "Địa chỉ chi tiết" }) }))
            ,
            ward_code: Yup.object()
                .nullable(),
            // .when(`district_code`, {
            //     is: values => {
            //         return !(!!values && values[`value`] == '755'); // côn đảo thì không required
            //     },
            //     then: Yup.object().required(formatMessage({ defaultMessage: "Vui lòng chọn {name}" }, { name: formatMessage({ defaultMessage: "Phường/xã" }).toLowerCase() })),
            // }),
            email: Yup.string()
                .email(formatMessage({ defaultMessage: "Email không hợp lệ" })),
            channel: Yup.object()
                .required(formatMessage({ defaultMessage: "Vui lòng chọn kênh bán" }))
        }
        return _schema
    }, [])

    return <Formik
        initialValues={{ sex: OTHER, is_new_address: 0 }}
        validationSchema={Yup.object().shape(schema)}
        enableReinitialize
    >
        {({ values, setFieldValue, handleSubmit, validateForm }) => {
            return <Modal show={!!show} size="lg" centered>
                <Modal.Header className='justify-content-between'>
                    <Modal.Title>{formatMessage({ defaultMessage: "Tạo khách hàng mới" })}</Modal.Title>
                    <div className='d-flex align-items-center cursor-pointer' onClick={() => { handleClose() }}><CloseIcon /></div>
                </Modal.Header>
                <Modal.Body className='py-0'>
                    <div className='row m-0' style={{ borderBottom: '1px solid #ddd' }}>
                        <div className='col-6 pt-3' style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
                            <Field
                                name={'name'}
                                component={InputVertical}
                                placeholder={formatMessage({ defaultMessage: "Họ và tên" })}
                                label={formatMessage({ defaultMessage: "Họ và tên" })}
                                customFeedbackLabel={' '}
                                maxChar={120}
                                maxLength={120}
                                required
                                style={{
                                    background: "#fff"
                                }}
                            />
                        </div>
                        <div className='col-6 pt-3' style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
                            <Field
                                name={'phone'}
                                component={InputVertical}
                                placeholder={formatMessage({ defaultMessage: "Số điện thoại" })}
                                label={formatMessage({ defaultMessage: "Số điện thoại" })}
                                customFeedbackLabel={' '}
                                style={{
                                    background: "#fff"
                                }}
                            />
                        </div>
                        <div className='col-6 pt-3' style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
                            <Field
                                name={'email'}
                                component={InputVertical}
                                placeholder={formatMessage({ defaultMessage: "Email" })}
                                label={formatMessage({ defaultMessage: "Email" })}
                                customFeedbackLabel={' '}
                                style={{
                                    background: "#fff"
                                }}
                            />
                        </div>
                        <div className='col-6 pt-3' style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
                            <Field
                                name={'sex'}
                                component={RadioGroup}
                                placeholder={formatMessage({ defaultMessage: "Giới tính" })}
                                label={formatMessage({ defaultMessage: "Giới tính" })}
                                customFeedbackLabel={' '}
                                options={SEX}
                            />
                        </div>
                        <div className='col-6 pt-3' style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
                            <div className="col-form-label">{formatMessage({ defaultMessage: "Chọn ngày sinh" })}</div>
                            <DatePicker
                                value={values?.birthday}
                                character={' - '}
                                className="custome__style__input__date w-100"
                                format={'dd/MM/yyyy'}
                                placeholder={formatMessage({ defaultMessage: "Chọn" })}
                                onChange={(value) => {
                                    setFieldValue('birthday', value)
                                }}
                                shouldDisableDate={(date) => date.getTime() > Date.now() || date.getTime() < HUNDRED_YEARS_AGO}
                                locale={{
                                    sunday: "CN",
                                    monday: "T2",
                                    tuesday: "T3",
                                    wednesday: "T4",
                                    thursday: "T5",
                                    friday: "T6",
                                    saturday: "T7",
                                    ok: formatMessage({ defaultMessage: "Đồng ý" }),
                                    today: formatMessage({ defaultMessage: "Hôm nay" }),
                                    yesterday: formatMessage({ defaultMessage: "Hôm qua" }),
                                    hours: formatMessage({ defaultMessage: "Giờ" }),
                                    minutes: formatMessage({ defaultMessage: "Phút" }),
                                    seconds: formatMessage({ defaultMessage: "Giây" }),
                                    formattedMonthPattern: "MM/yyyy",
                                    formattedDayPattern: "dd/MM/yyyy",
                                    last7Days: formatMessage({ defaultMessage: "7 ngày qua" }),
                                }}
                            />
                        </div>
                    </div>

                    <div className='row m-0' style={{ borderBottom: '1px solid #ddd' }}>
                        <div className='col-12 pt-3' style={{ background: "#fff" }}>
                            <Field
                                style={{ marginBottom: 0 }}
                                name={'is_new_address'}
                                component={RadioGroup}
                                options={OPTION_TYPE_ADDRESS}
                                onChangeOption={async (data) => {
                                    setFieldValue(`is_new_address`, Number(data))
                                    setFieldValue(`province_code`, undefined)
                                    setFieldValue(`district_code`, undefined)
                                    setFieldValue(`ward_code`, undefined)
                                    setFieldValue(`address`, '')
                                    if (!!data)
                                        queryCrmGetProvince({ variables: { is_new: Number(data) } })
                                }}
                            />
                        </div>
                        <div className='col pt-3' style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
                            <Field
                                name={'province_code'}
                                placeholder={formatMessage({ defaultMessage: "Tỉnh/Thành phố" })}
                                label={formatMessage({ defaultMessage: "Tỉnh/Thành phố" })}
                                component={ReSelectVertical}
                                isLoading={loadingProvince}
                                style={{ marginBottom: 0 }}
                                onChanged={(data) => {
                                    setFieldValue(`district_code`, undefined)
                                    setFieldValue(`ward_code`, undefined)
                                    setFieldValue(`address`, '')
                                    if (values['is_new_address'] == 1) {
                                        queryGetWards({ variables: { province_code: data?.value, is_new: NEW_ADDRESS } })
                                    }
                                }}
                                customFeedbackLabel={''}
                                options={provinces}
                                controlStyle={{ border: "1px solid #e4e6ef", background: "#fff" }}
                            />
                        </div>
                        {values['is_new_address'] == 0 && <div className='col pt-3' style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
                            <Field
                                name={'district_code'}
                                placeholder={formatMessage({ defaultMessage: "Quận/Huyện" })}
                                label={formatMessage({ defaultMessage: "Quận/Huyện" })}
                                component={ReSelectVertical}
                                style={{ marginBottom: 0 }}
                                isDisabled={!values[`province_code`]}
                                onChanged={async (data) => {
                                    setFieldValue(`address`, '')
                                    setFieldValue(`ward_code`, undefined)
                                    if (!!data)
                                        queryGetWards({ variables: { district_code: data?.value } })
                                }}
                                options={!!values[`province_code`] ? districts[values[`province_code`]?.value] : []}
                                customFeedbackLabel={' '}
                                controlStyle={{ border: "1px solid #e4e6ef", background: "#fff" }}
                                isLoading={loadingDistrict}
                            />
                        </div>}
                        <div className='col pt-3' style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
                            <Field
                                name={'ward_code'}
                                placeholder={formatMessage({ defaultMessage: "Phường/Xã" })}
                                label={formatMessage({ defaultMessage: "Phường/Xã" })}
                                component={ReSelectVertical}
                                style={{ marginBottom: 0 }}
                                onChanged={() => {
                                    setFieldValue(`address`, '')
                                }}
                                isDisabled={
                                    (values["is_new_address"] == 0 && !values["district_code"]) ||
                                    (values["is_new_address"] == 1 && !values["province_code"])
                                }
                                options={
                                    (values['is_new_address'] == 0 && !!values['district_code']) ||
                                        (values['is_new_address'] == 1 && !!values['province_code'])
                                        ? optionsWard
                                        : []
                                }
                                customFeedbackLabel={' '}
                                controlStyle={{ border: "1px solid #e4e6ef", background: "#fff" }}
                                isLoading={loadingWard}
                            />
                        </div>
                        <div className='col-12 pt-3' style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
                            <Field
                                name={"address"}
                                placeholder={formatMessage({ defaultMessage: "Địa chỉ chi tiết" })}
                                label={formatMessage({ defaultMessage: "Địa chỉ chi tiết" })}
                                component={InputVertical}
                                maxChar={225}
                                maxLength={225}
                                customFeedbackLabel={' '}
                                style={{
                                    background: "#fff"
                                }}
                            />
                        </div>
                    </div>

                    <div className='row m-0'>
                        <div className='col-6 pt-3' style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
                            <Field
                                name={'channel'}
                                label={formatMessage({ defaultMessage: "Kênh bán" })}
                                placeholder={formatMessage({ defaultMessage: "Chọn" })}
                                component={ReSelectVertical}
                                isLoading={loadingStoreAndChannel}
                                style={{ marginBottom: 0 }}
                                required
                                onChanged={() => {
                                    setFieldValue(`store`, undefined)
                                }}
                                customFeedbackLabel={' '}
                                options={channels}
                                controlStyle={{ border: "1px solid #e4e6ef", background: "#fff" }}
                                formatOptionLabel={(option, labelMeta) => {
                                    return <div className='d-flex align-items-center'>
                                        {!!option.logo && <img src={option.logo} style={{ width: 15, height: 15, marginRight: 8 }} />}
                                        <span>{option.label}</span>
                                    </div>
                                }}
                            />
                        </div>
                        <div className='col-6 pt-3' style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
                            <Field
                                name={'store'}
                                label={formatMessage({ defaultMessage: "Gian hàng" })}
                                placeholder={formatMessage({ defaultMessage: "Chọn" })}
                                component={ReSelectVertical}
                                isDisabled={!values[`channel`]}
                                isLoading={loadingStoreAndChannel}
                                isMulti={true}
                                style={{ marginBottom: 0 }}
                                customFeedbackLabel={' '}
                                options={stores?.filter(s => s?.connector_channel_code == values?.channel?.value)}
                                controlStyle={{ border: "1px solid #e4e6ef", background: "#fff" }}
                                formatOptionLabel={(option, labelMeta) => {
                                    return <div className='d-flex align-items-center'>
                                        {!!option.logo && <img src={option.logo} style={{ width: 15, height: 15, marginRight: 8 }} />}
                                        <span>{option.label}</span>
                                    </div>
                                }}
                            />
                        </div>
                        <div className='col-6 pt-3' style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
                            <Field
                                name={'ref_customer_id'}
                                component={InputVertical}
                                placeholder={formatMessage({ defaultMessage: "Mã tham chiếu" })}
                                label={formatMessage({ defaultMessage: "Mã tham chiếu" })}
                                customFeedbackLabel={' '}
                                style={{
                                    background: "#fff"
                                }}
                            />
                        </div>
                    </div>

                    <div className='d-flex justify-content-end p-4 w-100'>
                        <div className='btn btn-secondary' style={{ width: "120px" }} onClick={() => { handleClose() }}>{formatMessage({ defaultMessage: "Huỷ" })}</div>
                        <div className='btn btn-primary ml-2' style={{ width: "120px" }}
                            onClick={async () => {
                                const errors = await validateForm();
                                if (!!Object.keys(errors).length) {
                                    handleSubmit();
                                    return;
                                }

                                if (!values?.phone && !values?.ref_customer_id && !values?.email) {
                                    addToast(formatMessage({ defaultMessage: "Vui lòng nhập thông tin số điện thoại, email hoặc mã tham chiếu!" }), { appearance: "error" })
                                    return;
                                }

                                const district_code = values?.district_code?.value
                                const email = values?.email
                                const list_store_id = !!values?.store?.length ? values?.store?.map(s => s?.value) : [null]
                                const name = values?.name;
                                const phone = values?.phone;
                                const is_new_address = values?.is_new_address;
                                const province_code = values?.province_code?.value;
                                const ref_customer_id = values?.ref_customer_id;
                                const ward_code = values?.ward_code?.value;
                                const address = is_new_address ? [values[`address`], values[`ward_code`]?.label, values[`province_code`]?.label].filter(_ => !!_).join(', ') :
                                    [values[`address`], values[`ward_code`]?.label, values[`district_code`]?.label, values[`province_code`]?.label].filter(_ => !!_).join(', ')

                                const variables = {
                                    address,
                                    addresses_info: {
                                        district_code,
                                        email,
                                        full_address: address,
                                        full_name: name,
                                        phone,
                                        province_code,
                                        ward_code,
                                        is_new: is_new_address
                                    },
                                    connector_channel_code: values?.channel?.value,
                                    district_code: values?.district_code?.value,
                                    email,
                                    list_store_id,
                                    name,
                                    phone,
                                    province_code,
                                    ref_customer_id,
                                    ward_code,
                                    sex: !!values?.sex ? +values?.sex : null,
                                    is_new: is_new_address,
                                    birthday: !!values?.birthday ? dayjs(values?.birthday).format('YYYY-MM-DD') : null
                                }
                                crmCreateCustomer({
                                    variables
                                }).then(({ data }) => {
                                    if (data?.crmCreateCustomer?.success == 1) {
                                        const customer = data?.crmCreateCustomer?.customer;
                                        createSuccess(customer)
                                    }
                                    else {
                                        addToast(data?.crmCreateCustomer?.message || formatMessage({ defaultMessage: "Tạo khách hàng thất bại" }), { appearance: "error" })
                                    }
                                })
                                    .catch(e => {
                                        addToast(formatMessage({ defaultMessage: "Tạo khách hàng thất bại!" }), { appearance: "error" })
                                    })
                            }}
                        >{formatMessage({ defaultMessage: "Lưu lại" })}</div>
                    </div>
                </Modal.Body>
            </Modal>
        }}

    </Formik>
}

export default ModalCreateCustomer