/*
 * Created by duydatpham@gmail.com on 15/03/2023
 * Copyright (c) 2023 duydatpham@gmail.com
 */
import { useMutation, useQuery } from "@apollo/client";
import { Field, Formik } from "formik";
import React, { memo, useCallback, useEffect, useMemo, useRef } from "react";
import { Helmet } from "react-helmet";
import SVG from "react-inlinesvg";
import { shallowEqual, useSelector } from "react-redux";
import { useToasts } from "react-toast-notifications";
import * as Yup from "yup";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import { Card, CardBody, CardHeader, CardHeaderToolbar } from "../../../../_metronic/_partials/controls";
import { ReSelectVertical, RadioGroup, Checkbox, InputVertical } from "../../../../ui/common";
import { useSubheader } from "../../../../_metronic/layout";
import mutate_inventoryChecklistCreate from "../../../../graphql/mutate_inventoryChecklistCreate";
import query_sme_inventory_checklist_tags from "../../../../graphql/query_sme_inventory_checklist_tags";

import queryString from 'querystring';
import { useIntl } from "react-intl";
import { useParams } from "react-router-dom";
import mutate_delete_sme_inventory_checklist_tag_mapping_by_pk from "../../../../graphql/mutate_delete_sme_inventory_checklist_tag_mapping_by_pk";
import mutate_inventoryChecklistAddTag from "../../../../graphql/mutate_inventoryChecklistAddTag";
import mutate_inventoryChecklistUpdateStatus from "../../../../graphql/mutate_inventoryChecklistUpdateStatus";
import query_sme_inventory_checklist_tag_mapping from "../../../../graphql/query_sme_inventory_checklist_tag_mapping";
import query_sme_inventory_checklists from "../../../../graphql/query_sme_inventory_checklists";
import ProductTable from './ProductTable';
import query_sme_brands from "../../../../graphql/query_sme_brands";
import ProductTableExpired from "./ProductTableExpired";
import query_smeWarehouse from "../../../../graphql/query_smeWarehouse";


