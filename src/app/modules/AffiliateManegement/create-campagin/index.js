import React, { useState, useMemo, useEffect, useLayoutEffect } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Card, InputVertical } from '../../../../_metronic/_partials/controls';
import Select from 'react-select';
import { Field, Form, Formik } from "formik";
import query_sc_stores_basic from '../../../../graphql/query_sc_stores_basic';
import mutate_affCreateCampaign from "../../../../graphql/mutate_affCreateCampaign";
import { useMutation, useQuery } from '@apollo/client';
import { useHistory, useLocation } from "react-router-dom";
import { useSubheader } from '../../../../_metronic/layout';
import { useToasts } from 'react-toast-notifications';
import { RouterPrompt } from '../../../../components/RouterPrompt';

import CampaignInfoForm from '../components/CampaignInfoForm';
import ProductSelectionModal from '../components/ProductSelectionModal';
import SelectedProductTable from '../components/SelectedProductTable';
import { useGetCreateSchema } from './CreateSchema';
import { Helmet } from 'react-helmet';
import mutate_affCheckCampaignNameExists from '../../../../graphql/mutate_affCheckCampaignNameExists';
import query_scTags from '../../../../graphql/query_scTags';

const CreateCampaginPage = () => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();

    const { setBreadcrumbs } = useSubheader();
    useLayoutEffect(() => {
        setBreadcrumbs([
            { title: formatMessage({ defaultMessage: "Tạo chiến dịch" }) },
        ]);
    }, [setBreadcrumbs, formatMessage]);

    const history = useHistory();
    const [isShow, setIsShow] = useState(false);
    const [chosenProducts, setChosenProducts] = useState([]); // Chosen products on Modal
    // const [displayedProducts, setDisplayedProduct] = useState([]) // products which displayed on the table on create form
    const [showLeaveAlert, setShowLeaveAlert] = useState(true);
    const [optionsProductTag, setOptionsProductTag] = useState([]);
    const [currentTags, setCurrentTags] = useState([]);

    const {
        validateSchema,
    } = useGetCreateSchema();

    const currentLimit = 25;

    const { data: dataStore, loading: loadingCheck } = useQuery(query_sc_stores_basic, {
        fetchPolicy: 'cache-and-network'
    })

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

    const [createCampaign, { data, loading, error }] = useMutation(mutate_affCreateCampaign);
    const [checkCampaignNameExists] = useMutation(mutate_affCheckCampaignNameExists);

    return (<Formik
        initialValues={{
            campaignName: "",
            commission: "",
            channels: null,
            store: null,
            startTime: null,
            endTime: null,
            note: "",
            searchInfo: "",
            withoutEndTime: false,
            campaignType: "1",
            category: null,
            selectedItems: [],
            selectedFilter: "",
            displayedItems: [],
        }}
        validationSchema={validateSchema}
        validateOnBlur={true}
        validateOnChange={true}
        validateOnMount={false}
        initialErrors={{}}
        onSubmit={async (values, { setFieldError }) => {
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

            // Xử lý trùng tên chiến dịch -> Call API check trùng Tên ...
            try {
                const checkResult = await checkCampaignNameExists({
                    variables: {
                        name: values?.campaignName,
                    }
                });

                if (!checkResult?.data?.affCheckCampaignNameExists?.data) {
                    setFieldError("campaignName", "Tên chiến dịch đã tồn tại. Vui lòng chọn tên khác.");
                    addToast(formatMessage({ defaultMessage: `Tên chiến dịch đã tồn tại. Vui lòng chọn tên khác.` }), { appearance: 'error' });
                    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
                    return;
                }
            } catch (err) {
                console.error("Error checking campaign name:", err);
                setFieldError("campaignName", "Không thể kiểm tra tên chiến dịch. Vui lòng thử lại.");
                window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
                return;
            }

            const formInput = {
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
                        productImage: item.productAssets[0]?.origin_image_url,
                        productRefId: item.ref_id,
                    }
                })
            }

            console.log(formInput)

            createCampaign({
                variables: {
                    input: formInput,
                }
            }).then(() => {
                setShowLeaveAlert(false)
                history.push('/affiliate/campagin-management');
                addToast(formatMessage({ defaultMessage: `Tạo chiến dịch thành công` }), { appearance: 'success' });
            }).catch(err => {
                console.error("Mutation error:", err);
            });
        }}
    >

        {({ values, setFieldValue, handleSubmit, errors, handleErrors, touched, meta, setFieldTouched, setFieldError, validateForm, dirty }) => {
            /**
             * Route change when add filter
             */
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
                setFieldValue("displayedItems", [])
                setChosenProducts([])
                setFieldValue("selectedItems", [])
            }, [values.store, values.channels])

            useEffect(() => {
                setFieldValue('selectedItems', [])
                // setFieldValue("displayedItems", [])
            }, [values.commission])

            useEffect(() => {
                setFieldValue('store', null)
            }, [values.channels])

            const isForStore = useMemo(() => {
                return values.campaignType === "1"
            }, [values.campaignType])

            return (
                <Form>
                    <Helmet
                        titleTemplate={`UpS - ${formatMessage({
                            defaultMessage: "Tạo chiến dịch Affiliate",
                        })}`}
                        defaultTitle={`UpS - ${formatMessage({
                            defaultMessage: "Tạo chiến dịch Affiliate",
                        })}`}
                    >
                        <meta
                            name="description"
                            content={`UpS - ${formatMessage({
                                defaultMessage: "Tạo chiến dịch Affiliate",
                            })}`}
                        />
                    </Helmet>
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

                    {showLeaveAlert && dirty && (
                        <RouterPrompt
                            when={true}
                            title={formatMessage({ defaultMessage: "Bạn đang tạo chiến dịch. Mọi thông tin bạn nhập trước đó sẽ bị xoá nếu bạn thoát màn hình này. Bạn có chắc chắn muốn thoát?" })}
                            cancelText={formatMessage({ defaultMessage: "KHÔNG" })}
                            okText={formatMessage({ defaultMessage: "CÓ, THOÁT" })}
                            onOK={() => true}
                            onCancel={() => false}
                        />
                    )}
                    <CampaignInfoForm
                        values={values}
                        errors={errors}
                        channels={channels}
                        storeList={storeList}
                        setFieldValue={setFieldValue}
                        touched={touched}
                        meta={meta}
                        setFieldTouched={setFieldTouched}
                    />

                    <Card
                    // disabled={isForStore}
                    >
                        <div className="d-flex flex-column pb-4 mt-4 ">
                            <strong style={{ fontSize: 14, color: `${isForStore ? '#888484' : "#000"}`, marginLeft: '12.5px' }}>
                                {formatMessage({ defaultMessage: 'CHỌN SẢN PHẨM' })}
                            </strong>
                        </div>

                        <div className='mx-2 form-group row gap-4 justify-content-betwween align-items-center mb-0'>
                            <div className='col-lg-12 my-2 row justify-content-between align-items-center mx-4'>
                                <label style={{ height: "fit-content", color: `${isForStore ? '#888484' : "#000"}` }}>Chọn sản phẩm hoặc hàng hóa mà bạn muốn đặt giá khuyến mại</label>
                                <div className='col-lg-4 my-2 flex row justify-content-end'>
                                    <button
                                        disabled={isForStore}
                                        onClick={(e) => {
                                            e.preventDefault();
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
                                    disabled={isForStore}
                                    placeholder="Tìm kiếm theo tên hàng hóa / SKU"
                                    value={values.searchInfo}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter" || e.key === "Tab") {
                                            e.preventDefault();
                                            setFieldValue("searchInfo", e.target.value)
                                        }
                                    }}
                                    required
                                />
                            </div>

                            <div className='col-lg-4 my-2'>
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
                                    isDisabled={values?.displayedItems?.length === 0 && values.campaignType === '1'}
                                />
                            </div>
                        </div>

                        <div className='px-4 form-group row gap-4 z-30 mx-4' style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: "4px" }}>
                            <button
                                onClick={(e) => {
                                    e.preventDefault();
                                    const updatedDisplayedProducts = values?.displayedItems?.filter(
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
                                style={{ marginRight: "8px" }}
                            >
                                {formatMessage({ defaultMessage: 'Xóa hàng loạt' })}
                            </button>

                            <span style={{ color: `${values.campaignType === '0' ? "#EF5941" : "#888484"}` }}>Đã chọn {values.selectedItems?.length} / {values.displayedItems?.length}</span>
                        </div>

                        <SelectedProductTable
                            values={values}
                            errors={errors}
                            isForStore={isForStore}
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
                            {formatMessage({ defaultMessage: 'Tạo chiến dịch' })}
                        </button>
                    </div>
                </Form>
            );
        }}
    </Formik >
    )

};
export default CreateCampaginPage;
