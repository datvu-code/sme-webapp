import { Formik } from 'formik'
import React, { useLayoutEffect, useMemo } from 'react'
import { Helmet } from 'react-helmet-async'
import { useIntl } from 'react-intl'
import * as Yup from "yup"
import { Card, CardBody } from '../../../../_metronic/_partials/controls'
import { useSubheader } from '../../../../_metronic/layout'
import { RouterPrompt } from '../../../../components/RouterPrompt'
// import { ExitModal, ModalConformAction } from './component/Modals'
import CreateRuleContainer from './CreateRuleContainer'
import { TYPE_SME } from './config'

const OrderGiftGivingRulesCreate = () => {
    const { setBreadcrumbs } = useSubheader()
    const { formatMessage } = useIntl()
    // const [exit, setExit] = useState(null)
    const initialValues = useMemo(() => {
        return {
            name: "",
            channel: [],
            check_channel: true,
            store: [],
            check_store: true,
            minPrice: 0,
            check_minPrice: true,
            timeHappening: [],
            check_timeHappening: true,
            check_product: true,
            radio_single_1: 'fixed',
            radio_single_2: 'one',
            check_1: [],
            gifts: {}, // để là object vì mỗi một điều kiện thì data sẽ có cấu trúc khác nhau
            check_other: [],
            item_by_type: TYPE_SME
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
            minPrice: Yup.number().when("check_minPrice", {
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
        }

        return Yup.object().shape(schema)
    }, [])

    useLayoutEffect(() => {
        setBreadcrumbs([
            {
                title: formatMessage({ defaultMessage: 'Quy tắc tặng quà' }),
            },
            {
                title: formatMessage({ defaultMessage: 'Tạo quy tắc tặng quà' }),
            },
        ])
    }, []);

    return (
        <Card>
            <Helmet
                titleTemplate={'UpS - ' + formatMessage({ defaultMessage: "Tạo quy tắc tặng quà" })}
                defaultTitle={'UpS - ' + formatMessage({ defaultMessage: "Tạo quy tắc tặng quà" })}
            >
                <meta name="description" content={formatMessage({ defaultMessage: "Tạo quy tắc tặng quà" }) + ' - UpS'} />
            </Helmet>

            <CardBody>
                <Formik
                    initialValues={initialValues}
                    enableReinitialize
                    validationSchema={validateSchema}
                    validateOnChange
                >
                    {({ values }) => {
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
                            <CreateRuleContainer />
                        </>
                    }}
                </Formik>
            </CardBody>
        </Card>
    )
}

export default OrderGiftGivingRulesCreate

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