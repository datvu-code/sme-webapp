/*
 * Created by duydatpham@gmail.com on 22/05/2021
 * Copyright (c) 2021 duydatpham@gmail.com
 */

import { useMutation } from '@apollo/client';
import dayjs from "dayjs";
import { useFormik } from "formik";
import React, { Fragment, useEffect, useState } from "react";
import { Helmet } from 'react-helmet-async';
import { injectIntl } from "react-intl";
import { connect } from "react-redux";
import { Link, useHistory } from "react-router-dom";
import { useToasts } from 'react-toast-notifications';
import * as Yup from "yup";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import { LanguageSelectorDropdown } from "../../../../_metronic/layout/components/extras/dropdowns/LanguageSelectorDropdown";
import firebase, { auth } from '../../../../firebase';
import auth_checkEmailExist from "../../../../graphql/auth_checkEmailExist";
import auth_createUserByEmailPassword from "../../../../graphql/auth_createUserByEmailPassword";
import auth_registerSSO from '../../../../graphql/auth_registerSSO';
import AUTH_SSO from '../../../../graphql/authen-sso';
import mutate_sendOtpCreateUser from "../../../../graphql/mutate_sendOtpCreateUser";
import { actions } from "../_redux/authRedux";

function Register(props) {
    const history = useHistory();
    const { addToast, removeAllToasts } = useToasts();
    const [mutationAuthen] = useMutation(AUTH_SSO)
    const [mutationRegister] = useMutation(auth_registerSSO)
    const [mutateCheckEmailExist, { loading: loadingCheckEmailExist }] = useMutation(auth_checkEmailExist);
    const [mutateCreateUserByEmailPassword, { loading: loadingCreateUserByEmailPassword }] = useMutation(auth_createUserByEmailPassword);
    const [sendOtpCreateUser] = useMutation(mutate_sendOtpCreateUser);
    const { intl } = props;
    const [loading, setLoading] = useState(false);
    const [showPass, setShowPass] = useState(false);
    const [showConfirmPass, setShowConfirmPass] = useState(false);
    const [action, setAction] = useState('');
    const [isOtpSent, setIsOtpSent] = useState(false);
    const [isButtonDisabled, setIsButtonDisabled] = useState(false);
    const [timer, setTimer] = useState(0);

    const RegisterSchema = Yup.object().shape({
        email: Yup.string()
            .email(intl.formatMessage({
                defaultMessage: "Email không hợp lệ",
            }))
            .required(
                intl.formatMessage({
                    defaultMessage: "Vui lòng nhập email",
                })
            ),
        otp: Yup.number()
            .required(
                intl.formatMessage({
                    defaultMessage: "Vui lòng nhập mã xác minh",
                })
            ),
        password: Yup.string()
            .required(
                intl.formatMessage({
                    defaultMessage: "Vui lòng nhập mật khẩu",
                })
            )
            .min(8, "Mật khẩu tối thiểu 8 ký tự")
            .max(16, "Mật khẩu tối đa 16 ký tự")
            .matches(
                /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[`~!@#$%^&*()\-_=+\[\]{}\\|;:'",<.>/?])[A-Za-z\d`~!@#$%^&*()\-_=+\[\]{}\\|;:'",<.>/?]{8,}$/,
                "Mật khẩu phải bao gồm ít nhất một chữ hoa, một chữ thường, một số và một ký tự đặc biệt"
            ),
        confirmPassword: Yup.string()
            .required(
                intl.formatMessage({
                    defaultMessage: "Vui lòng nhập lại mật khẩu mới",
                })
            )
            .when("password", {
                is: (val) => (val && val.length > 0 ? true : false),
                then: Yup.string().oneOf(
                    [Yup.ref("password")],
                    intl.formatMessage({ defaultMessage: "2 mật khẩu phải trùng khớp nhau" })
                ),
            }),
    });

    const enableLoading = (provider) => {
        setLoading(provider);
    };

    const disableLoading = () => {
        setLoading(false);
    };

    async function onAuthStateChanged(user) {
        if (!!user && action != 'register-email') {
            try {
                let idToken = await user.getIdToken(true)
                formik.setSubmitting(true);
                enableLoading(user.providerData[0].providerId);
                let res;

                if (action === 'register-email') {
                    res = await mutationAuthen({
                        variables: {
                            firebase_id: user.uid,
                            idToken,
                            provider: user.providerData[0].providerId
                        }
                    })
                } else {
                    res = await mutationRegister({
                        variables: {
                            firebase_id: user.uid,
                            idToken,
                            provider: user.providerData[0].providerId
                        }
                    })
                }
                console.log('res', res)
                if (res?.data?.registerSSO?.success) {
                    let newIdToken = await user.getIdToken(true)
                    console.log('newIdToken', newIdToken)
                    props.login(newIdToken)
                    let _now = Date.now()
                    localStorage.setItem('last_login', _now)
                    !!window.changeLastLogin && window.changeLastLogin(_now)
                } else {
                    addToast(res?.data?.registerSSO?.message, { appearance: 'error' });
                    throw new Error(res?.data?.registerSSO?.message);
                }
            } catch (error) {
                console.log('error', error)
                auth.signOut()
                formik.setStatus(
                    error.message
                );
                formik.setSubmitting(false);
                disableLoading()
            } finally {
                disableLoading()
                formik.setSubmitting(false);
            }
        } else {
        }
    }

    useEffect(() => {
        const subscriberStateChanged = auth.onAuthStateChanged(onAuthStateChanged);
        return () => {
            subscriberStateChanged()
        }; // unsubscribe on unmount
    }, []);

    const getInputClasses = (fieldname) => {
        if (formik.touched[fieldname] && formik.errors[fieldname]) {
            return "is-invalid";
        }

        return "";
    };

    const _registerWithGoogle = async () => {
        formik.setSubmitting(true);
        try {
            setAction('register-google');
            await auth.signInWithPopup(
                new firebase.auth.GoogleAuthProvider(),
            );
        } catch (error) {
            disableLoading();
            formik.setSubmitting(false);
        }
    }

    const _registerWithMicrosoft = async () => {
        formik.setSubmitting(true);
        try {
            setAction('register-microsoft');
            await auth.signInWithPopup(
                new firebase.auth.OAuthProvider('microsoft.com'),
            );
        } catch (error) {
            addToast(error.message, { appearance: 'error' });
            disableLoading();
            formik.setSubmitting(false);
        }
    }

    function handleCaptcha(e) {
        e.preventDefault();
        if (!formik.values.email) {
            return;
        }
        grecaptcha.ready(function () {
            grecaptcha.execute(process.env.REACT_APP_CAPTCHA_KEY, { action: 'submit' }).then(async function (token) {
                let { data } = await sendOtpCreateUser({
                    variables: {
                        email: formik.values.email,
                        token
                    }
                })
                if (!data.sendOtpCreateUser.success) {
                    addToast(data.sendOtpCreateUser.message, { appearance: 'error' })
                    return;
                } else {
                    addToast(intl.formatMessage({ defaultMessage: 'Mã OTP đã được gửi đến email của bạn' }), { appearance: 'success' })
                }
                setIsOtpSent(true);
                setTimer(120)
                setIsButtonDisabled(true)
            });
        });
    }

    useEffect(() => {
        let countdownInterval;
        if (timer > 0) {
            countdownInterval = setInterval(() => {
                setTimer((prevTime) => {
                    if (prevTime <= 1) {
                        clearInterval(countdownInterval);
                        setIsButtonDisabled(false);
                        return 0;
                    }
                    return prevTime - 1;
                });
            }, 1000);
        }

        return () => clearInterval(countdownInterval);
    }, [timer]);

    const formik = useFormik({
        initialValues: {
            email: '',
            password: '',
            confirmPassword: ''
        },
        validationSchema: RegisterSchema,
        onSubmit: async (values, { setStatus, setSubmitting }) => {
            let { data: dataCreateUser } = await mutateCreateUserByEmailPassword({
                variables: {
                    email: values?.email,
                    password: values?.password,
                    otp: `${values?.otp}`
                }
            })

            if (!!dataCreateUser?.createUserByEmailPassword?.success) {
                addToast(intl.formatMessage({ defaultMessage: 'Đăng ký thành công' }), { appearance: 'success' })
                setStatus();
                enableLoading('email');
                history.push('/auth/login')
            } else {
                removeAllToasts();
                addToast(dataCreateUser?.createUserByEmailPassword?.message, { appearance: 'error' })
            }
        },
    });
    return (
        <Fragment>
            <Helmet
                titleTemplate={`${intl.formatMessage({ defaultMessage: 'Đăng ký' })} - UpS`}
                defaultTitle={`${intl.formatMessage({ defaultMessage: 'Đăng ký' })} - UpS`}
            >
                <meta name="description" content={`${intl.formatMessage({ defaultMessage: 'Đăng ký' })} - UpS`} />
            </Helmet>
            <div className="d-flex flex-column flex-root">
                <div
                    className="login login-1 login-signin-on d-md-flex bg-white h-100"
                    id="kt_login"
                >
                    <div
                        className="login-aside d-flex flex-row-auto bgi-size-cover bgi-position-center bgi-no-repeat"
                        style={{
                            backgroundImage: `url(${toAbsoluteUrl("/media/logos/login_bg.jpg")})`,
                        }}
                    >
                        {/* <div className="d-flex flex-row-fluid flex-column justify-content-center align-items-center">
                            <img src={toAbsoluteUrl("/media/logos/login_image.svg")} style={{ maxWidth: 600, maxHeight: 600 }} />

                        </div> */}
                    </div>
                    <div className="d-flex flex-column position-relative p-md-30 p-10 overflow-hidden">
                        <div style={{ position: 'absolute', top: 15, right: '7.5rem' }}>
                            <LanguageSelectorDropdown showName={true} />
                        </div>
                        <div className="d-flex flex-column-fluid " style={{ justifyContent: 'center' }} >
                            <div className="login-form login-signin" id="kt_login_signin_form">
                                <div className="d-flex justify-content-center">
                                    <h1 className="font-size-h1 font-weight-boldest">
                                        {intl.formatMessage({ defaultMessage: 'Đăng ký' })}
                                    </h1>
                                </div>

                                <form
                                    onSubmit={formik.handleSubmit}
                                    className="form fv-plugins-bootstrap fv-plugins-framework"
                                >
                                    {
                                        formik.status ? (
                                            <div className="mb-2 fv-plugins-message-container">
                                                <div className="fv-help-block " ><i className="fv-help-block  flaticon2-warning font-weight-boldest" />&ensp;{formik.status}</div>
                                            </div>
                                        ) : <div className="mb-2 fv-plugins-message-container">
                                            <div className="fv-help-block " >&ensp;</div>
                                        </div>
                                    }

                                    <div className="form-group fv-plugins-icon-container">
                                        <label style={{ fontSize: 14, fontWeight: 600 }}>{intl.formatMessage({ defaultMessage: 'Email đăng ký' })}</label>
                                        <div style={{ position: 'relative' }} >
                                            <input
                                                placeholder={intl.formatMessage({ defaultMessage: "Email đăng ký" })}
                                                type="email"
                                                className={`form-control form-control-solid h-auto py-5 px-6`}
                                                disabled={loadingCreateUserByEmailPassword || loadingCheckEmailExist || formik.isSubmitting}
                                                name="email"
                                                onBlurCapture={async (e) => {
                                                    formik.setStatus();
                                                    if (!!formik.errors.email) return;
                                                    let { data: dataCheckEmailExist } = await mutateCheckEmailExist({
                                                        variables: {
                                                            email: formik.values.email
                                                        }
                                                    })

                                                    if (!!dataCheckEmailExist?.checkEmailExist?.isExist) {
                                                        formik.setStatus(intl.formatMessage({ defaultMessage: 'Tài khoản đã tồn tại' }))
                                                    } else {
                                                        if (dataCheckEmailExist?.checkEmailExist?.last_send_otp_at) {
                                                            setIsOtpSent(true)
                                                            const lastSendOtpTime = dataCheckEmailExist?.checkEmailExist?.last_send_otp_at;
                                                            const currentTime = dayjs().unix() * 1000;
                                                            const timeDifference = currentTime - lastSendOtpTime;
                                                            const twoMinutes = 2 * 60 * 1000;
                                                            if (timeDifference < twoMinutes) {
                                                                const remainingTime = twoMinutes - timeDifference;
                                                                setIsButtonDisabled(true);
                                                                setTimer(Math.floor(remainingTime / 1000));

                                                                setTimeout(() => {
                                                                    setIsButtonDisabled(false);
                                                                    setTimer(0);
                                                                }, remainingTime);
                                                            }
                                                        } else {
                                                            setIsButtonDisabled(false);
                                                            setTimer(0);
                                                            setIsOtpSent(false)
                                                        }
                                                    }
                                                }}
                                                {...formik.getFieldProps("email")}
                                            />
                                            {loadingCheckEmailExist && <span style={{ position: 'absolute', right: 0, top: 8, padding: 18 }} className="ml-3 spinner"></span>}
                                            {formik.touched.email && formik.errors.email ? (
                                                <div className="fv-plugins-message-container">
                                                    <div className="fv-help-block">{formik.errors.email}</div>
                                                </div>
                                            ) : null}
                                        </div>
                                    </div>
                                    <div className="form-group fv-plugins-icon-container">
                                        <label style={{ fontSize: 14, fontWeight: 600 }}>{intl.formatMessage({ defaultMessage: 'Mã xác minh email' })}</label>
                                        <div style={{ position: 'relative' }} >
                                            <input
                                                placeholder={intl.formatMessage({ defaultMessage: 'Nhập mã xác minh' })}
                                                type={'number'}
                                                className={`form-control form-control-solid h-auto py-5 pl-6 pr-14 custom-input-otp`}
                                                // disabled={loadingCreateUserByEmailPassword || formik.isSubmitting}
                                                name="otp"
                                                {...formik.getFieldProps("otp")}
                                            />
                                            <a
                                                className={`text-primary ${isButtonDisabled || !!formik.errors.email ? 'disabled' : ''}`}
                                                style={{ position: 'absolute', right: 0, top: 0, padding: 18 }}
                                                onClick={handleCaptcha}
                                            // className={isButtonDisabled || !formik.values.email ? 'disabled' : ''}
                                            >
                                                {isButtonDisabled
                                                    ? `Gửi lại mã sau ${timer} s`
                                                    : (isOtpSent ? 'Gửi lại mã' : 'Gửi mã')}
                                            </a>
                                        </div>
                                        {formik.touched.otp && formik.errors.otp ? (
                                            <div className="fv-plugins-message-container">
                                                <div className="fv-help-block">{formik.errors.otp}</div>
                                            </div>
                                        ) : null}
                                    </div>
                                    <div className="form-group fv-plugins-icon-container">
                                        <label style={{ fontSize: 14, fontWeight: 600 }}>{intl.formatMessage({ defaultMessage: 'Mật khẩu' })}</label>
                                        <div style={{ position: 'relative' }} >
                                            <input
                                                placeholder={intl.formatMessage({ defaultMessage: 'Mật khẩu' })}
                                                type={showPass ? 'text' : "password"}
                                                className={`form-control form-control-solid h-auto py-5 pl-6 pr-14`}
                                                disabled={loadingCreateUserByEmailPassword || formik.isSubmitting}
                                                name="password"
                                                {...formik.getFieldProps("password")}
                                            />
                                            <a style={{ position: 'absolute', right: 0, top: 0, padding: 18 }} onClick={e => { setShowPass(!showPass) }} ><i className={showPass ? "far fa-eye text-dark" : "far fa-eye-slash"}></i></a>
                                        </div>
                                        {formik.touched.password && formik.errors.password ? (
                                            <div className="fv-plugins-message-container">
                                                <div className="fv-help-block">{formik.errors.password}</div>
                                            </div>
                                        ) : null}
                                    </div>
                                    <div className="form-group fv-plugins-icon-container">
                                        <label style={{ fontSize: 14, fontWeight: 600 }}>{intl.formatMessage({ defaultMessage: 'Xác thực mật khẩu' })}</label>
                                        <div style={{ position: 'relative' }} >
                                            <input
                                                placeholder={intl.formatMessage({ defaultMessage: 'Nhập lại mật khẩu' })}
                                                type={showConfirmPass ? 'text' : "password"}
                                                disabled={loadingCreateUserByEmailPassword || formik.isSubmitting}
                                                className={`form-control form-control-solid h-auto py-5 pl-6 pr-14`}
                                                name="confirmPassword"
                                                {...formik.getFieldProps("confirmPassword")}
                                            />
                                            <a style={{ position: 'absolute', right: 0, top: 0, padding: 18 }} onClick={e => { setShowConfirmPass(!showConfirmPass) }} ><i className={showConfirmPass ? "far fa-eye text-dark" : "far fa-eye-slash"}></i></a>
                                        </div>
                                        {formik.touched.confirmPassword && formik.errors.confirmPassword ? (
                                            <div className="fv-plugins-message-container">
                                                <div className="fv-help-block">{formik.errors.confirmPassword}</div>
                                            </div>
                                        ) : null}
                                    </div>
                                    <div className="form-group d-flex flex-wrap justify-content-between align-items-center">
                                        <button
                                            id="kt_login_signin_submit"
                                            type="submit"
                                            disabled={loadingCreateUserByEmailPassword || formik.isSubmitting || loading == 'email'}
                                            className={`btn btn-primary font-weight-bold px-9 py-4 btn-block`}
                                        >
                                            <span className="font-weight-boldest">{intl.formatMessage({ defaultMessage: 'Đăng ký' })}</span>
                                            {
                                                (loadingCreateUserByEmailPassword || formik.isSubmitting || loading == 'email') && <span className="ml-3 spinner spinner-white"></span>
                                            }
                                        </button>
                                    </div>
                                    {/* <div className="form-group">
                                        <div className="text-center">{intl.formatMessage({ defaultMessage: 'hoặc đăng ký nhanh bằng' })}</div>
                                    </div>
                                    <div className="form-group d-flex flex-wrap justify-content-center align-items-center">
                                        <button
                                            id="kt_login_signin_submit"
                                            type="submit"
                                            disabled={formik.isSubmitting}
                                            className={`p-8`}
                                            style={{ backgroundColor: '#fff', position: 'relative' }}
                                            onClick={_registerWithGoogle}
                                        >
                                            <span>
                                                <img
                                                    style={{ width: 30 }}
                                                    src={toAbsoluteUrl(
                                                        '/media/icons/ic-google.svg'
                                                    )}
                                                />
                                            </span>
                                        </button>
                                        <button
                                            id="kt_login_signin_submit_microsoft"
                                            disabled={formik.isSubmitting}
                                            className={`p-8`}
                                            style={{
                                                backgroundColor: '#fff',
                                                position: 'relative',
                                            }}
                                            onClick={(e) => {
                                                e.preventDefault()
                                                _registerWithMicrosoft()
                                            }}
                                        >
                                            <span>
                                                <img style={{ width: 30 }} src={toAbsoluteUrl('/media/icons/ic-microsoft.svg')}/>
                                            </span>
                                        </button>
                                    </div> */}
                                    <div className="form-group d-flex flex-wrap justify-content-center align-items-center">
                                        <span className="font-weight-boldest mr-2">{intl.formatMessage({ defaultMessage: 'Nếu bạn đã có tài khoản' })},</span>
                                        <span>
                                            <Link
                                                to="/auth/login"
                                                className="font-weight-boldest text-info text-hover-info"
                                                id="kt_login_forgot"
                                            >
                                                <span>{intl.formatMessage({ defaultMessage: 'Đăng nhập' })}</span>
                                            </Link>
                                        </span>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Fragment>
    );
}

export default injectIntl(connect(null, actions)(Register));
