import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useIntl } from "react-intl";
import { v4 as uuidv4 } from "uuid";
import { Field, Formik, useFormikContext } from "formik";
import { TextArea, Input, InputVertical, Card, CardBody, CardHeader } from "../../../../../_metronic/_partials/controls";
import * as Yup from "yup";
import { useMutation, useQuery } from "@apollo/client";
import { useToasts } from "react-toast-notifications";
import LoadingDialog from "../../../ProductsStore/product-new/LoadingDialog";
import query_cfGetAllFieldDefiend from "../../../../../graphql/query_cfGetAllFieldDefiend";
import { indexToAlphabet, parseFieldData } from "../utils";
import { Dropdown } from "react-bootstrap";
import mutate_cfUpdateConfigColumns from "../../../../../graphql/mutate_cfUpdateConfigColumns";
import { useHistory } from "react-router-dom";
import { isJSON } from "../../../../../utils";
import Select from "react-select";
import queryString from "querystring";
import { useLocation } from "react-router-dom";
import query_cfGetAllErpMappingField from "../../../../../graphql/query_cfGetAllErpMappingField";

const optionTypes = [
	{
		value: "string",
		label: "Định dạng chuỗi",
	},
	{
		value: "number",
		label: "Định dạng số",
	},
];

const ConfigTemplateTable = ({ id, itemUpdate, isCopy, dataStore }) => {
	const location = useLocation();
	const params = queryString.parse(location.search.slice(1, 100000));
	const { formatMessage } = useIntl();
	const { addToast } = useToasts();
	const history = useHistory();
	const [initialValues, setInitialValues] = useState({});
	const [initValidate, setInitValidate] = useState({});
	const [queue, setQueue] = useState();
	const [loadingState, setLoadingState] = useState(false);
	const [isExpand, setIsExpand] = useState(false);
	const [expandCategory, setExpandCategory] = useState([]);

	const [isPMKTEnabled, setIsPMKTEnabled] = useState(!!itemUpdate?.template_erp_system);
	
	const [pmktOptions, setPmktOptions] = useState({
			include_warehouse_receipt: true,
			include_warehouse_delivery: true,
			include_invoice: true,
		})

	useEffect(() => {
		// Nếu là copy, luôn reset checkbox off
		if (isCopy) {
			setPmktOptions({
				include_warehouse_receipt: false,
				include_warehouse_delivery: false,
				include_invoice: null,
			});
			return;
		}
		if (!isCopy && itemUpdate?.template_metadata) {
			const metadata = typeof itemUpdate.template_metadata === 'string' 
				? JSON.parse(itemUpdate.template_metadata) 
				: itemUpdate.template_metadata;
			setPmktOptions({
				include_warehouse_receipt: metadata?.is_sync_warehouse_bill === 1 && itemUpdate?.template_type === 3,
				include_warehouse_delivery: metadata?.is_sync_warehouse_bill === 1 && itemUpdate?.template_type !== 3,
				include_invoice: metadata?.is_sync_invoice === 1,
			});
		}
	}, [isCopy, itemUpdate])

	useEffect(() => {
		if (itemUpdate?.template_erp_system === null || itemUpdate?.template_erp_system === undefined) {
			setIsPMKTEnabled(false)
		}
	}, [itemUpdate])


	const [search, setSearch] = useState(params?.q || "");
	const [listTemplate, setListTemplate] = useState(
		itemUpdate?.data
			?.filter((item) => item?.row_name == "Thông tin danh mục" || !item?.row_name)
			?.map((item) => ({
				...item,
				temp_id: uuidv4(),
				erp_mapping_field: item?.erp_mapping_field || "",
				use_buyer_edited: false,
                convert_value: item?.convert_value || "",
                convert_source_data: "",
			})) || []
	);
	const bottomEl = useRef(null);

	const firstCardRef = useRef(null);
	const [maxHeight, setMaxHeight] = useState("auto");

	useEffect(() => {
		const handleResize = () => {
			if (firstCardRef.current) {
				const firstCardHeight = firstCardRef.current.offsetHeight;
				// const availableHeight = (window.innerHeight - firstCardHeight - 200) /2;
				const availableHeight = window.innerHeight - firstCardHeight - 200;
				setMaxHeight(`${availableHeight}px`);
			}
		};

		handleResize();
		window.addEventListener("resize", handleResize);

		return () => {
			window.removeEventListener("resize", handleResize);
		};
	}, []);

	const { data: dataErpFields, loading: loadingErpFields } = useQuery(query_cfGetAllErpMappingField, {
        variables: {
            type: itemUpdate?.template_type,
            erp_system_code: "amis",
        },
        skip: !isPMKTEnabled,
        fetchPolicy: "cache-and-network"
    });

	// Function to get available options for a specific row
    const getAvailableOptions = (currentItemId) => {
        const selectedValues = listTemplate
            .filter(item => item.temp_id !== currentItemId && item.erp_mapping_field)
            .map(item => item.erp_mapping_field);

        return (dataErpFields?.cfGetAllErpMappingField?.data || [])
            .map(field => ({
                value: field.code,
                label: field.field
            }))
            .filter(option => !selectedValues.includes(option.value));
    };

	const { data: dataFieldDefined, loading: loadingFieldDefined } = useQuery(query_cfGetAllFieldDefiend, {
		variables: {
			type: itemUpdate?.template_type,
		},
		fetchPolicy: "cache-and-network",
	});

    useMemo(() => {
        let validate = [];
        let initValue = [];

        const processedListTemplate = (listTemplate || []).map((item) => {
            // Check flag từ API
            let isBuyerEdited = !!item?.is_dynamic_value;

            validate[`name-template-${item?.temp_id}`] = Yup.string()
                .required(formatMessage({ defaultMessage: "Vui lòng nhập tên danh mục" }))
                .max(255, formatMessage({ defaultMessage: "Nhập tối đa 255 ký tự." }));
            
            validate[`item-template-convert-${item?.temp_id}`] = Yup.string().max(255, formatMessage({ defaultMessage: "Nhập tối đa 255 ký tự." }));
            validate[`item-template-${item?.temp_id}`] = Yup.string().max(255, formatMessage({ defaultMessage: "Nhập tối đa 255 ký tự." }));

            // Case 1: Không theo Store
            if (!item?.source_data) {
                if (item?.is_dynamic_value) {
                    try {
                        const parsed = JSON.parse(item?.value || "{}");
                        initValue[`item-template-${item?.temp_id}`] = parsed?.default_value || "";
                        initValue[`item-template-convert-${item?.temp_id}`] = parsed?.change_value || "";
                    } catch (e) {
                        initValue[`item-template-${item?.temp_id}`] = "";
                        initValue[`item-template-convert-${item?.temp_id}`] = "";
                    }
                } else {
                    // Nếu không phải dynamic -> String thường
                    initValue[`item-template-${item?.temp_id}`] = item?.value || "";
                    initValue[`item-template-convert-${item?.temp_id}`] = "";
                }
            } 
            // Case 2: Theo Store (source_data)
            else {
                const parsedSource = isJSON(item?.source_data) ? JSON.parse(item?.source_data) : {};
                
                if (dataStore?.sc_stores) {
                    dataStore.sc_stores.forEach((store) => {
                        const storeId = store?.id;
                        const rawStoreData = parsedSource[storeId] || "";

                        validate[`item-template-${item?.temp_id}-${storeId}`] = Yup.string().max(255, formatMessage({ defaultMessage: "Nhập tối đa 255 ký tự." }));
                        validate[`item-template-convert-${item?.temp_id}-${storeId}`] = Yup.string().max(255, formatMessage({ defaultMessage: "Nhập tối đa 255 ký tự." }));

                        const parsedStoreData = parseFieldData(rawStoreData, item?.is_dynamic_value);

                        if (parsedStoreData?.isComplex) {
                            isBuyerEdited = true; 
                            initValue[`item-template-${item?.temp_id}-${storeId}`] = parsedStoreData?.default_value;
                            initValue[`item-template-convert-${item?.temp_id}-${storeId}`] = parsedStoreData?.change_value;
                        } else {
                            initValue[`item-template-${item?.temp_id}-${storeId}`] = parsedStoreData?.value || "";
                            initValue[`item-template-convert-${item?.temp_id}-${storeId}`] = "";
                        }
                    });
                }
            }

            initValue[`name-template-${item?.temp_id}`] = item?.column_name || "";

            return {
                ...item,
                use_buyer_edited: isBuyerEdited || item?.use_buyer_edited 
            };
        });

        validate["nameTemplate"] = Yup.string()
            .required(formatMessage({ defaultMessage: "Vui lòng nhập tên mẫu" }))
            .max(255, formatMessage({ defaultMessage: "Nhập tên mẫu tối đa 255 ký tự." }));
        
        setInitialValues((prev) => ({
            ...prev,
            nameTemplate: (isCopy ? `Sao chép ${itemUpdate?.template_name}` : itemUpdate?.template_name) || "",
            ...initValue,
        }));
        setInitValidate(Yup.object().shape(validate));
        
        if (JSON.stringify(processedListTemplate) !== JSON.stringify(listTemplate)) {
            setListTemplate(processedListTemplate);
        }

    }, [itemUpdate, dataStore, listTemplate]);

	const [updateTemplateConfig, { loading }] = useMutation(mutate_cfUpdateConfigColumns, { awaitRefetchQueries: true, refetchQueries: ["cfGetAllTemplateExport", "cfGetConfigTemplateExport"] });
	const handleAddRow = (temp_id) => {
		setLoadingState(true);
		const newTemplate = [...listTemplate];
		const index = newTemplate.findIndex((item) => item.temp_id === temp_id);
		const newItem = {
			temp_id: uuidv4(),
			row_name: "Thông tin danh mục",
			erp_mapping_field: "",
			use_buyer_edited: false,
            convert_value: "",
            convert_source_data: "",
		};
		
		newTemplate.splice(index + 1, 0, newItem);
		setListTemplate(newTemplate);
		setLoadingState(false);
	};

	const stores = useMemo(() => {
		const channels = dataStore?.op_connector_channels ?? {};
		return dataStore?.sc_stores?.map((store) => {
			const channel = channels?.find((cn) => cn?.code == store?.connector_channel_code);
			return {
				...store,
				logo: channel?.logo_asset_url,
			};
		});
	}, [dataStore]);

    return (
		<div>
			<LoadingDialog show={loadingFieldDefined || loadingState || loading || loadingErpFields} />
			<Formik
				initialValues={initialValues}
				validationSchema={initValidate}
				onSubmit={async (values) => {
					try {
                        const list_columns = listTemplate?.map((item, index) => {
                            const isBuyerEdited = item?.use_buyer_edited;
                            const sourceData = !!item?.source_data
                                ? stores?.reduce((acc, store) => {
                                        const mainVal = values[`item-template-${item?.temp_id}-${store?.id}`]?.replace(/\s+/g, " ")?.trim() || "";
                                        const convertVal = values[`item-template-convert-${item?.temp_id}-${store?.id}`]?.replace(/\s+/g, " ")?.trim() || "";
                                        
                                        if (isBuyerEdited) {
                                            acc[store?.id] = JSON.stringify({
                                                default_value: mainVal,
                                                change_value: convertVal
                                            });
                                        } else {
                                            acc[store?.id] = mainVal;
                                        }
                                        return acc;
                                    }, {})
                                : null;

                            let finalValue = "";
                            if (!sourceData) {
                                const mainVal = values[`item-template-${item?.temp_id}`]?.replace(/\s+/g, " ")?.trim() || "";
                                const convertVal = values[`item-template-convert-${item?.temp_id}`]?.replace(/\s+/g, " ")?.trim() || "";

                                if (isBuyerEdited) {
                                    finalValue = JSON.stringify({
                                        default_value: mainVal,
                                        change_value: convertVal
                                    });
                                } else {
                                    finalValue = mainVal;
                                }
                            }

                            return {
                                column_name: values[`name-template-${item?.temp_id}`]?.replace(/\s+/g, " ")?.trim() || "",
                                position: index || 0,
                                source_data: sourceData ? JSON.stringify(sourceData) : "",
                                row_name: "Thông tin danh mục",
                                type: item?.type || "string",
                                value: finalValue,
                                erp_mapping_field: isPMKTEnabled ? (item?.erp_mapping_field || "") : null,
								is_dynamic_value: isBuyerEdited ? 1 : 0,
                            };
                        });

						const varibalesCreateTeamplate = {
							template_name: values["nameTemplate"]?.replace(/\s+/g, " ")?.trim(),
							template_type: itemUpdate?.template_type,
							template_code: itemUpdate?.template_code,
							template_config: itemUpdate?.template_config,
							template_id: 0,
							list_columns: list_columns,
							erp_system: isPMKTEnabled ? "amis" : null,
							metadata: isPMKTEnabled ? 
								{
									is_sync_invoice: pmktOptions?.include_invoice ? 1 : 0,
									is_sync_warehouse_bill: pmktOptions?.include_warehouse_delivery ? 1 : 0
								} : {},
						};

						const varibalesUpdateTeamplate = {
							template_name: values["nameTemplate"].replace(/\s+/g, " ")?.trim(),
							template_type: itemUpdate?.template_type,
							template_code: itemUpdate?.template_code,
							template_config: itemUpdate?.template_config,
							template_id: itemUpdate?.template_id || 0,
							list_columns: list_columns,
							erp_system: isPMKTEnabled ? "amis" : null,
							metadata: isPMKTEnabled ? 
								{
									is_sync_invoice: pmktOptions?.include_invoice ? 1 : 0,
									is_sync_warehouse_bill: itemUpdate?.template_type === 3 
										? (pmktOptions?.include_warehouse_receipt ? 1 : 0)
										: (pmktOptions?.include_warehouse_delivery ? 1 : 0)
								}: {},
						};

                        const { data } = await updateTemplateConfig({
                            variables: !isCopy
                                ? { ...varibalesUpdateTeamplate }
                                : { ...varibalesCreateTeamplate },
                        });
                        if (!!data?.cfUpdateConfigColumns?.success) {
                            addToast(!isCopy ? formatMessage({ defaultMessage: "Cập nhật mẫu thành công" }) : formatMessage({ defaultMessage: "Tạo mẫu thành công." }), { appearance: "success" });
                            history.push("/setting/setting-finance?tab=settingTemplate");
                            return;
                        }
						addToast(
							data?.cfUpdateConfigColumns?.message ||
                                (!isCopy
                                    ? formatMessage({ defaultMessage: "Cập nhật mẫu không thành công" })
                                    : formatMessage({ defaultMessage: "Tạo mẫu không thành công." })
                                ),
							{ appearance: "error" }
						);
                    } catch (error) {
                        console.log(error);
                    }
                }}
            >
                {({ values, setFieldValue, handleSubmit, errors, setValues, handleBlur, validateForm, setTouched }) => {
                    return (
                        <div>
                            <Card ref={firstCardRef}>
                                <CardBody>
                                    <div className="mb-5 row align-items-center">
                                        <span className="col-2 text-right mt-2">{formatMessage({ defaultMessage: "Tên mẫu:" })}</span>
                                        <div className="col-9">
                                            <Field
                                                name={`nameTemplate`}
                                                component={InputVertical}
                                                value={values["nameTemplate"]}
												placeholder={formatMessage({
													defaultMessage: "Nhập tên mẫu",
												})}
                                                label={""}
                                                onChangeValue={() => {
													if (!!values[`checkExitsName`]) {
														setFieldValue("checkExitsName", false);
													}
                                                }}
                                                required={false}
                                                customFeedbackLabel={" "}
                                                cols={["col-0", "col-12"]}
                                                countChar
                                                rows={2}
                                                minChar={"0"}
                                                maxChar={"255"}
                                            />
                                        </div>
                                    </div>
                                    
									{/* PMKT Switch */}
                                    <div className="mb-5 row align-items-center">
                                        <div className="col-2 d-flex justify-content-end">
                                            <span className="switch" style={{ transform: 'scale(0.8)' }}>
                                                <label>
                                                <input
                                                    type={'checkbox'}
                                                    style={{ background: '#F7F7FA', border: 'none' }}
                                                    checked={isPMKTEnabled}
                                                    onChange={(e) => {
                                                        const checked = e?.target?.checked;
                                                        setIsPMKTEnabled(checked);

                                                        if (checked) {
															// Bật PMKT => set các options mặc định theo template_type
                                                            if (itemUpdate?.template_type === 1) {
																// Bán hàng
																setPmktOptions({
																	include_warehouse_delivery: true,
																	include_invoice: true,
																	include_warehouse_receipt: false,
																});
                                                            } else if (itemUpdate?.template_type === 3) {
																// Trả lại hàng bán
																setPmktOptions({
																	include_warehouse_receipt: true,
																	include_warehouse_delivery: false,
																	include_invoice: true,
																});
                                                            } else {
																// Loại khác, set mặc định chung
																setPmktOptions({
																	include_warehouse_receipt: false,
																	include_warehouse_delivery: false,
																	include_invoice: false,
																});
                                                            }
                                                        } else {
															// Tắt PMKT => reset tất cả
															setPmktOptions({
																include_warehouse_receipt: false,
																include_warehouse_delivery: false,
																include_invoice: false,
															});
                                                        }
                                                    }}
                                                />
                                                    <span></span>
                                                </label>
                                            </span>
                                        </div>
										<span className="col-9">
											{formatMessage({ defaultMessage: 'Tích hợp mẫu dữ liệu đẩy lên phần mềm kế toán' })}
										</span>
                                    </div>

								{/* PMKT Options - Checkboxes based on template type - CHỈ HIỂN THỊ KHI isPMKTEnabled */}
                                {isPMKTEnabled && (
                                    <div className="mb-5 row align-items-center">
                                        <div className="col-2"></div>
                                        <div className="col-9">
                                            <div className="d-flex">
                                                {itemUpdate?.template_type === 1 ? (
													// Options for Bán hàng (type 1)
                                                    <>
                                                        <label className="checkbox checkbox-outline checkbox-primary mr-4">
															<input
																type="checkbox"
																checked={pmktOptions.include_warehouse_delivery}
																onChange={(e) => {
																	const checked = e?.target?.checked; // Lấy giá trị ngay lập tức
																	setPmktOptions(prev => ({ ...prev, include_warehouse_delivery: checked }));
																}}
															/>
															<span></span>
															&ensp;{formatMessage({ defaultMessage: "Kiêm phiếu xuất kho" })}
                                                        </label>
                                                        <label className="checkbox checkbox-outline checkbox-primary">
															<input
																type="checkbox"
																checked={pmktOptions.include_invoice}
																onChange={(e) => setPmktOptions(prev => ({ ...prev, include_invoice: e?.target?.checked }))}
															/>
															<span></span>
															&ensp;{formatMessage({ defaultMessage: "Lập kèm hoá đơn" })}
                                                        </label>
                                                    </>
                                                ) : itemUpdate?.template_type === 3 ? (
													// Options for Trả lại hàng bán (type 3)
                                                    <>
                                                        <label className="checkbox checkbox-outline checkbox-primary mr-4">
															<input
																type="checkbox"
																checked={pmktOptions?.include_warehouse_receipt}
																onChange={(e) => setPmktOptions(prev => ({ ...prev, include_warehouse_receipt: e?.target?.checked }))}
															/>
															<span></span>
															&ensp;{formatMessage({ defaultMessage: "Kiêm phiếu nhập kho" })}
                                                        </label>
                                                        <label className="checkbox checkbox-outline checkbox-primary">
															<input
																type="checkbox"
																checked={pmktOptions?.include_invoice}
																onChange={(e) => setPmktOptions(prev => ({ ...prev, include_invoice: e?.target?.checked }))}
															/>
															<span></span>
															&ensp;{formatMessage({ defaultMessage: "Lập kèm hoá đơn" })}
                                                        </label>
                                                    </>
                                                ) : null}
                                            </div>
                                        </div>
                                    </div>
                                )}
                                </CardBody>
                            </Card>
                            <div className="row">
                                <div className={`col-${isExpand ? 8 : 12}`}>
                                    <Card style={{ maxHeight: maxHeight, overflowY: "auto" }}>
                                        <CardHeader>
                                            <div className="d-flex justify-content-between align-items-center">
                                                <strong style={{ fontSize: 16 }}>Thông tin danh mục</strong>
                                            </div>
                                            <span className="d-flex align-items-center cursor-pointer" onClick={() => setIsExpand((pre) => !pre)}>
                                                {isExpand ? (
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" class="bi bi-text-indent-left" viewBox="0 0 16 16">
                                                        <path d="M2 3.5a.5.5 0 0 1 .5-.5h11a.5.5 0 0 1 0 1h-11a.5.5 0 0 1-.5-.5m.646 2.146a.5.5 0 0 1 .708 0l2 2a.5.5 0 0 1 0 .708l-2 2a.5.5 0 0 1-.708-.708L4.293 8 2.646 6.354a.5.5 0 0 1 0-.708M7 6.5a.5.5 0 0 1 .5-.5h6a.5.5 0 0 1 0 1h-6a.5.5 0 0 1-.5-.5m0 3a.5.5 0 0 1 .5-.5h6a.5.5 0 0 1 0 1h-6a.5.5 0 0 1-.5-.5m-5 3a.5.5 0 0 1 .5-.5h11a.5.5 0 0 1 0 1h-11a.5.5 0 0 1-.5-.5" />
                                                    </svg>
                                                ) : (
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" class="bi bi-text-indent-right" viewBox="0 0 16 16">
														<path d="M2 3.5a.5.5 0 0 1 .5-.5h11a.5.5 0 0 1 0 1h-11a.5.5 0 0 1-.5-.5m10.646 2.146a.5.5 0 0 1 .708.708L11.707 8l1.647 1.646a.5.5 0 0 1-.708.708l-2-2a.5.5 0 0 1 0-.708zM2 6.5a.5.5 0 0 1 .5-.5h6a.5.5 0 0 1 0 1h-6a.5.5 0 0 1-.5-.5m0 3a.5.5 0 0 1 .5-.5h6a.5.5 0 0 1 0 1h-6a.5.5 0 0 1-.5-.5m0 3a.5.5 0 0 1 .5-.5h11a.5.5 0 0 1 0 1h-11a.5.5 0 0 1-.5-.5" />
                                                    </svg>
                                                )}
                                            </span>
                                        </CardHeader>
                                        <CardBody>
                                            <table className="table-border table-borderless table-vertical-center w-100">
												<thead
													style={{
														background: "#F3F6F9",
														fontWeight: "bold",
														fontSize: "14px",
														borderRight: "1px solid #d9d9d9",
														borderLeft: "1px solid #d9d9d9",
													}}
												>
                                                    <tr className="font-size-lg">
														<th style={{ fontSize: "14px" }} className="text-center" width="22%">
															{formatMessage({ defaultMessage: "Tên danh mục" })}
														</th>
														<th style={{ fontSize: "14px" }} className="text-center" width="13%">
															{formatMessage({ defaultMessage: "Cột tương ứng trên excel" })}
														</th>
														{isPMKTEnabled && (
															<th style={{ fontSize: "14px" }} className="text-center" width="17%">
																{formatMessage({ defaultMessage: "Dữ liệu tương ứng trên PMKT" })}
															</th>
														)}
														<th style={{ fontSize: "14px" }} className="text-center" width="22%">
															{formatMessage({ defaultMessage: "Nội dung quy định" })}
														</th>
														<th style={{ fontSize: "14px" }} className="text-center" width="15%">
															{formatMessage({ defaultMessage: "Định dạng dữ liệu" })}
														</th>
														<th style={{ fontSize: "14px" }} className="text-center" width="10%">
															{" "}
															{formatMessage({ defaultMessage: "Thao tác" })}
														</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {listTemplate?.map((item, index) => {
                                                        const isCustom = !!item?.source_data;
                                                        return (
                                                            <tr ref={bottomEl} key={item?.temp_id}>
                                                                <td className="p-2">
                                                                    <Field
                                                                        name={`name-template-${item?.temp_id}`}
                                                                        component={InputVertical}
																		placeholder={formatMessage({
																			defaultMessage: "Nhập tên danh mục",
																		})}
																		// onChangeValue={(e) => {
																		//     let newFeeTemplate = listFeeTemplate?.map((_item, _index) => {
																		//         if (_index == index) {
																		//             return {
																		//                 ..._item, column_name:e.target.value
																		//             }
																		//         }
																		//         return _item
																		//     })
																		//     setListFeeTemplate(newFeeTemplate)
																		// }}
                                                                        label={""}
                                                                        required={false}
                                                                        customFeedbackLabel={" "}
                                                                    />
                                                                    <label key={item?.temp_id} className="checkbox checkbox-outline checkbox-primary mt-3 mb-1">
                                                                        <input
                                                                            type="checkbox"
                                                                            name={`is-custom-${item?.temp_id}`}
                                                                            defaultChecked={isCustom}
                                                                            onChange={(e) => {
                                                                                if (!item?.source_data) {
                                                                                    delete errors[`item-template-${item?.temp_id}`];
                                                                                    delete initValidate[`item-template-${item?.temp_id}`];
                                                                                    delete initialValues[`item-template-${item?.temp_id}`];
                                                                                    const newTemplate = listTemplate?.map((_item) => {
																						if (_item.temp_id === item?.temp_id) {
																							return {
																								..._item,
																								source_data: JSON.stringify({}),
																							};
																						}
                                                                                        return _item;
                                                                                    });
                                                                                    setListTemplate(newTemplate);
                                                                                } else {
                                                                                    if (dataStore?.sc_stores) {
                                                                                        dataStore.sc_stores.forEach((store) => {
                                                                                            delete errors[`item-template-${item?.temp_id}-${store?.id}`];
                                                                                            delete initValidate[`item-template-${item?.temp_id}-${store?.id}`];
                                                                                            delete initialValues[`item-template-${item?.temp_id}-${store?.id}`];
                                                                                        });
                                                                                    }
                                                                                    
                                                                                    const newTemplate = listTemplate?.map((_item) => {
																						if (_item.temp_id === item?.temp_id) {
																							return {
																								..._item,
																								source_data: "",
																							};
																						}
                                                                                        return _item;
                                                                                    });
                                                                                    setListTemplate(newTemplate);
                                                                                }
                                                                            }}
                                                                        />
                                                                        <span></span>
                                                                        &ensp;{formatMessage({ defaultMessage: "Quy định theo từng gian hàng" })}
                                                                    </label>
                                                                    
                                                                    {/* Chỉ áp dụng cho tab Bán hàng */}
                                                                    {itemUpdate?.template_type == 1 && 
                                                                        <label className="checkbox checkbox-outline checkbox-primary mt-3 mb-1">
                                                                            <input
                                                                                type="checkbox"
                                                                                checked={!!item?.use_buyer_edited}
                                                                                onChange={(e) => {
                                                                                    const checked = e?.target?.checked;
                                                                                    const newTemplate = listTemplate.map((_item) => {
                                                                                        if (_item?.temp_id == item?.temp_id) {
                                                                                            return { ..._item, use_buyer_edited: checked };
                                                                                        }
                                                                                        return _item;
                                                                                    });
                                                                                    setListTemplate(newTemplate);
                                                                                }}
                                                                            />
                                                                            <span></span>&ensp;{formatMessage({ defaultMessage: "Lấy thông tin người mua đã chỉnh sửa" })}
                                                                        </label>
                                                                    }
                                                                </td>
                                                                <td style={{ textAlign: "center" }}>{indexToAlphabet(index)}</td>
																{/* New column - Dữ liệu tương ứng trên PMKT */}
                                                                {isPMKTEnabled && (
                                                                    <td>
                                                                        <Select
                                                                            options={getAvailableOptions(item.temp_id)}
                                                                            className="w-100"
																			value={
																				dataErpFields?.cfGetAllErpMappingField?.data
																					?.find(field => field.code === item?.erp_mapping_field)
																					? {
																						value: item?.erp_mapping_field,
																						label: dataErpFields?.cfGetAllErpMappingField?.data
																							?.find(field => field.code === item?.erp_mapping_field)?.field
																					}
																					: null
																			}
                                                                            onChange={(value) => {
                                                                                const newTemplate = listTemplate?.map((_item) => {
																					if (_item?.temp_id === item?.temp_id) {
																						return {
																							..._item,
																							erp_mapping_field: value?.value,
																						};
																					}
                                                                                    return _item;
                                                                                });
                                                                                setListTemplate(newTemplate);
                                                                            }}
                                                                            isClearable={true}
                                                                            placeholder={formatMessage({ defaultMessage: "Chọn trường dữ liệu" })}
                                                                            formatOptionLabel={(option) => <div>{option.label}</div>}
                                                                            isDisabled={loadingErpFields}
                                                                        />
                                                                    </td>
                                                                )}
                                                                <td className="p-2">
                                                                    {!isCustom ? (
                                                                        <>
                                                                            <div className="mt-3 mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Nội dung mặc định" })}</div>
                                                                            <Field
                                                                                name={`item-template-${item?.temp_id}`}
                                                                                component={TextArea}
                                                                                placeholder={formatMessage({ defaultMessage: "Nhập nội dung tại đây" })}
                                                                                label={""}
                                                                                onBlurChange={() => setQueue(`item-template-${item?.temp_id}`)}
                                                                                required={false}
                                                                                customFeedbackLabel={" "}
                                                                                cols={["col-0", "col-12"]}
                                                                                countChar
                                                                                rows={3}
                                                                                maxChar={"255"}
                                                                            />
                                                                            {item?.use_buyer_edited && (
                                                                                <>
                                                                                    <div className="mt-3 mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Nội dung chuyển đổi" })}</div>
                                                                                    <Field
                                                                                        name={`item-template-convert-${item?.temp_id}`}
                                                                                        component={TextArea}
                                                                                        placeholder={formatMessage({ defaultMessage: "Nhập nội dung chuyển đổi" })}
                                                                                        label={""}
                                                                                        required={false}
                                                                                        customFeedbackLabel={" "}
                                                                                        cols={["col-0", "col-12"]}
                                                                                        countChar
                                                                                        rows={3}
                                                                                        maxChar={"255"}
                                                                                        onBlurChange={() => setQueue(`item-template-convert-${item?.temp_id}`)}
                                                                                        onChanged={(e) => {
                                                                                            const newTemplate = listTemplate.map((_item) => _item?.temp_id == item?.temp_id ? { ..._item, convert_value: e?.target?.value } : _item);
                                                                                            setListTemplate(newTemplate);
                                                                                        }}
                                                                                    />
                                                                                </>
                                                                            )}
                                                                        </>
                                                                    ) : (
                                                                        stores?.map((store) => {
                                                                            return (
                                                                                <div key={store?.id}>
                                                                                    <div>
																					{!!store?.logo && <img src={store?.logo} style={{ width: 15, height: 15, marginRight: 4 }} alt="" />}
																					{store?.name}
																				</div>
                                                                                    <Field
                                                                                        name={`item-template-${item?.temp_id}-${store?.id}`}
                                                                                        component={TextArea}
                                                                                        placeholder={formatMessage({ defaultMessage: "Nhập nội dung mặc định tại đây" })}
                                                                                        label={""}
                                                                                        onBlurChange={() => setQueue(`item-template-${item?.temp_id}-${store?.id}`)}
                                                                                        required={false}
                                                                                        customFeedbackLabel={" "}
                                                                                        cols={["col-0", "col-12"]}
                                                                                        countChar
                                                                                        rows={3}
                                                                                        maxChar={"255"}
                                                                                    />
                                                                                    {item?.use_buyer_edited && (
                                                                                        <>
                                                                                            <div className="mt-2 font-weight-bold">{formatMessage({ defaultMessage: "Nội dung chuyển đổi" })}</div>
                                                                                            <Field
                                                                                                name={`item-template-convert-${item?.temp_id}-${store?.id}`}
                                                                                                component={TextArea}
                                                                                                placeholder={formatMessage({ defaultMessage: "Nhập nội dung chuyển đổi" })}
                                                                                                label={""}
                                                                                                required={false}
                                                                                                customFeedbackLabel={" "}
                                                                                                cols={["col-0", "col-12"]}
                                                                                                countChar
                                                                                                rows={3}
                                                                                                maxChar={"255"}
                                                                                                onBlurChange={() => setQueue(`item-template-convert-${item?.temp_id}-${store?.id}`)}
                                                                                                onChanged={(e) => {
                                                                                                    const currentData = item?.convert_source_data ? JSON.parse(item.convert_source_data || "{}") : {};
                                                                                                    currentData[store?.id] = e?.target?.value;
                                                                                                    const newTemplate = listTemplate.map((_item) => _item?.temp_id == item?.temp_id ? { ..._item, convert_source_data: JSON.stringify(currentData) } : _item);
                                                                                                    setListTemplate(newTemplate);
                                                                                                }}
                                                                                            />
                                                                                        </>
                                                                                    )}
                                                                                </div>
                                                                            );
                                                                        })
                                                                    )}
                                                                </td>
                                                                <td>
                                                                    <Select
                                                                        options={optionTypes}
                                                                        className="w-100"
                                                                        value={optionTypes?.find((opt) => opt?.value == item?.type) || optionTypes[0]}
                                                                        onChange={(value) => {
                                                                            const newTemplate = listTemplate?.map((_item) => {
																				if (_item?.temp_id == item?.temp_id) {
																					return {
																						..._item,
																						type: value?.value,
																					};
																				}
                                                                                return _item;
                                                                            });
                                                                            setListTemplate(newTemplate);
                                                                        }}
																		formatOptionLabel={(option, labelMeta) => {
																			return <div>{option.label}</div>;
																		}}
                                                                    />
                                                                </td>
                                                                <td className="text-center">
                                                                    <Dropdown drop="down">
                                                                        <Dropdown.Toggle className="btn-outline-primary">{formatMessage({ defaultMessage: "Chọn" })}</Dropdown.Toggle>

                                                                        <Dropdown.Menu>
																			<Dropdown.Item className="mb-1 d-flex" onClick={() => handleAddRow(item?.temp_id, "Thông tin danh mục")}>
																				{formatMessage({ defaultMessage: "Thêm hàng" })}
																			</Dropdown.Item>
                                                                            {listTemplate?.length > 1 && (
																				<Dropdown.Item
																					className="mb-1 d-flex"
																					onClick={() => {
                                                                                        delete errors[`item-template-${item?.temp_id}`];
                                                                                        delete errors[`name-template-${item?.temp_id}`];
                                                                                        const newTemplate = listTemplate?.filter((_item) => _item?.temp_id !== item?.temp_id);
																						// const newFeeTemplate = listFeeTemplate?.filter((_item, _index) => _index != index)
                                                                                        setListTemplate(newTemplate);
																						// setListFeeTemplate(newFeeTemplate)
                                                                                        delete initValidate[`item-template-${item?.temp_id}`];
                                                                                        delete initValidate[`name-template-${item?.temp_id}`];
                                                                                        delete initialValues[`item-template-${item?.temp_id}`];
                                                                                        delete initialValues[`name-template-${item?.temp_id}`];
                                                                                    }}
                                                                                >
                                                                                    {formatMessage({ defaultMessage: "Xóa" })}
                                                                                </Dropdown.Item>
                                                                            )}
                                                                        </Dropdown.Menu>
                                                                    </Dropdown>
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </CardBody>
                                    </Card>
                                </div>
                                {isExpand && (
                                    <div className="col-4">
                                        <Card style={{ maxHeight: maxHeight, overflowY: "auto" }}>
                                            <CardBody>
                                                <p className="mb-4">{formatMessage({ defaultMessage: "Dữ liệu cần chèn vào nội dung quy định" })}</p>
                                                <div className="row mb-4">
                                                    <div className="col-12 input-icon">
														<input
															type="text"
															className="form-control"
															placeholder={formatMessage({ defaultMessage: "Tìm kiếm từ khoá" })}
															style={{ height: 40 }}
															value={search || ""}
															onChange={(e) => {
																setSearch(e.target.value);
																const newExpand = dataFieldDefined?.cfGetAllFieldDefiend?.data?.map((item, index) => item?.group_name);
																setExpandCategory(newExpand);
															}}
															// onKeyDown={(e) => {
															//     if (e.keyCode == 13) {
															//         history.push(`${location.pathname}?${queryString.stringify({ ...params, q: e.target.value, })}`);
															//         const newExpand = dataFieldDefined?.cfGetAllFieldDefiend?.data?.map((item, index) => item?.group_name)
															//         expandCategory(newExpand)
															//     }
															// }}
														/>
														<span>
															<i className="flaticon2-search-1 icon-md ml-6" style={{ position: "absolute", top: 20 }}></i>
														</span>
                                                    </div>
                                                </div>
                                                {dataFieldDefined?.cfGetAllFieldDefiend?.data?.map((item, index) => {
                                                    return (
                                                        <div className="mb-4">
															<div
																className="d-flex align-items-center justify-content-between cursor-pointer"
																onClick={() => {
																	if (expandCategory?.includes(item?.group_name)) {
																		const newExpand = expandCategory?.filter((cat) => cat != item?.group_name);
																		setExpandCategory(newExpand);
																	} else {
																		setExpandCategory([...expandCategory, item?.group_name]);
																	}
																}}
															>
                                                                <strong>{item?.group_name}</strong>
																{expandCategory?.includes(item?.group_name) ? (
																	<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="currentColor" class="bi bi-chevron-up" viewBox="0 0 16 16">
																		<path
																			fill-rule="evenodd"
																			d="M7.646 4.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1-.708.708L8 5.707l-5.646 5.647a.5.5 0 0 1-.708-.708z"
																			stroke="currentColor"
																			stroke-width="1.5"
																		/>
																	</svg>
																) : (
																	<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="currentColor" class="bi bi-chevron-down" viewBox="0 0 16 16">
																		<path
																			fill-rule="evenodd"
																			d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708"
																			stroke="currentColor"
																			stroke-width="1.5"
																		/>
																	</svg>
																)}
                                                            </div>
                                                            {!!expandCategory?.includes(item?.group_name) &&
																item?.fields
																	?.filter((fd) => fd?.name?.toLowerCase()?.includes(search.toLowerCase()))
																	?.map((field) => (
                                                                        <div className="mt-2 mb-2 d-flex align-items-center">
																			<div
																				onClick={() => {
																					try {
																						if (!listTemplate.length) return;
																						const domElm = document.querySelector(`[name='${queue}']`);
																						if (!domElm) return;
																						const lengthInsertStr = field?.source_data?.length;
																						const positionAreaForcus = domElm?.selectionEnd;
																						const newPositionInsert = positionAreaForcus + lengthInsertStr;
																						setFieldValue(
																							queue,
																							`${(values[queue] || "").slice(0, positionAreaForcus)}${field?.source_data}${(values[queue] || "").slice(
																								positionAreaForcus
																							)}`
																						);
																						setTimeout(() => {
																							domElm.focus();
																							domElm.setSelectionRange(newPositionInsert, newPositionInsert);
																						}, 100);
																					} catch {}
																				}}
																				style={{
																					cursor: "pointer",
																					width: "max-content",
																					background: "rgb(0, 219, 109)",
																					padding: "5px",
																					borderRadius: "5px",
																					fontWeight: "bold",
																					color: "white",
																				}}
																			>
																				{field?.source_data}
																			</div>
                                                                            <span className="mx-2">{`Chèn ${field?.name}`}</span>
                                                                        </div>
                                                                    ))}
                                                        </div>
                                                    );
                                                })}
                                            </CardBody>
                                        </Card>
                                    </div>
                                )}
                            </div>
                            <div className="form-group mt-4" style={{ textAlign: "right" }}>
								<button
									onClick={() => {
										history.push("/setting/setting-finance?tab=settingTemplate");
									}}
									type="button"
									className="btn btn-light btn-elevate mr-3"
									style={{ width: 100, background: "gray", color: "white" }}
								>
									{formatMessage({ defaultMessage: "Hủy" })}
								</button>
								<button disabled={!listTemplate?.length || loading} onClick={handleSubmit} type="button" className="btn btn-primary mr-3" style={{ width: 100 }}>
									{!isCopy ? formatMessage({ defaultMessage: "Cập nhật" }) : formatMessage({ defaultMessage: "Tạo" })}
								</button>
                            </div>
                        </div>
                    );
                }}
            </Formik>
        </div>
    );
};

export default ConfigTemplateTable;
