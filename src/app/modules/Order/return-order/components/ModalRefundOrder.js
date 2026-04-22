import React, { useEffect, useMemo, useRef, useState } from "react";
import { Modal } from "react-bootstrap";
import { useIntl } from "react-intl";
import Select from "react-select";
import DatePicker from "rsuite/DatePicker";
import { PAYMENT_METHOD } from "../order/order-returned-helper";
import { range } from "lodash";
import { useToasts } from "react-toast-notifications";
import axios from "axios";
import { loadSizeImage, validateImageFile } from "../../../../../utils";
import { useSelector } from "react-redux";
import { Preview } from "../order/section-info-order-returned/ImageAndVideoUnit";
import dayjs from "dayjs";

const CancelToken = axios.CancelToken;

const ALLOWED_EXTENSIONS_IMG = ["image/png", "image/jpg", "image/jpeg"];
const imgValidateConfig = {
  maxSize: 2,
  maxWidth: 5000,
  maxHeight: 5000,
  minWidth: 500,
  minHeight: 500,
};
const SIZE_MEDIA = 70;

const ModalRefundOrder = ({ onHide, show }) => {
  const { formatMessage } = useIntl();
  const [paymentMethod, setPaymentMethod] = useState(null);
  const [paymentAt, setPaymentAt] = useState(null);
  const [transactionCode, setTransactionCode] = useState("");
  const [documentImage, setDocumentImage] = useState("");
  const [paymentAccount, setPaymentAccount] = useState("");
  const [uploading, setUploading] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const refInputImg = useRef(null);
  const { addToast } = useToasts();
  const user = useSelector((state) => state.auth.user);
  const refCancel = useRef({});
  useEffect(() => {
    return () => {
      Object.values(refCancel.current).forEach((c) => !!c && c("unmount"));
    };
  }, []);

  const dateLocale = useMemo(() => {
    return {
      sunday: "CN",
      monday: "T2",
      tuesday: "T3",
      wednesday: "T4",
      thursday: "T5",
      friday: "T6",
      saturday: "T7",
      ok: formatMessage({ defaultMessage: "Đồng ý" }),
      today: formatMessage({ defaultMessage: "Hôm nay" }),
      yesterday: formatMessage({ defaultMessage: "Hôm qua" }),
      hours: formatMessage({ defaultMessage: "Giờ" }),
      minutes: formatMessage({ defaultMessage: "Phút" }),
      seconds: formatMessage({ defaultMessage: "Giây" }),
      formattedMonthPattern: "MM/yyyy",
      formattedDayPattern: "dd/MM/yyyy",
      last7Days: formatMessage({ defaultMessage: "7 ngày qua" }),
    };
  }, []);

  const onChooseImgFiles = async (_files) => {
    // hàm này chỉ nhận nhiệm vụ đọc file, gán vào refImageFiles
    const __files = _files?.filter(f => ALLOWED_EXTENSIONS_IMG.includes(f?.type))
    if (__files?.length != _files?.length) addToast(formatMessage({ defaultMessage: "File tải lên không đúng định dạng" }), { appearance: "error" })
    const image = __files?.filter(f => f?.type?.startsWith("image/"))?.[0]
    if (!!image)
      handleImageFile(image)
  }
  const handleImageFile = async (image) => {
    // image
    let resFetchSize = await loadSizeImage(image)
    let invalid = false
    if (image.size > imgValidateConfig.maxSize * 1024 * 1024) {
      invalid = true
    }
    if (!!validateImageFile({ ...resFetchSize, size: 0, config: imgValidateConfig, channel: "mock" })) {
      invalid = true
    }

    if (!!invalid) {
      addToast(formatMessage({ defaultMessage: "Vui lòng chọn ảnh kích thước tối thiểu {min}, tối đa {max}, không vượt quá {limit}MB" }, { min: `${imgValidateConfig.minWidth}x${imgValidateConfig.minHeight}`, max: `${imgValidateConfig.maxWidth}x${imgValidateConfig.maxWidth}`, limit: imgValidateConfig.maxSize }), { appearance: "error" })
      return;
    }
    const validFile = {
      file: image,
    }
    setUploading(true)
    uploadFileImage(validFile).then(res => {
      setDocumentImage(res?.source)
      setUploading(false)
    })

  }

  const uploadFileImage = async (f) => {
    try {
      let formData = new FormData();
      formData.append("type", "file");
      formData.append("file", f.file, f.file.name || "file.jpg");
      let res = await axios.post(
        process.env.REACT_APP_URL_FILE_UPLOAD,
        formData,
        {
          isSubUser: user?.is_subuser,
          cancelToken: new CancelToken(function executor(c) {
            refCancel.current[f.oid] = c;
          }),
        }
      );
      if (res.data.success) {
        return res.data.data;
      } else {
        addToast(
          formatMessage({ defaultMessage: "Gặp lỗi trong quá trình tải lên" }),
          { appearance: "error" }
        );
      }
    } catch (error) {
      console.log("error", error);
      addToast(
        formatMessage({ defaultMessage: "Gặp lỗi trong quá trình tải lên." }),
        { appearance: "error" }
      );
    }
    return null;
  };

  const onSubmit = () => {
    const refund_data = {};
    if (uploading) {
      addToast(
        formatMessage({
          defaultMessage: "Vui lòng chờ đợi hình ảnh tải lên xong",
        }),
        { appearance: "error" }
      );
      return;
    }
    if (!paymentMethod) {
      addToast(
        formatMessage({
          defaultMessage: "Vui lòng chọn phương thức thanh toán",
        }),
        { appearance: "error" }
      );
      return;
    }
    // check account
    if (!!paymentAccount) {
      // Validate that paymentAccount contains only numbers
      if (!/^\d+$/.test(paymentAccount)) {
        addToast(
          formatMessage({
            defaultMessage: "Tài khoản thanh toán chỉ được chứa số",
          }),
          { appearance: "error" }
        );
        return;
      }
    }
    refund_data["payment_account"] = paymentAccount;
    refund_data["payment_method"] = paymentMethod;
    refund_data["transaction_code"] = transactionCode;
    refund_data["document_image"] = documentImage;
    // check payment date
    if (!paymentAt) {
      refund_data["payment_at"] = dayjs().unix();
    } else {
      refund_data["payment_at"] = dayjs(paymentAt).unix();
    }

    if (
      !!show?.reverse_request_time &&
      refund_data["payment_at"] < show?.reverse_request_time
    ) {
      addToast(
        formatMessage(
          {
            defaultMessage:
              "Thời gian thanh toán phải lớn hơn thời gian phát sinh đơn hoàn {time}",
          },
          {
            time: dayjs
              .unix(show?.reverse_request_time)
              .format("DD/MM/YYYY HH:mm"),
          }
        ),
        { appearance: "error" }
      );
      return;
    }
    onHide({ refund_data, return_order_id: show?.return_order_id });
  };
  return (
    <Modal
      show={show}
      aria-labelledby="example-modal-sizes-title-sm"
      centered
      backdrop={true}
      dialogClassName={"body-dialog-connect"}
    >
      <Modal.Header>
        <Modal.Title>
          {formatMessage({ defaultMessage: "Xác nhận hoàn tiền" })}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className="overlay overlay-block cursor-default">
        <div className="row mb-4">
          <div className="col-5 d-flex align-items-center">
            <span>
              {formatMessage({ defaultMessage: "Tài khoản thanh toán" })}
            </span>
          </div>
          <div className="col-7">
            <InputField
              type="text"
              disabled={false}
              value={paymentAccount}
              placeholder={""}
              onChangeValue={(value) => {
                setPaymentAccount(value);
              }}
            />
          </div>
        </div>
        <div className="row mb-4">
          <div className="col-5 d-flex align-items-center">
            <span>
              {formatMessage({ defaultMessage: "Thời gian thanh toán" })}
            </span>
          </div>
          <div className="col-7">
            <DatePicker
              value={paymentAt}
              character={" - "}
              className="custome__style__input__date w-100"
              format={"dd/MM/yyyy HH:mm"}
              onChange={(value) => {
                setPaymentAt(value);
              }}
              shouldDisableDate={(date) => {
                return date.getTime() < Date.now() - 7689600000; // 90 ngày
              }}
              locale={dateLocale}
            />
          </div>
        </div>
        <div className="row mb-4">
          <div className="col-5 d-flex align-items-center">
            <span>
              {formatMessage({ defaultMessage: "Phương thức thanh toán" })}
              <span className='text-danger' > *</span>
            </span>
          </div>
          <div className="col-7">
            <Select
              options={PAYMENT_METHOD}
              className="w-100 "
              placeholder=""
              isClearable={false}
              value={PAYMENT_METHOD?.find(
                (option) => option?.value == paymentMethod
              )}
              onChange={(value) => {
                setPaymentMethod(value?.value);
              }}
            />
          </div>
        </div>
        <div className="row mb-4">
          <div className="col-5 d-flex align-items-center">
            <span>{formatMessage({ defaultMessage: "Mã giao dịch" })}</span>
          </div>
          <div className="col-7">
            <InputField
              type="text"
              disabled={false}
              value={transactionCode}
              placeholder={""}
              onChangeValue={(value) => {
                setTransactionCode(value);
              }}
            />
          </div>
        </div>
        <div className="row">
          <div className="col-5 d-flex align-items-center">
            <span>
              {formatMessage({ defaultMessage: "Chứng từ/ hình ảnh" })}
            </span>
          </div>
          <div className="col-7">
            {!documentImage && !uploading ? (
              <div
                style={{
                  border: "1px #DDDDDD dashed",
                  background: "#f5f5f5",
                  flexDirection: "column",
                  position: "relative",
                  width: SIZE_MEDIA,
                  height: SIZE_MEDIA,
                  borderRadius: 4,
                }}
                className="d-flex justify-content-center align-items-center cursor-pointer"
              >
                <ImageIcon fill={"#858585"} />
                <input
                  ref={refInputImg}
                  className="cursor-pointer"
                  type="file"
                  accept={ALLOWED_EXTENSIONS_IMG.join(", ")}
                  onChange={(e) => {
                    onChooseImgFiles(
                      range(0, e.target.files.length).map((_index) =>
                        e.target.files.item(_index)
                      )
                    );
                    e.target.value = "";
                  }}
                  style={{
                    width: "100%",
                    height: "100%",
                    position: "absolute",
                    opacity: 0,
                  }}
                />
              </div>
            ) : (
              <div
                className="image-input overlay"
                id="kt_image_4"
                style={{
                  width: SIZE_MEDIA,
                  height: SIZE_MEDIA,
                  cursor: "pointer",
                  backgroundColor: "#F7F7FA",
                  borderRadius: 4,
                }}
              >
                <div
                  className="image-input-wrapper"
                  style={{
                    backgroundImage: `url("${documentImage}")`,
                    width: SIZE_MEDIA,
                    height: SIZE_MEDIA,
                    borderRadius: 4,
                  }}
                  onClick={() => setPreviewImage(documentImage)}
                />

                {(!documentImage || uploading) && (
                  <div
                    className="image-input"
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      backgroundColor: "rgba(0, 0, 0, 0.6)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <span className="mr-6 spinner spinner-white"></span>
                  </div>
                )}
                {!!documentImage && !uploading && (
                  <div
                    className=""
                    style={{
                      position: "absolute",
                      top: 0,
                      right: 0,
                      background: "#858585",
                      borderRadius: 4,
                    }}
                  >
                    <div className="d-flex flex-grow-1 flex-center">
                      <a
                        href="#"
                        className="btn btn-xs btn-icon"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setDocumentImage("");
                        }}
                      >
                        <i
                          className="ki ki-bold-close icon-xs"
                          style={{ color: "#fff" }}
                        ></i>
                      </a>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </Modal.Body>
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
          <button
            type="button"
            onClick={() => {
              onHide();
            }}
            className="btn btn-secondary btn-elevate mr-3"
            style={{ width: 100 }}
          >
            {formatMessage({ defaultMessage: "Huỷ" })}
          </button>
          <button
            type="button"
            onClick={() => {
              onSubmit();
            }}
            disabled={uploading}
            className="btn btn-primary btn-elevate"
            style={{ width: 100 }}
          >
            {formatMessage({ defaultMessage: "Xác nhận" })}
          </button>
        </div>
      </Modal.Footer>
      {!!previewImage && (
        <Preview
          source={previewImage}
          close={() => setPreviewImage(null)}
          type="image"
        />
      )}
    </Modal>
  );
};

const InputField = ({
  type,
  disabled = false,
  // value,
  placeholder,
  onBlurChange,
  onChangeValue,
}) => {
  return (
    <div className={`input-group`}>
      <input
        type={type}
        className={"form-control"}
        disabled={disabled}
        // value={value || ''}
        style={{ background: "#F7F7FA", border: "none" }}
        onBlur={(e) => {
          !!onBlurChange && onBlurChange(e.target.value);
        }}
        onChange={(e) => {
          !!onChangeValue && onChangeValue(e.target.value);
        }}
        placeholder={placeholder}
      />
    </div>
  );
};

const ImageIcon = ({ width = 16, height = 16, fill = "#FFF" }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={width}
    height={height}
    fill={fill}
    className="bi bi-image-alt"
    viewBox="0 0 16 16"
  >
    <path d="M6.002 5.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0" />
    <path d="M2.002 1a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V3a2 2 0 0 0-2-2zm12 1a1 1 0 0 1 1 1v6.5l-3.777-1.947a.5.5 0 0 0-.577.093l-3.71 3.71-2.66-1.772a.5.5 0 0 0-.63.062L1.002 12V3a1 1 0 0 1 1-1z" />
  </svg>
);
export default ModalRefundOrder;
