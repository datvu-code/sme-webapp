/*
 * Created by duydatpham@gmail.com on 15/03/2023
 * Copyright (c) 2023 duydatpham@gmail.com
 */
import React, { memo, useCallback, useEffect, useState } from "react";
import { Helmet } from "react-helmet";
import { useSubheader } from "../../../../_metronic/layout";
import SVG from "react-inlinesvg";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import { useQuery, useMutation } from "@apollo/client";
import { Field, Formik, useFormikContext } from "formik";
import * as Yup from "yup";
import { useToasts } from "react-toast-notifications";
import { Card, CardBody, CardHeader, CardHeaderToolbar } from "../../../../_metronic/_partials/controls";
import { ReSelectVertical, RadioGroup, Checkbox, InputVertical, Button } from "../../../../ui/common";
import query_sme_inventory_checklist_tags from "../../../../graphql/query_sme_inventory_checklist_tags";
import mutate_inventoryChecklistCreate from "../../../../graphql/mutate_inventoryChecklistCreate";
import { useSelector, shallowEqual, connect, useDispatch } from "react-redux";
import { Redirect } from "react-router-dom";
import LoadingDialog from '../../ProductsStore/product-new/LoadingDialog';
import { RouterPrompt } from "../../../../components/RouterPrompt";
import { useIntl } from "react-intl";
import query_sme_brands from "../../../../graphql/query_sme_brands";
import query_smeWarehouse from "../../../../graphql/query_smeWarehouse";

