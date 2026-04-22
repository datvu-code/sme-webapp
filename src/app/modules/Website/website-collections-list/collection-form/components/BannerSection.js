import React, { useRef } from "react";
import { useIntl } from "react-intl";
import { useToasts } from "react-toast-notifications";
import axios from "axios";
import { Card, CardBody } from "../../../../../../_metronic/_partials/controls";
import { Overlay, Popover } from "react-bootstrap";
import { loadSizeImage, validateImageFile } from "../../../../../../utils";
import { useSelector } from "react-redux";
import styles from "../styles/CollectionFormPage.module.css";

const axiosCancelToken = axios.CancelToken;

const ALLOWED_EXTENSIONS_IMG = ["image/png", "image/jpg", "image/jpeg"];
const BANNER_VALIDATE_CONFIG = {
  minWidth: 500,
  minHeight: 500,
  maxWidth: 10000,
  maxHeight: 10000,
  maxSize: 10,
};

const generateId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

const BannerSection = ({ value = {}, onChange }) => {
  const { formatMessage } = useIntl();
  const { addToast } = useToasts();
  const user = useSelector((state) => state.auth.user);
  const fileInputRef = useRef(null);
  const refCancel = useRef({});

  const bannerImages = value.bannerImages || [];
  const featuredImageId = value.featuredImageId;

  const featuredImage = bannerImages.find((img) => img.id === featuredImageId) || bannerImages[0];
  const [uploading, setUploading] = React.useState(false);
  const [menuOpenImgId, setMenuOpenImgId] = React.useState(null);
  const menuAnchorRef = React.useRef(null);

  React.useEffect(() => {
    return () => {
      Object.values(refCancel.current).forEach((c) => !!c && c("unmount"));
    };
  }, []);

  const uploadFile = React.useCallback(
    async (file) => {
      const oid = generateId();
      try {
        const formData = new FormData();
        formData.append("type", "file");
        formData.append("file", file, file.name || "file.jpg");
        const res = await axios.post(
          process.env.REACT_APP_URL_FILE_UPLOAD,
          formData,
          {
            isSubUser: user?.is_subuser,
            cancelToken: new axiosCancelToken((c) => {
              refCancel.current[oid] = c;
            }),
          }
        );
        if (res.data?.success && res.data?.data) {
          const data = res.data.data;
          return { id: data.id || generateId(), url: data.source || data.preview || data.url || "" };
        }
        addToast(formatMessage({ defaultMessage: "Gặp lỗi trong quá trình tải lên" }), {
          appearance: "error",
        });
      } catch (err) {
        addToast(formatMessage({ defaultMessage: "Gặp lỗi trong quá trình tải lên." }), {
          appearance: "error",
        });
      }
      return null;
    },
    [addToast, formatMessage, user?.is_subuser]
  );

  const clearFileInput = React.useCallback(() => {
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, []);

  const handleFileChange = React.useCallback(
    async (e) => {
      const files = e?.target?.files;
      if (!files?.length) return;
      const file = Array.from(files).find((f) => ALLOWED_EXTENSIONS_IMG.includes(f?.type));
      if (!file) {
        addToast(formatMessage({ defaultMessage: "File tải lên không đúng định dạng" }), {
          appearance: "error",
        });
        clearFileInput();
        return;
      }

      const resSize = await loadSizeImage(file);
      const sizeMB = file.size / (1024 * 1024);
      if (sizeMB > BANNER_VALIDATE_CONFIG.maxSize) {
        addToast(
          formatMessage(
            {
              defaultMessage: "Dung lượng tối đa: {max}Mb.",
            },
            { max: BANNER_VALIDATE_CONFIG.maxSize }
          ),
          { appearance: "error" }
        );
        clearFileInput();
        return;
      }
      const validateErr = validateImageFile({
        ...resSize,
        size: file.size,
        config: BANNER_VALIDATE_CONFIG,
        channel: "mock",
      });
      if (validateErr) {
        addToast(validateErr, { appearance: "error" });
        clearFileInput();
        return;
      }

      setUploading(true);
      let uploaded = null;
      try {
        uploaded = await uploadFile(file);
      } finally {
        setUploading(false);
        clearFileInput();
      }

      if (uploaded) {
        const nextImages = [...bannerImages, uploaded];
        const nextFeatured =
          bannerImages.length === 0 ? uploaded.id : featuredImageId || uploaded.id;
        onChange({
          bannerImages: nextImages,
          featuredImageId: nextFeatured,
        });
      }
    },
    [
      bannerImages,
      featuredImageId,
      onChange,
      uploadFile,
      addToast,
      formatMessage,
      clearFileInput,
    ]
  );

  const handleRemoveFeatured = React.useCallback(() => {
    if (!featuredImage?.id) return;
    const nextImages = bannerImages.filter((img) => img.id !== featuredImage.id);
    const nextFeatured =
      nextImages.length > 0
        ? nextImages[0].id
        : undefined;
    onChange({
      bannerImages: nextImages,
      featuredImageId: nextFeatured,
    });
  }, [bannerImages, featuredImage, onChange]);

  const handleRemoveImage = React.useCallback(
    (id) => {
      const nextImages = bannerImages.filter((img) => img.id !== id);
      const wasFeatured = featuredImageId === id;
      const nextFeatured = wasFeatured
        ? nextImages.length > 0
          ? nextImages[0].id
          : undefined
        : featuredImageId;
      onChange({
        bannerImages: nextImages,
        featuredImageId: nextFeatured,
      });
    },
    [bannerImages, featuredImageId, onChange]
  );

  const handleSetAsDefault = React.useCallback(
    (id) => {
      onChange({
        bannerImages,
        featuredImageId: id,
      });
    },
    [bannerImages, onChange]
  );

  const handleClickUpload = () => {
    if (uploading) return;
    if (fileInputRef.current) fileInputRef.current.click();
  };

  return (
    <Card>
      <CardBody>
        <p className={styles.cardTitle}>
          {formatMessage({ defaultMessage: "Ảnh Banner" })}
        </p>

        <input
          ref={fileInputRef}
          type="file"
          accept={ALLOWED_EXTENSIONS_IMG.join(", ")}
          style={{ display: "none" }}
          onChange={handleFileChange}
        />

        {bannerImages.length === 0 && !uploading && (
          <div
            onClick={handleClickUpload}
            style={{
              border: "1px dashed #E4E6EF",
              borderRadius: 8,
              padding: "24px 16px",
              textAlign: "center",
              cursor: "pointer",
              backgroundColor: "#FAFBFC",
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: "50%",
                border: "1px solid #E4E6EF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 12px",
                color: "#5E6278",
              }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 3v12" />
                <path d="m17 8-5-5-5 5" />
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              </svg>
            </div>
            <div style={{ fontSize: 14, fontWeight: 500, color: "#181C32" }}>
              {formatMessage({ defaultMessage: "Upload hình ảnh" })}
            </div>
            <div
              style={{
                marginTop: 8,
                fontSize: 13,
                fontStyle: "italic",
                color: "#2563EB",
                lineHeight: 1.5,
                textAlign: "center",
              }}
            >
              <div>
                {formatMessage({
                  defaultMessage: "Định dạng hỗ trợ: JPG, JPEG, PNG.",
                })}
              </div>
              <div>
                {formatMessage({
                  defaultMessage: "Kích thước: Tối thiểu 500x500.",
                })}
              </div>
              <div>
                {formatMessage({
                  defaultMessage: "Dung lượng tối đa: 10Mb.",
                })}
              </div>
              <div>
                {formatMessage({
                  defaultMessage: "Đề xuất tỉ lệ 16:9",
                })}
              </div>
            </div>
          </div>
        )}

        {(bannerImages.length > 0 || uploading) && (
          <>
            {/* Main preview */}
            <div
              style={{
                position: "relative",
                width: "100%",
                maxHeight: 200,
                borderRadius: 8,
                overflow: "hidden",
                backgroundColor: "#F5F5F5",
                marginBottom: 12,
              }}
            >
              {uploading && bannerImages.length === 0 ? (
                <div
                  style={{
                    height: 160,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <span className="spinner spinner-primary spinner-center" />
                </div>
              ) : featuredImage?.url ? (
                <>
                  <img
                    src={featuredImage.url}
                    alt="Banner"
                    style={{
                      width: "100%",
                      height: "auto",
                      maxHeight: 200,
                      objectFit: "contain",
                      display: "block",
                    }}
                  />
                  <span
                    style={{
                      position: "absolute",
                      bottom: 8,
                      left: 8,
                      fontSize: 12,
                      color: "#fff",
                      backgroundColor: "rgba(0,0,0,0.5)",
                      padding: "2px 8px",
                      borderRadius: 4,
                    }}
                  >
                    {formatMessage({ defaultMessage: "Ảnh banner" })}
                  </span>
                  <button
                    type="button"
                    onClick={handleRemoveFeatured}
                    style={{
                      position: "absolute",
                      top: 8,
                      right: 8,
                      width: 28,
                      height: 28,
                      borderRadius: "50%",
                      border: "none",
                      backgroundColor: "rgba(0,0,0,0.5)",
                      color: "#fff",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 16,
                      lineHeight: 1,
                    }}
                    aria-label="Remove"
                  >
                    ×
                  </button>
                </>
              ) : null}
            </div>

            {/* Thumbnail list */}
            {bannerImages.length > 0 && (
              <div
                style={{
                  display: "flex",
                  gap: 8,
                  overflowX: "auto",
                  paddingBottom: 4,
                  minHeight: 70,
                }}
              >
                {bannerImages.map((img) => {
                  const isFeatured = img.id === featuredImageId;
                  const isMenuOpen = menuOpenImgId === img.id;
                  return (
                    <React.Fragment key={img.id}>
                      <div
                        ref={isMenuOpen ? menuAnchorRef : null}
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          e.stopPropagation();
                          menuAnchorRef.current = e.currentTarget;
                          setMenuOpenImgId(isMenuOpen ? null : img.id);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            menuAnchorRef.current = e.currentTarget;
                            setMenuOpenImgId(isMenuOpen ? null : img.id);
                          }
                        }}
                        style={{
                          width: 64,
                          height: 64,
                          borderRadius: 8,
                          overflow: "hidden",
                          border: isFeatured
                            ? "2px solid #ff5629"
                            : "2px solid transparent",
                          cursor: "pointer",
                          backgroundColor: "#eee",
                          flexShrink: 0,
                        }}
                      >
                        <img
                          src={img.url}
                          alt=""
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />
                      </div>
                      <Overlay
                        show={isMenuOpen}
                        target={menuAnchorRef}
                        placement="bottom"
                        rootClose
                        onHide={() => setMenuOpenImgId(null)}
                      >
                        <Popover id={`banner-thumb-menu-${img.id}`}>
                          <Popover.Content className="p-0">
                            <button
                              type="button"
                              className="dropdown-item"
                              style={{ display: "block", width: "100%", textAlign: "left", border: "none", background: "none", padding: "8px 16px", fontSize: 14 }}
                              disabled={isFeatured}
                              onClick={() => {
                                handleSetAsDefault(img.id);
                                setMenuOpenImgId(null);
                              }}
                            >
                              {formatMessage({ defaultMessage: "Đặt làm mặc định" })}
                            </button>
                            <button
                              type="button"
                              className="dropdown-item text-danger"
                              style={{ display: "block", width: "100%", textAlign: "left", border: "none", background: "none", padding: "8px 16px", fontSize: 14 }}
                              onClick={() => {
                                handleRemoveImage(img.id);
                                setMenuOpenImgId(null);
                              }}
                            >
                              {formatMessage({ defaultMessage: "Xóa" })}
                            </button>
                          </Popover.Content>
                        </Popover>
                      </Overlay>
                    </React.Fragment>
                  );
                })}
                {!uploading && (
                  <div
                    onClick={handleClickUpload}
                    style={{
                      width: 64,
                      height: 64,
                      borderRadius: 8,
                      border: "1px dashed #E4E6EF",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                      backgroundColor: "#FAFBFC",
                      flexShrink: 0,
                    }}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#5E6278"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 3v12" />
                      <path d="m17 8-5-5-5 5" />
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    </svg>
                  </div>
                )}
                {uploading && bannerImages.length > 0 && (
                  <div
                    style={{
                      width: 64,
                      height: 64,
                      borderRadius: 8,
                      border: "1px dashed #E4E6EF",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: "#FAFBFC",
                      flexShrink: 0,
                    }}
                  >
                    <span className="spinner spinner-sm spinner-primary spinner-center" />
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </CardBody>
    </Card>
  );
};

export default BannerSection;
