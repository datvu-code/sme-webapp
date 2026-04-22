import { FormattedMessage, useIntl } from "react-intl";
import { Formik } from "formik";
import { Form } from "react-bootstrap";
import { Field } from "formik";
import * as Yup from "yup";
import {
  InputVertical,
  TextArea,
} from "../../../../../_metronic/_partials/controls";
import { FieldFeedbackLabel } from "../../../../../_metronic/_partials/controls/forms/FieldFeedbackLabel";
import { useMemo, useState, useEffect, useCallback, useRef } from "react";
import ImageUpload from "../../../../../components/ImageUpload";
import LabelField from "../../components/LabelField";
import useRankLogo from "../../hooks/useRankLogo";
import { randomString } from "../../../../../utils";
import { useLoyaltyConfigForm } from "../../hooks/useLoyaltyConfigForm";
import { loadSizeImage } from "../../../../../utils";
import useCheckRankDuplicate from "../../hooks/useCheckRankDuplicate";
import ColorPicker, { useColorPicker } from "react-best-gradient-color-picker";

const RankForm = ({
  initialValues,
  onSubmit,
  formId,
  lowerRank,
  higherRank,
}) => {
  const { formatMessage } = useIntl();
  const {
    createRankLogo,
    getRankLogos,
    refetchRankLogos,
    deleteRankLogo,
  } = useRankLogo();
  const { loyaltyConfigData } = useLoyaltyConfigForm();
  const { checkRankDuplicate } = useCheckRankDuplicate();
  const rankType = loyaltyConfigData?.lsGetLoyaltyConfig?.data?.rankType;
  const [logoUploadData, setLogoUploadData] = useState(null);
  const [imageInvalidRankLogo, setImageInvalidRankLogo] = useState([]);
  const [duplicateError, setDuplicateError] = useState("");
  const [duplicateValueError, setDuplicateValueError] = useState("");
  const [rangeError, setRangeError] = useState("");
  const rankLogos = getRankLogos();
  const [color, setColor] = useState(
    "linear-gradient(90deg, rgba(96,93,93,1) 0%, rgba(255,255,255,1) 100%)"
  );
  const [showColorPicker, setShowColorPicker] = useState(false);
  const pickerContentRef = useRef(null);
  const [pickerHeight, setPickerHeight] = useState(0);
  const handleDuplicateNameResult = useCallback((res) => {
    if (
      res?.data?.lsCheckRankDuplicate?.success &&
      res?.data?.lsCheckRankDuplicate?.data?.isDuplicate
    ) {
      const message =
        res?.data?.lsCheckRankDuplicate?.data?.message ||
        "Hạng thành viên đã tồn tại";
      setDuplicateError(message);
      return message;
    } else {
      setDuplicateError("");
      return undefined;
    }
  }, []);

  const handleDuplicateValueResult = useCallback((res) => {
    if (
      res?.data?.lsCheckRankDuplicate?.success &&
      res?.data?.lsCheckRankDuplicate?.data?.isDuplicate
    ) {
      const message =
        res?.data?.lsCheckRankDuplicate?.data?.message ||
        "Giá trị tích lũy đã tồn tại";
      setDuplicateValueError(message);
      return message;
    } else {
      setDuplicateValueError("");
      return undefined;
    }
  }, []);

  const handleCheckRankDuplicate = useCallback(
    async (name, setFieldError, setFieldTouched) => {
      if (!name || name.trim() === "") {
        setDuplicateError("");
        setFieldError("name", undefined);
        return;
      }
      try {
        const res = await checkRankDuplicate({
          type: "name",
          value: name.trim(),
          excludeId: initialValues?.id,
        });
        const errorMessage = handleDuplicateNameResult(res);
        if (errorMessage) {
          setFieldError("name", errorMessage);
          setFieldTouched("name", true, false);
        } else {
          setFieldError("name", undefined);
        }
      } catch (e) { }
    },
    [checkRankDuplicate, handleDuplicateNameResult]
  );

  const handleCheckValueDuplicate = useCallback(
    async (value, setFieldError, setFieldTouched) => {
      if (!value || value === "") {
        setDuplicateValueError("");
        setFieldError("minAccumulatedValue", undefined);
        return;
      }
      try {
        const minAccumulatedValue = value.replace(/,/g, "");
        const res = await checkRankDuplicate({
          type: "minAccumulatedValue",
          value: minAccumulatedValue,
          excludeId: initialValues?.id,
        });
        const errorMessage = handleDuplicateValueResult(res);
        if (errorMessage) {
          setFieldError("minAccumulatedValue", errorMessage);
          setFieldTouched("minAccumulatedValue", true, false);
        } else {
          setFieldError("minAccumulatedValue", undefined);
        }
      } catch (e) { }
    },
    [checkRankDuplicate, handleDuplicateValueResult]
  );

  const validateRange = useCallback(
    (numericValue, setFieldError, setFieldTouched) => {
      if (lowerRank && numericValue <= lowerRank) {
        const errorMessage =
          "Mức chi tiêu cần thiết của hạng này phải lớn hơn hạng thấp hơn và nhỏ hơn hạng cao hơn để đảm bảo thứ tự hợp lệ.";
        setRangeError(errorMessage);
        setFieldError("minAccumulatedValue", errorMessage);
        setFieldTouched("minAccumulatedValue", true, false);
        return false;
      }

      if (higherRank && numericValue >= higherRank) {
        const errorMessage =
          "Mức chi tiêu cần thiết của hạng này phải lớn hơn hạng thấp hơn và nhỏ hơn hạng cao hơn để đảm bảo thứ tự hợp lệ.";
        setRangeError(errorMessage);
        setFieldError("minAccumulatedValue", errorMessage);
        setFieldTouched("minAccumulatedValue", true, false);
        return false;
      }

      setRangeError("");
      return true;
    },
    [lowerRank, higherRank]
  );

  const validationSchema = useMemo(
    () =>
      Yup.object().shape({
        name: Yup.string().required(
          formatMessage({ defaultMessage: "Vui lòng nhập hạng thành viên" })
        ),
        minAccumulatedValue: Yup.number()
          .required(
            formatMessage({
              defaultMessage: "Vui lòng nhập số tiền tích lũy thăng hạng",
            })
          )
          .min(
            0,
            formatMessage({
              defaultMessage: "Giá trị tích lũy không được nhỏ hơn 0",
            })
          )
          .test("range-validation", function (value) {
            if (!value) return true;

            if (lowerRank && value <= lowerRank) {
              return this.createError({
                message:
                  "Mức chi tiêu cần thiết của hạng này phải lớn hơn hạng thấp hơn và nhỏ hơn hạng cao hơn để đảm bảo thứ tự hợp lệ.",
              });
            }

            if (higherRank && value >= higherRank) {
              return this.createError({
                message:
                  "Mức chi tiêu cần thiết của hạng này phải lớn hơn hạng thấp hơn và nhỏ hơn hạng cao hơn để đảm bảo thứ tự hợp lệ.",
              });
            }

            return true;
          }),
        logo: Yup.string().required(
          formatMessage({ defaultMessage: "Vui lòng chọn ảnh hạng thành viên" })
        ),
        color: Yup.string().required(
          formatMessage({
            defaultMessage: "Vui lòng chọn màu của hạng thành viên",
          })
        ),
      }),
    [formatMessage, lowerRank, higherRank]
  );

  useEffect(() => {
    if (initialValues) {
      setLogoUploadData(null);
      setImageInvalidRankLogo([]);
      setDuplicateError("");
      setDuplicateValueError("");
      setRangeError("");
      setColor(
        initialValues?.color ||
        "linear-gradient(90deg, rgba(96,93,93,1) 0%, rgba(255,255,255,1) 100%)"
      );
      setShowColorPicker(false);
    }
  }, [initialValues]);

  useEffect(() => {
    const measure = () => {
      if (pickerContentRef.current) {
        setPickerHeight(pickerContentRef.current.scrollHeight);
      }
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [showColorPicker]);
  return (
    <Formik
      initialValues={{
        ...initialValues,
      }}
      validationSchema={validationSchema}
      enableReinitialize
      onSubmit={onSubmit}
    >
      {({
        values,
        handleSubmit,
        setFieldValue,
        setFieldError,
        setFieldTouched,
        errors,
        touched,
        submitCount,
      }) => {
        return (
          <Form id={formId} onSubmit={handleSubmit}>
            <div className="mb-6">
              <div className="mt-2">
                <LabelField
                  className="font-weight-bold"
                  required
                  style={{ color: "#000" }}
                >
                  {formatMessage({
                    defaultMessage: "Tên hạng thành viên",
                  })}
                </LabelField>
              </div>
              <div>
                <Field
                  name="name"
                  component={InputVertical}
                  placeholder={formatMessage({
                    defaultMessage: "Tên hạng thành viên",
                  })}
                  required
                  maxChar={50}
                  maxLength={50}
                  countChar
                  validate={() => (duplicateError ? duplicateError : undefined)}
                  onChangeCapture={(e) => {
                    if (duplicateError) setDuplicateError("");
                    setFieldError("name", undefined);
                  }}
                  onBlurChange={async (value) => {
                    // force touch to show errors
                    setFieldTouched("name", true, false);
                    const valueErrorForm = errors?.["name"];
                    if (!!valueErrorForm) return;
                    await handleCheckRankDuplicate(
                      value,
                      setFieldError,
                      setFieldTouched
                    );
                  }}
                />
              </div>
            </div>
            <div className="mb-6">
              <div className="my-2">
                <LabelField style={{ color: "#000" }}>
                  {formatMessage({
                    defaultMessage: "Mô tả quyền lợi của hạng thành viên",
                  })}
                </LabelField>
              </div>
              <Field
                name="description"
                component={TextArea}
                rows={6}
                placeholder={formatMessage({
                  defaultMessage: "Vui lòng nhập",
                })}
                cols={["col-12", "col-12"]}
                maxChar={350}
                maxLength={350}
                countChar
              />
            </div>
            <div className="mb-6">
              <div>
                <LabelField
                  className="font-weight-bold"
                  required
                  style={{ color: "#000" }}
                >
                  {rankType === "spending"
                    ? formatMessage({
                      defaultMessage: "Số tiền tích lũy thăng hạng",
                    })
                    : formatMessage({
                      defaultMessage: "Số điểm tích lũy thăng hạng",
                    })}
                </LabelField>
              </div>
              <Field
                name="minAccumulatedValue"
                component={InputVertical}
                placeholder={
                  rankType === "spending"
                    ? formatMessage({
                      defaultMessage: "VD: 100.000",
                    })
                    : formatMessage({
                      defaultMessage: "VD: 100",
                    })
                }
                addOnRight={rankType === "spending" ? "VND" : "điểm"}
                required
                type="number"
                maxChar={12}
                maxLength={12}
                validate={() => {
                  if (duplicateValueError) return duplicateValueError;
                  if (rangeError) return rangeError;
                  return undefined;
                }}
                onChangeCapture={(e) => {
                  if (duplicateValueError) setDuplicateValueError("");
                  if (rangeError) setRangeError("");
                  setFieldError("minAccumulatedValue", undefined);
                }}
                onBlurChange={async (value) => {
                  setFieldTouched("minAccumulatedValue", true, false);

                  setRangeError("");
                  setDuplicateValueError("");
                  setFieldError("minAccumulatedValue", undefined);

                  // Check range validation first
                  const numericValue = +value.replace(/,/g, "");
                  const isRangeValid = validateRange(
                    numericValue,
                    setFieldError,
                    setFieldTouched
                  );

                  // If range is valid, check for duplicates
                  if (isRangeValid) {
                    await handleCheckValueDuplicate(
                      value,
                      setFieldError,
                      setFieldTouched
                    );
                  }
                }}
              />
            </div>
            <div>
              <LabelField
                className="font-weight-bold"
                required
                style={{ color: "#000" }}
              >
                {formatMessage({
                  defaultMessage: "Hình ảnh của hạng thành viên",
                })}
              </LabelField>
              {errors.logo && (touched.logo || submitCount > 0) && (
                <div className="invalid-feedback d-block">{errors.logo}</div>
              )}
              <span className="font-size-sm text-info">
                <em style={{ color: "#00000073" }}>
                  <FormattedMessage defaultMessage="* Đinh dạng hỗ trợ: JPG JPEG, PNG. Kích thước: Tối thiểu 500x500. Dung lượng tối đa: 3Mb. Số lượng tối đa: 10 hình ảnh." />
                </em>
              </span>
            </div>
            <div className="form-group w-100 d-flex flex-wrap">
              {rankLogos.map((item) => (
                <div
                  key={item.id}
                  className="itemsort"
                  style={{ position: "relative" }}
                >
                  <div
                    className="image-input my-4 mr-3 overlay"
                    onClick={() => {
                      if (values.logo === item.source) {
                        setFieldValue("logo", "");
                      } else {
                        setFieldValue("logo", item.source);
                      }
                    }}
                    style={{
                      width: 80,
                      height: 80,
                      cursor: "pointer",
                      backgroundColor: "rgb(247, 247, 250)",
                      border:
                        values.logo === item.source
                          ? "2px solid #ff5629"
                          : "1px dashed #D9D9D9",
                      borderRadius: 8,
                      position: "relative",
                      padding: 4,
                    }}
                  >
                    <div
                      className="image-input-wrapper"
                      style={{
                        backgroundImage: `url("${item.source}")`,
                        width: "100%",
                        height: "100%",
                        borderRadius: 6,
                        backgroundSize: "contain",
                        backgroundRepeat: "no-repeat",
                        backgroundPosition: "center",
                      }}
                    />
                    {!item.isDefault && (
                      <div className="overlay-layer align-items-end justify-content-center">
                        <div className="d-flex flex-grow-1 flex-center bg-white-o-5 py-5">
                          <a
                            href="#"
                            className="btn btn-xs btn-icon btn-circle btn-white btn-hover-text-primary btn-shadow"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              if (values.logo === item.source) {
                                setFieldValue("logo", "");
                              }
                              setLogoUploadData(null);
                              deleteRankLogo(item.id);
                            }}
                          >
                            <i className="ki ki-bold-close icon-xs text-muted"></i>
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {rankLogos.length <= 14 && (
                <div className="itemsort" style={{ position: "relative" }}>
                  <div
                    className="image-input mt-4"
                    style={{
                      width: 85,
                      height: 80,
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    <ImageUpload
                      accept={".png, .jpg, .jpeg"}
                      required={false}
                      isMedium
                      isSingle
                      allowRemove
                      data={logoUploadData}
                      onUploadSuccess={async (dataAsset) => {
                        const nextUrl = dataAsset?.url || dataAsset?.source;
                        if (nextUrl) {
                          setFieldValue("logo", nextUrl);
                          try {
                            await createRankLogo(nextUrl);
                          } catch (e) {
                            // noop, toast handled in hook
                          }
                          setLogoUploadData(null);
                        }
                      }}
                      onRemove={() => {
                        setLogoUploadData(null);
                      }}
                      onChooseFile={async (files) => {
                        let __error = false;
                        let resFetchSize = await Promise.all(
                          files.map((_file) => loadSizeImage(_file))
                        );
                        setImageInvalidRankLogo(
                          files
                            .map((_file, _index) => {
                              let mess = [];
                              if (_file.size > 3 * 1024 * 1024) {
                                mess.push(
                                  formatMessage({
                                    defaultMessage:
                                      "Dung lượng ảnh chưa đạt yêu cầu. Dung lượng ảnh tối đa 3MB.",
                                  })
                                );
                                __error = true;
                              }
                              if (mess.length > 0) {
                                return {
                                  file: _file,
                                  message: mess.join(". "),
                                };
                              }
                              return null;
                            })
                            .filter((_error) => !!_error)
                        );
                        if (files && files[0]) {
                          setLogoUploadData({
                            id: randomString(12),
                            file: files[0],
                            refFile: files[0],
                          });
                        }
                      }}
                      name={`customImageUpload-single`}
                      type="file"
                      imageInvalid={imageInvalidRankLogo}
                    />
                  </div>
                </div>
              )}
            </div>
            <div className="mb-6">
              <LabelField style={{ color: "#000" }}>
                {formatMessage({
                  defaultMessage: "Màu của hạng thành viên",
                })}
              </LabelField>
              {errors.color && touched.color && (
                <div className="invalid-feedback d-block">{errors.color}</div>
              )}
              <div className="my-2 d-flex align-items-start">
                <div className="d-flex align-items-center mb-3">
                  <div
                    className="d-flex align-items-center cursor-pointer p-1 mr-2"
                    style={{ border: "1px solid #D9D9D9", borderRadius: 8 }}
                    onClick={() => setShowColorPicker((v) => !v)}
                  >
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: "100%",
                        border: "1px solid #D9D9D9",
                        background: values.color || color,
                        marginRight: 8,
                      }}
                    />
                    <div
                      style={{
                        transition:
                          "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
                        transform: showColorPicker
                          ? "rotate(180deg)"
                          : "rotate(0deg)",
                      }}
                    >
                      <i className="ki ki-arrow-down icon-sm" />
                    </div>
                  </div>
                </div>
                <div
                  className="mb-3"
                  style={{
                    overflow: "hidden",
                    transition:
                      "max-height 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease, transform 260ms cubic-bezier(0.22, 1, 0.36, 1)",
                    maxHeight: showColorPicker
                      ? pickerHeight
                        ? pickerHeight + 12
                        : 220
                      : 0,
                    opacity: showColorPicker ? 1 : 0,
                    transform: showColorPicker
                      ? "translateY(0) scaleY(1)"
                      : "translateY(-4px) scaleY(0.98)",
                    willChange: "max-height, opacity, transform",
                  }}
                >
                  <div ref={pickerContentRef}>
                    <ColorPicker
                      value={values.color || color}
                      onChange={(val) => {
                        setColor(val);
                        setFieldValue("color", val);
                        setFieldTouched("color", true, false);
                      }}
                      width={250}
                      height={200}
                      hideOpacity
                      hideAdvancedSliders
                      hideColorGuide
                      hideInputType
                      hideGradientType
                      hideGradientStop
                      hideGradientControls
                    />
                  </div>
                </div>
              </div>
            </div>
          </Form>
        );
      }}
    </Formik>
  );
};

export default RankForm;
