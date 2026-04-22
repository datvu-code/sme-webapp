/*
 * Created by duydatpham@gmail.com on 09/06/2021
 * Copyright (c) 2021 duydatpham@gmail.com
 */
import React, { memo } from 'react';
import { OverlayTrigger, Tooltip } from "react-bootstrap";

export default memo(({
    allowDelete = true,
    allowEdit = true,
    allowRemove,
    data,
    disabled,
    isMedium = false,
    isSingle = false,
    isSmall,
    isValidate,
    onOpenCrop,
    onRemove,
}) => {
    const uploading = !!data?.uploading
    const source = data?.source || ''
    const error = data?.invalidReason

    const view = (
        <div className="image-input my-4 mr-4 overlay" id="kt_image_4" style={{
            width: isSmall ? 60 : (isMedium ? 80 : 122),
            height: isSmall ? 60 : (isMedium ? 80 : 122),
            cursor: 'pointer',
            backgroundColor: '#F7F7FA',
            border: (!!error || !!isValidate) ? '1px solid #f14336' : '1px dashed #D9D9D9'
        }}>
            {!!source && <div className="image-input-wrapper" style={{
                backgroundImage: `url("${source}")`,
                ...(isSmall ? { width: 56, height: 56 } : (isMedium ? { width: 80, height: 80 } : {}))
            }}></div>}

            {((!source && !isSingle) || uploading) && allowRemove && <div className='image-input' style={{
                position: 'absolute',
                top: 0, left: 0, right: 0, bottom: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.6)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }} >
                <span className="mr-6 spinner spinner-white"></span>
            </div>}
            {!disabled && !!allowRemove && (!!source) && !uploading && <div className="overlay-layer align-items-end justify-content-center">
                <div className="d-flex flex-grow-1 flex-center bg-white-o-5 py-5">
                    {allowEdit && !!onOpenCrop && <a href="#" className="btn btn-xs btn-icon btn-circle btn-white btn-hover-text-primary btn-shadow mr-2"
                        onClick={e => {
                            e.preventDefault();
                            e.stopPropagation();
                            !!onOpenCrop && onOpenCrop()
                        }}
                    >
                        <i className="fa fa-pen icon-sm text-muted"></i>
                    </a>
                    }
                    {allowDelete && (
                        <a href="#" className="btn btn-xs btn-icon btn-circle btn-white btn-hover-text-primary btn-shadow"
                            onClick={e => {
                                e.preventDefault();
                                e.stopPropagation();
                                !!onRemove && onRemove()
                            }}>
                            <i className="ki ki-bold-close icon-xs text-muted"></i>
                        </a>
                    )}
                </div>
            </div>}
        </div >
    )

    if (!error || uploading) {
        return view
    }

    return (
        <OverlayTrigger
            placement='bottom'
            show={true}
            overlay={
                <Tooltip>
                    {error}
                </Tooltip>
            }
        >
            {view}
        </OverlayTrigger>
    )
})