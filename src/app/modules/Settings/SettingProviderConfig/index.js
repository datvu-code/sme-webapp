import React, { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { useSubheader } from "../../../../_metronic/layout";
import { useIntl } from "react-intl";
import { Helmet } from "react-helmet";
import { useParams, useLocation, useHistory } from "react-router-dom";
import { Card, CardBody, CardHeader } from "../../../../_metronic/_partials/controls";
import { useMutation, useQuery } from "@apollo/client";
import { Formik, Field } from "formik";
import * as Yup from "yup";
import { useToasts } from "react-toast-notifications";
import { omit } from "lodash";
import Select from "react-select";

import query_prvProviderConnectedDetail from "../../../../graphql/query_prvProviderConnectedDetail";
import mutate_prvSaveSettingProviderConnected from "../../../../graphql/mutate_prvSaveSettingProviderConnected";
import query_sc_stores_basic from "../../../../graphql/query_sc_stores_basic";
import query_cfGetDictionaryFromErpSystem from "../../../../graphql/query_cfGetDictionaryFromErpSystem";
import { RadioGroup } from "../../../../_metronic/_partials/controls/forms/RadioGroup";

import {
  INTERGRATED_TYPE_30S,
  INTERGRATED_TYPE_MEINVOICE,
  INVOICE_TYPE_30S,
  INVOICE_TYPE_MEINVOICE,
  SIGNATURE_TYPE_30S,
  SIGNATURE_TYPE_MEINVOICE,
  TEMPLATE_PROVIDER_INVOICE,
  DISCOUNT_DISPLAY_OPTIONS
} from "./TemplateSettingProvider";
import ModalConfirm from "./dialogs/ModalConfirm";
import InvoiceTable from "./components/InvoiceTable";
import LoadingDialog from "../../FrameImage/LoadingDialog";
import queryString from "querystring";

const ORGANIZATION_CODE_AMIS = 6;

const SettingProviderConfig = () => {
  const { setBreadcrumbs } = useSubheader();
  const { formatMessage } = useIntl();
  const { id } = useParams();
  const params = queryString.parse(useLocation().search.slice(1));
  const { addToast } = useToasts();
  const history = useHistory();
  const location = useLocation();

  const [isEditMode, setIsEditMode] = useState(!!params?.editable || false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [validateSchema, setValidateSchema] = useState({});

  const { loading, data } = useQuery(query_prvProviderConnectedDetail, {
    variables: { id: Number(id) },
    fetchPolicy: "cache-and-network",
  });

  const { data: dataStore, loading: loadingStore } = useQuery(query_sc_stores_basic, {
    variables: { context: "order" },
    fetchPolicy: "cache-and-network",
  });

  const system_code = data?.prvProviderConnectedDetail?.system_code;

  const { data: dataBranches, loading: loadingBranches } = useQuery(query_cfGetDictionaryFromErpSystem, {
    variables: { dictionary_type: ORGANIZATION_CODE_AMIS, erp_system_code: "amis" },
    fetchPolicy: "cache-and-network",
    skip: system_code !== "amis",
  });

  const [saveSettingProvider, { loading: loadingSaveSetting }] = useMutation(
    mutate_prvSaveSettingProviderConnected,
    {
      awaitRefetchQueries: true,
      refetchQueries: ["prvProviderConnectedDetail"],
    }
  );

  useEffect(() => {
    setBreadcrumbs([
      { title: formatMessage({ defaultMessage: "Cài đặt" }) },
      { title: formatMessage({ defaultMessage: "Kết nối mở rộng" }) },
      { title: data?.prvProviderConnectedDetail?.provider_name || "" },
    ]);
  }, [data, formatMessage, setBreadcrumbs]);

    // Chỉ hiển thị các store đang hoạt động (status = 1)
    const stores = useMemo(() => {
      const channels = dataStore?.op_connector_channels ?? {};
      return (dataStore?.sc_stores ?? [])
        .filter((store) => store.status === 1) 
        .map((store) => {
          const channel = channels?.find(
            (cn) => cn?.code === store?.connector_channel_code
          );
          return { ...store, logoChannel: channel?.logo_asset_url };
        });
    }, [dataStore]);

    const branches = useMemo(() => {
    if (system_code !== "amis") return [];
    const rawData = dataBranches?.cfGetDictionaryFromErpSystem?.data;
    if (!rawData) return [];

    try {
        // Parse chuỗi JSON từ API
        const parsedData = JSON.parse(rawData);

        // Chuyển thành mảng các branch có id và name
        return parsedData.map((item) => ({
            id: item.branch_id, // lấy branch_id làm id
            name: item.organization_unit_name, // lấy tên chi nhánh
        }));
    } catch (error) {
        console.error("Failed to parse ERP branches:", error);
        return [];
    }
    }, [dataBranches, system_code]);


    const [initialValues, settingConfigs, dataTable] = useMemo(() => {
        const settings = data?.prvProviderConnectedDetail?.settings
            ? JSON.parse(data.prvProviderConnectedDetail.settings)
            : {};

        if (system_code === "hoadon30s" && (settings.is_show_discount_line === undefined || settings.is_show_discount_line === null )) {
          settings.is_show_discount_line = 1;
        }

        if (system_code === "amis") {
            // Chuyển params_config thành branch_mapping để Formik bind đúng
            const branchMapping = {};
            if (settings.params_config) {
                Object.keys(settings.params_config).forEach((storeId) => {
                    branchMapping[storeId] =
                        settings.params_config[storeId].branch_id;
                });
            }

            // Thêm các store chưa có trong branch_mapping
            (stores || []).forEach((store) => {
                if (branchMapping[store.id] === undefined) {
                    branchMapping[store.id] = "";
                }
            });

            return [{ ...settings, branch_mapping: branchMapping }, {}, []];
        }

        // Hệ thống khác vẫn giữ nguyên
        const configs = TEMPLATE_PROVIDER_INVOICE?.[system_code] || {};
        const invoiceTemplate = settings?.invoice_template || {};
        const data_convert = stores?.map((store) => {
            const template = invoiceTemplate?.[store?.id] || {
                invoice_category: "",
                symbol_code: "",
            };
            return { store_id: store?.id, ...template, ...store };
        });

        return [settings, configs, data_convert];
    }, [data, stores, system_code]);

    const onSaveSettingProvider = useCallback(
      async (values) => {
        try {
          let payloadSetting = {};

          if (system_code === "amis") {
            const paramsConfig = { params_config: {} };
            Object.keys(values.branch_mapping || {}).forEach((storeId) => {
              const branchId = values.branch_mapping[storeId];
              const branch = branches.find((b) => b.id === branchId);
              if (branch) {
                paramsConfig.params_config[storeId] = {
                  branch_id: branch.id,
                  organization_unit_name: branch.name,
                };
              }
            });
            payloadSetting = paramsConfig;
          } else {
            payloadSetting = { ...values };
            if (payloadSetting.hasOwnProperty('is_show_discount_line')) {
              payloadSetting.is_show_discount_line = Number(payloadSetting.is_show_discount_line);
            }
          }

          const { data: dataSetting } = await saveSettingProvider({
            variables: {
              provider_connected_id: data?.prvProviderConnectedDetail?.id,
              setting: JSON.stringify(payloadSetting),
            },
          });

          if (dataSetting?.prvSaveSettingProviderConnected?.success) {
            addToast(formatMessage({ defaultMessage: "Cập nhật cấu hình thành công" }), {
              appearance: "success",
            });
          } else {
            addToast(
              dataSetting?.prvSaveSettingProviderConnected?.message ||
                formatMessage({ defaultMessage: "Cập nhật cấu hình thất bại" }),
              { appearance: "error" }
            );
          }
        } catch (error) {
          console.error(error);
          addToast(formatMessage({ defaultMessage: "Đã có lỗi xảy ra, xin vui lòng thử lại" }), {
            appearance: "error",
          });
        }

        setShowConfirm(false);
        if (system_code !== "amis") {
          setIsEditMode(false);
          history.push(location.pathname);
        }
      },
      [data, saveSettingProvider, branches, addToast, formatMessage, system_code, history, location]
    );

  const isLoading = loading || loadingStore || (system_code === "amis" && loadingBranches);

  return (
    <Fragment>
      <Helmet
        titleTemplate={formatMessage({ defaultMessage: `Kết nối mở rộng {key}` }, { key: " - UpS" })}
        defaultTitle={formatMessage({ defaultMessage: `Kết nối mở rộng {key}` }, { key: " - UpS" })}
      >
        <meta
          name="description"
          content={formatMessage({ defaultMessage: `Kết nối mở rộng {key}` }, { key: " - UpS" })}
        />
      </Helmet>

      <LoadingDialog show={loadingSaveSetting || loadingBranches || loadingStore} />

      <Formik
        initialValues={initialValues}
        validationSchema={Yup.object().shape(validateSchema)}
        enableReinitialize
      >
        {({ values, setFieldValue }) => (
          <>
            {showConfirm && (
              <ModalConfirm
                show={showConfirm}
                onHide={() => setShowConfirm(false)}
                onSubmit={() => onSaveSettingProvider(values)}
              />
            )}

            {system_code === "amis" ? (
              <Card>
                <CardHeader title={formatMessage({ defaultMessage: "Cấu hình chi nhánh" })} />
                <CardBody>
                  {isLoading ? (
                    <p>{formatMessage({ defaultMessage: "Đang tải dữ liệu..." })}</p>
                  ) : (
                    <div className="table-responsive">
                      <table className="table table-head-custom table-vertical-center">
                        <thead>
                          <tr>
                            <th style={{ width: "50%" }}>{formatMessage({ defaultMessage: "Tên gian hàng" })}</th>
                            <th style={{ width: "50%" }}>{formatMessage({ defaultMessage: "Chi nhánh" })}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(stores || []).map((store) => (
                            <tr key={store.id}>
                              <td>
                                <div className="d-flex align-items-center">
                                  {store.logoChannel && (
                                    <img
                                      src={store.logoChannel}
                                      alt="logo"
                                      width="24"
                                      height="24"
                                      className="mr-2"
                                    />
                                  )}
                                  <span>{store.name}</span>
                                </div>
                              </td>
                              <td>
                                <Select
                                  options={branches.map(branch => ({
                                    value: branch.id, // UUID string
                                    label: branch.name
                                  }))}
                                  className="w-100" 
                                  value={branches
                                    .filter(branch => branch.id === values.branch_mapping?.[store.id]) // Compare string with string
                                    .map(branch => ({
                                      value: branch.id,
                                      label: branch.name
                                    }))[0] || null}
                                  onChange={(option) => {
                                    setFieldValue(`branch_mapping.${store.id}`, option ? option.value : "");
                                  }}
                                  isClearable={true}
                                  placeholder={formatMessage({ defaultMessage: "Chọn chi nhánh" })}
                                  isDisabled={loadingBranches}
                                />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  {(!stores || stores.length === 0) && !isLoading && (
                    <p>{formatMessage({ defaultMessage: "Không tìm thấy gian hàng nào." })}</p>
                  )}
                  <div className="text-center mt-8">
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ width: 120 }}
                      onClick={() => setShowConfirm(true)}
                      disabled={isLoading}
                    >
                      {formatMessage({ defaultMessage: "Cập nhật" })}
                    </button>
                  </div>
                </CardBody>
              </Card>
            ) : (
              <Fragment>
                {/* Card cấu hình chung */}
                <Card>
                  <CardHeader title={formatMessage({ defaultMessage: "Cấu hình chung" })} />
                  <CardBody>
                    <div className="row">
                      <div className="col-12 d-flex justify-content-end mb-4">
                        {!isEditMode && (
                          <button
                            type="button"
                            className="btn btn-primary"
                            style={{ width: 120 }}
                            onClick={() => {
                              history.push(`${location?.pathname}?editable=1`);
                              setIsEditMode(true);
                            }}
                          >
                            {formatMessage({ defaultMessage: "Chỉnh sửa" })}
                          </button>
                        )}
                        {isEditMode && (
                          <>
                            <button
                              type="button"
                              className="btn btn-primary mr-2"
                              style={{ width: 120 }}
                              onClick={() => setShowConfirm(true)}
                            >
                              {formatMessage({ defaultMessage: "Cập nhật" })}
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary"
                              style={{ width: 100 }}
                              onClick={() => {
                                history.push(location.pathname);
                                setIsEditMode(false);
                              }}
                            >
                              {formatMessage({ defaultMessage: "Hủy" })}
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="row ml-6 mb-4">
                      <div className="col-12">
                        <strong>{formatMessage({ defaultMessage: "Hình thức hoá đơn" })}</strong>
                        <Field
                          name={`invoice_type`}
                          component={RadioGroup}
                          disabled={!isEditMode}
                          isCustom
                          value={values[`invoice_type`]}
                          customFeedbackLabel=" "
                          options={["me_invoice", "bkav"].includes(system_code) ? INVOICE_TYPE_MEINVOICE : INVOICE_TYPE_30S}
                        />
                      </div>
                    </div>

                    <div className="row ml-6 mb-4">
                      <div className="col-12">
                        <strong>{formatMessage({ defaultMessage: "Hình thức ký số" })}</strong>
                        <Field
                          name={`signature_type`}
                          component={RadioGroup}
                          disabled={!isEditMode}
                          isCustom
                          value={values[`signature_type`]}
                          customFeedbackLabel=" "
                          options={["me_invoice", "bkav"].includes(system_code) ? SIGNATURE_TYPE_MEINVOICE : SIGNATURE_TYPE_30S}
                        />
                      </div>
                    </div>

                    <div className="row ml-6 mb-4">
                      <div className="col-12">
                        <strong>{formatMessage({ defaultMessage: "Loại tích hợp" })}</strong>
                        <Field
                          name={`integrated_type`}
                          component={RadioGroup}
                          disabled={!isEditMode}
                          isCustom
                          value={values[`integrated_type`]}
                          customFeedbackLabel=" "
                          options={["me_invoice", "bkav"].includes(system_code) ? INTERGRATED_TYPE_MEINVOICE : INTERGRATED_TYPE_30S}
                        />
                      </div>
                    </div>
                    
                    {system_code === "hoadon30s" && (
                      <div className="row ml-6 mb-4">
                        <div className="col-12">
                          <strong>{formatMessage({ defaultMessage: "Hiển thị dòng chiết khấu" })}</strong>
                          <Field
                            name={`is_show_discount_line`}
                            component={RadioGroup}
                            disabled={!isEditMode}
                            isCustom
                            customFeedbackLabel=" "
                            value={Number(values.is_show_discount_line)}
                            options={DISCOUNT_DISPLAY_OPTIONS}
                          />
                        </div>
                      </div>
                    )}
                  </CardBody>
                </Card>

                {/* Card thông tin hóa đơn */}
                <Card>
                  <CardHeader title={formatMessage({ defaultMessage: "Thông tin hoá đơn" })} />
                  <CardBody>
                    <p>{formatMessage({ defaultMessage: "Vui lòng cấu hình hoá đơn theo từng gian hàng" })}</p>
                    <InvoiceTable
                      dataTable={dataTable || []}
                      dataStore={stores}
                      system_code={system_code}
                      onSetSchema={(schema) => setValidateSchema(schema)}
                    />
                  </CardBody>
                </Card>
              </Fragment>
            )}

            <div className="form-group d-flex justify-content-end mt-8 group-button-fixed-bottom pr-10" style={{ zIndex: 9 }}>
              <button
                className="btn btn-secondary"
                type="button"
                style={{ width: 150 }}
                onClick={() => history.push(`/setting/third-party-connection`)}
              >
                {formatMessage({ defaultMessage: "Quay lại" })}
              </button>
            </div>
          </>
        )}
      </Formik>
    </Fragment>
  );
};

export default SettingProviderConfig;
