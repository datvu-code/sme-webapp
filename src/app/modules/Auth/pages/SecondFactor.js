import { useMutation } from '@apollo/client';
import queryString from 'querystring';
import React, { useMemo, useState, useEffect } from 'react';
import { connect } from 'react-redux';
import { useLocation } from 'react-router-dom';
import { useToasts } from 'react-toast-notifications';
import { toAbsoluteUrl } from '../../../../_metronic/_helpers';
import mutate_authSecondFactor from '../../../../graphql/mutate_authSecondFactor';
import { actions } from "../../Auth/_redux/authRedux";
import { useIntl } from 'react-intl';

const SecondFactor = (props) => {
    const { formatMessage } = useIntl();
    const location = useLocation();
    const params = queryString.parse(location.search.slice(1, 100000))
    const [authSecondFactor] = useMutation(mutate_authSecondFactor)
    const { addToast } = useToasts()
    const [result, setResult] = useState(false)
    const [loading, setLoading] = useState(true)
    const [countdown, setCountdown] = useState(3)

    const redirectToUserInfo = () => {
        window.location.href = '/user-info'
    }

    useEffect(() => {
        const timer = setInterval(() => {
            setCountdown((prev) => {
                if (prev <= 1) {
                    clearInterval(timer)
                    redirectToUserInfo()
                    return 0
                }
                return prev - 1
            })
        }, 1000)

        return () => clearInterval(timer)
    }, [loading, result])

    useMemo(async () => {
        setLoading(true)
        try {
            const { data, loading } = await authSecondFactor({
                variables: {
                    token: params?.token
                }
            })

            if (data?.authSecondFactor?.success) {
                addToast("Xác minh đăng nhập thành công", { appearance: 'success' })
                setResult(true)
                setLoading(false)
            } else {
                setResult(false)
                setLoading(false)
                addToast(data?.authSecondFactor?.message || "Token không hợp lệ", { appearance: 'error' })
                return
            }
        } catch (error) {
            console.log(error)
            return
        }
    }, [params?.token]);

    return (
        <>
            {!loading && <div className='d-flex justify-content-center align-items-center' style={{ width: '100vw', height: '100vh', flexDirection: 'column', textAlign: 'center' }}>
                <img src={toAbsoluteUrl(`/media/logos/${result ? 'check.png' : 'confirmed.png'}`)} height={80} width={80} alt='Image' />

                <h1
                    style={{
                        fontSize: 32,
                        fontWeight: 500,
                        color: "#000",
                        marginTop: 30
                    }}
                >
                    {result ? formatMessage({ defaultMessage: 'Xác minh đăng nhập thành công' }) : formatMessage({ defaultMessage: 'Tài khoản đã được xác thực' })}
                </h1>

                <p
                    style={{
                        fontSize: 18,
                        fontWeight: 400,
                        color: '#000',
                        marginTop: 30
                    }}
                >
                    {formatMessage({ defaultMessage: `Đang tiến hành chuyển tiếp trong ` })} <span style={{ fontWeight: 600 }}>{countdown}s</span>
                </p>

                <button
                    className="btn btn-primary btn-elevate"
                    style={
                        {
                            marginTop: 30
                        }
                    }
                    onClick={redirectToUserInfo}
                >
                    {formatMessage({ defaultMessage: "Chuyển tiếp" })}
                </button>
            </div>}
        </>
    )
};

export default connect(null, actions)(SecondFactor)