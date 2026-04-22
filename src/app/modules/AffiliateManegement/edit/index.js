import React, { useState, useMemo, useEffect, useLayoutEffect } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Card, InputVertical } from '../../../../_metronic/_partials/controls';
import { Field, Form, Formik } from "formik";
import { useLocation } from "react-router-dom";
import { useHistory } from 'react-router-dom';
import { useSubheader } from '../../../../_metronic/layout';
import { useToasts } from 'react-toast-notifications';
import { Helmet } from 'react-helmet';
import { RouterPrompt } from '../../../../components/RouterPrompt';
import CampaignInfoForm from '../components/CampaignInfoForm';
import { useMutation, useQuery } from '@apollo/client';
import query_sc_stores_basic from '../../../../graphql/query_sc_stores_basic';
import Select from 'react-select';
import SelectedProductTable from '../components/SelectedProductTable';
import ProductSelectionModal from '../components/ProductSelectionModal';
import query_affCampaign from '../../../../graphql/query_affCampaign';
import { useGetCreateSchema } from '../create-campagin/CreateSchema';
import mutate_affUpdateCampaign from '../../../../graphql/mutate_affUpdateCampaign';
import query_scTags from '../../../../graphql/query_scTags';
import { CircularProgress } from '@material-ui/core';

const CampaignEdit = () => {
    const { formatMessage } = useIntl();
    const history = useHistory();
    const location = useLocation();
    const [showLeaveAlert, setShowLeaveAlert] = useState(true);
    const getQueryParams = () => {
        const params = new URLSearchParams(location.search);
        return {
            campaignId: params.get("campaignId")
        };
    };

    const params = getQueryParams();
    const {
        validateSchema,
    } = useGetCreateSchema();

    const suhbeader = useSubheader();
    const { addToast } = useToasts();
    const { setBreadcrumbs } = useSubheader();
    const [chosenProducts, setChosenProducts] = useState([]); // Chosen products on Modal
    const [isShow, setIsShow] = useState(false);

    const currentLimit = 25;

    const { data: dataStore, loading: loadingCheck } = useQuery(query_sc_stores_basic, {
        fetchPolicy: 'cache-and-network'
    })

    const {
        data: dataCampaignDetailRaw,
        loading: loadingCampaignDetail,
        refetch: refetchCampaignDetail,
        error: errorCampaignDetail,
    } = useQuery(query_affCampaign, {
        variables: {
            id: params?.campaignId ? String(params?.campaignId) : undefined,
        },
        fetchPolicy: "cache-and-network",
    });

    const dataCampaignDetail = useMemo(() => {
        if (dataCampaignDetailRaw?.affCampaign.success) {
            return dataCampaignDetailRaw?.affCampaign?.data;
        }
        return null;
    }, [dataCampaignDetailRaw]);

    useEffect(() => {
        if (!dataCampaignDetail?.name) return;

        setBreadcrumbs([
            {
                title: formatMessage({
                    defaultMessage: "Chỉnh sửa chiến dịch",
                }),
            },

            {
                title: dataCampaignDetail?.name,
            }
        ]);
    }, [dataCampaignDetail?.name]);

    const previousProducts =
        dataCampaignDetail?.campaignItems?.map((prod) => {
            return {
                id: Number(prod.productId),
                commission: prod.productCommissionRate,
                name: prod.productName,
                price: prod.productPrice,
                sku: prod.productSku,
                sum_sellable_stock: prod.productQuantity,
                stock_on_hand: prod.productStockOnHand,
                image: prod.productImage || null,
                productAssets: null,
                ref_id: prod.productRefId
            }
        }) || []

    const [updateCampaign, { data, loading, error }] = useMutation(mutate_affUpdateCampaign);

    const [optionsProductTag, setOptionsProductTag] = useState([]);
    const [currentTags, setCurrentTags] = useState([]);

    const { data: dataProductTags } = useQuery(query_scTags, {
        fetchPolicy: 'cache-and-network'
    });

    useEffect(() => {
        if (dataProductTags?.sc_tags?.length) {
            const options = dataProductTags.sc_tags.map(tag => ({
                value: tag.id,
                label: tag.name
            }));
            setOptionsProductTag(options);
        }
    }, [dataProductTags]);

    useMemo(
        () => {
            if (!dataProductTags) return;

            let newOptionsProductTag = dataProductTags?.ScTags?.map(
                _tag => ({
                    value: _tag?.id,
                    label: _tag?.tag_name,
                })
            );

            setOptionsProductTag(newOptionsProductTag);
        }, [dataProductTags])

    // tores and channels list without any filter

    const defaultChannelList = useMemo(() => {
        return dataStore?.op_connector_channels?.map((item) => ({
            value: item.code,
            label: item.name,
            code: item.id,
            logo: item.logo_asset_url
        }))
    }, [dataStore])

    const defaultStoreList = useMemo(() => {
        return dataStore?.sc_stores?.map((item) => ({
            value: item.id,
            label: item.name,
            logo: dataStore?.op_connector_channels?.filter(channel => channel?.code === item?.connector_channel_code)[0]?.logo_asset_url
        }))
    }, [dataStore])

    return !loadingCampaignDetail ? (
        dataCampaignDetail ? (
            dataCampaignDetail?.status === "pending" ? (
                <Formik
                    initialValues={{
                        campaignName: dataCampaignDetail?.name,
                        commission: dataCampaignDetail?.commissionRate,
                        channels: defaultChannelList?.find(i => i.code === dataCampaignDetail?.channelId) || null,
                        store: defaultStoreList?.find(i => i.value.toString() === dataCampaignDetail?.storeId) || null,
                        startTime: new Date(dataCampaignDetail?.startDate * 1000),
                        endTime: dataCampaignDetail?.endDate ? new Date(dataCampaignDetail?.endDate * 1000) : null,
                        note: dataCampaignDetail?.description,
                        searchInfo: "",
                        withoutEndTime: !dataCampaignDetail?.endDate,
                        campaignType: dataCampaignDetail?.campaignType === 'product' ? '0' : '1',
                        category: null,
                        selectedItems: previousProducts,
                        selectedFilter: "",
                        displayedItems: previousProducts,
                    }}
                    validationSchema={validateSchema}
                    validateOnBlur={true}
                    enableReinitialize
                    validateOnChange={true}
                    validateOnMount={false}
                    initialErrors={{}}
                    onSubmit={async (values, { setFieldError }) => {
                        console.log("update campaign")
                        const now = new Date();
                        const startTime = new Date(values.startTime);
                        const endTime = new Date(values.endTime);
                        const timestampStartDate = Math.floor(startTime.getTime() / 1000);
                        const timestampEndDate = Math.floor(endTime.getTime() / 1000);

                        if (!startTime || startTime < now) {
                            setFieldError("startTime", "Ngày bắt đầu không được nhỏ hơn thời điểm hiện tại");
                            window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
                            return;
                        }
                        const formInput = {
                            id: params.campaignId,
                            campaignType: values.campaignType === "1" ? "store" : "product",
                            commissionRate: values.commission,
                            name: values.campaignName,
                            startDate: timestampStartDate,
                            endDate: values.withoutEndTime ? null : timestampEndDate,
                            channelId: values.channels.code,
                            storeId: values.store.value.toString(),
                            description: values.note || "",
                            campaignItems: values.displayedItems.map((item) => {
                                return {
                                    productId: item.id.toString(),
                                    productCommissionRate: item.commission || values.commission || 0,
                                    productQuantity: item.sum_sellable_stock,
                                    productName: item.name,
                                    productPrice: item.price,
                                    productSku: item.sku || null,
                                    productStockOnHand: item.stock_on_hand,
                                    // productImage: item.image || (item?.productAssets[0] ? item?.productAssets[0]?.origin_image_url : null),
                                    productImage: item.image || item?.productAssets?.[0]?.origin_image_url || null,
                                    productRefId: item.ref_id || ""
                                }
                            })
                        }

                        console.log(formInput)

                        updateCampaign({
                            variables: {
                                // smeId: 250,
                                input: formInput,
                            }
                        }).then(() => {
                            setShowLeaveAlert(false)
                            history.push('/affiliate/campagin-management');
                            addToast(formatMessage({ defaultMessage: `Cập nhật chiến dịch thành công` }), { appearance: 'success' });
                        }).catch(err => {
                            console.error("Mutation error:", err);
                        });
                    }}
                >
                    {({ values, setFieldValue, handleSubmit, errors, handleErrors, touched, meta, setFieldTouched, validateForm, dirty }) => {

                        const channels = useMemo(() => {
                            return dataStore?.op_connector_channels?.map((item) => ({
                                value: item.code,
                                label: item.name,
                                code: item.id,
                                logo: item.logo_asset_url
                            }))
                        }, [dataStore])

                        const storeList = useMemo(() => {
                            return dataStore?.sc_stores?.filter(store => values?.channels?.value && values?.channels?.value !== '' ? store.connector_channel_code === values?.channels?.value : true)?.map((item) => ({
                                value: item.id,
                                label: item.name,
                                logo: dataStore?.op_connector_channels?.filter(channel => channel?.code === item?.connector_channel_code)[0]?.logo_asset_url
                            }))
                        }, [dataStore, values?.channels])

                        useEffect(() => {
                            setChosenProducts(previousProducts)
                        }, [dataCampaignDetail])

                        // useEffect( () => {

                        // }, [values.channels, values.store])

                        return <Form>
                            <Helmet
                                titleTemplate={`UpS - ${formatMessage({
                                    defaultMessage: "Chỉnh sửa thông tin chiến dịch",
                                })}`}
                                defaultTitle={`UpS - ${formatMessage({
                                    defaultMessage: "Chỉnh sửa thông tin chiến dịch",
                                })}`}
                            >
                                <meta
                                    name="description"
                                    content={`UpS - ${formatMessage({
                                        defaultMessage: "Chỉnh sửa thông tin chiến dịch",
                                    })}`}
                                />
                            </Helmet>

                            {
                                showLeaveAlert && dirty && <RouterPrompt
                                    // when={changed}                        
                                    when={true}
                                    title={formatMessage({ defaultMessage: "Bạn đang tạo chiến dịch. Mọi thông tin bạn nhập trước đó sẽ bị xoá nếu bạn thoát màn hình này. Bạn có chắc chắn muốn thoát?" })}
                                    cancelText={formatMessage({ defaultMessage: "KHÔNG" })}
                                    okText={formatMessage({ defaultMessage: "CÓ, THOÁT" })}
                                    onOK={() => true}
                                    onCancel={() => false}
                                />
                            }

                            <ProductSelectionModal
                                isShow={isShow}
                                setIsShow={setIsShow}
                                values={values}
                                setChosenProducts={setChosenProducts}
                                chosenProducts={chosenProducts}
                                storeList={storeList}
                                setFieldValue={setFieldValue}
                                optionsProductTag={optionsProductTag}
                            />

                            <CampaignInfoForm
                                values={values}
                                errors={errors}
                                channels={channels}
                                storeList={storeList}
                                setFieldValue={setFieldValue}
                                touched={touched}
                                meta={meta}
                                setFieldTouched={setFieldTouched}
                                onEdit={true}
                                dataCampaignDetail={dataCampaignDetail}
                            />

                            <Card
                            // disabled={isForStore}
                            >
                                <div className="d-flex flex-column pb-4 mt-4 ">
                                    <strong style={{ fontSize: 14, color: `${values.campaignType === '1' ? '#888484' : "#000"}`, marginLeft: '12.5px' }}>
                                        {formatMessage({ defaultMessage: 'CHỌN SẢN PHẨM' })}
                                    </strong>
                                </div>

                                <div className='mx-2 form-group row gap-4 justify-content-betwween align-items-center mb-0'>
                                    <div className='col-lg-12 my-2 row justify-content-between align-items-center mx-4'>
                                        <label style={{ height: "fit-content", color: `${values.campaignType === '1' ? '#888484' : "#000"}` }}>Chọn sản phẩm hoặc hàng hóa mà bạn muốn đặt giá khuyến mại</label>
                                        <div className='col-lg-4 my-2 flex row justify-content-end'>
                                            <button
                                                disabled={values.campaignType === '1'}
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    // updateURL("page", 1)
                                                    if (values.store && values.channels) {
                                                        setIsShow(true)
                                                    } else {
                                                        addToast(formatMessage({ defaultMessage: `Vui lòng chọn sàn và gian hàng` }), { appearance: 'error' });
                                                        window.scrollTo(
                                                            {
                                                                top: 0,
                                                                left: 0,
                                                                behavior: 'smooth'
                                                            }
                                                        )
                                                    }
                                                }}
                                                className="btn btn-primary btn-elevate justify-content-center"
                                                style={{ marginRight: "8px" }}
                                            >
                                                {formatMessage({ defaultMessage: 'Lựa chọn sản phẩm +' })}
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className='px-4 form-group row gap-4 z-30'>
                                    <div className='col-lg-4 my-2 mx-4'>
                                        <Field
                                            name="selectedFilter"
                                            component={InputVertical}
                                            type="text"
                                            disabled={values.campaignType === '1'}
                                            placeholder="Tìm kiếm theo tên hàng hóa / SKU"
                                            value={values.searchInfo}
                                            onKeyDown={(e) => {
                                                if (e.key === "Enter" || e.key === "Tab") {
                                                    e.preventDefault();
                                                    setFieldValue("searchInfo", e.target.value)
                                                    // updateURL("q", e.target.value)
                                                }
                                            }}
                                            required
                                        />
                                    </div>

                                    <div className='col-lg-4 my-2 '>
                                        <Select
                                            className="w-100"
                                            placeholder={formatMessage({ defaultMessage: "Nhập tags" })}
                                            isMulti
                                            isClearable
                                            value={currentTags}
                                            onChange={(selected) => {
                                                setCurrentTags(selected)
                                            }}
                                            options={optionsProductTag}
                                            isDisabled={values.displayedItems?.length === 0 && values.campaignType === '1'}
                                        />
                                    </div>
                                </div>

                                <div className='px-4 form-group row gap-4 z-30 mx-4' style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: "4px" }}>
                                    <button
                                        onClick={(e) => {
                                            e.preventDefault();
                                            const updatedDisplayedProducts = values.displayedItems.filter(
                                                (product) => !values.selectedItems.some(
                                                    (selected) => selected.id === product.id
                                                )
                                            );

                                            setFieldValue("displayedItems", updatedDisplayedProducts)
                                            setChosenProducts(updatedDisplayedProducts);
                                            setFieldValue("selectedItems", []);
                                        }}
                                        className={`btn ${values.selectedItems?.length > 0 ? "btn-primary" : "btn-secondary"} btn-elevate justify-content-center`}
                                        disabled={values.selectedItems?.length === 0}
                                        // isDisabled={values.selectedItems?.length === 0}
                                        style={{ marginRight: "8px" }}
                                    >
                                        {formatMessage({ defaultMessage: 'Xóa hàng loạt' })}
                                    </button>

                                    <span style={{ color: "#EF5941" }}>Đã chọn {values.selectedItems?.length} / {values.displayedItems?.length}</span>
                                </div>

                                <SelectedProductTable
                                    values={values}
                                    errors={errors}
                                    setChosenProducts={setChosenProducts}
                                    setFieldValue={setFieldValue}
                                    currentLimit={currentLimit}
                                    formatMessage={formatMessage}
                                    touched={touched}
                                    currentTags={currentTags}
                                />
                            </Card>

                            <div className="justify-content-end py-4 pl-4 pr-10" style={{ display: "flex", justifyContent: "end", gap: "10px", position: 'fixed', bottom: "0", left: '0', right: '0', backgroundColor: "#fff", marginBottom: "0px!important" }}>
                                <button
                                    onClick={
                                        (e) => {
                                            e.preventDefault();
                                            history.push('/affiliate/campagin-management')
                                        }
                                    }
                                    className="btn btn-secondary btn-elevate"
                                >
                                    {formatMessage({ defaultMessage: 'Hủy bỏ' })}
                                </button>
                                <button
                                    type="button"
                                    onClick={async () => {
                                        const formErrors = await validateForm();

                                        if (Object.keys(formErrors).length > 0) {
                                            window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
                                        }

                                        handleSubmit();
                                    }}
                                    className="btn btn-primary btn-elevate"
                                >
                                    {formatMessage({ defaultMessage: 'Cập nhật' })}
                                </button>
                            </div>
                        </Form>
                    }}
                </Formik>
            ) : (
                <div className="mt-8" style={{ width: "100%", display: "flex", justifyContent: "center", alignItems: "center" }}>
                    <strong style={{ fontSize: 24, color: "#000", marginLeft: '12.5px' }}>
                        {formatMessage({ defaultMessage: 'Chiến dịch này không khả dụng để chỉnh sửa !' })}
                    </strong>
                </div>
            )
        ) : (
            <div className="mt-8" style={{ width: "100%", display: "flex", justifyContent: "center", alignItems: "center" }}>
                <strong style={{ fontSize: 24, color: "#000", marginLeft: '12.5px' }}>
                    {formatMessage({ defaultMessage: 'Chiến dịch không tồn tại !' })}
                </strong>
            </div>
        )
    ) : (
        <div className="splash-screen mt-8" style={{ width: "100%", display: "flex", justifyContent: "center", alignItems: "center" }}>
            <CircularProgress className="splash-screen-spinner" />
        </div>
    )
}

export default CampaignEdit
