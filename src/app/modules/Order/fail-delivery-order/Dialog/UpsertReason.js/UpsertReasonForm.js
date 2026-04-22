import { useMutation } from "@apollo/client";
import { Field, Formik } from "formik";
import React, { useEffect, useMemo, useState } from "react";
import { Modal } from "react-bootstrap";
import { useIntl } from "react-intl";
import Select from "react-select";
import { useToasts } from "react-toast-notifications";
import { RETURN_TYPES, validationOrderFormSchema } from "./constant";

import {
  Input,
  TextArea,
} from "../../../../../../_metronic/_partials/controls";
import mutate_coUpdateCancelOrderSmeReason from "../../../../../../graphql/mutate_coUpdateCancelOrderSmeReason";
import { randomString } from "../../../../../../utils";
import VideoUpload from "../../VideoUpload";
const UpsertReasonForm = ({
  data,
  setStateUpsertReason,
  onHide,
  isEditFromDetail,
}) => {
  const { addToast } = useToasts();
  const { formatMessage } = useIntl();
  const [productVideFiles, setProductVideFiles] = useState([]);

  const [updateSmeReason, { loading }] = useMutation(
    mutate_coUpdateCancelOrderSmeReason,
    {
      awaitRefetchQueries: true,
      refetchQueries: ["scGetFailDeliveryOrders"],
    }
  );

  const initialForm = useMemo(() => {
    return {
      reasonType: data?.sme_cancel_reason_type ?? RETURN_TYPES[0].value,
      note: data?.sme_cancel_reason_note,
      urlVideo: data?.sme_cancel_order_video_url,
    };
  }, [data]);

  const parseAdditionalVideos = (raw) => {
    if (!raw) return [];

    try {
      const parsed = JSON.parse(raw);

      if (!Array.isArray(parsed)) return [];

      return parsed
        .map((item) => {
          if (typeof item === "string") {
            return {
              id: randomString(12),
              source: item,
              isUploading: false,
            };
          }

          if (typeof item === "object" && (item.source || item.url)) {
            return {
              id: item.id || randomString(12),
              source: item.source || item.url,
              isUploading: false,
            };
          }

          return null;
        })
        .filter(Boolean);
    } catch {
      // fallback: comma separated string
      return String(raw)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .map((url) => ({
          id: randomString(12),
          source: url,
          isUploading: false,
        }));
    }
  };

  useEffect(() => {
    const videos = parseAdditionalVideos(
      data?.sme_cancel_order_additional_videos
    );

    setProductVideFiles(videos);
  }, [data]);

  return (
    <Formik
      initialValues={initialForm}
      validationSchema={validationOrderFormSchema}
      onSubmit={async (values) => {
        if (productVideFiles?.some((v) => !!v?.isUploading)) {
          addToast(
            formatMessage({
              defaultMessage: "Video đang tải lên. Xin vui lòng thử lại sau.",
            }),
            { appearance: "error" }
          );
          return;
        }
        const additionalVideoList = (productVideFiles || [])
          .map((v) => v?.source)
          .filter(Boolean);

        const { data: dataUpdate } = await updateSmeReason({
          variables: {
            order_id: data?.id,
            sme_cancel_reason_note: values.note,
            sme_cancel_reason_type: +values.reasonType,
            sme_cancel_order_video_url: values.urlVideo,
            sme_cancel_order_additional_videos: additionalVideoList.length
              ? JSON.stringify(additionalVideoList)
              : null,
          },
        });
        if (dataUpdate.coUpdateCancelOrderSmeReason.success == 1) {
          addToast(dataUpdate.coUpdateCancelOrderSmeReason.message, {
            appearance: "success",
          });
          if (isEditFromDetail) {
            setStateUpsertReason((prev) => ({
              ...prev,
              type: "detail",
              data: {
                ...(prev?.data || data),
                sme_cancel_reason_note: values.note,
                sme_cancel_reason_type: +values.reasonType,
                sme_cancel_order_video_url: values.urlVideo,
                sme_cancel_order_additional_videos: additionalVideoList.length
                  ? JSON.stringify(additionalVideoList)
                  : null,
              },
            }));
          } else {
            onHide();
          }
          return;
        }
        if (dataUpdate.coUpdateCancelOrderSmeReason.success === 0) {
          addToast(dataUpdate.coUpdateCancelOrderSmeReason.message, {
            appearance: "error",
          });
          return;
        }
      }}
    >
      {({ values, handleSubmit, setFieldValue }) => {
        return (
          <div className="flex align-items-center">
            <div className="row mb-2">
              <div className="col-2 text-right">
                <span style={{ width: "15%", marginRight: "7px" }}>
                  {formatMessage({ defaultMessage: "Lỗi do" })}:{" "}
                </span>
              </div>
              <div className="col-10">
                <Field
                  name="reasonType"
                  component={Select}
                  options={RETURN_TYPES}
                  value={RETURN_TYPES.find(
                    (_op) => _op.value == values.reasonType
                  )}
                  onChange={(selected) => {
                    setFieldValue("reasonType", +selected?.value);
                  }}
                  placeholder={formatMessage({
                    defaultMessage: "Chọn lỗi do",
                  })}
                  formatOptionLabel={(option) => {
                    return <div>{option.label}</div>;
                  }}
                />
              </div>
            </div>
            <div className="row mb-2">
              <div className="col-2 text-right">
                <span style={{ width: "15%", marginRight: "7px" }}>
                  {" "}
                  {formatMessage({ defaultMessage: "Ghi chú" })}:{" "}
                </span>
              </div>
              <div className="col-10">
                <Field
                  name="note"
                  component={TextArea}
                  placeholder={formatMessage({
                    defaultMessage: "Nhập ghi chú",
                  })}
                  label={""}
                  value={values.note}
                  required={false}
                  customFeedbackLabel={" "}
                  cols={["col-0", "col-12"]}
                  countChar
                  rows={4}
                  maxChar={"255"}
                />
              </div>
            </div>

            <div className="row mb-2">
              <div className="col-2 text-right">
                <span style={{ width: "15%", marginRight: "7px" }}>
                  {formatMessage({ defaultMessage: "Videos" })}:
                </span>
              </div>
              <div className="col-10 d-flex align-items-center">
                <div
                  className="d-flex flex-wrap mb-2"
                  style={{ width: "fit-content", rowGap: '1rem' }}
                >
                  {productVideFiles.map((_file) => (
                    <VideoUpload
                      key={`file-pro-${_file.id}`}
                      isSingle={false}
                      setErrorVideo={() => {
                        setProductVideFiles((prev) =>
                          prev.map((_ff) => ({ ..._ff, hasError: true }))
                        );
                      }}
                      data={_file}
                      accept=".mp4"
                      allowRemove
                      onUploadError={(isUploadError) => {
                        setProductVideFiles((prev) =>
                          prev.map((f) =>
                            f.id === _file.id ? { ...f, isUploadError } : f
                          )
                        );
                      }}
                      onRemove={() =>
                        setProductVideFiles((prev) =>
                          prev.filter((f) => f.id !== _file.id)
                        )
                      }
                      onUploading={(isUploading) => {
                        setProductVideFiles((prev) =>
                          prev.map((f) =>
                            f.id === _file.id ? { ...f, isUploading } : f
                          )
                        );
                      }}
                      onUploadSuccess={(dataAsset) => {
                        setProductVideFiles((prev) =>
                          prev.map((f) => (f.id === _file.id ? dataAsset : f))
                        );
                      }}
                    />
                  ))}
                  <VideoUpload
                    accept=".mp4"
                    onChooseFile={(files) => {
                      setProductVideFiles((prev) =>
                        prev.concat(
                          files.map((f) => ({
                            id: randomString(12),
                            file: f,
                          }))
                        )
                      );
                    }}
                  />
                </div>
                <div className="row mb-0">
                  <div className="col-4 text-right pr-0">
                    <span style={{ marginRight: "7px" }}>
                      {formatMessage({ defaultMessage: "Đường dẫn" })}:
                    </span>
                  </div>
                  <div className="col-8">
                    <Field
                      name="urlVideo"
                      component={Input}
                      placeholder="https://"
                      label=""
                      required={false}
                      customFeedbackLabel=" "
                      cols={["col-0", "col-12"]}
                    />
                  </div>
                </div>
              </div>
            </div>

            <Modal.Footer
              className="form"
              style={{
                borderTop: "1px solid #dbdbdb",
                justifyContent: "end",
                paddingTop: 8,
                paddingBottom: 8,
              }}
            >
              <div>
                <button
                  type="button"
                  className="btn btn-secondary mr-3"
                  style={{ width: 100 }}
                  onClick={() => {
                    if (isEditFromDetail) {
                      setStateUpsertReason((prev) => ({
                        ...prev,
                        type: "detail",
                      }));
                    } else {
                      onHide();
                    }
                  }}
                >
                  {formatMessage({ defaultMessage: "Huỷ" })}
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-elevate"
                  style={{ width: 100 }}
                  onClick={handleSubmit}
                  disabled={
                    loading || productVideFiles?.some((v) => v?.isUploading)
                  }
                >
                  {formatMessage({ defaultMessage: "Lưu lại" })}
                </button>{" "}
              </div>
            </Modal.Footer>
          </div>
        );
      }}
    </Formik>
  );
};

export default UpsertReasonForm;
