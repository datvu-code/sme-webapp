/*
 * Created by duydatpham@gmail.com on 09/06/2021
 * Copyright (c) 2021 duydatpham@gmail.com
 */
import React from 'react';
import { OverlayTrigger, Tooltip } from "react-bootstrap";

const VideoView = ({
    data, allowRemove = true, onRemove
}) => {
    const uploading = !!data?.uploading
    const source = data?.source || ''
    const error = !!data?.error

    return (
        <div className="image-input image-input-video my-4 mr-4" id="kt_image_4" style={{
            width: 80, height: 80,
            cursor: 'pointer',
            backgroundColor: '#F7F7FA',
            border: !!error ? '1px solid #f14336' : '1px dashed #D9D9D9'
        }}
            onClick={(e) => { console.log(e.currentTarget, e.target); }}
        >
            {!!source && <video controls className="image-input" style={{ width: '100%', height: '100%' }} >
                <source src={source} type="video/mp4" />
            </video>}
            {((!source && !error) || uploading) && allowRemove && <div className='image-input' style={{
                position: 'absolute',
                top: 0, left: 0, right: 0, bottom: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.6)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }} >
                <span className="mr-6 spinner spinner-white"></span>
            </div>}
            {allowRemove && <span className="btn btn-xs btn-icon btn-circle btn-white btn-hover-text-primary btn-shadow image-input-video-cancel"
                data-action="change" data-toggle="tooltip" title="Remove avatar"
                onClick={e => {
                    e.preventDefault();
                    e.stopPropagation();
                    !!onRemove && onRemove()
                }}
            >
                <i className="ki ki-bold-close icon-xs text-muted"></i>
            </span>}
        </div>
    )
    // if (!error || uploading) {
    //     return view
    // }

    // return (
    //     <OverlayTrigger
    //         placement='bottom'
    //         show={true}
    //         overlay={
    //             <Tooltip>
    //                 {error || ''}
    //             </Tooltip>
    //         }
    //     >
    //         {view}
    //     </OverlayTrigger>
    // )
}

export default VideoView