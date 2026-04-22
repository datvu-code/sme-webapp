import React, { memo, useMemo, useRef, useState } from 'react'
import { useIntl } from 'react-intl'
import { OverlayTrigger, Tooltip } from 'react-bootstrap'
import InfoProduct from '../../../../components/InfoProduct'
import HoverImage from '../../../../components/HoverImage'
import { toAbsoluteUrl } from '../../../../_metronic/_helpers';
import ClampLines from 'react-clamp-lines';
import dayjs from 'dayjs';
import _ from 'lodash'
import { useLocation } from "react-router-dom";
import queryString from "querystring";
import { TooltipWrapper } from '../../Finance/payment-reconciliation/common/TooltipWrapper'
import { Lightbox } from "react-modal-image";
import AuthorizationWrapper from '../../../../components/AuthorizationWrapper'
import { Button } from '@/ui/common'

export const buildRatingAssetUrl = (comment) => {
  if (!comment?.product?.productAssets) return null;
  try {
    let imgOrigin = (comment?.product?.productAssets || []).find(_asset => _asset.type == 4)
    if (!!imgOrigin && !!imgOrigin.template_image_url) {
      return imgOrigin.sme_url || imgOrigin.ref_url
    }
    let _asset = _.minBy(comment?.product?.productAssets?.filter(_asset => _asset.type == 1), 'position')
    if (!!_asset) return _asset.sme_url || _asset.ref_url
    return null
  } catch (error) {
    return null
  }
}

export const RatingCardHeader = memo(({ comment, stores }) => {
  const { formatMessage } = useIntl()
  const [isCopied, setIsCopied] = useState(false)
  const selectStore = useMemo(() => stores?.find((store => store.value == comment?.store_id)), [stores, comment])

  const onCopyToClipBoard = async (text) => {
    await navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => { setIsCopied(false) }, 1500)
  };

  return (
    <div className="tw-flex tw-items-center tw-justify-between tw-p-4">
      <div className="tw-flex tw-items-center tw-gap-4 tw-min-w-0">
        <div className="tw-flex tw-items-center tw-gap-2 tw-min-w-0">
          {!!selectStore?.logo && (
            <img src={selectStore?.logo} style={{ width: 20, height: 20, objectFit: 'contain' }} alt="" />
          )}
          <span className="tw-truncate">{selectStore?.label}</span>
        </div>

        <div className="tw-flex tw-items-center tw-gap-2 tw-min-w-0">
          <span className="tw-truncate">
            {formatMessage({ defaultMessage: 'Người mua' })}: {comment?.buyer_username || '--'}
          </span>
          <OverlayTrigger overlay={<Tooltip title='#1234443241434' style={{ color: 'red' }}><span>{isCopied ? `Copied!` : `Copy to clipboard`}</span></Tooltip>}>
            <span style={{ cursor: 'pointer' }} onClick={() => onCopyToClipBoard(comment?.buyer_username)}><i style={{ fontSize: 12 }} className="far fa-copy"></i></span>
          </OverlayTrigger>
        </div>
      </div>

      <div className="tw-flex tw-items-center tw-gap-2 tw-ml-4 tw-flex-shrink-0">
        <span style={{ cursor: 'pointer' }} onClick={() => window.open(`/orders/${comment?.order_id}`, '_blank')}>
          {`${formatMessage({ defaultMessage: 'Mã đơn hàng' })}: ${comment?.ref_order_id || '--'}`}
        </span>
        <OverlayTrigger overlay={<Tooltip title='#1234443241434' style={{ color: 'red' }}><span>{isCopied ? `Copied!` : `Copy to clipboard`}</span></Tooltip>}>
          <span style={{ cursor: 'pointer' }} onClick={() => onCopyToClipBoard(comment?.ref_order_id)}><i style={{ fontSize: 12 }} className="far fa-copy"></i></span>
        </OverlayTrigger>
      </div>
    </div>
  )
});

