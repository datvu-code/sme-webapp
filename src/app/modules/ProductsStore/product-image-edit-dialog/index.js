import React, { useEffect, useMemo, useRef, useState } from "react";
import { Modal } from "react-bootstrap";
import { FormattedMessage, useIntl } from "react-intl";
import Cropper from 'cropperjs';
import 'cropperjs/dist/cropper.css';
import SVG from "react-inlinesvg";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import NumberFormat from 'react-number-format';
import axios from "axios";
import { useSelector } from "react-redux";
import { Checkbox } from "../../../../_metronic/_partials/controls";
import RemoveBackgroundAction, { InfoIcon } from "./RemoveBackgroundAction";
import { CloseIcon } from "../../Order/order-v2/Icon";
import { useMutation, useQuery } from "@apollo/client";
import query_scGetResultRemoveBackground from "../../../../graphql/query_scGetResultRemoveBackground";
import mutate_scRemoveImageBackground from "../../../../graphql/mutate_scRemoveImageBackground";
import query_scGetSmeQuota from "../../../../graphql/query_scGetSmeQuota";
import AuthorizationWrapper from "../../../../components/AuthorizationWrapper";

const CancelToken = axios.CancelToken;

function ProductImageEditDialog({ show, onHide, dataCrop, disableApplyOriginalImage, isOriginImage, isRemovedBackground = false }) {
  const { formatMessage } = useIntl();
  const cropper = useRef()
  const user = useSelector((state) => state.auth.user);
  const [detail, setDetail] = useState({ width: 0, height: 0 })
  const [width, setWidth] = useState(0)
  const [height, setHeight] = useState(0)
  const [loading, setLoading] = useState()
  const [ratio, setRatio] = useState(-1)
  const refCancel = useRef()
  const [hasRemovedBgr, setHasRemovedBrg] = useState(false)
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [applyOriginalImage, setApplyOriginalImage] = useState(false)
  const [error, setError] = useState('')
  const [jobId, setJobId] = useState(null)
  const [currentQuota, setCurrentQuota] = useState(0);
  const [isShowRemoveImage, setIsShowRemoveImage] = useState(false)
  const [hasEraserEdits, setHasEraserEdits] = useState(false);
  const [showConfirmResetEraser, setShowConfirmResetEraser] = useState(false);

  // State cho chức năng xóa bằng eraser
  const [isEraserMode, setIsEraserMode] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentRect, setCurrentRect] = useState(null);
  const eraserCanvasRef = useRef(null);
  const imageAfterRemoveBg = useRef(null);

  const originalImageUrl = useRef(dataCrop?.url || ''); // Lưu ảnh ban đầu nếu ảnh đã được xóa nền

  // Offset để điều chỉnh vị trí xóa chính xác
  const OFFSET_X = 0; // Âm = dịch trái, Dương = dịch phải
  const OFFSET_Y = 0;   // Âm = dịch lên, Dương = dịch xuống

  const { loading: loadingQuota } = useQuery(query_scGetSmeQuota, {
    onCompleted: (data) => {
      setCurrentQuota(data?.scGetSmeQuota?.current_quota || 0)
    },
    fetchPolicy: "no-cache"
  })

  const { data: dataRemovedBackground } = useQuery(query_scGetResultRemoveBackground, {
    variables: {
      ai_job_id: jobId
    },
    pollInterval: !!jobId ? 3000 : 0,
    skip: !jobId
  });

  useEffect(() => {
    if (isRemovedBackground && dataCrop?.url) {
      imageAfterRemoveBg.current = dataCrop.url;
      setIsShowRemoveImage(true);
    }
  }, [isRemovedBackground, dataCrop?.url]);

  useEffect(() => {
    if (!dataRemovedBackground) return;
    const res = dataRemovedBackground?.scGetResultRemoveBackground;
    if (!res?.success) {
      setJobId(null)
      setError(res?.message || formatMessage({ defaultMessage: "Có lỗi xảy ra." }))
    }
    else {
      const result = [...(res?.list_fail || []), ...(res?.list_success || [])]?.[0];
      if (!!result) {
        if (!!result?.image_url) {
          onRemovedBackground(result?.image_url);
          imageAfterRemoveBg.current = result?.image_url;
          setIsShowRemoveImage(true)
          clearEraserCanvas();
          setHasEraserEdits(false);
        }
        else {
          setError(result?.message || formatMessage({ defaultMessage: "Có lỗi xảy ra." }))
        }
        setJobId(null);
      }
    }
  }, [dataRemovedBackground])

  const [removeBackground, { loading: loadingGetJob }] = useMutation(mutate_scRemoveImageBackground);

  const onRemoveBackground = async (alignFrame = false) => {
    const { data: res } = await removeBackground({
      variables: {
        list_product: [{
          image_url: dataCrop?.url,
          product_id: dataCrop?.product_id,
        }],
        align_frame_position: alignFrame
      }
    })
    const __ = res?.scRemoveImageBackground
    if (!__?.success || !!__?.error_code) {
      setError(__?.message || formatMessage({ defaultMessage: "Có lỗi xảy ra" }))
    }
    else {
      setJobId(__?.ai_job_id)
    }
    if (__?.current_quota >= 0) setCurrentQuota(__?.current_quota)
  }

  const loadingRemoveBgr = loadingGetJob || !!jobId

  useEffect(() => {
    if (!show) {
      !!refCancel.current && refCancel.current('unmount')
      return;
    }
    const image = document.getElementById('image_crop');
    if (!image) {
      !!refCancel.current && refCancel.current('unmount')
      return;
    }
    cropper.current = new Cropper(image, {
      aspectRatio: null,
      zoomable: true,
      zoomOnTouch: true,
      zoomOnWheel: true,
      rotatable: true,
      autoCropArea: 1,
      crop(event) {
        setDetail(event.detail)
      },
    });
    setLoading(false)
  }, [show])

  // Setup eraser canvas với debounce resize để tối ưu hiệu suất
  useEffect(() => {
    if (!isEraserMode || !eraserCanvasRef.current || !cropper.current) return;

    const eraserCanvas = eraserCanvasRef.current;
    let animationFrameId = null;
    let currentWidth = 0;
    let currentHeight = 0;
    let isResizing = false;

    const updateCanvasPosition = () => {
      const cropperContainer = document.querySelector('.cropper-container');
      const cropperCanvas = cropperContainer?.querySelector('.cropper-canvas');

      if (!cropperCanvas || !eraserCanvas) return;

      const rect = cropperCanvas.getBoundingClientRect();
      const containerRect = cropperContainer.getBoundingClientRect();

      // Kiểm tra cropper canvas có kích thước hợp lệ không
      if (rect.width <= 0 || rect.height <= 0) {
        animationFrameId = requestAnimationFrame(updateCanvasPosition);
        return;
      }

      // Cập nhật position của eraser canvas - tính toán relative với parent container (div.col-8)
      // Vì cả cropper-container và canvas đều nằm trong div.col-8
      const parentContainer = eraserCanvas.parentElement;
      const parentRect = parentContainer?.getBoundingClientRect();

      if (parentRect) {
        eraserCanvas.style.position = 'absolute';
        eraserCanvas.style.left = (rect.left - parentRect.left) + 'px';
        eraserCanvas.style.top = (rect.top - parentRect.top) + 'px';
        eraserCanvas.style.pointerEvents = 'auto';
      } else {
        // Fallback: sử dụng cách tính cũ
        eraserCanvas.style.position = 'absolute';
        eraserCanvas.style.left = (rect.left - containerRect.left) + 'px';
        eraserCanvas.style.top = (rect.top - containerRect.top) + 'px';
        eraserCanvas.style.pointerEvents = 'auto';
      }

      // Chỉ resize khi thay đổi đáng kể và không đang resize
      const widthDiff = Math.abs(rect.width - currentWidth);
      const heightDiff = Math.abs(rect.height - currentHeight);

      if ((widthDiff > 2 || heightDiff > 2) && !isResizing) {
        isResizing = true;

        const ctx = eraserCanvas.getContext('2d');
        const imageData = ctx?.getImageData(0, 0, eraserCanvas.width, eraserCanvas.height);

        eraserCanvas.width = rect.width;
        eraserCanvas.height = rect.height;
        currentWidth = rect.width;
        currentHeight = rect.height;

        // Khôi phục nội dung nếu thay đổi nhỏ
        if (ctx && imageData && widthDiff < 50 && heightDiff < 50) {
          ctx.putImageData(imageData, 0, 0);
        }

        setTimeout(() => {
          isResizing = false;
        }, 100);
      }

      animationFrameId = requestAnimationFrame(updateCanvasPosition);
    };

    // Đợi một chút để đảm bảo DOM đã ổn định trước khi bắt đầu tính toán
    setTimeout(() => {
      updateCanvasPosition();
    }, 100);

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [isEraserMode]);

  // Disable crop box resize/move khi eraser mode bật
  useEffect(() => {
    if (!cropper.current) return;

    // Đợi một chút để đảm bảo DOM đã update (đặc biệt khi cropper vừa reset)
    const timer = setTimeout(() => {
      const cropperContainer = document.querySelector('.cropper-container');
      if (!cropperContainer) return;

      const cropBox = cropperContainer.querySelector('.cropper-crop-box');
      const viewBox = cropperContainer.querySelector('.cropper-view-box');

      if (isEraserMode) {
        // Disable resize và move của crop box
        if (cropBox) {
          cropBox.style.pointerEvents = 'none';
        }
        if (viewBox) {
          viewBox.style.pointerEvents = 'none';
        }
        // Disable các handles resize
        const handles = cropperContainer.querySelectorAll('.cropper-face, .cropper-line, .cropper-point');
        handles.forEach(handle => {
          handle.style.pointerEvents = 'none';
        });
        // Disable drag mode
        try {
          cropper.current.setDragMode('none');
        } catch (e) {
          console.log('Error setting drag mode:', e);
        }
      } else {
        // Enable lại resize và move của crop box
        if (cropBox) {
          cropBox.style.pointerEvents = '';
        }
        if (viewBox) {
          viewBox.style.pointerEvents = '';
        }
        // Enable lại các handles resize
        const handles = cropperContainer.querySelectorAll('.cropper-face, .cropper-line, .cropper-point');
        handles.forEach(handle => {
          handle.style.pointerEvents = '';
        });
        // Enable lại drag mode (move)
        try {
          cropper.current.setDragMode('crop');
        } catch (e) {
          console.log('Error setting drag mode:', e);
        }
      }
    }, 100);

    return () => {
      clearTimeout(timer);
      // Cleanup chỉ khi unmount (khi component bị unmount)
      // Khi isEraserMode thay đổi, effect mới sẽ được apply, không cần cleanup ở đây
    };
  }, [isEraserMode]);

  useMemo(() => {
    if (!detail) {
      setWidth(0)
      setHeight(0)
    } else {
      setWidth(Math.ceil(detail.width))
      setHeight(Math.ceil(detail.height))
    }
  }, [detail])

  const enableAccept = !!detail && (width >= (dataCrop?.minWidth || 500) && width <= (dataCrop?.maxWidth || 1024) && height >= (dataCrop?.minHeight || 500) && height <= (dataCrop?.maxHeight || 1024))
  const hasRemoveBgrFeat = !!dataCrop?.hasRemoveBgrFeat;

  const onRemovedBackground = (image_url) => {
    cropper.current.replace(image_url)
    cropper.current.reset()
    imageAfterRemoveBg.current = image_url;
    setIsShowRemoveImage(true);
    setHasEraserEdits(false);
  }

  // Các hàm xử lý eraser - TỐI ƯU cho mọi scale/zoom
  const getCanvasCoordinates = (e) => {
    const canvas = eraserCanvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handleMouseDown = (e) => {
    if (!isEraserMode) return;
    const { x, y } = getCanvasCoordinates(e);
    setIsDrawing(true);
    setCurrentRect({ startX: x, startY: y, endX: x, endY: y });
  };

  const handleMouseMove = (e) => {
    if (!isDrawing || !currentRect || !isEraserMode) return;
    const { x, y } = getCanvasCoordinates(e);
    setCurrentRect({ ...currentRect, endX: x, endY: y });
    drawErasePreview({ ...currentRect, endX: x, endY: y });
  };

  const handleMouseUp = () => {
    if (!isDrawing || !currentRect || !isEraserMode) return;
    setIsDrawing(false);
    performErase(currentRect);
    requestAnimationFrame(() => {
      clearEraserCanvas();
      setCurrentRect(null);
    });
  };

  // Vẽ preview vùng sẽ xóa
  const drawErasePreview = (rect) => {
    const canvas = eraserCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !canvas) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const x = Math.min(rect.startX, rect.endX);
    const y = Math.min(rect.startY, rect.endY);
    const width = Math.abs(rect.endX - rect.startX);
    const height = Math.abs(rect.endY - rect.startY);

    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 3]);
    ctx.strokeRect(x, y, width, height);
    ctx.fillStyle = 'rgba(239, 68, 68, 0.2)';
    ctx.fillRect(x, y, width, height);
    ctx.setLineDash([]);
  };

  // Xóa toàn bộ nội dung trên eraser canvas
  const clearEraserCanvas = () => {
    const canvas = eraserCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  // PHƯƠNG ÁN TỐI ƯU NHẤT - Xử lý scale/zoom chính xác khi xóa
  const performErase = (rect) => {
    if (!cropper.current) return;

    const cropperContainer = document.querySelector('.cropper-container');
    const cropperCanvas = cropperContainer?.querySelector('.cropper-canvas img');
    const eraserCanvas = eraserCanvasRef.current;
    if (!cropperCanvas || !eraserCanvas) return;

    const imageData = cropper.current.getImageData();

    // Lấy kích thước thực của cropper canvas image element
    const cropperImgRect = cropperCanvas.getBoundingClientRect();

    // Tính tỷ lệ chính xác từ ảnh hiển thị sang ảnh gốc
    const scaleX = imageData.naturalWidth / cropperImgRect.width;
    const scaleY = imageData.naturalHeight / cropperImgRect.height;

    // Tọa độ từ eraser canvas
    const x = Math.min(rect.startX, rect.endX) + OFFSET_X;
    const y = Math.min(rect.startY, rect.endY) + OFFSET_Y;
    const width = Math.abs(rect.endX - rect.startX);
    const height = Math.abs(rect.endY - rect.startY);

    // Convert sang tọa độ ảnh gốc - đơn giản và chính xác
    const imageX = x * scaleX;
    const imageY = y * scaleY;
    const imageWidth = width * scaleX;
    const imageHeight = height * scaleY;

    // Debug log (có thể bỏ trong production)
    console.log('Erase Debug:', {
      canvasRect: { x, y, width, height },
      cropperImgSize: { w: cropperImgRect.width, h: cropperImgRect.height },
      naturalSize: { w: imageData.naturalWidth, h: imageData.naturalHeight },
      scale: { scaleX: scaleX.toFixed(3), scaleY: scaleY.toFixed(3) },
      imageCoords: { x: imageX.toFixed(1), y: imageY.toFixed(1), w: imageWidth.toFixed(1), h: imageHeight.toFixed(1) }
    });

    // Tạo canvas mới với kích thước ảnh gốc
    const newCanvas = document.createElement('canvas');
    newCanvas.width = imageData.naturalWidth;
    newCanvas.height = imageData.naturalHeight;
    const ctx = newCanvas.getContext('2d');

    // Vẽ ảnh hiện tại lên canvas với kích thước đầy đủ
    ctx.drawImage(cropperCanvas, 0, 0, imageData.naturalWidth, imageData.naturalHeight);

    // Xóa vùng được chọn
    ctx.clearRect(imageX, imageY, imageWidth, imageHeight);

    // Thay thế ảnh
    const newImageUrl = newCanvas.toDataURL('image/png');

    // Ẩn canvas tạm thời để tránh nháy
    eraserCanvas.style.opacity = '0';

    cropper.current.replace(newImageUrl);
    setHasEraserEdits(true);

    // Hiện lại sau khi cropper đã load xong
    setTimeout(() => {
      if (eraserCanvas) {
        eraserCanvas.style.opacity = '1';
      }
    }, 50);
  };

  // Khôi phục về ảnh đã remove background hoặc ảnh ban đầu
  const handleResetToRemoveBg = () => {
    const imageToReset = imageAfterRemoveBg.current ||
      (isRemovedBackground ? dataCrop?.url : originalImageUrl.current);

    if (imageToReset) {
      cropper.current.replace(imageToReset);
      cropper.current.reset();
      clearEraserCanvas();
      setHasEraserEdits(false);

      // Nếu là ảnh đã xóa nền sẵn, set lại state
      if (isRemovedBackground && !imageAfterRemoveBg.current) {
        imageAfterRemoveBg.current = dataCrop?.url;
      }
    }
  };

  // Bật/tắt chế độ eraser
  const handleToggleEraser = () => {
    // Nếu đang bật eraser mode (từ false -> true)
    if (!isEraserMode) {
      // Sử dụng ảnh đã xóa nền (từ AI hoặc từ prop)
      const imageToUse = imageAfterRemoveBg.current ||
        (isRemovedBackground ? dataCrop?.url : null);

      if (imageToUse) {
        // Reset cropper về ảnh sau khi xóa nền
        cropper.current.replace(imageToUse);
        cropper.current.reset();
        clearEraserCanvas();
        setHasEraserEdits(false);

        // Đợi cropper ready
        let attempts = 0;
        const maxAttempts = 40;

        const checkCropperReady = () => {
          attempts++;
          const cropperContainer = document.querySelector('.cropper-container');
          const cropperCanvas = cropperContainer?.querySelector('.cropper-canvas');
          const cropperImg = cropperCanvas?.querySelector('img');

          const hasValidSize = cropperCanvas &&
            cropperCanvas.offsetWidth > 0 &&
            cropperCanvas.offsetHeight > 0 &&
            cropperImg &&
            cropperImg.complete &&
            cropperImg.naturalWidth > 0;

          if (hasValidSize || attempts >= maxAttempts) {
            setTimeout(() => {
              setIsEraserMode(true);
              setCurrentRect(null);
            }, 100);
          } else {
            setTimeout(checkCropperReady, 50);
          }
        };

        setTimeout(checkCropperReady, 150);
      }
    } else {
      // Tắt eraser mode
      setIsEraserMode(!isEraserMode);
      setCurrentRect(null);
      clearEraserCanvas();
    }
  };

  return (
    <Modal
      show={show}
      onHide={() => {
        setRatio(-1);
        if (!hasRemovedBgr) onHide();
        else setConfirmCancel(true);
      }}
      aria-labelledby="example-modal-sizes-title-sm"
      dialogClassName="body-dialog-connect w-1100px"
      centered
      size='xl'
    >
      <Modal.Header>
        <Modal.Title>
          {formatMessage({ defaultMessage: 'Chỉnh sửa ảnh' })}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className="overlay overlay-block cursor-default" style={{ padding: 0 }} >
        <div className='row'>
          <div className='col-8' style={{
            height: '75vh',
            borderRight: '1px solid #c9c9c9',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <img style={{
              display: 'block',
              maxWidth: '100%'
            }} id="image_crop" src={dataCrop?.url || ''} alt="" />
            {/* Canvas cho chức năng eraser */}
            {isEraserMode && (
              <canvas
                ref={eraserCanvasRef}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                title={formatMessage({ defaultMessage: 'Kéo/thả để chọn vùng cần xóa' })}
                style={{
                  position: 'absolute',
                  cursor: 'crosshair',
                  zIndex: 9999,
                  pointerEvents: 'auto',
                  transition: 'opacity 0.05s ease',
                  willChange: 'transform'
                }}
              />
            )}
          </div>
          <div className='col-4 my-4'>
            <p>{formatMessage({ defaultMessage: 'Tỷ lệ cắt' })}</p>
            <div className='row mb-4' >
              <div className='col-12' >
                <button className={`btn  mr-2  ${ratio === -1 ? 'btn-primary active' : 'btn-secondary'}`} style={{ width: 100 }}
                  onClick={e => {
                    setRatio(-1)
                    cropper.current.setAspectRatio(null)
                  }}>
                  {formatMessage({ defaultMessage: 'Cắt tự do' })}
                </button>
                <button className={`btn  mr-2  ${ratio === 1 ? 'btn-primary active' : 'btn-secondary'}`} style={{ width: 100 }}
                  onClick={e => {
                    setRatio(1)
                    cropper.current.setAspectRatio(1 / 1)
                  }}>
                  1:1
                </button>
                <button className={`btn  mr-2  ${ratio === 0.75 ? 'btn-primary active' : 'btn-secondary'}`} style={{ width: 100 }}
                  onClick={e => {
                    setRatio(0.75)
                    cropper.current.setAspectRatio(3 / 4)
                  }}>
                  3:4
                </button>
              </div>
            </div>
            <p>{formatMessage({ defaultMessage: 'Kích thước cắt' })}</p>
            <div className='row mb-4 mr-0' >
              <div className='col-6' >
                <label>{formatMessage({ defaultMessage: 'Chiều rộng' })}</label>
                <NumberFormat
                  className={"form-control"}
                  thousandSeparator={true}
                  max={dataCrop?.maxWidth || 1024}
                  min={0}
                  suffix=' px'
                  isAllowed={({ floatValue }) => !floatValue || floatValue <= (dataCrop?.maxWidth || 1024)}
                  allowNegative={false}
                  value={Math.round(width)}
                  onValueChange={value => {
                    let _w = Math.round(value.floatValue);
                    setWidth(_w)
                  }}
                  onBlur={() => {
                    if (width <= 0) {
                    } else {
                      cropper.current.setData({
                        width: width,
                      })
                    }
                  }}
                />
              </div>
              <div className='col-6' >
                <label>{formatMessage({ defaultMessage: 'Chiều dài' })}</label>
                <NumberFormat
                  className={"form-control"}
                  thousandSeparator={true}
                  max={dataCrop?.maxHeight || 1024}
                  suffix=' px'
                  isAllowed={({ floatValue }) => !floatValue || floatValue <= (dataCrop?.maxHeight || 1024)}
                  allowNegative={false}
                  value={Math.round(height)}
                  onValueChange={value => {
                    let _w = Math.round(value.floatValue);
                    setHeight(_w)
                  }}
                  fixedDecimalScale={1}
                  onBlur={() => {
                    if (height <= 0) {
                    } else {
                      cropper.current.setData({
                        height: height,
                      })
                    }
                  }}
                />
              </div>
            </div>
            <div className='row mb-4' >
              <div className='col-12' >
                <div className="btn-group mr-4" role="group" aria-label="First group">
                  <button type="button" className="btn btn-success btn-icon"
                    onClick={() => {
                      cropper.current.zoom(-0.1)
                    }}>
                    <span className="svg-icon svg-icon-white" >
                      <SVG
                        style={{ width: 24, height: 24 }}
                        src={toAbsoluteUrl(
                          "/media/svg/icons/Design/ZoomMinus.svg"
                        )}></SVG>
                    </span>
                  </button>
                  <button type="button" className="btn btn-info btn-icon"
                    onClick={() => {
                      cropper.current.zoom(0.1)
                    }}>
                    <span className="svg-icon svg-icon-white" >
                      <SVG
                        style={{ width: 24, height: 24 }}
                        src={toAbsoluteUrl(
                          "/media/svg/icons/Design/ZoomPlus.svg"
                        )}></SVG>
                    </span>
                  </button>
                </div>
                <div className="btn-group mr-4" role="group" aria-label="First group">
                  <button type="button" className="btn btn-success btn-icon"
                    onClick={() => {
                      cropper.current.rotate(-15)
                    }}
                    title={formatMessage({ defaultMessage: 'Xoay trái' })}
                  >{RotateLeftIcon}</button>
                  <button type="button" className="btn btn-info btn-icon"
                    onClick={() => {
                      cropper.current.rotate(15)
                    }}
                    title={formatMessage({ defaultMessage: 'Xoay phải' })}
                  >{RotateRightIcon}</button>
                </div>
                {(isShowRemoveImage || isRemovedBackground) && <div className="btn-group mr-4" role="group" aria-label="First group">
                  <button
                    type="button"
                    className={`btn btn-icon ${isEraserMode ? 'btn-primary' : 'btn-success'}`}
                    onClick={handleToggleEraser}
                    title={formatMessage({ defaultMessage: 'Chế độ tẩy/xóa vùng' })}
                  ><i className="fa fa-solid fa-eraser"></i></button>
                  <button
                    type="button"
                    className="btn btn-info btn-icon"
                    disabled={!hasEraserEdits}
                    onClick={() => setShowConfirmResetEraser(true)}
                    title={formatMessage({ defaultMessage: 'Khôi phục ảnh đã xóa nền' })}
                  ><i className="fa fa-undo-alt"></i></button>
                </div>}
              </div>
            </div>
            <AuthorizationWrapper keys={['product_store_remove_background_by_ai']}>
              {!isOriginImage && !!hasRemoveBgrFeat && <div className="btn-group mb-4">
                <Checkbox
                  isSelected={applyOriginalImage}
                  disabled={!!disableApplyOriginalImage}
                  notAllow={!!disableApplyOriginalImage}
                  onChange={(e) => {
                    setApplyOriginalImage(e.target.checked)
                  }}
                />
                {formatMessage({ defaultMessage: "Dùng làm ảnh gốc" })}
              </div>}
            </AuthorizationWrapper>
            {!!applyOriginalImage &&
              <div style={{ border: "1px solid #0088FF", borderRadius: 4, background: "#0088FF19" }} className="p-3 d-flex mb-4">
                <InfoIcon fill="#0088FF" />
                <span className="ml-3">
                  {formatMessage({ defaultMessage: "Ảnh đang chỉnh sửa sẽ được đặt làm ảnh gốc (tạo mới hoặc thay thế nếu đã có). Ảnh ban đầu trước chỉnh sửa vẫn được lưu." })} &nbsp;
                </span>
              </div>}
            <div className='row mb-4' >
              <div className='col-12' >
                <button className={`btn  mr-2  btn-secondary active`}
                  disabled={loading}
                  onClick={async e => {
                    setLoading(true)
                    try {
                      let blob = await fetch(dataCrop?.url)
                        .then(res => res.blob())
                      let formData = new FormData();
                      formData.append('type', 'file')
                      formData.append('size', dataCrop?.maxWidth || 1024)
                      formData.append('file', blob, Date.now() + 'file.' + (blob.type.split('/')[1] || 'png'))
                      let res = await axios.post(process.env.REACT_APP_URL_FILE_UPLOAD.replace('/files/upload', '/files/crop-to-standard'), formData, {
                        isSubUser: user?.is_subuser,
                        cancelToken: new CancelToken(function executor(c) {
                          refCancel.current = c;
                        }),
                      })
                      cropper.current.replace(res.data.data.source)
                      cropper.current.reset()
                      setHasEraserEdits(false);
                    } catch (error) {
                      console.log('error', error)
                    } finally {
                      setLoading(false)
                    }
                  }}
                >{loading ? <span className="spinner "  ></span> : formatMessage({ defaultMessage: "Chuẩn hoá ảnh" })}</button>
              </div>
            </div>
            <AuthorizationWrapper keys={['product_store_remove_background_by_ai']}>
              {hasRemoveBgrFeat && <>
                <div className="row mb-4" style={{ background: "rgb(201, 201, 201)", height: 1 }} />
                <RemoveBackgroundAction
                  setHasRemovedBrg={setHasRemovedBrg}
                  onRemoveBackground={onRemoveBackground}
                  error={error}
                  loading={loadingRemoveBgr}
                  currentQuota={currentQuota}
                  loadingQuota={loadingQuota}
                />
              </>}
            </AuthorizationWrapper>
          </div>
        </div>
      </Modal.Body>
      <Modal.Footer className="form form-group py-2">
        <div className='flex-grow-1' >
        </div>
        <span className='font-size-xs text-info' ><em>
          {formatMessage({ defaultMessage: '* Kích thước: Tối thiểu {min}, tối đa {max}' }, { min: `${dataCrop?.minWidth || 500}x${dataCrop?.minHeight || 500}`, max: `${dataCrop?.maxWidth || 1024}x${dataCrop?.maxHeight || 1024}` })}
        </em></span>
        <button
          type="button"
          onClick={() => {
            setRatio(-1);
            if (!hasRemovedBgr) onHide();
            else setConfirmCancel(true);
          }}
          className="btn btn-light btn-elevate mr-3"
        >
          <FormattedMessage defaultMessage="HUỶ" />
        </button>
        <button
          type="button"
          className="btn btn-primary btn-elevate"
          disabled={!enableAccept || loading || loadingRemoveBgr}
          onClick={async () => {
            setLoading(true)
            cropper.current.getCroppedCanvas().toBlob(async (blob) => {
              !!dataCrop && !!dataCrop.onCrop && dataCrop.onCrop(blob, applyOriginalImage)
              onHide();
              setRatio(-1);
            })
          }}
        >
          <FormattedMessage defaultMessage="XÁC NHẬN" />
        </button>
      </Modal.Footer>
      {confirmCancel && <ConfirmCancel show={confirmCancel} onHide={(_) => { setConfirmCancel(false); if (!!_) onHide() }} />}
      <ConfirmResetEraser
        isRemovedBackground={isRemovedBackground}
        show={showConfirmResetEraser}
        onHide={() => setShowConfirmResetEraser(false)}
        onConfirm={() => {
          handleResetToRemoveBg();
          setShowConfirmResetEraser(false);
        }}
      />
    </Modal>
  );
}

export const ConfirmCancel = ({ show, onHide }) => {
  const { formatMessage } = useIntl();
  return <Modal
    show={show}
    onHide={() => {
      onHide();
    }}
    aria-labelledby="example-modal-sizes-title-sm"
    centered
    size='sm'
    dialogClassName="min-w-450px w-450px"
  >
    <Modal.Header>
      <Modal.Title className="justify-content-between d-flex w-100 align-items-center">
        {formatMessage({ defaultMessage: 'Huỷ lưu ảnh?' })}
        <CloseIcon onClick={() => { onHide() }} />
      </Modal.Title>
    </Modal.Header>
    <Modal.Body className="overlay overlay-block cursor-default">
      {formatMessage({ defaultMessage: "Nếu huỷ, bạn sẽ mất số lượt đã dùng cho thao tác xoá ảnh nền này. Bạn có chắc chắn muốn tiếp tục?" })}
    </Modal.Body>
    <Modal.Footer className={"justify-content-end"}>
      <button
        type="button"
        onClick={() => {
          onHide();
        }}
        className="btn btn-light btn-elevate mr-3"
      >
        <FormattedMessage defaultMessage="Quay lại" />
      </button>
      <button
        type="button"
        className="btn btn-primary btn-elevate"
        onClick={async () => {
          onHide(true)
        }}
      >
        <FormattedMessage defaultMessage="Xác nhận huỷ" />
      </button>
    </Modal.Footer>
  </Modal>
}

const ConfirmResetEraser = ({ show, onHide, onConfirm, isRemovedBackground = false }) => {
  const { formatMessage } = useIntl();
  return (
    <Modal
      show={show}
      onHide={onHide}
      centered
      size='sm'
      dialogClassName="min-w-450px w-450px"
    >
      <Modal.Header>
        <Modal.Title className="justify-content-between d-flex w-100 align-items-center">
          {formatMessage({ defaultMessage: 'Khôi phục ảnh?' })}
          <CloseIcon onClick={onHide} />
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className="overlay overlay-block cursor-default">
        {isRemovedBackground
          ? formatMessage({ defaultMessage: 'Bạn sẽ khôi phục về ảnh ban đầu trước khi chỉnh sửa. Tiếp tục?' })
          : formatMessage({ defaultMessage: 'Bạn sẽ khôi phục lại ảnh trước khi tẩy/xóa. Tiếp tục?' })
        }
      </Modal.Body>
      <Modal.Footer className={"justify-content-end"}>
        <button
          type="button"
          onClick={onHide}
          className="btn btn-light btn-elevate mr-3"
        >
          <FormattedMessage defaultMessage="Quay lại" />
        </button>
        <button
          type="button"
          className="btn btn-primary btn-elevate"
          onClick={() => {
            if (onConfirm) {
              onConfirm();
            }
          }}
        >
          <FormattedMessage defaultMessage="Xác nhận" />
        </button>
      </Modal.Footer>
    </Modal>
  )
}

export default ProductImageEditDialog;

const RotateLeftIcon = <svg width="20" height="21" viewBox="0 0 20 21" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M14.4444 2.10387H13.7889L14.1222 1.79943C14.2258 1.70155 14.308 1.58535 14.3641 1.45746C14.4201 1.32957 14.449 1.1925 14.449 1.05408C14.449 0.915657 14.4201 0.778588 14.3641 0.650701C14.308 0.522814 14.2258 0.406613 14.1222 0.308733C14.0186 0.210853 13.8956 0.13321 13.7603 0.0802371C13.6249 0.0272645 13.4798 0 13.3333 0C13.0374 0 12.7537 0.111055 12.5444 0.308733L10.3222 2.4083C10.2181 2.50589 10.1354 2.622 10.079 2.74993C10.0226 2.87785 9.99356 3.01507 9.99356 3.15365C9.99356 3.29224 10.0226 3.42945 10.079 3.55737C10.1354 3.6853 10.2181 3.80141 10.3222 3.899L12.5444 5.99857C12.6477 6.09696 12.7706 6.17506 12.906 6.22836C13.0414 6.28165 13.1867 6.30909 13.3333 6.30909C13.48 6.30909 13.6252 6.28165 13.7606 6.22836C13.896 6.17506 14.0189 6.09696 14.1222 5.99857C14.2264 5.90098 14.309 5.78487 14.3654 5.65694C14.4218 5.52902 14.4509 5.39181 14.4509 5.25322C14.4509 5.11464 14.4218 4.97742 14.3654 4.8495C14.309 4.72157 14.2264 4.60547 14.1222 4.50787L13.7889 4.20344H14.4444C15.3285 4.20344 16.1763 4.53524 16.8015 5.12586C17.4266 5.71648 17.7778 6.51753 17.7778 7.35279V9.45236C17.7778 9.73078 17.8948 9.9978 18.1032 10.1947C18.3116 10.3915 18.5942 10.5021 18.8889 10.5021C19.1836 10.5021 19.4662 10.3915 19.6746 10.1947C19.8829 9.9978 20 9.73078 20 9.45236V7.35279C20 5.96069 19.4147 4.62561 18.3728 3.64124C17.3309 2.65688 15.9179 2.10387 14.4444 2.10387ZM14.4444 16.8009H13.3333V9.45236C13.3333 9.17394 13.2163 8.90693 13.0079 8.71005C12.7995 8.51318 12.5169 8.40258 12.2222 8.40258H4.44444V7.35279C4.44444 7.07437 4.32738 6.80736 4.11901 6.61048C3.91063 6.41361 3.62802 6.30301 3.33333 6.30301C3.03865 6.30301 2.75603 6.41361 2.54766 6.61048C2.33929 6.80736 2.22222 7.07437 2.22222 7.35279V8.40258H1.11111C0.816426 8.40258 0.533811 8.51318 0.325437 8.71005C0.117063 8.90693 0 9.17394 0 9.45236C0 9.73078 0.117063 9.9978 0.325437 10.1947C0.533811 10.3915 0.816426 10.5021 1.11111 10.5021H2.22222V17.8506C2.22222 18.1291 2.33929 18.3961 2.54766 18.593C2.75603 18.7898 3.03865 18.9004 3.33333 18.9004H11.1111V19.9502C11.1111 20.2286 11.2282 20.4957 11.4365 20.6925C11.6449 20.8894 11.9275 21 12.2222 21C12.5169 21 12.7995 20.8894 13.0079 20.6925C13.2163 20.4957 13.3333 20.2286 13.3333 19.9502V18.9004H14.4444C14.7391 18.9004 15.0217 18.7898 15.2301 18.593C15.4385 18.3961 15.5556 18.1291 15.5556 17.8506C15.5556 17.5722 15.4385 17.3052 15.2301 17.1083C15.0217 16.9115 14.7391 16.8009 14.4444 16.8009ZM11.1111 16.8009H4.44444V10.5021H11.1111V16.8009Z" fill="white" />
</svg>


const RotateRightIcon = <svg width="20" height="21" viewBox="0 0 20 21" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M5.5556 2.10387H6.2111L5.8778 1.79943C5.7742 1.70155 5.692 1.58535 5.6359 1.45746C5.5799 1.32957 5.551 1.1925 5.551 1.05408C5.551 0.915657 5.5799 0.778588 5.6359 0.650701C5.692 0.522814 5.7742 0.406613 5.8778 0.308733C5.9814 0.210853 6.1044 0.13321 6.2397 0.0802371C6.3751 0.0272645 6.5202 0 6.6667 0C6.9626 0 7.2463 0.111055 7.4556 0.308733L9.6778 2.4083C9.7819 2.50589 9.8646 2.622 9.921 2.74993C9.9774 2.87785 10.0064 3.01507 10.0064 3.15365C10.0064 3.29224 9.9774 3.42945 9.921 3.55737C9.8646 3.6853 9.7819 3.80141 9.6778 3.899L7.4556 5.99857C7.3523 6.09696 7.2294 6.17506 7.094 6.22836C6.9586 6.28165 6.8133 6.30909 6.6667 6.30909C6.52 6.30909 6.3748 6.28165 6.2394 6.22836C6.104 6.17506 5.9811 6.09696 5.8778 5.99857C5.7736 5.90098 5.691 5.78487 5.6346 5.65694C5.5782 5.52902 5.5491 5.39181 5.5491 5.25322C5.5491 5.11464 5.5782 4.97742 5.6346 4.8495C5.691 4.72157 5.7736 4.60547 5.8778 4.50787L6.2111 4.20344H5.5556C4.6715 4.20344 3.8237 4.53524 3.1985 5.12586C2.5734 5.71648 2.2222 6.51753 2.2222 7.35279V9.45236C2.2222 9.73078 2.1052 9.9978 1.8968 10.1947C1.6884 10.3915 1.4058 10.5021 1.1111 10.5021C0.816399 10.5021 0.533799 10.3915 0.325399 10.1947C0.117099 9.9978 0 9.73078 0 9.45236V7.35279C0 5.96069 0.585299 4.62561 1.6272 3.64124C2.6691 2.65688 4.0821 2.10387 5.5556 2.10387ZM5.5556 16.8009H6.6667V9.45236C6.6667 9.17394 6.7837 8.90693 6.9921 8.71005C7.2005 8.51318 7.4831 8.40258 7.7778 8.40258H15.5556V7.35279C15.5556 7.07437 15.6726 6.80736 15.881 6.61048C16.0894 6.41361 16.372 6.30301 16.6667 6.30301C16.9614 6.30301 17.244 6.41361 17.4523 6.61048C17.6607 6.80736 17.7778 7.07437 17.7778 7.35279V8.40258H18.8889C19.1836 8.40258 19.4662 8.51318 19.6746 8.71005C19.8829 8.90693 20 9.17394 20 9.45236C20 9.73078 19.8829 9.9978 19.6746 10.1947C19.4662 10.3915 19.1836 10.5021 18.8889 10.5021H17.7778V17.8506C17.7778 18.1291 17.6607 18.3961 17.4523 18.593C17.244 18.7898 16.9614 18.9004 16.6667 18.9004H8.8889V19.9502C8.8889 20.2286 8.7718 20.4957 8.5635 20.6925C8.3551 20.8894 8.0725 21 7.7778 21C7.4831 21 7.2005 20.8894 6.9921 20.6925C6.7837 20.4957 6.6667 20.2286 6.6667 19.9502V18.9004H5.5556C5.2609 18.9004 4.9783 18.7898 4.7699 18.593C4.5615 18.3961 4.4444 18.1291 4.4444 17.8506C4.4444 17.5722 4.5615 17.3052 4.7699 17.1083C4.9783 16.9115 5.2609 16.8009 5.5556 16.8009ZM8.8889 16.8009H15.5556V10.5021H8.8889V16.8009Z" fill="white" />
</svg>

