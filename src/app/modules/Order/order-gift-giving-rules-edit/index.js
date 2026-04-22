import { Formik } from 'formik'
import React, { useLayoutEffect, useMemo } from 'react'
import { Helmet } from 'react-helmet-async'
import { useIntl } from 'react-intl'
import { useParams } from 'react-router-dom'
import * as Yup from "yup"
import { Card, CardBody } from '../../../../_metronic/_partials/controls'
import { useSubheader } from '../../../../_metronic/layout'
import { RouterPrompt } from '../../../../components/RouterPrompt'
import EditRuleContainer from './EditRuleContainer'

const OrderGiftGivingRulesEdit = () => {
    const { setBreadcrumbs } = useSubheader()
    const { formatMessage } = useIntl()
    const initialValues = useMemo(() => {
        return {
            name: "",
            channel: [],
            check_channel: false,
            store: [],
            check_store: false,
            minPrice: 0,
            check_minPrice: false,
            timeHappening: [],
            check_timeHappening: false,
            check_product: false,
            radio_single_1: 'fixed',
            radio_single_2: 1,
            check_1: [],
            gifts: {}, // để là object vì mỗi một điều kiện thì data sẽ có cấu trúc khác nhau
            check_other: [],
        }
    }, [])

    const validateSchema = useMemo(() => {
        const schema = {
            name: Yup.string().required('Vui lòng nhập tên chương trình')
                .max(120, 'Tên chương trình tối đa 120 ký tự.'),
            channel: Yup.array().when("check_channel", {
                is: true,
                then: Yup.array().required('Vui lòng chọn sàn'),
                otherwise: Yup.array().notRequired(),
            }),
            check_channel: Yup.bool(),
            store: Yup.array().when("check_store", {
                is: true,
                then: Yup.array().required('Vui lòng chọn gian hàng'),
                otherwise: Yup.array().notRequired(),
            }),
            check_store: Yup.bool(),
            timeHappening: Yup.array().nullable().when("check_timeHappening", {
                is: true,
                then: Yup.array().required('Vui lòng nhập thời gian'),
                otherwise: Yup.array().notRequired(),
            }),
            check_timeHappening: Yup.bool(),
            minPrice: Yup.number().nullable().when("check_minPrice", {
                is: true,
                then: Yup.number()
                    .required('Vui lòng nhập giá trị tối thiểu')
                    .min(1, 'Giá trị tối thiểu phải lớn hơn 0đ')
                    .max(120000000, 'Giá trị tối thiểu phải nhỏ hơn 120.000.000đ'),
                otherwise: Yup.number().notRequired(),
            }),
            check_minPrice: Yup.bool(),
            check_product: Yup.bool(),
            radio_single_1: Yup.string(),
            radio_single_2: Yup.string(),
            // check_1_1: Yup.bool(),
            // check_1_0: Yup.bool(),
        }

        return Yup.object().shape(schema)
    }, [])

    useLayoutEffect(() => {
        setBreadcrumbs([
            {
                title: formatMessage({ defaultMessage: 'Quy tắc tặng quà' }),
            },
            {
                title: formatMessage({ defaultMessage: 'Sửa quy tắc tặng quà' }),
            },
        ])
    }, []);

    const params = useParams();
    const id = useMemo(() => {
        return params?.id
    }, params?.id)

    return (
        <Card>
            <Helmet
                titleTemplate={'UpS - ' + formatMessage({ defaultMessage: "Sửa quy tắc tặng quà" })}
                defaultTitle={'UpS - ' + formatMessage({ defaultMessage: "Sửa quy tắc tặng quà" })}
            >
                <meta name="description" content={formatMessage({ defaultMessage: "Sửa quy tắc tặng quà" }) + ' - UpS'} />
            </Helmet>

            <CardBody>
                <Formik
                    initialValues={initialValues}
                    enableReinitialize
                    validationSchema={validateSchema}
                    validateOnChange
                >
                    {({ values, validateForm, handleSubmit, setErrors, setFieldValue }) => {
                        const changed = values['__changed__'];
                        return <>
                            <RouterPrompt
                                when={changed}
                                title={formatMessage({ defaultMessage: 'Bạn đang tạo quy tắc tặng quà. Mọi thông tin bạn tạo trước đó sẽ bị xoá nếu bạn thoát màn hình này. Bạn có chắc chắn muốn thoát?' })}
                                cancelText={formatMessage({ defaultMessage: 'Không' })}
                                okText={formatMessage({ defaultMessage: 'Có, Thoát' })}
                                onOK={() => true}
                                onCancel={() => false}
                            />
                            <EditRuleContainer campaign_id={+id} />
                        </>
                    }}
                </Formik>
            </CardBody>
        </Card>
    )
}

export default OrderGiftGivingRulesEdit

export const actionKeys = {
    "order_gift_giving_rules_create": {
        router: '/orders/gift-giving-rules/create',
        actions: [
            "query_sc_stores_basic"
        ],
        name: 'Thêm quy tắc tặng quà',
        group_code: 'order_gift_giving_rules',
        group_name: 'Thêm quy ắc tặng quà',
        cate_code: '',
        cate_name: 'Quản lý đơn hàng',
    }
}