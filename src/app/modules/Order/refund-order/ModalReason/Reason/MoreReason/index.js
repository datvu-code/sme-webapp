import React, { useMemo, useState } from "react";
import { useMutation } from "@apollo/client";
import mutate_coUpdateReturnOrderReason from "../../../../../../../graphql/mutate_coUpdateReturnOrderReason";
import { Modal } from "react-bootstrap";
import Select from "react-select";
import { useToasts } from "react-toast-notifications";
// import { RETURN_TYPES } from "../../../utils/contants";
import "../../../utils/index.scss";
import { Field, Formik } from "formik";
import * as Yup from "yup";
import { TextArea, Input } from "../../../../../../../_metronic/_partials/controls";
import { randomString } from "../../../../../../../utils";
import VideoUpload from "../../../../fail-delivery-order/VideoUpload";
import 'video-react/dist/video-react.css';
import { useIntl } from "react-intl";
import { PATTERN_URL } from "../../../../OrderUIHelpers";
//! Modal nguyên nhân bổ sung và sửa nguyên nhân
export const MoreReason = ({
  data,
  refetch,
  setOpenModal,
  idOrder,
  openModal,
}) => {

  const { formatMessage } = useIntl()
  const RETURN_TYPES = [
    {
      value: "1",
      label: formatMessage({ defaultMessage: "Sản phẩm" }),
    },
    {
      value: "2",
      label: formatMessage({ defaultMessage: "Xử lý đơn hàng" }),
    },
    {
      value: "3",
      label: formatMessage({ defaultMessage: "Đơn vị vận chuyển" }),
    },
    {
      value: "4",
      label: formatMessage({ defaultMessage: "Người mua" }),
    },
  ];

  const findOrderReturn = data?.find((or) => or.id == idOrder?.id);

  const [reasonType, setReasonType] = useState(
    findOrderReturn?.sme_reason_type || "1"
  );
  function checkReturnType(type) {
    if (type == 1) {
      return formatMessage({ defaultMessage: "Sản phẩm" });
    }
    if (type == 2) {
      return formatMessage({ defaultMessage: "Xử lý đơn hàng" });
    }
    if (type == 3) {
      return formatMessage({ defaultMessage: "Đơn vị vận chuyển" });
    }
    if (type == 4) {
      return formatMessage({ defaultMessage: "Người mua" });
    }
    return "";
  }
  const [initialForm, setInitialForm] = useState({});
  const [validateSchema, setValidateSchema] = useState(null);
  const [productVideFiles, setProductVideFiles] = useState([]);
  const { addToast } = useToasts();

  const [updateReasonOrder, { loading }] = useMutation(
    mutate_coUpdateReturnOrderReason
  );
  useMemo(() => {
    // Init form fields
    setInitialForm((prev) => ({
      ...prev,
      reasonType: reasonType,
      note: findOrderReturn?.sme_reason_text || '',
      urlVideo: findOrderReturn?.link_video !== undefined ? findOrderReturn.link_video : '',
    }));

    // Init additional_videos -> productVideFiles
    if (findOrderReturn?.additional_videos) {
      let initialVideos = [];
      try {
        const parsed = JSON.parse(findOrderReturn.additional_videos);
        if (Array.isArray(parsed)) {
          // New format: ["url1", "url2", ...]
          if (parsed.length && typeof parsed[0] === "string") {
            initialVideos = parsed
              .filter(Boolean)
              .map((url) => ({
                id: randomString(12),
                source: url,
                isUploading: false,
              }));
          }
          // Backward compatible: [{ source, id, ... }]
          else if (parsed.length && typeof parsed[0] === "object") {
            initialVideos = parsed
              .filter((v) => v && (v.source || v.url))
              .map((v) => ({
                id: v.id || randomString(12),
                source: v.source || v.url,
                isUploading: false,
              }));
          }
        }
      } catch (e) {
        // Fallback: additional_videos là chuỗi, có thể là list url ngăn bởi dấu phẩy
        const urls = String(findOrderReturn?.additional_videos || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        initialVideos = urls.map((url) => ({
          id: randomString(12),
          source: url,
          isUploading: false,
        }));
      }

      setProductVideFiles(initialVideos);
    } else {
      setProductVideFiles([]);
    }
  }, [findOrderReturn, reasonType]);

  useMemo(() => {
    const urlVideoSchema = Yup.string().notRequired().nullable()
      .test('url', formatMessage({ defaultMessage: 'Vui lòng nhập đúng định dạng' }), (v) => !v || PATTERN_URL.test(v));
    const schema = {
      note: Yup.string()
        .notRequired()
        .max(255, formatMessage({ defaultMessage: "Ghi chú tối đa 255 ký tự" })).nullable(),
      urlVideo: urlVideoSchema,
    };
    setValidateSchema(Yup.object().shape(schema));
  }, [idOrder]);

  return (
    <>
      {openModal.openMoreReason && !openModal.openAddReason && (
        <>
          <div className="flex align-items-center">
            <p
              style={{
                fontWeight: 400,
                fontSize: "16px",
                lineHeight: "150%",
                color: "#212529",
              }}
              className="mb-4"
            >
              {formatMessage({ defaultMessage: 'Lỗi do' })}: {checkReturnType(findOrderReturn?.sme_reason_type)}
            </p>
            <p
              style={{
                fontWeight: 400,
                fontSize: "16px",
                lineHeight: "150%",
                color: "#212529",
                wordWrap: "break-word",
              }}
              className="mb-2"
            >
              {formatMessage({ defaultMessage: 'Ghi chú' })}: {findOrderReturn?.sme_reason_text}
            </p>
            <p style={{
              fontWeight: 400,
              fontSize: "16px",
              lineHeight: "150%",
              color: "#212529",
              wordWrap: "break-word",
            }}
              className="mb-2">{formatMessage({ defaultMessage: 'Đường dẫn' })}: <a href={findOrderReturn?.link_video} target="_blank" rel="noopener noreferrer"> {findOrderReturn?.link_video}</a></p>
            {productVideFiles.length > 0 && (
              <div className="mb-2">
                <span
                  style={{
                    fontWeight: 400,
                    fontSize: "16px",
                    lineHeight: "150%",
                    color: "#212529",
                  }}
                >
                  {formatMessage({ defaultMessage: 'Videos' })}:
                </span>
                <div className="d-flex flex-wrap mt-2" style={{ gap: 8 }}>
                  {productVideFiles.map((v) => (
                    <video
                      key={v.id}
                      src={v.source}
                      controls
                      style={{
                        width: 200,
                        maxWidth: "100%",
                        borderRadius: 4,
                        backgroundColor: "#000",
                      }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
          <Modal.Footer
            className="form"
            style={{
              borderTop: "1px solid #dbdbdb",
              justifyContent: "end",
              paddingTop: 10,
              paddingBottom: 10,
            }}
          >
            <div className="form-group">
              {" "}
              <button
                type="button"
                className="btn btn-primary btn-elevate mr-3"
                style={{ width: 100 }}
                onClick={() =>
                  setOpenModal({
                    ...openModal,
                    openMoreReason: false,
                    openAddReason: false,
                  })
                }
              >
                {formatMessage({ defaultMessage: 'Đóng' })}
              </button>{" "}
            </div>
          </Modal.Footer>
        </>
      )}

      {openModal.openAddReason && !openModal.openMoreReason && (
        <>
          <Formik
            initialValues={initialForm}
            validationSchema={validateSchema}
            onSubmit={async (values) => {
              if (productVideFiles?.some(v => !!v?.isUploading)) {
                addToast(formatMessage({ defaultMessage: 'Video đang tải lên. Xin vui lòng thử lại sau.' }), { appearance: 'error' });
                return;
              }
              const additionalVideoList = (productVideFiles || [])
                .map(v => v?.source)
                .filter(Boolean);

              const variants = {
                return_order_id: +idOrder.id,
                sme_reason_text: values.note,
                sme_reason_type: +reasonType,
                additional_videos: additionalVideoList.length ? JSON.stringify(additionalVideoList) : null,
                link_video: values.urlVideo,
              };

              const { data } = await updateReasonOrder({
                variables: variants,
              });
              if (data.coUpdateReturnOrderReason.success == 1) {
                refetch();
                addToast(data.coUpdateReturnOrderReason.message, {
                  appearance: "success",
                });
                setOpenModal({
                  ...openModal,
                  openAddReason: false,
                  openMoreReason: openModal.checkOpenModalElse ? false : true,
                });
                return;
              }
              if (data.coUpdateReturnOrderReason.success == 0) {
                addToast(data.coUpdateReturnOrderReason.message, {
                  appearance: "error",
                });
                return;
              }
            }}
          >
            {({ values, handleSubmit }) => {
              return (
                <div className="flex align-items-center">
                  <div className="row mb-2">
                    <div className="col-2 text-right">
                      <span style={{ width: "15%", marginRight: "7px" }}>
                        {" "}
                        {formatMessage({ defaultMessage: 'Lỗi do' })}:{" "}
                      </span>
                    </div>
                    <div className="col-10">
                      <Select
                        options={RETURN_TYPES}
                        className="w-100 custom-select-order"
                        value={RETURN_TYPES.find(
                          (_op) => _op.value == reasonType
                        )}
                        onChange={(value) => {
                          setReasonType(+value.value);
                        }}
                        formatOptionLabel={(option, labelMeta) => {
                          return <div>{option.label}</div>;
                        }}
                      />
                    </div>
                  </div>
                  <div className="row mb-2">
                    <div className="col-2 text-right">
                      <span style={{ width: "15%", marginRight: "7px" }}>
                        {" "}
                        {formatMessage({ defaultMessage: 'Ghi chú' })}:{" "}
                      </span>
                    </div>
                    <div className="col-10">
                      <Field
                        name="note"
                        component={TextArea}
                        placeholder={formatMessage({ defaultMessage: "Nhập ghi chú" })}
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
                        {formatMessage({ defaultMessage: 'Videos' })}:
                      </span>
                    </div>
                    <div className="col-10 d-flex align-items-center">
                      <div className="d-flex flex-wrap mb-2" style={{ width: 'fit-content' }}>
                        {productVideFiles.map((_file) => (
                          <VideoUpload
                            key={`file-pro-${_file.id}`}
                            isSingle={false}
                            setErrorVideo={() => {
                              setProductVideFiles(prev => prev.map(_ff => ({ ..._ff, hasError: true })));
                            }}
                            data={_file}
                            accept=".mp4"
                            allowRemove
                            onUploadError={(isUploadError) => {
                              setProductVideFiles(prev =>
                                prev.map(f => f.id === _file.id ? { ...f, isUploadError } : f)
                              );
                            }}
                            onRemove={() =>
                              setProductVideFiles(prev => prev.filter(f => f.id !== _file.id))
                            }
                            onUploading={(isUploading) => {
                              setProductVideFiles(prev =>
                                prev.map(f => f.id === _file.id ? { ...f, isUploading } : f)
                              );
                            }}
                            onUploadSuccess={(dataAsset) => {
                              setProductVideFiles(prev =>
                                prev.map(f => f.id === _file.id ? dataAsset : f)
                              );
                            }}
                          />
                        ))}
                        {(
                          <VideoUpload
                            accept=".mp4"
                            onChooseFile={(files) => {
                              setProductVideFiles(prev =>
                                prev.concat(
                                  files.map(f => ({ id: randomString(12), file: f }))
                                )
                              );
                            }}
                          />
                        )}
                      </div>
                      <div className="row mb-0">
                        <div className="col-4 text-right pr-0">
                          <span style={{ marginRight: "7px" }}>
                            {formatMessage({ defaultMessage: 'Đường dẫn' })}:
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

                  {/* <div className="row mb-2">
                    <div className="col-2 text-right">
                      <span style={{ width: "15%", marginRight: "7px" }}>
                        {formatMessage({ defaultMessage: 'Videos nhận hàng hoàn' })}:
                      </span>
                    </div>
                    <div className="col-10 d-flex align-items-center">
                      <div className="d-flex flex-wrap mb-2" style={{ width: 'fit-content' }}>
                        {productVideoFilesReturn.map((_file) => (
                          <VideoUpload
                            key={`file-return-${_file.id}`}
                            isSingle={false}
                            data={_file}
                            accept=".mp4"
                            allowRemove
                            onRemove={() =>
                              setProductVideoFilesReturn(prev =>
                                prev.filter(f => f.id !== _file.id)
                              )
                            }
                            onUploadSuccess={(dataAsset) =>
                              setProductVideoFilesReturn(prev =>
                                prev.map(f => f.id === _file.id ? dataAsset : f)
                              )
                            }
                          />
                        ))}
                        {productVideoFilesReturn.length < 8 && (
                          <VideoUpload
                            accept=".mp4"
                            onChooseFile={(files) => {
                              setProductVideoFilesReturn(prev =>
                                prev.concat(
                                  files.map(f => ({ id: randomString(12), file: f }))
                                ).slice(0, 8)
                              );
                            }}
                          />
                        )}
                      </div>
                      <div className="row mb-0">
                        <div className="col-4 text-right pr-0">
                          <span style={{ marginRight: "7px" }}>
                            {formatMessage({ defaultMessage: 'Đường dẫn' })}:
                          </span>
                        </div>
                        <div className="col-8">
                          <Field
                            name="urlVideoReturn"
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
                  </div> */}

                  <Modal.Footer
                    className="form"
                    style={{
                      borderTop: "1px solid #dbdbdb",
                      justifyContent: "end",
                      paddingTop: 8,
                      paddingBottom: 8,
                    }}
                  >
                    <div className="form-group">
                      {" "}
                      <button
                        type="button"
                        className="btn btn-secondary mr-3"
                        style={{ width: 100 }}
                        onClick={() =>
                          setOpenModal({
                            ...openModal,
                            openAddReason: false,
                            openMoreReason: openModal.checkOpenModalElse
                              ? false
                              : true,
                          })
                        }
                      >
                        {formatMessage({ defaultMessage: 'Huỷ' })}
                      </button>
                      <button
                        type="submit"
                        className="btn btn-primary btn-elevate mr-3"
                        style={{ width: 100 }}
                        onClick={handleSubmit}
                        disabled={loading || productVideFiles?.some(v => v?.isUploading)}
                      >
                        {formatMessage({ defaultMessage: 'Lưu lại' })}
                      </button>{" "}
                    </div>
                  </Modal.Footer>
                </div>
              );
            }}
          </Formik>
        </>
      )}
    </>
  );
};