export const RatingProductCell = memo(({ comment }) => {
  const assetUrl = useMemo(() => buildRatingAssetUrl(comment), [comment])

  return (
    <div className="tw-flex tw-gap-4 tw-min-w-0">
      <div
        style={{ backgroundColor: '#F7F7FA', width: 90, height: 90, borderRadius: 8, overflow: 'hidden', minWidth: 90, cursor: 'pointer' }}
        onClick={() => window.open(`/product-stores/edit/${comment?.product?.id}`, '_blank')}
      >
        {!!assetUrl && <HoverImage size={{ width: 320, height: 320 }} defaultSize={{ width: 90, height: 90 }} url={assetUrl} />}
      </div>
      <div className="tw-min-w-0 tw-flex-1">
        <InfoProduct short={true} name={comment?.product?.name} sku={comment?.product?.sku} url={`/product-stores/edit/${comment?.product?.id}`} />
        <div className='tw-mt-2'>
          {comment?.productVariant?.name || ''}
        </div>
      </div>
    </div>
  )
});

export const RatingBuyerCell = memo(({ comment }) => {
  const { formatMessage } = useIntl()
  const [isPause, setIsPause] = useState(true)
  const [openLightBoxUrl, setOpenLightBoxUrl] = useState('')
  const vidref = useRef(null);

  const toggleFullScreenMode = () => {
    if (!document.fullscreenElement) {
      setIsPause(false)
      vidref.current.requestFullscreen()
      vidref.current.play()
    } else {
      document.exitFullscreen()
      setIsPause(true)
    }
  }

  return (
    <>
      {openLightBoxUrl ? (<Lightbox medium={openLightBoxUrl} large={openLightBoxUrl} showRotate={true} alt="" onClose={() => setOpenLightBoxUrl('')} />) : null}
      <div>
        <div className='tw-mb-2'>
          {Array(comment?.rating_star || 0).fill(0).map((_star, idx) => (
            <img key={`star-${comment?.id}-${idx}`} src={toAbsoluteUrl("/media/svg/star-fill.svg")} alt='' />
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', maxWidth: '350px' }}>
          <ClampLines
            text={comment?.comment ? comment?.comment?.replaceAll("\n", " ") : ''}
            id={`comment-${comment?.id}`}
            lines={2}
            ellipsis="..."
            moreText={formatMessage({ defaultMessage: "Xem thêm" })}
            lessText={formatMessage({ defaultMessage: "Thu gọn" })}
            className="tw-mb-2"
            innerElement="div"
          />
        </div>

        {!!comment?.review_images?.length && (
          <div className='tw-mb-2' style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
            {comment?.review_images?.map((img, index) => (
              <div key={`img-${comment?.id}-${index}`} className='tw-rounded' onClick={() => setOpenLightBoxUrl(img || '')}>
                <HoverImage styles={{ borderRadius: '4px', border: '1px solid #d9d9d9', cursor: 'pointer' }} size={{ width: 320, height: 320 }} defaultSize={{ width: 60, height: 60 }} url={img || ''} />
              </div>
            ))}
          </div>
        )}

        {!!comment?.review_videos?.length && (
          <div className='tw-mb-2' style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
            {comment?.review_videos?.map((videoUrl, index) => (
              <div key={`video-${comment?.id}-${index}`} onClick={toggleFullScreenMode} style={{ position: 'relative', cursor: 'pointer' }}>
                {isPause && <img src={toAbsoluteUrl("/media/play-circle.svg")} alt='' style={{ zIndex: '66', width: '23px', position: 'absolute', left: '50%', top: '50%', transform: "translate(-50%, -50%)" }} />}
                <video autoplay={false} style={{ borderRadius: '4px', border: '1px solid #d9d9d9', height: '60px', width: '60px' }} ref={vidref}>
                  <source src={videoUrl} type="video/mp4" />
                </video>
              </div>
            ))}
          </div>
        )}

        <span style={{ color: 'gray' }}>
          Lúc: {!!comment?.create_time ? dayjs.unix(comment?.create_time).format("HH:mm DD/MM/YYYY") : '--'}
        </span>
      </div>
    </>
  )
});

export const RatingReplyCell = memo(({ comment }) => {
  const { formatMessage } = useIntl()
  const location = useLocation();
  const params = queryString.parse(location.search.slice(1, 100000));

  const viewReplyComment = useMemo(() => {
    if (comment?.can_reply == 0 && !comment?.replyRating && !Boolean(comment?.replyRating?.is_sync)) {
      return <div className='text-danger text-center d-flex align-items-center' style={{ marginTop: '9%' }}>
        <span>{formatMessage({ defaultMessage: 'Không thể phản hồi đánh giá này' })}</span>
        <TooltipWrapper note={formatMessage({ defaultMessage: "Theo quy định của sàn, bạn không thể phản hồi đánh giá này vì đánh giá không có nội dung" })}>
          <i className="fas fa-info-circle fs-14 ml-2"></i>
        </TooltipWrapper>
      </div>
    }
    if (comment?.can_reply == 0 && !!comment?.replyRating) {
      return <div>
        <div className='mb-2'>
          <div className="d-flex align-items-center">
            {!!comment?.replyRating?.reply_sample_id ? (
              <>
                <span>{formatMessage({ defaultMessage: 'Trả lời bởi: Tự động' })}</span>
                <img className="mx-2" src={toAbsoluteUrl("/media/svg/robot.svg")} alt='' />
              </>
            ) : (
              <span>{formatMessage({ defaultMessage: 'Trả lời bởi' })}: {comment?.replyRating?.user_name || '--'}</span>
            )}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', maxWidth: '350px' }}>
          <ClampLines
            text={comment?.replyRating?.reply || ''}
            id={`reply-${comment?.id}`}
            lines={2}
            ellipsis="..."
            moreText={formatMessage({ defaultMessage: "Xem thêm" })}
            lessText={formatMessage({ defaultMessage: "Thu gọn" })}
            className="mb-2"
            innerElement="div"
          />
        </div>
        <div className="d-flex align-items-center">
          <span style={{ color: 'gray' }}>{formatMessage({ defaultMessage: 'Lúc' })}: {!!comment?.replyRating?.create_time ? dayjs.unix(comment?.replyRating?.create_time).format("HH:mm DD/MM/YYYY") : '--'}</span>
          {!!comment?.replyRating?.is_sync ?
            <img className="mx-2" src={toAbsoluteUrl("/media/svg/tick-fill.svg")} alt='' /> :
            <TooltipWrapper note={formatMessage({ defaultMessage: "Lỗi đồng bộ lên sàn" })}>
              <img className='mx-2' src={toAbsoluteUrl("/media/warningsvg.svg")} alt=""></img>
            </TooltipWrapper>
          }
        </div>
      </div>
    }

    return null
  }, [comment, params, formatMessage])

  return viewReplyComment
});

export const RatingActionCell = memo(({ comment, handleRetryReply, setFeedbackDialog }) => {
  const { formatMessage } = useIntl()
  const location = useLocation();
  const params = queryString.parse(location.search.slice(1, 100000));

  const viewAction = useMemo(() => {
    if (!!comment?.can_reply) {
      // if (!comment?.can_reply) {
      return (
        <AuthorizationWrapper keys={['customer_service_rating_update']}>
          <Button onClick={() => setFeedbackDialog({ isOpen: true, replyComment: comment?.id })}
            variant='secondary'
          >
            {formatMessage({ defaultMessage: 'Trả lời' })}
          </Button>
        </AuthorizationWrapper>
      )
    }

    if (comment?.can_reply == 0 && !!comment?.replyRating && !Boolean(comment?.replyRating?.is_sync)) {
      return (
        <Button onClick={async () => await handleRetryReply([comment?.id], true)}
          variant='secondary'
        >
          {formatMessage({ defaultMessage: 'Thử lại' })}
        </Button>
      )
    }
    return <></>

  }, [comment, params?.status, formatMessage, handleRetryReply, setFeedbackDialog])

  return viewAction
});