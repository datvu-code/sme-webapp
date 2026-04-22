import { useLazyQuery } from '@apollo/client';
import dayjs from 'dayjs';
import { Field, Formik } from 'formik';
import { groupBy } from 'lodash';
import { useEffect, useMemo, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { FormattedMessage, useIntl } from 'react-intl';
import { useToasts } from 'react-toast-notifications';
import DatePicker from 'rsuite/DatePicker';
import * as Yup from "yup";
import { InputVertical } from '../../../../../_metronic/_partials/controls';
import { RadioGroup } from '../../../../../_metronic/_partials/controls/forms/RadioGroup';
import { ReSelectVertical } from '../../../../../_metronic/_partials/controls/forms/ReSelectVertical';
import query_crmFindCustomer4 from '../../../../../graphql/query_crmFindCustomer4';
import query_crmGetDistrict from '../../../../../graphql/query_crmGetDistrict';
import query_crmGetProvince from '../../../../../graphql/query_crmGetProvince';
import query_crmGetWards from '../../../../../graphql/query_crmGetWards';
import query_sc_stores_basic from '../../../../../graphql/query_sc_stores_basic';
import { NEW_ADDRESS, OLD_ADDRESS } from '../../../Order/order-v2/helpers';
import { GenderOptions } from '../customer-info-helper';

const DEFAULT_HEIGHT = 90;
const HUNDRED_YEARS_AGO = -1400000000000;

const MAP_KEY_LABEL = {
    tax_code: <FormattedMessage defaultMessage="Mã số thuế" />,
    phone_norm: <FormattedMessage defaultMessage="Số điện thoại" />,
    email_norm: <FormattedMessage defaultMessage="Email" />,
    personal_id_code: <FormattedMessage defaultMessage="CCCD/CMND" />,
}

const ModalDetailCustomer = ({ show, handleClose, editable = true, showEvidence = true }) => {
    const { formatMessage } = useIntl()
    const { addToast } = useToasts()
    const [findCustomer] = useLazyQuery(query_crmFindCustomer4)
    const [getStoreAndChannel, { loading: loadingStoreAndChannel }] = useLazyQuery(query_sc_stores_basic)
    const [queryCrmGetProvince, { loading: loadingProvince }] = useLazyQuery(query_crmGetProvince);
    const [queryGetWards, { loading: loadingWard }] = useLazyQuery(query_crmGetWards);
    const [queryCrmGetDistrict, { loading: loadingDistrict }] = useLazyQuery(query_crmGetDistrict);

    const [provinces, setProvinces] = useState([])
    const [districts, setDistricts] = useState([])
    const [optionsWard, setOptionsWard] = useState([])
    const [loading, setLoading] = useState(false)
    const [initialValues, setInitialValues] = useState({})
    const [stores, setOptionStore] = useState([])
    const [channels, setOptionChannel] = useState([])

    const OPTION_TYPE_ADDRESS = [
        {
            value: OLD_ADDRESS,
            label: formatMessage({ defaultMessage: "Theo đơn vị hành chính cũ" }),
        },
        {
            value: NEW_ADDRESS,
            label: formatMessage({ defaultMessage: "Theo đơn vị hành chính mới" }),
        },
    ];

    const onGetProvince = async () => {
        const { data: dataCrmGetProvince } = await queryCrmGetProvince();
        const opsParse = (dataCrmGetProvince?.crmGetProvince || [])?.map(province => ({
            value: province?.code,
            label: province?.name
        }))
        setProvinces(opsParse)
        return opsParse
    }

    const onGetDistrict = async () => {
        const { data: dataCrmGetDistrict } = await queryCrmGetDistrict();
        const opsParse = (dataCrmGetDistrict?.crmGetDistrict || [])?.map(district => ({
            value: district?.code,
            label: district?.full_name,
            province_code: district?.province_code,
        }));
        const _districts = groupBy(opsParse, 'province_code')
        setDistricts(_districts)
        return _districts
    }

    const onGetWard = async (district_code, province_code, is_new_address) => {
        const { data: dataCrmGetWard } = await queryGetWards({ variables: is_new_address ? { province_code: province_code, is_new: is_new_address } : { district_code: district_code, is_new: is_new_address } });
        const opsParse = (dataCrmGetWard?.crmGetWards || [])?.map(ward => ({
            value: ward?.code,
            label: ward?.full_name
        }));
        setOptionsWard(opsParse)
        return opsParse
    }

    useEffect(() => {
        (async () => {
            if (show) {
                setLoading(true)
                findCustomer({
                    variables: {
                        id: show?.crm_customer_id
                    }
                }).then(async ({ data }) => {
                    const crmCustomer = data?.crmFindCustomer || {}
                    const { data: dataStoreAndChannel } = await getStoreAndChannel({
                        variables: {
                            context: 'order',
                            context_channel: 'order'
                        }
                    })
                    const _optionStore = dataStoreAndChannel?.sc_stores?.map(store => ({
                        value: store?.id,
                        label: store?.name,
                        logo: dataStoreAndChannel?.op_connector_channels?.find(channel => channel?.code == store?.connector_channel_code)?.logo_asset_url,
                        connector_channel_code: store?.connector_channel_code
                    }))
                    const _optionChannel = dataStoreAndChannel?.op_connector_channels?.map(channel => ({
                        value: channel?.code,
                        label: channel?.name,
                        logo: channel?.logo_asset_url
                    }))
                    setOptionStore(_optionStore)
                    setOptionChannel(_optionChannel)

                    const store = _optionStore?.filter(s =>
                        crmCustomer?.crmStore?.filter(s =>
                            s?.connector_channel_code == crmCustomer?.connector_channel_code)
                            ?.some(_ => _?.store_id == s?.value))
                    const channel = _optionChannel?.find(c => c?.value == crmCustomer?.connector_channel_code)

                    const district_code = crmCustomer?.district_code
                    const province_code = crmCustomer?.province_code
                    const ward_code = crmCustomer?.ward_code

                    const is_new_address = crmCustomer?.is_new || OLD_ADDRESS
                    let province = null;
                    if (!!province_code) {
                        const opsParse = await onGetProvince()
                        province = opsParse?.find(p => p?.value == province_code)
                    }

                    let district = null;
                    if (!!district_code) {
                        const _districts = await onGetDistrict()
                        district = province_code ? _districts[province_code]?.find(d => d?.value == district_code) : null
                    }
                    let ward = null;
                    if (!!ward_code && ((is_new_address && !!province_code) || (!is_new_address && !!district_code))) {
                        const opsParse = await onGetWard(district_code, province_code, is_new_address)
                        ward = opsParse?.find(w => w?.value == ward_code)
                    }

                    setLoading(false)
                    setInitialValues({
                        name: crmCustomer?.name,
                        phone: crmCustomer?.phone,
                        email: crmCustomer?.email,
                        sex: crmCustomer?.sex,
                        birthday: !!crmCustomer?.birthday ? dayjs(crmCustomer?.birthday).toDate() : null,
                        tax_code: crmCustomer?.tax_code,
                        personal_id_code: crmCustomer?.personal_id_code,
                        is_new_address: is_new_address,
                        province_code: province,
                        district_code: district,
                        ward_code: ward,
                        address: crmCustomer?.address,
                        channel: channel,
                        store: store,
                        ref_customer_id: crmCustomer?.ref_customer_id,
                    })
                })
            }
        })()
    }, [show])

    const schema = useMemo(() => {
        if (editable) {
            return getShema(formatMessage)
        }
        return {}
    }, [editable])

    const disabled = !editable
    return <Formik
        initialValues={initialValues}
        validationSchema={Yup.object().shape(schema)}
        enableReinitialize
    >
        {({ values, setFieldValue, handleSubmit, validateForm }) => {
            return <Modal show={!!show} size="lg" centered>
                <Modal.Header className='justify-content-between'>
                    <Modal.Title className='d-flex align-items-center'>
                        {formatMessage({ defaultMessage: "Nguồn khách hàng" })}
                        {loading ? <div className="circle-progress ml-1 h-10px">
                            <div className="rotate-ifinite" />
                        </div> : null}
                    </Modal.Title>
                    <div className='d-flex align-items-center cursor-pointer' onClick={() => { handleClose() }}><CloseIcon /></div>
                </Modal.Header>
                <Modal.Body className='py-0'>
                    <div className='d-flex align-items-center mt-4'>
                        {!!showEvidence && <>
                            <span className='mr-2'>{formatMessage({ defaultMessage: "Trùng khớp:" })}</span>
                            {(show?.evidences || [])?.map((item, idx) => {
                                if (!item?.value) return null
                                return <span
                                    key={idx}
                                    style={{
                                        borderRadius: 30,
                                        border: "1px solid #62a5cd",
                                        padding: "5px 10px",
                                        marginRight: 5,
                                        background: "#b3d5ea",
                                        color: "#406297",
                                    }}>
                                    {MAP_KEY_LABEL[item?.field]}</span>
                            })}
                        </>}
                    </div>
                    <div className='row m-0 pb-4' style={{ borderBottom: '1px solid #ddd' }}>
                        <div className='col-6 pt-3' style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
                            <Field
                                name={'name'}
                                component={InputVertical}
                                placeholder={formatMessage({ defaultMessage: "Họ và tên" })}
                                label={formatMessage({ defaultMessage: "Họ và tên" })}
                                customFeedbackLabel={' '}
                                maxChar={120}
                                disabled={disabled}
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
                                disabled={disabled}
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
                                disabled={disabled}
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
                                options={GenderOptions}
                                disabled={disabled}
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
                                disabled={disabled}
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
                        <div className='col-6 pt-3' style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
                            <Field
                                name={'tax_code'}
                                component={InputVertical}
                                placeholder={formatMessage({ defaultMessage: "Mã số thuế" })}
                                label={formatMessage({ defaultMessage: "Mã số thuế" })}
                                customFeedbackLabel={' '}
                                disabled={disabled}
                                style={{
                                    background: "#fff"
                                }}
                            />
                        </div>
                        <div className='col-6 pt-3' style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
                            <Field
                                name={'personal_id_code'}
                                component={InputVertical}
                                placeholder={formatMessage({ defaultMessage: "CCCD/CMND" })}
                                label={formatMessage({ defaultMessage: "CCCD/CMND" })}
                                customFeedbackLabel={' '}
                                disabled={disabled}
                                style={{
                                    background: "#fff"
                                }}
                            />
                        </div>
                    </div>

                    <div className='row m-0 pb-4' style={{ borderBottom: '1px solid #ddd' }}>
                        <div className='col-12 pt-3' style={{ background: "#fff" }}>
                            <Field
                                name={'is_new_address'}
                                component={RadioGroup}
                                className='mb-0'
                                disabled={disabled}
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
                                isDisabled={disabled}
                                onChanged={(data) => {
                                    setFieldValue(`district_code`, undefined)
                                    setFieldValue(`ward_code`, undefined)
                                    setFieldValue(`address`, '')
                                    if (values['is_new_address'] == 1) {
                                        onGetWard(null, data?.value, values?.is_new_address)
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
                                isDisabled={disabled || !values[`province_code`]}
                                onChanged={async (data) => {
                                    setFieldValue(`address`, '')
                                    setFieldValue(`ward_code`, undefined)
                                    if (!!data)
                                        onGetWard(data?.value, null, values?.is_new_address)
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
                                isDisabled={disabled ||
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
                                disabled={disabled}
                                style={{
                                    background: "#fff"
                                }}
                            />
                        </div>
                    </div>

                    <div className='row m-0 pb-4'>
                        <div className='col-6 pt-3' style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
                            <Field
                                name={'channel'}
                                label={formatMessage({ defaultMessage: "Kênh bán" })}
                                placeholder={formatMessage({ defaultMessage: "Chọn" })}
                                component={ReSelectVertical}
                                isLoading={loadingStoreAndChannel}
                                style={{ marginBottom: 0 }}
                                required
                                isDisabled={disabled}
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
                                isDisabled={disabled || !values[`channel`]}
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
                                disabled={disabled}
                                style={{
                                    background: "#fff"
                                }}
                            />
                        </div>
                    </div>
                    <div className='d-flex justify-content-end p-4 w-100'>
                        <div className='btn btn-secondary' style={{ width: "120px" }} onClick={() => { handleClose() }}>{formatMessage({ defaultMessage: "Đóng" })}</div>
                    </div>
                </Modal.Body>
            </Modal>
        }}
    </Formik>
}

const CloseIcon = ({ onClick }) => <svg onClick={onClick} xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className={"bi bi-x-lg " + (!!onClick ? "cursor-pointer" : "")} viewBox="0 0 16 16">
    <path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z" />
</svg>

const getShema = (formatMessage) => {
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
            .max(15, formatMessage({ defaultMessage: "Độ dài số điện thoại người mua tối đa {number} số" }, { number: 15 }))
            .min(10, formatMessage({ defaultMessage: "Độ dài số điện thoại người mua tối thiểu {number} số" }, { number: 10 }))
            .test(
                'sai-dinh-dang-phone',
                'Số điện thoại người mua không hợp lệ',
                (value, context) => {
                    if (!!value) {
                        return (/^0[0-9]\d{8,13}$/g.test(value))
                    }
                    return true;
                },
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
}
export default ModalDetailCustomer