export default memo(({
    history,
}) => {
    const { addToast } = useToasts();
    const [warehouseDefault, setWarehouseDefault] = useState(null);
    const [loadingSubmit, setLoadingSubmit] = useState(false)
    const { formatMessage } = useIntl()
    const [inventoryChecklistCreate] = useMutation(mutate_inventoryChecklistCreate, {
    })
    const { setBreadcrumbs } = useSubheader()
    const user = useSelector((state) => state.auth.user, shallowEqual);
    useEffect(() => {
        setBreadcrumbs([
            {
                title: formatMessage({ defaultMessage: 'Kiểm kho' }),
            },
            {
                title: formatMessage({ defaultMessage: 'Tạo phiếu kiểm kho' }),
            }
        ])
    }, [])
    const { data: dataWarehouse } = useQuery(query_smeWarehouse, {
        fetchPolicy: 'cache-and-network',
        variables: {
            where: {
                fulfillment_by: {
                    _nin: [2, 3]
                },
                status: { _eq: 10 }
            }
        }
    })

    const { data: dataBrand, loading: loadingBrand } = useQuery(query_sme_brands, {
        fetchPolicy: 'cache-and-network'
    });

    const { data: dataSmeInventoriesTags } = useQuery(query_sme_inventory_checklist_tags, {
        fetchPolicy: 'cache-and-network'
    });

    const generateVerificationCode = useCallback(
        (values, setFieldValue) => {
            let verificationCode = 'UB'
            const now = new Date();
            const unixTimestamp = Math.floor(now.getTime() / 1000);
            const smeIdLast3Digits = user?.sme_id.toString().slice(-3)
            if (values?.warehouseId?.value) {
                const warehouseIdLast2Digits = values.warehouseId.value.toString().slice(-2)
                verificationCode += smeIdLast3Digits + '-' + warehouseIdLast2Digits + '-' + unixTimestamp
            } else {
                verificationCode += smeIdLast3Digits + '-' + unixTimestamp

            }
            if (setFieldValue) {
                setFieldValue('code', verificationCode)
            }
            return verificationCode
        }, []
    );

    // useEffect(() => {
    //     warehouseIdDefault()
    // }, [dataWarehouse]);

    const warehouseIdDefault = () => {
        let sme_warehouses = dataWarehouse?.smeWarehouse?.data || []
        let warehouse = {}
        if (sme_warehouses.length > 0) {
            warehouse = sme_warehouses.find((element) => element.is_default == 1)

            return ({
                label: warehouse?.name,
                value: warehouse?.id
            })
        }
        return null
    }

    const brandIdDefault = () => {
        let sme_brands = dataBrand?.sme_brands || []
        let brand = {}
        if (sme_brands.length > 0) {
            brand = sme_brands.find((element) => element.is_default == 1)

            return ({
                label: brand?.name,
                value: brand?.id
            })
        }
        return null
    }

    const validationSchema = Yup.object().shape({
        code: Yup.string()
            .max(50, formatMessage({ defaultMessage: 'Mã kiểm kho tối đa 50 ký tự' }))
    });

    return <>
        <Helmet
            titleTemplate={formatMessage({ defaultMessage: "Tạo phiếu kiểm kho" }) + "- UpS"}
            defaultTitle={formatMessage({ defaultMessage: "Tạo phiếu kiểm kho" }) + "- UpS"}
        >
            <meta name="description" content={formatMessage({ defaultMessage: "Tạo phiếu kiểm kho" }) + "- UpS"} />
        </Helmet>
        {dataWarehouse && <Formik
            initialValues={{
                warehouseId: warehouseIdDefault(),
                brandId: brandIdDefault(),
                typeChecklist: 'sku',
                method: 0,
                isIncludeExpiredStock: false,
                tags: [],
                __changed__: false
            }}
            validationSchema={validationSchema}
            onSubmit={async (values) => {
                try {

                    setLoadingSubmit(true)
                    const tags = values?.tags?.map(option => {
                        let id = null;
                        if (!option.__isNew__) {
                            id = option.value
                        }
                        return {
                            id: id,
                            title: option.label,
                        };
                    });
                    let code = !values?.code?.length ? generateVerificationCode(values) : values.code;
                    let { data } = await inventoryChecklistCreate({
                        variables: {
                            inventoryChecklistCreateInput: {
                                code: code || null,
                                tags: tags || [],
                                typeChecklist: values.typeChecklist || null,
                                warehouseId: values.warehouseId.value || null,
                                smeBrandId: values.brandId.value || null,
                                method: +values?.method || 0,
                                isIncludeExpiredStock: values?.method == 1 ? values?.isIncludeExpiredStock : null
                            }
                        }
                    })
                    setLoadingSubmit(false)
                    if (data?.inventoryChecklistCreate?.success == 1) {
                        addToast(formatMessage({ defaultMessage: 'Tạo phiếu kiểm kho thành công' }), { appearance: 'success' });
                        history.push(`/products/inventory/update/${data?.inventoryChecklistCreate?.data?.id}`)
                    } else {
                        addToast(data?.inventoryChecklistCreate?.message || formatMessage({ defaultMessage: "Tạo phiếu kiểm kho không thành công" }), { appearance: 'error' });
                    }
                } catch (e) {
                    console.log(e)
                }
            }}
        >
            {({
                values,
                handleSubmit,
                validateForm,
                setFieldValue
            }) => {
                const changed = values['__changed__']
                return (
                    <>
                        {
                            <LoadingDialog show={loadingSubmit} />
                        }
                        <RouterPrompt
                            when={changed}
                            title={formatMessage({ defaultMessage: "Lưu ý mọi thông tin bạn nhập trước đó sẽ không được lưu lại?" })}
                            cancelText={formatMessage({ defaultMessage: "Quay lại" })}
                            okText={formatMessage({ defaultMessage: "Tiếp tục" })}
                            onOK={() => true}
                            onCancel={() => false}
                        />
                        <Card>
                            <CardHeader className="tw-py-2" title={formatMessage({ defaultMessage: "THÔNG TIN PHIẾU" })}>
                                <CardHeaderToolbar>
                                </CardHeaderToolbar>
                            </CardHeader>
                            <CardBody className='tw-px-3  tw-py-2'>
                                <div className='row d-flex justify-content-between'>
                                    <div className={`col-md-5`} >
                                        <Field
                                            name="warehouseId"
                                            component={ReSelectVertical}
                                            onChange={() => {
                                                setFieldValue('__changed__', true)
                                            }}
                                            placeholder=""
                                            label={formatMessage({ defaultMessage: "Kho thực hiện kiểm kho" })}
                                            customFeedbackLabel={' '}
                                            options={dataWarehouse?.smeWarehouse?.data?.map(__ => {
                                                return {
                                                    label: __.name,
                                                    value: __.id
                                                }
                                            })}
                                            isClearable={false}
                                        />
                                    </div>
                                    <div className={`col-md-5`} >
                                        <Field
                                            name="brandId"
                                            component={ReSelectVertical}
                                            onChange={() => {
                                                setFieldValue('__changed__', true)
                                            }}
                                            placeholder=""
                                            label={formatMessage({ defaultMessage: "Nhãn hàng" })}
                                            customFeedbackLabel={' '}
                                            options={dataBrand?.sme_brands?.map(__ => {
                                                return {
                                                    label: __.name,
                                                    value: __.id
                                                }
                                            })}
                                            isClearable={false}
                                        />
                                    </div>
                                </div>
                                <div className='row d-flex justify-content-between'>
                                    <div className={`col-md-5`} >
                                        <Field
                                            name="typeChecklist"
                                            component={RadioGroup}
                                            curr
                                            label={formatMessage({ defaultMessage: 'Loại kiểm kho' })}
                                            customFeedbackLabel={' '}
                                            options={[
                                                {
                                                    value: 'sku',
                                                    label: formatMessage({ defaultMessage: 'Theo SKU Hàng hóa' })
                                                },
                                                {
                                                    value: "all",
                                                    label: formatMessage({ defaultMessage: 'Toàn bộ kho' })
                                                },
                                            ]}
                                            onChangeState={value => {
                                                if (value == 'all') {
                                                    setFieldValue('method', 0)
                                                }
                                            }}
                                        />
                                    </div>
                                    <div className={`col-md-5`} >
                                        <Field
                                            name="tags"
                                            component={ReSelectVertical}
                                            placeholder={formatMessage({ defaultMessage: "Nhập tags" })}
                                            label={formatMessage({ defaultMessage: "Tag" })}
                                            customFeedbackLabel={' '}
                                            onChange={() => {
                                                setFieldValue('__changed__', true)
                                            }}
                                            options={dataSmeInventoriesTags?.sme_inventory_checklist_tags?.map(__ => {
                                                return {
                                                    label: __.title,
                                                    value: __.id
                                                }
                                            })}
                                            isDisabled={user?.is_subuser && !['product_inventory_action']?.some(key => user?.permissions?.includes(key))}
                                            isCreatable={true}
                                            isMulti={true}
                                            onChanged={(value) => {
                                                if (value?.length > 0 && value?.some(_value => _value?.label?.trim()?.length > 16)) {
                                                    addToast(formatMessage({ defaultMessage: 'Tag phiếu tối đa chỉ được 16 ký tự' }), { appearance: 'error' });
                                                    setFieldValue('tags', values.tags);
                                                    return;
                                                }
                                            }}
                                        />
                                    </div>
                                </div>
                                <div className='row d-flex justify-content-between align-items-center'>
                                    <div className={`col-md-5`} >
                                        <Field
                                            name="method"
                                            component={RadioGroup}
                                            curr
                                            label={formatMessage({ defaultMessage: 'Cách thức kiểm kho' })}
                                            customFeedbackLabel={' '}
                                            disabled={values?.typeChecklist == 'all'}
                                            options={[
                                                {
                                                    value: 0,
                                                    label: formatMessage({ defaultMessage: 'Theo số tổng' })
                                                },
                                                {
                                                    value: 1,
                                                    label: formatMessage({ defaultMessage: 'Theo lô - hạn của hàng hoá' })
                                                },
                                            ]}
                                        />
                                    </div>
                                    {values?.method == 1 && <div className={`col-md-5 form-group`} >
                                        <p className="mb-4">{formatMessage({ defaultMessage: 'Dữ liệu kiểm kho ' })}</p>
                                        <Checkbox
                                            size="checkbox-md"
                                            inputProps={{
                                                "aria-label": "checkbox",
                                            }}
                                            title={formatMessage({ defaultMessage: "Thêm các hạn sử dụng đã bị hết tồn" })}
                                            isSelected={values[`isIncludeExpiredStock`]}
                                            onChange={(e) => {
                                                setFieldValue([`isIncludeExpiredStock`], !values[`isIncludeExpiredStock`]);
                                            }}
                                        />
                                    </div>}
                                </div>
                                <div className='d-flex justify-content-end mt-20' >
                                    <Button
                                        variant="secondary"
                                        size="large"
                                        style={{ width: 150, marginRight: 8 }}
                                        onClick={e => {
                                            e.preventDefault()
                                            history.push('/products/inventory/list')
                                        }}
                                    >
                                        {formatMessage({ defaultMessage: 'Hủy bỏ' })}
                                    </Button>
                                    <Button
                                        variant="primary"
                                        size="large"
                                        style={{ width: 150 }}
                                        type="submit"
                                        onClick={async () => {
                                            setFieldValue('__changed__', false)
                                            let res = await validateForm()
                                            console.log('res', res)
                                            if (Object.keys(res).length > 0) {
                                                addToast(formatMessage({ defaultMessage: "Mã kiểm kho tối đa 50 ký tự" }), { appearance: 'error' })
                                                return
                                            }
                                            handleSubmit()
                                        }}
                                    >
                                        {formatMessage({ defaultMessage: 'Tạo phiếu' })}
                                    </Button>
                                </div>
                            </CardBody>
                        </Card>

                    </>
                )
            }
            }
        </Formik>
        }
        <div
            id="kt_scrolltop1"
            className="scrolltop"
            style={{ bottom: 80 }}
            onClick={() => {
                window.scrollTo({
                    letf: 0,
                    top: document.body.scrollHeight,
                    behavior: 'smooth'
                });
            }}
        >
            <span className="svg-icon">
                <SVG src={toAbsoluteUrl("/media/svg/icons/Navigation/Down-2.svg")} title={' '}></SVG>
            </span>{" "}
        </div>
    </>
})
