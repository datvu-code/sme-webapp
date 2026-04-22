import React, { memo, useEffect, useRef, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useMutation } from "@apollo/client";
import { Input, InputVertical } from '../../../../../_metronic/_partials/controls';
import { Field, Formik } from 'formik';
import * as Yup from "yup";
import { useToasts } from 'react-toast-notifications';
import { useIntl } from "react-intl";
import Select from "react-select";
import mutate_pCreateBankAccount from '../../../../../graphql/mutate_pCreateBankAccount';
import LoadingDialog from '../../../ProductsStore/product-new/LoadingDialog';
import mutate_pUpdateBankAccount from '../../../../../graphql/mutate_pUpdateBankAccount';

const CONNECT_METHODS = [{
    value: 'account',
    label: 'Tài khoản'
}, {
    value: 'card',
    label: 'Thẻ'
}]


const ModalUpdateReceiver = ({
    onHide,
    isShow,
    bank
}) => {
    const {formatMessage} = useIntl()
    const _form = useRef(null)
    const { addToast } = useToasts();
    const [connectMethod, setConnectMethod] = useState(bank?.type == 1 ? 'account' : 'card')
    console.log(bank)
    const [pUpdateBankAccount, {loading: loadingPUpdateBankAccount}] = useMutation(mutate_pUpdateBankAccount, {
        awaitRefetchQueries: true,
        refetchQueries: ['pListBankAccount']
    })

    useEffect(() => {
        if (!isShow) {
            !!_form.current && _form.current.resetForm()
        }
    }, [isShow])
    return (
        <>
        <LoadingDialog show={loadingPUpdateBankAccount} />
        <Formik
            initialValues={{
                account_name: bank?.account_name,
                account_num: bank?.account_number,
            }}
            onSubmit={async (values) => {
                let {data} = await pUpdateBankAccount({
                    variables: {
                        account_name: values?.account_name,
                        account_number: `${values?.account_num}`,
                        id: bank?.id,
                        type: connectMethod == 'card' ? 2 : 1,
                    }
                })
                if(data?.pUpdateBankAccount?.success) {
                    addToast(formatMessage({defaultMessage: 'Cập nhật tài khoản thành công'}), {appearance: 'success'})
                    onHide()
                } else {
                    addToast(data?.pUpdateBankAccount?.message || formatMessage({defaultMessage: 'Cập nhật tài khoản thất bại'}), {appearance: 'error'})
                }
            }}
            validationSchema={Yup.object().shape({
                account_name: Yup.string()
                    .max(100, formatMessage({ defaultMessage: "{name} tối đa {length} ký tự" }, { length: 100, name: formatMessage({ defaultMessage: "Tên tài khoản" }) }))
                    .required(formatMessage({ defaultMessage: "Vui lòng nhập {name}" }, { name: formatMessage({ defaultMessage: "tên tài khoản" })}))
                    .test(
                        'chua-ky-tu-space-o-dau-cuoi',
                        formatMessage({ defaultMessage: 'Tên tài khoản không được chứa dấu cách ở đầu và cuối' }),
                        (value, context) => {
                        if (!!value) {
                            return value.length == value.trim().length;
                        }
                        return false;
                        },
                    )
                    .test(
                        'chua-ky-tu-2space',
                        formatMessage({ defaultMessage: 'Tên tài khoản không được chứa 2 dấu cách liên tiếp' }),
                        (value, context) => {
                        if (!!value) {
                            return !(/\s\s+/g.test(value))
                        }
                        return false;
                        },
                    )
                    .test(
                        'ki-tu-dac-biet',
                        formatMessage({ defaultMessage: 'Tên tài khoản không được chứa số hoặc ký tự đặc biệt (chỉ cho phép chữ và dấu "-")' }),
                        (value) => {
                          if (!value) return false;
                          // Regex cho phép chữ cái (bao gồm có dấu), dấu gạch ngang "-", và khoảng trắng
                          return /^[A-Za-zÀ-ỹ\-]+(?: [A-Za-zÀ-ỹ\-]+)*$/.test(value);
                        }
                    ),
                account_num: Yup.string()
                    .required(formatMessage({ defaultMessage: "Vui lòng nhập {name}" }, { name: formatMessage({ defaultMessage: "số tài khoản" })}))
                    .max(16, formatMessage({ defaultMessage: "{name} tối đa {length} ký tự" }, { length: 16, name: formatMessage({ defaultMessage: "Số tài khoản" }) }))
                    .min(4, formatMessage({ defaultMessage: "{name} tối thiểu {length} ký tự" }, { length: 4, name: formatMessage({ defaultMessage: "Số tài khoản" }) }))
            })}
            innerRef={_form}
        >
            {({
                handleSubmit,
                values,
                setFieldValue
            }) => {
                return (
                    <Modal
                        show={isShow}
                        aria-labelledby="example-modal-sizes-title-sm"
                        dialogClassName="modal-show-connect-product"
                        centered
                        onHide={onHide}
                        backdrop={true}
                        size='md'
                    >
                        <Modal.Header closeButton={true}>
                            <Modal.Title>
                                {formatMessage({defaultMessage:"Thông tin tài khoản"})}
                            </Modal.Title>
                        </Modal.Header>
                        <Modal.Body className="overlay overlay-block cursor-default">
                            <div className="fs-14">
                                <span className="ml-2">
                                    <img src={bank?.bank?.logo} style={{ height: 30, objectFit: "contain" }} />
                                    <span className="ml-1">{bank?.bank?.name}</span>
                                </span>
                            </div>
                            <div className='mb-4 mt-4'>
                                <p>{formatMessage({defaultMessage: 'Phương thức liên kết'})}</p>
                                <Select
                                    placeholder={formatMessage({ defaultMessage: 'Chọn phương thức liên kết' })}
                                    className="w-100 custom-select-warehouse"
                                    theme={(theme) => ({
                                        ...theme,
                                        borderRadius: 0,
                                        colors: {
                                            ...theme.colors,
                                            primary: "#ff5629",
                                        },
                                    })}
                                    value={CONNECT_METHODS?.find(option => option?.value == connectMethod)}
                                    options={CONNECT_METHODS}
                                    onChange={(value) => {
                                        setConnectMethod(value?.value)
                                    }}
                                />
                            </div>
                            <div className='mb-4 mt-4'>
                                <p>{formatMessage({defaultMessage: 'Số tài khoản'})}</p>
                                <Field
                                    name="account_num"
                                    component={InputVertical}
                                    placeholder="Nhập số tài khoản"
                                    required
                                    type={'text'}
                                    onChangeValue={(e) => {
                                        const onlyDigits = e.target.value.replace(/\D/g, ''); // Loại bỏ mọi ký tự không phải số
                                        setFieldValue('account_num', onlyDigits);
                                    }}
                                />
                            </div>
                            <div className='mb-4 mt-4'>
                                <p>{formatMessage({defaultMessage: 'Tên tài khoản'})}</p>
                                <Field
                                    name="account_name"
                                    component={InputVertical}
                                    placeholder="Nhập tên chủ tài khoản ngân hàng"
                                    required
                                    customFeedbackLabel={' '}
                                    countChar
                                    maxChar={100}
                                    onChangeValue={(e) => {
                                        const newValue = e.target.value.normalize("NFD")
                                            .replace(/[\u0300-\u036f]/g, "")
                                            .replace(/đ/g, "d")
                                            .replace(/Đ/g, "D")
                                            .toUpperCase();
                                        setFieldValue('account_name', newValue)
                                    }}
                                />
                            </div>
                                    
                        </Modal.Body>
                        <Modal.Footer className="form" style={{ borderTop: '1px solid #dbdbdb', justifyContent: 'end', paddingTop: 10, paddingBottom: 10 }} >
                            <button
                                type="button"
                                onClick={handleSubmit}
                                className="btn btn-primary btn-elevate"
                                // disabled={loading || !values?.name}
                            >
                                {formatMessage({defaultMessage:"Cập nhật"})}
                            </button>
                            <button
                                type="button"
                                onClick={onHide}
                                className="btn btn-secondary btn-elevate mr-3"
                                // disabled={loading}
                            >
                                {formatMessage({defaultMessage:"Huỷ"})}
                            </button>
                            
                        </Modal.Footer>
                    </Modal>
                )
            }
            }
        </Formik>
        </>
    )
};

export default memo(ModalUpdateReceiver);