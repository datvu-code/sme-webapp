/*
 * Created by duydatpham@gmail.com on 09/08/2021
 * Copyright (c) 2021 duydatpham@gmail.com
 */

import { useMutation } from "@apollo/client";
import { Field, Formik } from "formik";
import React, { useEffect, useState } from "react";
import 'react-bootstrap-table-next/dist/react-bootstrap-table2.min.css';
import { Helmet } from "react-helmet-async";
import { useIntl } from "react-intl";
import { useSelector } from "react-redux";
import { useHistory } from 'react-router';
import { useToasts } from "react-toast-notifications";
import * as Yup from "yup";
import { Card, CardBody, CardHeader, InputVertical } from "../../../../_metronic/_partials/controls";
import { useSubheader } from "../../../../_metronic/layout";
import mutate_userChangePassword from "../../../../graphql/mutate_userChangePassword";
import mutate_subuserChangePassword from "../../../../graphql/mutate_subuserChangePassword";


export default function ChangePassword() {
    const history = useHistory()
    const { appendBreadcrumbs } = useSubheader()
    const { addToast } = useToasts();
    const { formatMessage } = useIntl()
    const [showPass, setShowPass] = useState(false);
    const [showPassNew, setShowPassNew] = useState(false);
    const [showConfirmPass, setShowConfirmPass] = useState(false);
    const user = useSelector((state) => state.auth.user);
    const [mutate, { loading }] = useMutation(mutate_userChangePassword)
    const [subuserChangePassword, { loading: loadingSubuserChangePassword }] = useMutation(mutate_subuserChangePassword)

    useEffect(() => {
        appendBreadcrumbs({
            title: formatMessage({ defaultMessage: 'Cài đặt' }),
            pathname: `/setting`
        })
        appendBreadcrumbs({
            title: formatMessage({ defaultMessage: 'Tài khoản' }),
            pathname: `/setting/users`
        })
        appendBreadcrumbs({
            title: formatMessage({ defaultMessage: 'Đổi mật khẩu' }),
            pathname: `/setting/users/change-password`
        })
    }, [])
    const ValidateSchema = Yup.object().shape(!user?.is_subuser ? {
        oldpassword: Yup.string()
            .min(6, formatMessage({ defaultMessage: 'Mật khẩu cũ' }) + formatMessage({
                defaultMessage: "tối thiểu {min} ký tự",
            }, {
                min: 6
            }))
            .max(50, formatMessage({
                defaultMessage: "Nhiều nhất {min} ký tự",
            }, {
                min: 50
            }))
            .required(
                formatMessage({ defaultMessage: 'Vui lòng nhập mật khẩu cũ' })
            ),
        password: Yup.string()
            .required(
                formatMessage({
                    defaultMessage: "Vui lòng nhập mật khẩu mới",
                })
            )
            .min(8, "Mật khẩu tối thiểu 8 ký tự")
            .matches(
                /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[`~!@#$%^&*()\-_=+\[\]{}\\|;:'",<.>/?])[A-Za-z\d`~!@#$%^&*()\-_=+\[\]{}\\|;:'",<.>/?]{8,}$/,
                "Mật khẩu phải bao gồm ít nhất một chữ hoa, một chữ thường, một số và một ký tự đặc biệt"
            )
            .max(16, "Mật khẩu tối đa 16 ký tự"),
        changepassword: Yup.string()
            .required(
                formatMessage({
                    defaultMessage: "Vui lòng nhập lại mật khẩu mới",
                })
            )
            .when("password", {
                is: (val) => (val && val.length > 0 ? true : false),
                then: Yup.string().oneOf(
                    [Yup.ref("password")],
                    formatMessage({
                        defaultMessage: "Hai mật khẩu phải trùng khớp nhau",
                    })
                ),
            }),
    } : {
        suboldpassword: Yup.string()
            .min(6, formatMessage({ defaultMessage: 'Mật khẩu cũ tối thiểu {min} ký tự' }, {
                min: 6
            }))
            .max(50, formatMessage({
                defaultMessage: "Nhiều nhất {max} ký tự",
            }, {
                max: 50
            }))
            .required(
                formatMessage({ defaultMessage: 'Vui lòng nhập mật khẩu cũ' })
            ),
        subpassword: Yup.string()
            .min(6, formatMessage({ defaultMessage: 'Mật khẩu mới tối thiểu {min} ký tự' }, {
                min: 6
            }))
            .max(50, formatMessage({
                defaultMessage: "Nhiều nhất {min} ký tự",
            }, {
                min: 50
            }))
            .required(
                formatMessage({ defaultMessage: 'Vui lòng nhập mật khẩu mới' })
            ),
        subchangepassword: Yup.string()
            .required(
                formatMessage({
                    defaultMessage: "Vui lòng nhập lại mật khẩu mới",
                })
            )
            .when("subpassword", {
                is: (val) => (val && val.length > 0 ? true : false),
                then: Yup.string().oneOf(
                    [Yup.ref("subpassword")],
                    formatMessage({
                        defaultMessage: "Hai mật khẩu phải trùng khớp nhau",
                    })
                ),
            })
    });


    return (
        <>
            <Helmet
                titleTemplate={formatMessage({ defaultMessage: "Đổi mật khẩu" }) + "- UpS"}
                defaultTitle={formatMessage({ defaultMessage: "Đổi mật khẩu" }) + "- UpS"}
            >
                <meta name="description" content={formatMessage({ defaultMessage: "Đổi mật khẩu" }) + "- UpS"} />
            </Helmet>
            <Card>
                <CardHeader title={formatMessage({ defaultMessage: "Đổi mật khẩu" })} />
                <CardBody style={{ padding: 24, margin: 0 }} className='row' >
                    <div className='col-9' >
                        <Formik
                            initialValues={{
                                email: user?.email || '--',
                                oldpassword: '',
                                password: '',
                                changepassword: '',
                                suboldpassword: '',
                                subpassword: '',
                                subchangepassword: ''
                            }}
                            validationSchema={ValidateSchema}
                            onSubmit={async (values) => {
                                console.log('vaoday')
                                if (!user?.is_subuser) {
                                    let { data } = await mutate({
                                        variables: {
                                            newPassword: values.password,
                                            oldPassword: values.oldpassword
                                        }
                                    })
                                    if (data?.userChangePassword?.success) {
                                        addToast(data?.userChangePassword?.message, { appearance: 'success' });
                                        history.push('/logout')
                                    } else {
                                        addToast(data?.userChangePassword?.message || formatMessage({ defaultMessage: 'Đổi mật khẩu không thành công' }), { appearance: 'error' });
                                    }
                                } else {
                                    let { data } = await subuserChangePassword({
                                        variables: {
                                            subuserChangePasswordInput: {
                                                password: values.subpassword,
                                                oldpassword: values.suboldpassword
                                            }
                                        }
                                    })
                                    if (data?.subuserChangePassword?.success) {
                                        addToast(data?.subuserChangePassword?.message, { appearance: 'success' });
                                        history.push('/logout')
                                    } else {
                                        addToast(data?.subuserChangePassword?.message || formatMessage({ defaultMessage: 'Đổi mật khẩu không thành công' }), { appearance: 'error' });
                                    }
                                }
                            }}
                        >
                            {
                                ({ handleSubmit, errors }) => {
                                    console.log(errors)
                                    return <>
                                        {!user?.is_subuser && <><div className="row d-flex align-items-center mb-8">
                                            <div className="col-4 text-right">
                                                Email
                                            </div>
                                            <div className="col-8">
                                                <Field
                                                    name="email"
                                                    component={InputVertical}
                                                    placeholder=""
                                                    label={''}
                                                    disabled={true}
                                                    type="text"
                                                />
                                            </div>
                                        </div>
                                        <div className="row d-flex align-items-center mb-8">
                                            <div className="col-4 text-right">
                                                {formatMessage({ defaultMessage: 'Mật khẩu cũ' })} <span className="text-danger">*</span>
                                            </div>
                                            <div className="col-8">
                                                <div style={{ position: 'relative' }}>
                                                    <Field
                                                        name="oldpassword"
                                                        component={InputVertical}
                                                        style={{}}
                                                        placeholder={formatMessage({ defaultMessage: "Nhập mật khẩu cũ" })}
                                                        label={''}
                                                        required={true}
                                                        disabled={loading}
                                                        type={showPass ? 'text' : "password"}
                                                    />
                                                    <a style={{ position: 'absolute', zIndex: 9, right: 0, top: -6, padding: 18 }} onClick={e => { setShowPass(!showPass) }} ><i className={showPass ? "far fa-eye text-dark" : "far fa-eye-slash"}></i></a>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="row d-flex align-items-center mb-8">
                                            <div className="col-4 text-right">
                                                {formatMessage({ defaultMessage: "Mật khẩu mới" })} <span className="text-danger">*</span>
                                            </div>
                                            <div className="col-8">
                                                <div style={{ position: 'relative' }}>
                                                    <Field
                                                        name="password"
                                                        component={InputVertical}
                                                        style={{}}
                                                        placeholder={formatMessage({ defaultMessage: "Nhập mật khẩu mới" })}
                                                        label={''}
                                                        required={true}
                                                        disabled={loading}
                                                        type={showPassNew ? 'text' : "password"}
                                                    />
                                                    <a style={{ position: 'absolute', zIndex: 9, right: 0, top: -6, padding: 18 }} onClick={e => { setShowPassNew(!showPassNew) }} ><i className={showPassNew ? "far fa-eye text-dark" : "far fa-eye-slash"}></i></a>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="row d-flex align-items-center mb-8">
                                            <div className="col-4 text-right">
                                                {formatMessage({ defaultMessage: "Nhập lại mật khẩu mới" })} <span className="text-danger">*</span>
                                            </div>
                                            <div className="col-8">
                                                <div style={{ position: 'relative' }}>
                                                    <Field
                                                        name="changepassword"
                                                        component={InputVertical}
                                                        placeholder={formatMessage({ defaultMessage: "Nhập lại mật khẩu mới" })}
                                                        style={{}}
                                                        label={''}
                                                        disabled={loading}
                                                        type={showConfirmPass ? 'text' : "password"}
                                                        required={true}
                                                    />
                                                    <a style={{ position: 'absolute', zIndex: 9, right: 0, top: -6, padding: 18 }} onClick={e => { setShowConfirmPass(!showConfirmPass) }} ><i className={showConfirmPass ? "far fa-eye text-dark" : "far fa-eye-slash"}></i></a>
                                                </div>
                                            </div>
                                        </div>
                                        </>}
                                        {!!user?.is_subuser && <>
                                        <div className="row d-flex align-items-center mb-8">
                                            <div className="col-4 text-right">
                                                {formatMessage({ defaultMessage: 'Mật khẩu cũ' })} <span className="text-danger">*</span>
                                            </div>
                                            <div className="col-8">
                                                <div style={{ position: 'relative' }}>
                                                    <Field
                                                        name="suboldpassword"
                                                        component={InputVertical}
                                                        style={{}}
                                                        placeholder={formatMessage({ defaultMessage: "Nhập mật khẩu cũ" })}
                                                        label={''}
                                                        required={true}
                                                        disabled={loading}
                                                        type={showPass ? 'text' : "password"}
                                                    />
                                                    <a style={{ position: 'absolute', zIndex: 9, right: 0, top: -6, padding: 18 }} onClick={e => { setShowPass(!showPass) }} ><i className={showPass ? "far fa-eye text-dark" : "far fa-eye-slash"}></i></a>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="row d-flex align-items-center mb-8">
                                            <div className="col-4 text-right">
                                                {formatMessage({ defaultMessage: "Mật khẩu mới" })} <span className="text-danger">*</span>
                                            </div>
                                            <div className="col-8">
                                                <div style={{ position: 'relative' }}>
                                                    <Field
                                                        name="subpassword"
                                                        component={InputVertical}
                                                        style={{}}
                                                        placeholder={formatMessage({ defaultMessage: "Nhập mật khẩu mới" })}
                                                        label={''}
                                                        required={true}
                                                        disabled={loading}
                                                        type={showPassNew ? 'text' : "password"}
                                                    />
                                                    <a style={{ position: 'absolute', zIndex: 9, right: 0, top: -6, padding: 18 }} onClick={e => { setShowPassNew(!showPassNew) }} ><i className={showPassNew ? "far fa-eye text-dark" : "far fa-eye-slash"}></i></a>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="row d-flex align-items-center mb-8">
                                            <div className="col-4 text-right">
                                                {formatMessage({ defaultMessage: "Nhập lại mật khẩu mới" })} <span className="text-danger">*</span>
                                            </div>
                                            <div className="col-8">
                                                <div style={{ position: 'relative' }}>
                                                    <Field
                                                        name="subchangepassword"
                                                        component={InputVertical}
                                                        placeholder={formatMessage({ defaultMessage: "Nhập lại mật khẩu mới" })}
                                                        style={{}}
                                                        label={''}
                                                        disabled={loading}
                                                        type={showConfirmPass ? 'text' : "password"}
                                                        required={true}
                                                    />
                                                    <a style={{ position: 'absolute', zIndex: 9, right: 0, top: -6, padding: 18 }} onClick={e => { setShowConfirmPass(!showConfirmPass) }} ><i className={showConfirmPass ? "far fa-eye text-dark" : "far fa-eye-slash"}></i></a>
                                                </div>
                                            </div>
                                        </div>
                                        </>}
                                        <button type="submit" className="btn btn-primary" style={{ float: 'right', width: 150, height: 38 }}
                                            disabled={loading}
                                            onClick={handleSubmit}>{loading ? <span className="spinner spinner-white mr-4"></span> : formatMessage({ defaultMessage: 'Cập nhật' })}</button>
                                    </>
                                }
                            }
                        </Formik >
                    </div>
                </CardBody>
            </Card >
        </>
    )
}
