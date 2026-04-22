import React, { useMemo, useState } from "react";
import { useHistory, useLocation } from "react-router-dom";
import { Layout } from "../../../_metronic/layout";
import { Header } from "../../../_metronic/layout/components/header/Header";
import { Card, CardBody, CardHeader } from "../../../_metronic/_partials/controls";
import { useIntl } from "react-intl";
import { Formik } from "formik";
import Step1 from "./components/Step1";
import * as Yup from 'yup'
import Step2 from "./components/Step2";
import Step3 from "./components/Step3";
import { ProgressBar } from "react-bootstrap";
import { useQuery } from "@apollo/client";
import query_opGetInforOnboard from "../../../graphql/query_opGetInforOnboard";

export function GetUserInfo() {
	const location = useLocation();
	const history = useHistory();
    const {formatMessage} = useIntl()
    const [step, setStep] = useState(1)


    const {data: dataOpGetInforOnboard} = useQuery(query_opGetInforOnboard, {
        fetchPolicy: 'cache-and-network',
    })

    const validationSchema = useMemo(() => {
        const schema = {}
        schema[`phone`] = Yup.string().nullable()
            .required(formatMessage({defaultMessage: 'Vui lòng nhập số điện thoại'}))
            .max(10, formatMessage({ defaultMessage: "Độ dài số điện thoại người mua tối đa {number} số" }, { number: 10 }))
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
            )
        schema['name'] = Yup.string().nullable()
            .max(255, formatMessage({ defaultMessage: "Tên doanh nghiệp tối đa {number} kí tự" }, { number: 255 }))
        return schema
    }, [])
    const initialValues = useMemo(() => {
        if(!dataOpGetInforOnboard?.opGetInforOnboard?.data) return { channels: []}
        let parseData = JSON.parse(dataOpGetInforOnboard?.opGetInforOnboard?.data)
        if(parseData?.step) {
            setStep(parseData?.step)
        }
        const parseDetailData = JSON.parse(parseData?.data || '{}')
        return {
            phone: parseDetailData?.phone,
            channels: parseDetailData?.channels,
            bussiness_type: parseDetailData?.bussiness_type,
            order_count: parseDetailData?.order_count,
            name: parseDetailData?.name
        }
    }, [dataOpGetInforOnboard])
	return (
        <Formik initialValues={initialValues} enableReinitialize validationSchema={Yup.object().shape(validationSchema)}>
            <div className="d-flex justify-content-center align-items-center" style={{height: '100vh'}}>
                <Card style={{width: step != 3 ? '30%' : '80%', padding: '30px 20px'}}>
                    <CardBody>
                        <div style={{maxWidth: 300, width: 300, gap: 4, justifySelf: 'center'}} className="d-flex justify-self-center align-items-center">
                            <ProgressBar
                                style={{ height: 15, flex: 1 }}
                                className='fs-14 mb-2'
                                now={((step / 3) * 100).toFixed()}
                                label={``}
                            />
                            <p className="mb-2">{`${step}/3`}</p>
                        </div>
                        <h3 className="my-8">{step!= 3 ? formatMessage({defaultMessage: 'Giúp UpS hiểu doanh nghiệp của bạn'}) : formatMessage({defaultMessage: 'Khám phá các tính năng nổi bật của UpS'})}</h3>
                        {step != 3 && <p className="text-secondary-custom fs-14">{formatMessage({defaultMessage: 'UpS sẽ đưa ra giải pháp chính xác và lộ trình triển khai phù hợp với doanh nghiệp của bạn'})}</p>}
                        {step == 1 && <Step1 setStep={setStep}/>}
                        {step == 2 && <Step2 setStep={setStep}/>}
                        {step == 3 && <Step3 setStep={setStep}/>}
                    </CardBody>
                </Card>
            </div>
        </Formik>
	);
}