export default memo(({
    history,
}) => {
    const { formatMessage } = useIntl()
    const { addToast } = useToasts();
    const params = useParams();
    const { setBreadcrumbs } = useSubheader()
    const user = useSelector((state) => state.auth.user, shallowEqual);
    const prevTagsRef = useRef([]);

    const { data, loading, error, refetch } = useQuery(query_sme_inventory_checklists, {
        variables: {
            where: {
                id: { _eq: Number(params.id) }
            }
        },
        fetchPolicy: 'cache-and-network'
    });

    useEffect(() => {
        setBreadcrumbs([
            {
                title: formatMessage({ defaultMessage: 'Kiểm kho' }),
            },
            {
                title: data?.sme_inventory_checklists[0]?.code,
            }
        ])
    }, [data])


    const [inventoryChecklistCreate] = useMutation(mutate_inventoryChecklistCreate, {
    })

    const [inventoryChecklistAddTag] = useMutation(mutate_inventoryChecklistAddTag, {
        awaitRefetchQueries: true,
        refetchQueries: ['sme_inventory_checklist_tag_mapping']
    })

    const [delete_sme_inventory_checklist_tag_mapping_by_pk] = useMutation(mutate_delete_sme_inventory_checklist_tag_mapping_by_pk, {
        awaitRefetchQueries: true,
        refetchQueries: ['sme_inventory_checklist_tag_mapping']
    })


    const { data: dataWarehouse } = useQuery(query_smeWarehouse, {
        fetchPolicy: 'cache-and-network'
    })

    const { data: dataBrand, loading: loadingBrand } = useQuery(query_sme_brands, {
        fetchPolicy: 'cache-and-network'
    });

    const { data: dataSmeInventoriesTags } = useQuery(query_sme_inventory_checklist_tags, {
        fetchPolicy: 'cache-and-network'
    });

    const { data: getTagsInInventories } = useQuery(query_sme_inventory_checklist_tag_mapping, {
        variables: {
            where: {
                sme_inventory_checklist_id: { _eq: params.id }
            }
        },
        fetchPolicy: 'cache-and-network'
    });
    const generateVerificationCode = useCallback(
        (values, setFieldValue) => {
            let verificationCode = ''
            const now = new Date();
            const unixTimestamp = Math.floor(now.getTime() / 1000);
            const smeIdLast3Digits = user?.sme_id.toString().slice(-3)
            if (values?.warehouseId?.value) {
                const warehouseIdLast2Digits = values.warehouseId.value.toString().slice(-2)
                verificationCode = smeIdLast3Digits + '-' + warehouseIdLast2Digits + '-' + unixTimestamp
            } else {
                verificationCode = smeIdLast3Digits + '-' + unixTimestamp

            }
            if (setFieldValue) {
                setFieldValue('code', verificationCode)
            }
            return verificationCode
        }, []
    );

    const warehouseId = () => {
        let sme_warehouses = dataWarehouse?.smeWarehouse?.data || []
        const sme_inventory_checklists = data?.sme_inventory_checklists?.map(elm => elm?.sme_warehouse_id)

        let warehouse = {}
        if (sme_warehouses.length > 0) {
            warehouse = sme_warehouses.find((element) => sme_inventory_checklists?.includes(element?.id))
            return ({
                label: warehouse?.name,
                value: warehouse?.id
            })
        }
        return null
    }

    const brandId = () => {
        let sme_brands = dataBrand?.sme_brands || []
        const sme_inventory_checklists = data?.sme_inventory_checklists?.map(elm => elm?.sme_brand_id)

        let brand = {}
        if (sme_brands.length > 0) {
            brand = sme_brands.find((element) => sme_inventory_checklists?.includes(element?.id))
            return ({
                label: brand?.name,
                value: brand?.id
            })
        }
        return null
    }

    let getTags = useMemo(() => {
        return getTagsInInventories?.sme_inventory_checklist_tag_mapping?.map(
            e => ({ 'label': e.tag.title, 'value': e.tag.id })
        )
    }, [getTagsInInventories])

    const addTag = async (tag) => {
        await inventoryChecklistAddTag({
            variables: {
                tag: tag,
                checkListId: Number(params.id)
            }
        })
    }

    const deleteTag = async (label) => {
        let tag_delete = getTagsInInventories?.sme_inventory_checklist_tag_mapping?.find(
            e => e.tag.title == label
        )
        await delete_sme_inventory_checklist_tag_mapping_by_pk({
            variables: {
                id: tag_delete.id,
            }
        })
    }
    const [inventoryChecklistUpdateStatus] = useMutation(mutate_inventoryChecklistUpdateStatus, {
    })

    const validationSchema = Yup.object().shape({});
    return <>
        <Helmet
            titleTemplate={`${formatMessage({ defaultMessage: 'Thông tin phiếu' })} - ${data?.sme_inventory_checklists[0]?.code} - UpS`}
            defaultTitle={`${formatMessage({ defaultMessage: 'Thông tin phiếu' })} - ${data?.sme_inventory_checklists[0]?.code} - UpS`}
        >
            <meta name="description" content={`${formatMessage({ defaultMessage: 'Thông tin phiếu' })} - ${data?.sme_inventory_checklists[0]?.code} - UpS`} />
        </Helmet>
        {data?.sme_inventory_checklists && data?.sme_inventory_checklists && dataSmeInventoriesTags && getTagsInInventories && dataWarehouse && <Formik
            initialValues={{
                warehouseId: warehouseId(),
                brandId: brandId(),
                typeChecklist: data?.sme_inventory_checklists[0]?.type,
                method: data?.sme_inventory_checklists[0]?.method,
                isIncludeExpiredStock: data?.sme_inventory_checklists[0]?.is_include_expired_stock,
                code: data?.sme_inventory_checklists[0]?.code,
                tags: getTags || []
            }}
            validationSchema={validationSchema}
            onSubmit={async (values) => {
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
                        }
                    }
                })
                if (data?.inventoryChecklistCreate?.success == 1) {
                    addToast(formatMessage({ defaultMessage: 'Tạo phiếu kiểm kho thành công' }), { appearance: 'success' });
                    history.push('/products/inventory/list')
                } else {
                    addToast(data?.inventoryChecklistCreate?.message || formatMessage({ defaultMessage: "Tạo phiếu kiểm kho không thành công" }), { appearance: 'error' });
                }
            }}
        >
            {({
                values,
                handleSubmit,
                validateForm,
                setFieldValue
            }) => {
                // Khởi tạo ref với giá trị ban đầu nếu chưa có
                if (!prevTagsRef.current.length && values.tags?.length) {
                    prevTagsRef.current = values.tags;
                }

                return (
                    <>
                        <Card>
                            <CardHeader title={<span>{formatMessage({ defaultMessage: 'THÔNG TIN PHIẾU' })}&ensp;&ensp;<span style={{ color: '#888484', fontWeight: 'bold', fontSize: 10 }} >{formatMessage({ defaultMessage: 'Chờ kiểm kho' })}</span></span>}>
                                <CardHeaderToolbar>
                                </CardHeaderToolbar>
                            </CardHeader>
                            <CardBody className='px-15 py-5'>
                                <div className='row d-flex justify-content-between'>
                                    <div className={`col-md-5`} >
                                        <Field
                                            name="warehouseId"
                                            component={ReSelectVertical}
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
                                            isDisabled={true}
                                        />
                                    </div>
                                    <div className={`col-md-5`} >
                                        <Field
                                            name="brandId"
                                            component={ReSelectVertical}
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
                                            isDisabled={true}
                                        />
                                    </div>

                                </div>
                                <div className='row d-flex justify-content-between'>
                                    <div className={`col-md-5`} >
                                        <Field
                                            name="code"
                                            component={InputVertical}
                                            placeholder=""
                                            maxLength={50}
                                            disabled={true}
                                            label={<span>{formatMessage({ defaultMessage: 'Mã kiểm kho' })}</span>}
                                            customFeedbackLabel={' '}
                                        />
                                    </div>
                                    <div className={`col-md-5`} >
                                        <Field
                                            name="tags"
                                            component={ReSelectVertical}
                                            placeholder={formatMessage({ defaultMessage: "Nhập tags" })}
                                            label={formatMessage({ defaultMessage: "Tag" })}
                                            customFeedbackLabel={' '}
                                            isDisabled={user?.is_subuser && !['product_inventory_action']?.some(key => user?.permissions?.includes(key))}
                                            isCreatable={true}
                                            isMulti={true}
                                            options={dataSmeInventoriesTags?.sme_inventory_checklist_tags?.map(__ => {
                                                return {
                                                    label: __.title,
                                                    value: __.id
                                                }
                                            })}
                                            onChanged={(newValue) => {
                                                const oldTags = prevTagsRef.current || [];
                                                const newTags = newValue || [];

                                                // Tìm tag mới được thêm vào
                                                const addedTag = newTags.find(tag =>
                                                    !oldTags.some(oldTag => oldTag.value === tag.value && oldTag.label === tag.label)
                                                );

                                                // Tìm tag bị xóa
                                                const removedTag = oldTags.find(tag =>
                                                    !newTags.some(newTag => newTag.value === tag.value && newTag.label === tag.label)
                                                );

                                                if (addedTag) {
                                                    // Kiểm tra nếu tag mới có độ dài > 16 ký tự
                                                    if (addedTag.label?.trim()?.length > 16) {
                                                        addToast(formatMessage({ defaultMessage: 'Tag phiếu tối đa chỉ được 16 ký tự' }), { appearance: 'error' });
                                                        setFieldValue('tags', oldTags);
                                                        prevTagsRef.current = oldTags;
                                                        return;
                                                    }

                                                    // Nếu tag mới có __isNew__ hoặc không có value, đó là tag được tạo mới
                                                    if (addedTag.__isNew__ || !addedTag.value) {
                                                        addTag({
                                                            title: addedTag.label
                                                        });
                                                    } else {
                                                        // Tag được chọn từ danh sách
                                                        addTag({
                                                            id: addedTag.value,
                                                            title: addedTag.label
                                                        });
                                                    }
                                                }

                                                if (removedTag) {
                                                    deleteTag(removedTag.label);
                                                }

                                                // Cập nhật ref với giá trị mới
                                                prevTagsRef.current = newTags;
                                            }}
                                        />
                                    </div>
                                </div>
                                <div className='row d-flex justify-content-between align-items-center'>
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
                                            disabled={true}
                                        />
                                    </div>
                                    <div className={`col-md-5`} >
                                        <Field
                                            name="method"
                                            component={RadioGroup}
                                            curr
                                            label={formatMessage({ defaultMessage: 'Cách thức kiểm kho' })}
                                            customFeedbackLabel={' '}
                                            disabled={true}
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

                                </div>
                                {values?.method == 1 && <div className='row d-flex justify-content-between align-items-center'><div className={`col-md-5 form-group`} >
                                    <p className="mb-4">{formatMessage({ defaultMessage: 'Dữ liệu kiểm kho ' })}</p>
                                    <Checkbox
                                        size="checkbox-md"
                                        inputProps={{
                                            "aria-label": "checkbox",
                                        }}
                                        disabled={true}
                                        title={formatMessage({ defaultMessage: "Thêm các hạn sử dụng đã bị hết tồn" })}
                                        isSelected={values[`isIncludeExpiredStock`]}
                                        onChange={(e) => {
                                            setFieldValue([`isIncludeExpiredStock`], !values[`isIncludeExpiredStock`]);
                                        }}
                                    />
                                </div></div>}
                            </CardBody>
                        </Card>
                        <Card>
                            <CardHeader title={formatMessage({ defaultMessage: "Sản phẩm kiểm kho" })}>
                                <CardHeaderToolbar>
                                </CardHeaderToolbar>
                            </CardHeader>
                            <CardBody className='px-15 py-5'>
                                {values?.method == 0 && <ProductTable warehouseId={warehouseId()} brandId={brandId()} />}
                                {values?.method == 1 && <ProductTableExpired warehouseId={warehouseId()} brandId={brandId()} is_include_expired_stock={data?.sme_inventory_checklists[0]?.is_include_expired_stock} />}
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
