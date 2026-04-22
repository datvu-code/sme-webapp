/*
 * Created by duydatpham@gmail.com on 23/01/2022
 * Copyright (c) 2022 duydatpham@gmail.com
 */
import { useLazyQuery, useQuery } from "@apollo/client";
import React, { memo, useEffect, useState } from "react";
import { useIntl } from 'react-intl';
import { Link } from "react-router-dom";
import query_sme_catalog_photo_frames_2 from "../../../../graphql/query_sme_catalog_photo_frames_2";
import query_sme_catalog_photo_library_category_2 from "../../../../graphql/query_sme_catalog_photo_library_category_2";
import HoverImage from "../../../../components/HoverImage";
import { useSelector } from "react-redux";
import query_sme_catalog_photo_frames_aggregate from "../../../../graphql/query_sme_catalog_photo_frames_aggregate";

const TAB1 = 1;
const TAB2 = 2
export default memo(({ onApply, showFrameImage, onCloseFrameImg }) => {
    const { formatMessage } = useIntl();
    const [isApplyCover, setIsApplyCover] = useState(2);
    const [isApplyBgUrl, setIsApplyBgUrl] = useState(0);
    const [currentFrameUrl, setCurrentFrameUrl] = useState('');
    const [currentFrame, setCurrentFrame] = useState(null);
    const [searchText, setSearchText] = useState('');
    const [currentTab, setCurrentTab] = useState(TAB1)
    const [frameCategories, setFrameCategories] = useState([])
    const DEFAULT_CATEGORY = { label: 'Tất cả', value: 0 }
    const user = useSelector((state) => state?.auth?.user)
    const [preCheck, setPrecheck] = useState(0)
    const [frameCategory, setFrameCategory] = useState(DEFAULT_CATEGORY)
    const TYPE_FRAME_TAB = [
        { title: formatMessage({ defaultMessage: 'Khung ảnh của tôi' }), value: TAB1 },
        { title: formatMessage({ defaultMessage: 'Khung ảnh mẫu' }), value: TAB2 },
    ]
    const optionApplyCover = [
        { title: formatMessage({ defaultMessage: 'Chỉ áp dụng cho ảnh gốc' }), value: 2 },
        { title: formatMessage({ defaultMessage: 'Chỉ áp dụng cho ảnh bìa' }), value: 1 },
        { title: formatMessage({ defaultMessage: 'Áp dụng cho tất cả hình ảnh' }), value: 0 },
    ];

    const optionApplyBgUrl = [
        { title: formatMessage({ defaultMessage: 'Khung đè lên ảnh' }), value: 0 },
        { title: formatMessage({ defaultMessage: 'Ảnh đè lên khung' }), value: 1 },
    ];

    const { data, loading, refetch } = useQuery(query_sme_catalog_photo_frames_2, {
        variables: {
            where: {
                sme_id: { _eq: currentTab == TAB1 ? user?.sme_id : 0 },
                _or: [{ name: { _iregex: searchText.trim().replace(/%/g, '') } }],
                ...(currentTab == TAB2 && !!frameCategory?.value ? { category_id: { _eq: frameCategory?.value } } : {}),
                // ...(currentTab == TAB2 ? { is_static: { _eq: 1 } } : {})
            },
        },
        fetchPolicy: 'cache-and-network',
        skip: !preCheck
    });

    const [getFrameAggregate] = useLazyQuery(query_sme_catalog_photo_frames_aggregate)

    useEffect(() => {
        setIsApplyCover(2);
        setIsApplyBgUrl(0);

        if (showFrameImage) {
            getFrameAggregate({
                variables: {
                    where: {
                        sme_id: { _eq: user?.sme_id },
                    },
                }
            }).then(({ data }) => {
                const count = data?.sme_catalog_photo_frames_aggregate?.aggregate?.count || 0;
                if (!count) setCurrentTab(TAB2);
                else setCurrentTab(TAB1);
                setPrecheck(1)
            })
        }
        return () => {
            setCurrentFrameUrl('');
            setCurrentFrame(null);
        }
    }, [showFrameImage]);

    const [getFrameCategories, { loading: loadingFrameCategories }] = useLazyQuery(query_sme_catalog_photo_library_category_2);

    const onGetFrameCategories = () => {
        if (!frameCategories.length)
            getFrameCategories({
                variables: {
                    where: {
                        type: { _eq: 1 },
                    }
                },
                fetchPolicy: 'no-cache'
            }).then(({ data }) => {
                setFrameCategories([DEFAULT_CATEGORY]
                    .concat((data?.sme_catalog_photo_library_category?.filter(item => !item?.parent_id) || [])
                        ?.filter(item => !item?.parent_id)?.map(item => {
                            return {
                                value: item?.id,
                                label: item?.name
                            }
                        })))
            })
    }

    return (
        <div>
            <div className="frame-img-top mt-4">
                <div className="input-icon">
                    <input
                        type="text"
                        style={{ paddingLeft: 'calc(1.5em + 1.3rem + 8px)', borderRadius: 20 }}
                        className="form-control"
                        placeholder="Nhập tên khung ảnh mẫu"
                        onChange={e => {
                            setSearchText(e.target.value)
                        }}
                    />
                    <span><i className="flaticon2-search-1 icon-md ml-6"></i></span>
                </div>
                <div className='row p-2 d-flex align-items-center'>
                    <div className="col-5">
                        <select
                            className="form-control mr-8"
                            onChange={e => {
                                setCurrentFrameUrl('');
                                setCurrentFrame(null);
                                setIsApplyCover(e.target.value);
                            }}
                            value={isApplyCover}
                        >
                            {optionApplyCover?.map(
                                (_option, index) => <option
                                    key={`option-${index}`}
                                    value={_option.value}
                                >
                                    {_option?.title}
                                </option>
                            )}
                        </select>
                    </div>
                    <div className="col-4">
                        <select
                            className="form-control"
                            onChange={e => {
                                setIsApplyBgUrl(e.target.value);
                            }}
                            value={isApplyBgUrl}
                        >
                            {optionApplyBgUrl?.map(
                                (_option, index) => <option
                                    key={`option-${index}`}
                                    value={_option.value}
                                >
                                    {_option?.title}
                                </option>
                            )}
                        </select>
                    </div>
                </div>
                <ul className="nav nav-tabs" id="myTab" role="tablist" >
                    {TYPE_FRAME_TAB.map((_tab, index) => {
                        const { title, value } = _tab;
                        const isActive = value == currentTab
                        return (
                            <li key={`tab-order-${index}`} className={`nav-item ${isActive ? 'active' : null}`}>
                                <a className={`nav-link font-weight-normal ${isActive ? 'active' : ''}`} style={{ fontSize: '14px' }}
                                    onClick={() => {
                                        setCurrentTab(value);
                                        setCurrentFrameUrl('')
                                        setCurrentFrame(null)
                                        if (value == TAB2) onGetFrameCategories()
                                    }}>
                                    <span className='mr-1'>{title}</span>
                                </a>
                            </li>
                        )
                    })}
                </ul>

                {currentTab == TAB2 && <div className="d-flex flex-wrap py-2 ml-4"
                    style={{
                        background: "#fff",
                        zIndex: 1,
                        gap: 6,
                        marginBottom: "5px",
                    }}>
                    {!loadingFrameCategories && frameCategories?.map(item => {
                        return (<span
                            key={`sub-status-order-${item?.value}`}
                            className="py-2 px-6 d-flex justify-content-between align-items-center"
                            style={{
                                borderRadius: 20,
                                background:
                                    frameCategory?.value === item?.value
                                        ? "#ff6d49"
                                        : "#828282",
                                color: "#fff",
                                cursor: "pointer",
                            }}
                            onClick={() => {
                                setFrameCategory(item)
                            }}>
                            {item?.label}
                        </span>)
                    })}
                </div>}
                <div className="m-4 mb-8 d-flex justify-content-between align-items-center">
                    <div className='d-flex align-items-center'>
                        <span className="mr-2">{formatMessage({ defaultMessage: 'Chọn khung ảnh' })}</span>
                        <i
                            className="fas fa-sync ml-6 mt-1"
                            style={{ cursor: "pointer", fontSize: 14 }}
                            onClick={e => {
                                e.preventDefault();
                                refetch();
                            }}
                        />
                    </div>
                    {currentTab == TAB1 && <Link to={'/frame-image/new'} target="_blank">
                        <span
                            className='text-primary'
                        >
                            +&ensp;{formatMessage({ defaultMessage: 'Thêm mẫu' })}
                        </span>
                    </Link>}
                </div>
                {loading ? <div className='pt-20 text-center' style={{ height: 250 }}>
                    <span className="spinner spinner-primary mb-8"></span>
                </div> : (
                    <>
                        {data?.sme_catalog_photo_frames?.length > 0 ? (
                            <div className="mt-4 d-flex flex-img-frame">
                                {data?.sme_catalog_photo_frames?.map((_frame, _index) => {
                                    return <div
                                        className="d-flex mr-6 mb-6"
                                        key={`sdfsf$-${_index}`}
                                        style={{ flexDirection: 'column', maxWidth: 80 }}
                                    >
                                        <HoverImage
                                            styles={{
                                                width: 80, height: 80,
                                                border: currentFrame?.id == _frame?.id ? '2px solid #ff5629' : 'unset',
                                                borderRadius: 4,
                                                cursor: "pointer"
                                            }}
                                            size={{ width: 320, height: 320 }}
                                            defaultSize={{ width: 80, height: 80 }}
                                            url={_frame.asset_url}
                                            key={`_index--${_index}`}
                                            handleOnclick={e => {
                                                e.preventDefault()
                                                setCurrentFrameUrl(_frame.asset_url);
                                                setCurrentFrame(_frame);
                                                return;
                                            }}
                                        />
                                        <p className="frame-image-name">{_frame.name || ''}</p>
                                    </div>
                                })}
                            </div>
                        ) : (
                            <div
                                className='text-center pt-16'
                                style={{ height: 250 }}
                            >
                                {formatMessage({ defaultMessage: 'Chưa có khung ảnh mẫu nào' })}
                            </div>
                        )}
                    </>
                )}
            </div>
            <div className='my-8 text-center'>
                <div className="form-group mb-0">
                    <button
                        className="btn btn-light btn-elevate mr-3"
                        style={{ width: 200 }}
                        onClick={onCloseFrameImg}
                    >
                        <span className="font-weight-boldest">{formatMessage({ defaultMessage: 'ĐÓNG' })}</span>
                    </button>
                    <button
                        className={`btn btn-primary font-weight-bold`}
                        style={{ width: 200 }}
                        disabled={currentFrameUrl == ''}
                        onClick={e => {
                            e.preventDefault();
                            !!onApply && onApply(currentFrameUrl, isApplyCover, isApplyBgUrl, currentFrame)
                        }}
                    >
                        <span className="font-weight-boldest">{formatMessage({ defaultMessage: 'ÁP DỤNG' })}</span>
                    </button>
                </div>
            </div>
        </div>
    )
})