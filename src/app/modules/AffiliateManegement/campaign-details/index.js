import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { useSubheader } from "../../../../_metronic/layout";
import { useIntl } from "react-intl";
import queryString from "querystring";
import { useHistory, useLocation } from "react-router-dom";

import {
  Card,
  CardBody,
  Checkbox,
  InputVertical,
  LoadingDialog,
  TextArea,
} from "../../../../_metronic/_partials/controls";
import DatePicker from "rsuite/DatePicker";

import { Field, Formik } from "formik";
import Select from "react-select";
import { RadioGroup } from "../../../../_metronic/_partials/controls/forms/RadioGroup";
import Table from "./Table";
import { useQuery } from "@apollo/client";
import query_affCampaign from "../../../../graphql/query_affCampaign";
import useStoresWithChannels from "../campagin-management/ultils";

const CampaignAffiliateDetail = () => {
  const location = useLocation();
  const params = queryString.parse(location.search.slice(1, 100000));

  const { formatMessage } = useIntl();
  const { setBreadcrumbs } = useSubheader();
  const [campaignId, setCampaignId] = useState(params?.campaignId);
  const {
    storesWithChannels,
    loadingStoresWithChannels,
    errorStoresWithChannels,
  } = useStoresWithChannels();

  // Breadcrumb

  useEffect(() => {
    setCampaignId(params.campaignId);
  }, [params.campaignId]);

  // // Tính page
  // const page = useMemo(() => {
  //   const _page = Number(params.page);
  //   return !Number.isNaN(_page) ? Math.max(1, _page) : 1;
  // }, [params.page]);

  // // Tính limit
  // const limit = useMemo(() => {
  //   const _limit = Number(params.limit);
  //   return !Number.isNaN(_limit) ? Math.max(1, _limit) : 25;
  // }, [params.limit]);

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

  // Memo hóa kết quả trả về nếu success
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
          defaultMessage: "Chi tiết chiến dịch",
        }),
      },

      {
        title: dataCampaignDetail?.name,
      }
    ]);
  }, [dataCampaignDetail?.name]);

  console.log(dataCampaignDetail?.name)

  const initialValues = useMemo(() => {
    if (!dataCampaignDetail) return null;

    const store = storesWithChannels.find(
      (storeWithChannel) => storeWithChannel.id == dataCampaignDetail?.storeId
    );

    if (!store) return null;

    const hasEndDate =
      dataCampaignDetail?.endDate !== null &&
      dataCampaignDetail?.endDate !== undefined;

    return {
      channels: {
        label: `${store?.connector_channel_code}`,
        value: `${store?.channel?.id}`,
      },
      store: { label: store.name, value: store.id },
      campaignName: dataCampaignDetail?.name,
      commission: dataCampaignDetail?.commissionRate,
      note: dataCampaignDetail?.description,
      startTime: new Date(dataCampaignDetail?.startDate * 1000),
      endTime: hasEndDate ? new Date(dataCampaignDetail?.endDate * 1000) : null,
      withoutEndTime: !hasEndDate,
      campaignType: dataCampaignDetail?.campaignType === "product" ? "0" : "1",
    };
  }, [dataCampaignDetail, storesWithChannels]);
  console.log("dataCampaignDetail", dataCampaignDetail)
  return (
    <Card>
      <CardBody>
        <div className="d-flex flex-column pb-4 mt-4">
          <strong style={{ fontSize: 14, color: "#000", marginLeft: "12.5px" }}>
            {formatMessage({ defaultMessage: "THÔNG TIN CƠ BẢN" })}
          </strong>
        </div>
        {initialValues && (
          <Formik enableReinitialize initialValues={initialValues}>
            {({ values }) => (
              <form className="form">
                <div className="mb-4 row mx-4 align-items-center">
                  <label className="col-2 align-items-center text-dark">
                    {formatMessage({ defaultMessage: "Sàn" })}
                    <span
                      style={{
                        color: "red",
                        fontSize: "14px",
                        marginLeft: "5px",
                      }}
                    >
                      *
                    </span>
                  </label>
                  <Field
                    name="channels"
                    component={Select}
                    value={values?.channels}
                    placeholder="Lựa chọn sàn"
                    isDisabled={true}
                    className="col-2 text-dark"
                  />
                </div>
                <div className="row mx-4 mb-4 align-items-center">
                  <label className="col-2 text-dark">
                    {formatMessage({ defaultMessage: "Gian hàng" })}
                    <span
                      style={{
                        color: "red",
                        fontSize: "14px",
                        marginLeft: "5px",
                      }}
                    >
                      *
                    </span>
                  </label>
                  <Field
                    name="store"
                    component={Select}
                    value={values?.store}
                    placeholder="Lựa chọn gian hàng"
                    isDisabled={true}
                    className="col-2 text-dark"
                  />
                </div>
                <div className="mx-4 mb-4 row align-items-center">
                  <label className="col-2 text-dark">
                    {formatMessage({ defaultMessage: "Tên chiến dịch" })}
                    <span
                      style={{
                        color: "red",
                        fontSize: "14px",
                        marginLeft: "5px",
                      }}
                    >
                      *
                    </span>
                  </label>
                  <div className="col-4">
                    <Field
                      name="campaignName"
                      component={InputVertical}
                      value={values?.campaignName}
                      disabled={true}
                      countChar
                      maxChar={50}
                      className="text-dark form-control"
                    />
                  </div>
                </div>
                <div className="mx-4 mb-4 row align-items-center">
                  <label className="col-2 text-dark">
                    {formatMessage({ defaultMessage: "Mức hoa hồng" })}
                    <span
                      style={{
                        color: "red",
                        fontSize: "14px",
                        marginLeft: "5px",
                      }}
                    >
                      *
                    </span>
                  </label>
                  <div className="col-4">
                    <Field
                      name="commission"
                      component={InputVertical}
                      type="number"
                      decimalScale={1}
                      placeholder="Mức hoa hồng"
                      value={values?.commission}
                      disabled={true}
                      className="form-control text-dark"
                    />
                  </div>
                </div>

                <div className="mx-4 mb-4 row align-items-center">
                  <label className="col-2 text-dark">
                    {formatMessage({ defaultMessage: "Mô tả chiến dịch" })}
                    <span
                      style={{
                        color: "red",
                        fontSize: "14px",
                        marginLeft: "5px",
                      }}
                    >
                      *
                    </span>
                  </label>
                  <div className="col-4">
                    <Field
                      name="note"
                      component={TextArea}
                      value={values?.note}
                      cols={["col-6", "col-12"]}
                      countChar
                      rows={4}
                      maxChar={150}
                      disabled={true}
                      className="text-dark form-control"
                    />
                  </div>
                </div>

                <div className="mb-6 row mx-4">
                  <div
                    className="col-lg-3"
                    style={{ display: "flex", flexDirection: "column" }}
                  >
                    <label className="text-dark">
                      {formatMessage({ defaultMessage: "Ngày bắt đầu" })}
                      <span
                        style={{
                          color: "red",
                          fontSize: "14px",
                          marginLeft: "5px",
                        }}
                      >
                        *
                      </span>
                    </label>

                    <Field
                      name="startTime"
                      format={"dd/MM/yyyy HH:mm"}
                      component={DatePicker}
                      value={values?.startTime}
                      disabled={true}
                      placeholder="Thời gian bắt đầu"
                      className="custome__style__input__date w-full text-dark"
                    />
                  </div>

                  <div
                    className="col-lg-3"
                    style={{ display: "flex", flexDirection: "column" }}
                  >
                    <label>
                      {formatMessage({ defaultMessage: "Ngày kết thúc" })}
                      <span
                        style={{
                          color: "red",
                          fontSize: "14px",
                          marginLeft: "5px",
                        }}
                      >
                        *
                      </span>
                    </label>
                    <Field
                      name="endTime"
                      format={"dd/MM/yyyy HH:mm"}
                      value={values?.endTime}
                      component={DatePicker}
                      disabled={true}
                      placeholder="Thời gian kết thúc"
                      className="custome__style__input__date w-full text-dark"
                    />
                  </div>

                  <div
                    className="col-lg-3 mb-4"
                    style={{
                      display: "flex",
                      flexDirection: "row",
                      justifyContent: "start",
                      alignItems: "end",
                    }}
                  >
                    <Field
                      name="withoutEndTime"
                      component={Checkbox}
                      inputProps={{
                        "aria-label": "checkbox",
                      }}
                      size="checkbox-md"
                      isSelected={values?.withoutEndTime}
                      disabled={true}
                    />
                    <span className="" style={{ height: "fit-content" }}>
                      {formatMessage({
                        defaultMessage: "Không có ngày kết thúc",
                      })}
                    </span>
                  </div>
                </div>
                <div
                  className="mb-4 row mx-4"
                  role="group"
                  aria-labelledby="campaignType"
                >
                  <label className="col-2 text-dark">
                    {formatMessage({ defaultMessage: "Tạo chiến dịch theo" })}
                    <span
                      style={{
                        color: "red",
                        fontSize: "14px",
                        marginLeft: "5px",
                      }}
                    >
                      *
                    </span>
                  </label>
                  <div className="col-4">
                    <Field
                      name="campaignType"
                      component={RadioGroup}
                      customFeedbackLabel={" "}
                      value={values?.campaignType}
                      disabled={true}
                      options={[
                        {
                          label: "Toàn gian hàng",
                          value: "1",
                        },
                        {
                          label: "Sản phẩm nhất định",
                          value: "0",
                        },
                      ]}
                    />
                  </div>
                </div>
              </form>
            )}
          </Formik>
        )}
        {dataCampaignDetail?.campaignType === "product" && (
          <Table
            // limit={limit}
            // page={page}
            idCampaign={dataCampaignDetail?.id}
            statusCampaign={dataCampaignDetail?.status}
            loadingCampaignDetail={loadingCampaignDetail}
            errorCampaignDetail={errorCampaignDetail}
            dataListProduct={dataCampaignDetail?.campaignItems}
          />
        )}
      </CardBody>
      <LoadingDialog show={loadingCampaignDetail || loadingStoresWithChannels} />
    </Card>
  );
};

export default CampaignAffiliateDetail;
