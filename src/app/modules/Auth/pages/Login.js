/*
 * Created by duydatpham@gmail.com on 22/05/2021
 * Copyright (c) 2021 duydatpham@gmail.com
 */

import { useMutation } from '@apollo/client';
import FingerprintJS from '@fingerprintjs/fingerprintjs';
import { useFormik } from 'formik';
import queryString from 'querystring';
import React, { Fragment, useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { FormattedMessage, injectIntl } from 'react-intl';
import { connect, useDispatch } from 'react-redux';
import { Link, useHistory, useLocation } from 'react-router-dom';
import { useToasts } from 'react-toast-notifications';
import * as Yup from 'yup';
import { toAbsoluteUrl } from '../../../../_metronic/_helpers';
import { LanguageSelectorDropdown } from '../../../../_metronic/layout/components/extras/dropdowns/LanguageSelectorDropdown';
import firebase, { auth } from '../../../../firebase';
import auth_checkEmailExist from '../../../../graphql/auth_checkEmailExist';
import AUTH_SSO from '../../../../graphql/authen-sso';
import mutate_authEmailAndPassword from '../../../../graphql/mutate_authEmailAndPassword';
import getCustomToken from '../../../../utils/getCustomToken';
import { getUserByToken } from '../_redux/authCrud';
import { actions } from '../_redux/authRedux';
import Lottie from 'lottie-react';

function Login(props) {
    const [mutationAuthen] = useMutation(AUTH_SSO);
    const [authEmailAndPassword] = useMutation(mutate_authEmailAndPassword);
    const [
        mutateCheckEmailExist,
    ] = useMutation(auth_checkEmailExist);
    const { intl } = props;
    const location = useLocation();
    const history = useHistory();
    const dispatch = useDispatch();
    let { source, state, redirect_uri } = queryString.parse(
        location.search.slice(1, location.search.length)
    );
    const [loading, setLoading] = useState(false);
    const [showPass, setShowPass] = useState(false);
    const [attemptNum, setAttempNum] = useState(0);
    const [visitorId, setVisitorId] = useState(null);
    const { addToast } = useToasts();

    FingerprintJS.load()
        .then(fp => fp.get())
        .then(result => {
            // This is the visitor identifier
            const visitorId = result.visitorId;
            setVisitorId(visitorId)
        })
        .catch(error => {
            console.error('Error generating visitor ID:', error);
        });

    const LoginSchema = Yup.object().shape({
        email: Yup.string()
            .email(
                intl.formatMessage({
                    defaultMessage: 'Email không hợp lệ',
                })
            )
            .required(
                intl.formatMessage({
                    defaultMessage: 'Vui lòng nhập email',
                })
            ),
        password: Yup.string()
            .required(
                intl.formatMessage({
                    defaultMessage: 'Vui lòng nhập mật khẩu',
                })
            ),
    });

    const enableLoading = (provider) => {
        setLoading(provider);
    };

    const disableLoading = () => {
        setLoading(false);
    };

    async function onAuthStateChanged(user) {
        console.log('user', user)

        if (!!user) {
            try {
                let idToken = await user?.getIdToken(true);
                const providerId = await user?.getIdTokenResult();
                if (['google.com', 'microsoft.com'].includes(providerId?.signInProvider)) {
                    formik.setSubmitting(true);
                    enableLoading(user?.providerData[0].providerId);

                    let res = await mutationAuthen({
                        variables: {
                            firebase_id: user?.uid,
                            idToken,
                            provider: user?.providerData[0].providerId,
                        },
                    });
                    if (!!res?.data?.authSSO?.user_id) {
                        await firebase.auth().signInWithCustomToken(res?.data?.authSSO?.access_token).then(async user => {
                            props.login(user?.user?.Aa);
                        })
                        let _now = Date.now();
                        localStorage.setItem('last_login', _now);
                        !!window.changeLastLogin && window.changeLastLogin(_now);
                        if (source == 'chat') {
                            getCustomToken((token) => {
                                if (!!token) {
                                    window.location.replace(
                                        `${process.env.REACT_APP_CHAT_ENDPOINT
                                        }/verify-token?uid=${user?.id
                                        }&token=${idToken}&isSubUser=${!!user?.is_subuser}&customToken=${token}`
                                    );
                                } else {
                                    window.location.replace(
                                        `${process.env.REACT_APP_CHAT_ENDPOINT
                                        }/verify-token?uid=${user?.id
                                        }&token=${idToken}&isSubUser=${!!user?.is_subuser}`
                                    );
                                }
                            });
                        }
                        else if (source == 'extension') {
                            getCustomToken((token) => {
                                if (!!token) {
                                    window.open(`${redirect_uri}?uid=${user?.id}&token=${jwtToken}&isSubUser=${!!user?.is_subuser}&refreshToken=${refreshToken}&customToken=${token}&state=${state}`, "_blank");
                                } else {
                                    window.open(`${redirect_uri}?uid=${user?.id}&token=${jwtToken}&refreshToken=${refreshToken}&isSubUser=${!!user?.is_subuser}&state=${state}`, "_blank");
                                }
                            });
                        }
                    } else {
                        throw new Error(
                            res?.errors?.[0]?.message ||
                            intl.formatMessage({
                                defaultMessage:
                                    'Tài khoản này không có trong hệ thống',
                            })
                        );
                    }
                }
            } catch (error) {
                console.log('error', error);
                auth.signOut();
                formik.setStatus(error.message);
                formik.setSubmitting(false);
                disableLoading();
            }
        } else {
            props.logout();
        }
    }

    useEffect(() => {
        const subscriberStateChanged = auth.onAuthStateChanged(
            onAuthStateChanged
        );
        return () => {
            subscriberStateChanged();
        }; // unsubscribe on unmount
    }, []);

    const formik = useFormik({
        initialValues: {
            email: '',
            password: '',
        },
        validationSchema: LoginSchema,
        onSubmit: async (values, { setStatus, setSubmitting }) => {
            enableLoading('password');
            localStorage.removeItem('jwt')
            try {
                if (attemptNum >= 5) {
                    grecaptcha.ready(function () {
                        grecaptcha
                            .execute(
                                process.env.REACT_APP_CAPTCHA_KEY,
                                { action: 'submit' }
                            )
                            .then(async function (token) {
                                let { data } = await authEmailAndPassword({
                                    variables: {
                                        email: values.email,
                                        password: values.password,
                                        token,
                                        device_id: visitorId
                                    },
                                });
                                setLoading(false);
                                if (data?.authEmailAndPassword?.success) {
                                    if (data?.authEmailAndPassword?.is_second_factor) {
                                        history.push({
                                            pathname: '/notify',
                                            state: {
                                                email: values.email,
                                                password: values.password // Add password to the state if needed
                                            }
                                        });
                                        disableLoading();
                                        return;
                                    }
                                    await firebase.auth().signInWithCustomToken(data?.authEmailAndPassword?.access_token).then(async user => {
                                        localStorage.setItem('jwt', user?.user?.Aa);
                                        dispatch(props.login(user?.user?.Aa));
                                        history.push('/');
                                        return user;
                                    })
                                    disableLoading();
                                } else {
                                    addToast(
                                        data?.authEmailAndPassword?.message ||
                                        intl.formatMessage({
                                            defaultMessage:
                                                'Tên đăng nhập hoặc mật khẩu không chính xác',
                                        }),
                                        { appearance: 'error' }
                                    );
                                    let { data: dataCheckEmailExist } = await mutateCheckEmailExist({ variables: { email: values.email } });
                                    if (!!dataCheckEmailExist?.checkEmailExist?.attempts) {
                                        setAttempNum(dataCheckEmailExist?.checkEmailExist?.attempts)
                                    }
                                    disableLoading();
                                }
                            });
                    });
                    return;
                }
                let { data } = await authEmailAndPassword({
                    variables: {
                        email: values.email,
                        password: values.password,
                        device_id: visitorId
                    },
                });
                if (data?.authEmailAndPassword?.success) {
                    await firebase.auth().signInWithCustomToken(data?.authEmailAndPassword?.access_token).then(async user => {
                        localStorage.setItem('jwt', user?.user?.Aa);
                        if (data?.authEmailAndPassword?.is_second_factor) {
                            history.push({
                                pathname: '/notify',
                                state: {
                                    email: values.email,
                                    password: values.password // Add password to the state if needed
                                }
                            });
                            disableLoading();
                            return;
                        }
                        dispatch(props.login(user?.user?.Aa));
                        getUserByToken().then(_data => {
                            !!_data && dispatch(props.fulfillUser(_data));
                        })
                        history.push('/');
                        return user;
                    })
                    disableLoading();
                } else {
                    addToast(
                        data?.authEmailAndPassword?.message ||
                        intl.formatMessage({
                            defaultMessage:
                                'Tài khoản hoặc mật khẩu không chính xác',
                        }),
                        { appearance: 'error' }
                    );
                    let { data: dataCheckEmailExist } = await mutateCheckEmailExist({ variables: { email: values.email } });
                    if (!!dataCheckEmailExist?.checkEmailExist?.attempts) {
                        setAttempNum(dataCheckEmailExist?.checkEmailExist?.attempts)
                    }
                    disableLoading();
                }
            } catch (error) {
                setStatus(
                    // error.message
                    intl.formatMessage({
                        defaultMessage:
                            'Tài khoản hoặc mật khẩu không chính xác',
                    })
                );
                disableLoading();
                setSubmitting(false);
            }
        },
    });

    const _loginWithGoogle = async () => {
        formik.setSubmitting(true);
        enableLoading('google');
        localStorage.removeItem('jwt')
        auth.signOut();
        try {
            await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());
        } catch (error) {
            disableLoading();
            formik.setSubmitting(false);
        }
    };

    const _loginWithMicrosoft = async () => {
        formik.setSubmitting(true);
        enableLoading('microsoft');
        localStorage.removeItem('jwt')
        auth.signOut();
        try {
            await auth.signInWithPopup(new firebase.auth.OAuthProvider('microsoft.com'));
        } catch (error) {
            addToast(error.message, { appearance: 'error' });
            disableLoading();
            formik.setSubmitting(false);
        }
    };

    return (
        <Fragment>
            <Helmet
                titleTemplate={`${intl.formatMessage({
                    defaultMessage: `Đăng nhập`,
                })} - UpS`}
                defaultTitle={`${intl.formatMessage({
                    defaultMessage: `Đăng nhập`,
                })} - UpS`}
            >
                <meta
                    name="description"
                    content={`${intl.formatMessage({
                        defaultMessage: `Đăng nhập`,
                    })} - UpS`}
                />
            </Helmet>
            <div className="d-flex flex-column flex-root">
                <div
                    className="login login-1 login-signin-on d-md-flex bg-white h-100"
                    id="kt_login"
                >
                    {/* <div
                        className="login-aside d-flex flex-row-auto bgi-size-cover bgi-position-center bgi-no-repeat"
                        style={{
                            backgroundImage: `url(${toAbsoluteUrl(
                                '/media/logos/login_bg.jpg'
                            )})`,
                        }}
                    >
                    </div> */}
                    <div
                        className="login-aside d-flex flex-row-auto"
                        style={{
                            height: "100vh",
                            position: 'relative',
                            overflow: "hidden",
                            backgroundImage: `url(${toAbsoluteUrl('/media/logos/login-animation-background.png')})`,
                            backgroundRepeat: 'repeat',
                            backgroundSize: 'cover',
                        }}
                    >
                        <Lottie
                            path={`${toAbsoluteUrl(
                                    '/media/logos/login-screen.json'
                                )}`} // file trong public
                            loop
                            autoplay
                            style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                width: "100%",
                                height: "100%",
                                pointerEvents: "none",
                            }}
                        />
                    </div>
                    <div className="d-flex flex-column position-relative p-md-30 p-10 overflow-hidden">
                        <div
                            style={{
                                position: 'absolute',
                                top: 15,
                                right: '7.5rem',
                            }}
                        >
                            <LanguageSelectorDropdown showName={true} />
                        </div>
                        <div
                            className="d-flex flex-column-fluid "
                            style={{ justifyContent: 'center' }}
                        >
                            <div
                                className="login-form login-signin"
                                id="kt_login_signin_form"
                            >
                                <div className="d-flex justify-content-center">
                                    <h1 className="font-size-h1 font-weight-boldest">
                                        <FormattedMessage defaultMessage="Đăng nhập" />
                                    </h1>
                                </div>
                                <form
                                    onSubmit={formik.handleSubmit}
                                    className="form fv-plugins-bootstrap fv-plugins-framework"
                                >
                                    {formik.status ? (
                                        <div className="mb-2 fv-plugins-message-container">
                                            <div className="fv-help-block ">
                                                <i className="fv-help-block  flaticon2-warning font-weight-boldest" />
                                                &ensp;{formik.status}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="mb-2 fv-plugins-message-container">
                                            <div className="fv-help-block ">
                                                &ensp;
                                            </div>
                                        </div>
                                    )}

                                    <div className="form-group fv-plugins-icon-container">
                                        <input
                                            placeholder={intl.formatMessage({
                                                defaultMessage:
                                                    'Email đăng nhập',
                                            })}
                                            type="email"
                                            className={`form-control form-control-solid h-auto py-5 px-6`}
                                            name="email"
                                            onBlurCapture={async (e) => {
                                                if (!!formik.errors.email)
                                                    return;
                                                let {
                                                    data: dataCheckEmailExist,
                                                } = await mutateCheckEmailExist(
                                                    {
                                                        variables: {
                                                            email:
                                                                formik.values
                                                                    .email,
                                                        },
                                                    }
                                                );

                                                if (
                                                    !!dataCheckEmailExist
                                                        ?.checkEmailExist
                                                        ?.isExist
                                                ) {
                                                    setAttempNum(
                                                        dataCheckEmailExist
                                                            ?.checkEmailExist
                                                            ?.attempts
                                                    );
                                                }
                                            }}
                                            {...formik.getFieldProps('email')}
                                        />
                                        {formik.touched.email &&
                                            formik.errors.email ? (
                                            <div className="fv-plugins-message-container">
                                                <div className="fv-help-block">
                                                    {formik.errors.email}
                                                </div>
                                            </div>
                                        ) : null}
                                    </div>
                                    <div className="form-group fv-plugins-icon-container">
                                        <div style={{ position: 'relative' }}>
                                            <input
                                                placeholder={intl.formatMessage(
                                                    {
                                                        defaultMessage:
                                                            'Nhập mật khẩu',
                                                    }
                                                )}
                                                type={
                                                    showPass
                                                        ? 'text'
                                                        : 'password'
                                                }
                                                className={`form-control form-control-solid h-auto py-5 pl-6 pr-14`}
                                                name="password"
                                                {...formik.getFieldProps(
                                                    'password'
                                                )}
                                            />
                                            <a
                                                style={{
                                                    position: 'absolute',
                                                    right: 0,
                                                    top: 0,
                                                    padding: 18,
                                                }}
                                                onClick={(e) => {
                                                    setShowPass(!showPass);
                                                }}
                                            >
                                                <i
                                                    className={
                                                        showPass
                                                            ? 'far fa-eye text-dark'
                                                            : 'far fa-eye-slash'
                                                    }
                                                ></i>
                                            </a>
                                        </div>
                                        {formik.touched.password &&
                                            formik.errors.password ? (
                                            <div className="fv-plugins-message-container">
                                                <div className="fv-help-block">
                                                    {formik.errors.password}
                                                </div>
                                            </div>
                                        ) : null}
                                        <div className="d-flex flex-wrap justify-content-between align-items-center mt-2">
                                            <h4 className="font-weight-boldest"></h4>
                                            <Link
                                                to="/auth/forgot-password"
                                                className="font-weight-boldest text-info text-hover-info"
                                                id="kt_login_forgot"
                                            >
                                                <span>
                                                    <FormattedMessage defaultMessage="Quên mật khẩu?" />
                                                </span>
                                            </Link>
                                        </div>
                                    </div>
                                    {!!attemptNum && attemptNum != 5 && <div className='d-flex flex-wrap justify-content-between align-items-center mb-4'>
                                        <span className='text-warning'>
                                            Bạn có tối đa 5 lần đăng nhập. Bạn còn {attemptNum < 5 ? (5 - attemptNum) : (10 - attemptNum)} lần đăng nhập
                                        </span>
                                    </div>}
                                    <div className="form-group d-flex flex-wrap justify-content-between align-items-center">
                                        <button
                                            id="kt_login_signin_submit"
                                            type="submit"
                                            disabled={
                                                formik.isSubmitting &&
                                                loading == 'password'
                                            }
                                            className={`btn btn-primary font-weight-bold px-9 py-4 btn-block`}
                                        >
                                            <span className="font-weight-boldest">
                                                <FormattedMessage defaultMessage="Đăng nhập" />
                                            </span>
                                            {loading == 'password' && (
                                                <span className="ml-3 spinner spinner-white"></span>
                                            )}
                                        </button>
                                    </div>
                                    <div className="form-group">
                                        <div className="text-center">
                                            {intl.formatMessage({
                                                defaultMessage: 'hoặc đăng nhập nhanh bằng',
                                            })}
                                        </div>
                                    </div>
                                    <div className="form-group d-flex flex-wrap justify-content-center align-items-center">
                                        <button
                                            id="kt_login_signin_submit"
                                            disabled={formik.isSubmitting}
                                            className={`p-8`}
                                            style={{
                                                position: 'relative',
                                                backgroundColor: '#fff',
                                            }}
                                            onClick={(e) => {
                                                e.preventDefault()
                                                _loginWithGoogle()
                                            }}
                                        >
                                            <span>
                                                <img
                                                    style={{ width: 30 }}
                                                    src={toAbsoluteUrl(
                                                        '/media/icons/ic-google.svg'
                                                    )}
                                                />
                                            </span>
                                            {/* <span className="font-weight-boldest">
                                                {intl.formatMessage({
                                                    defaultMessage:
                                                        'Đăng nhập nhanh bằng Google',
                                                })}
                                            </span> */}
                                            {loading === 'google' && (
                                                <span className="ml-3 spinner spinner-primary"></span>
                                            )}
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
                                                _loginWithMicrosoft()
                                            }}
                                        >
                                            <span>
                                                <img style={{ width: 30 }} src={toAbsoluteUrl('/media/icons/ic-microsoft.svg')} />
                                            </span>
                                            {loading === 'microsoft' && (
                                                <span className="ml-3 spinner spinner-primary"></span>
                                            )}
                                        </button>
                                    </div>
                                    <div className="form-group d-flex flex-wrap justify-content-center align-items-center">
                                        <span className="font-weight-boldest mr-2">
                                            {intl.formatMessage({
                                                defaultMessage:
                                                    'Bạn chưa có tài khoản?',
                                            })}
                                        </span>
                                        <span>
                                            <Link
                                                to="/auth/register"
                                                className="font-weight-boldest text-info text-hover-info"
                                                id="kt_login_forgot"
                                            >
                                                <span>
                                                    {intl.formatMessage({
                                                        defaultMessage:
                                                            'Đăng ký ngay',
                                                    })}
                                                </span>
                                            </Link>
                                        </span>
                                    </div>
                                    <div className="form-group d-flex flex-wrap justify-content-between align-items-center">
                                        <button
                                            id="kt_login_signin_submit"
                                            className={`btn font-weight-bold px-9 py-4 btn-block`}
                                            style={{
                                                border: '1px solid #d9d9d9',
                                            }}
                                            onClick={() => {
                                                history.push(
                                                    `/auth/login-sub-user`
                                                );
                                            }}
                                        >
                                            <span className="font-weight-boldest mr-2">
                                                {intl.formatMessage({
                                                    defaultMessage:
                                                        'Đăng nhập tài khoản phụ',
                                                })}
                                            </span>
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                width="14"
                                                height="14"
                                                fill="currentColor"
                                                class="bi bi-chevron-right"
                                                viewBox="0 0 16 16"
                                            >
                                                <path
                                                    fill-rule="evenodd"
                                                    d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708z"
                                                />
                                            </svg>
                                        </button>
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

export default injectIntl(connect(null, actions)(Login));