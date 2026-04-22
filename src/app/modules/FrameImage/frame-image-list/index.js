import React, { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Card, CardBody } from "../../../../_metronic/_partials/controls";
import { Modal } from "react-bootstrap";
import SVG from "react-inlinesvg";
import { toAbsoluteUrl } from '../../../../_metronic/_helpers';
import { useQuery, useMutation } from '@apollo/client';
import { useHistory } from 'react-router';
import { useLocation } from 'react-router-dom';
import query_sme_catalog_photo_frames from '../../../../graphql/query_sme_catalog_photo_frames';
import mutate_remove_frame_image from '../../../../graphql/mutate_remove_frame_image';
import { useToasts } from "react-toast-notifications";
import LoadingDialog from '../LoadingDialog';
import queryString from 'querystring';
import { Helmet } from 'react-helmet-async';
import { useSubheader } from '../../../../_metronic/layout';
import { saveAs } from 'file-saver';
import { useIntl } from 'react-intl';
import InfoProduct from '../../../../components/InfoProduct';
import HoverImage from '../../../../components/HoverImage';
import ModalScheduledFrame from '../dialogs/ModalScheduledFrame';
import mutate_userDeleteProductFrames from '../../../../graphql/mutate_userDeleteProductFrames';
import ModalAddFrames from '../dialogs/ModalAddFrames';
import { TABS_FRAME } from '../FrameImageHelper';
import { omit } from 'lodash';
import AuthorizationWrapper from '../../../../components/AuthorizationWrapper';
import ModalFrames from '../dialogs/ModalFrames';
import client from '../../../../apollo';
import query_scheduledFrameCount from '../../../../graphql/query_scheduledFrameCount';
import Tab from '../../../../ui/common/Tab';
import Alert from '../../../../ui/common/Alert';
import Button from '../../../../ui/common/Button';
import { Input } from '../../../../ui/common/Input';
import { TableBasic, Checkbox, DropdownWrapper } from '../../../../ui/common';
import Pagination from '../../../../ui/common/Pagination';

const queryScheduleCount = async (id) => {
    let { data, error } = await client.query({
        query: query_scheduledFrameCount,
        variables: {
            frame_id: id
        },
        fetchPolicy: 'network-only'
    })
    return data?.scheduledFrameCount || { total_scheduled: 0 };
}
export default memo(({ }) => {
    const history = useHistory();
    const { formatMessage } = useIntl();
    const params = queryString.parse(useLocation().search.slice(1, 100000));
    const { addToast } = useToasts();
    const inputFileRef = useRef(null);
    const [searchKeyword, setSearchKeyword] = useState(params?.q || '');
    const [ids, setIds] = useState([]);
    const [dataFiles, setDataFiles] = useState([]);
    const [showAddFrames, setShowAddFrames] = useState(false);
    const [currentFrameId, setCurrentFrameId] = useState(null);
    const [idFrameImage, setIdFrameImage] = useState(null);
    const [actionType, setActionType] = useState(null);
    const [openModal, setOpenModal] = useState(false);
    const [dataFrame, setDataFrame] = useState(null);
    const suhbeader = useSubheader();
    suhbeader.setTitle();

    useLayoutEffect(() => {
        suhbeader.setBreadcrumbs([
            { title: formatMessage({ defaultMessage: 'Quản lý khung ảnh mẫu' }) },
            { title: formatMessage({ defaultMessage: 'Danh sách khung mẫu' }) },
        ])
    }, []);

    let page = useMemo(() => {
        try {
            let _page = Number(params.page)
            if (!Number.isNaN(_page)) {
                return Math.max(1, _page)
            } else {
                return 1
            }
        } catch (error) {
            return 1
        }
    }, [params.page]);

    let limit = useMemo(() => {
        try {
            let _value = Number(params.limit)
            if (!Number.isNaN(_value)) {
                return Math.max(25, _value)
            } else {
                return 25
            }
        } catch (error) {
            return 25
        }
    }, [params.limit]);

    const { data, loading, error, refetch } = useQuery(query_sme_catalog_photo_frames, {
        variables: {
            limit,
            where: {
                sme_id: { _neq: 0 },
                _or: [{ name: { _iregex: (params?.q || "")?.trim()?.replace(/%/g, '') } }],
                ...(params?.type ? {
                    is_static: { _eq: Number(params?.type) },
                } : {
                    is_static: { _eq: 1 }
                })
            },
            offset: (page - 1) * limit,
        },
        fetchPolicy: 'cache-and-network'
    });

    useEffect(() => {
        const fetchScheduleCounts = async () => {
            if (data?.sme_catalog_photo_frames) {
                const updatedFrames = await Promise.all(
                    data.sme_catalog_photo_frames.map(async (item) => {
                        const count = await queryScheduleCount(item?.id);
                        return {
                            ...item,
                            scheduleCount: count,
                        };
                    })
                );
                setDataFrame(updatedFrames); // Store the updated data in state
            }
        };

        fetchScheduleCounts();
    }, [data]);

    const qParam = params?.q;
    useEffect(() => {
        setSearchKeyword(qParam || '');
    }, [qParam]);

    const [userDeleteProductFrames, { loading: loadingUserDeleteProductFrames }] = useMutation(mutate_userDeleteProductFrames, {
        awaitRefetchQueries: true,
        refetchQueries: ['sme_catalog_photo_frames'],
    });

    const totalRecord = data?.sme_catalog_photo_frames_aggregate?.aggregate?.count || 0;
    let totalPage = Math.ceil(totalRecord / limit);

    const isSelectAll = ids.length > 0 && ids.filter(_id => {
        return dataFrame?.some(item => item?.id === _id?.id);
    })?.length == dataFrame?.filter(frame => frame?.scheduleCount?.total_scheduled == 0)?.length;

    const columns = [
        {
            title: <div className='d-flex align-items-center'>
                <div className="mr-1">
                    <Checkbox
                        size="checkbox-md"
                        title=""
                        isSelected={isSelectAll}
                        onChange={e => {
                            if (isSelectAll) {
                                setIds(ids.filter(x => {
                                    return !dataFrame?.some(frame => frame.id === x.id);
                                }))
                            } else {
                                const tempArray = [...ids];
                                (dataFrame || []).forEach(frame => {
                                    if (frame?.scheduleCount?.total_scheduled > 0) return;
                                    if (frame && !ids.some(item => item.id === frame.id)) {
                                        tempArray.push(frame);
                                    }
                                })
                                setIds(tempArray)
                            }
                        }}
                    />
                </div>
                <span>{formatMessage({ defaultMessage: 'Tên mẫu' })}</span>
            </div>,
            dataIndex: 'name',
            key: 'name',
            width: '45%',
            align: 'left',
            render: (item, record) => {

                return <div className='d-flex align-items-center'>
                    <div className='mr-1'>
                        <Checkbox
                            size="checkbox-md"
                            title=""
                            isSelected={ids.some(_id => _id?.id == record?.id)}
                            onChange={e => {
                                if (record?.scheduleCount?.total_scheduled > 0) return;

                                if (ids.some((_id) => _id.id == record?.id)) {
                                    setIds(prev => prev.filter((_id) => _id.id != record?.id));
                                } else {
                                    setIds(prev => prev.concat([record]));
                                }
                            }}
                        />
                    </div>
                    <div className='d-flex flex-column'>
                        <InfoProduct
                            name={record?.name}
                            isSingle
                            productOrder={true}
                            url={() => {
                                if (record?.scheduleCount?.total_scheduled > 0) return;
                                window.open(`/frame-image/editor/${record?.id}`, "_blank")
                            }}
                        />
                    </div>
                </div>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Ảnh' }),
            dataIndex: 'asset_url',
            key: 'asset_url',
            align: 'left',
            width: '15%',
            render: (item, record) => {
                return <HoverImage
                    styles={{ borderRadius: '4px', border: '1px solid #d9d9d9', cursor: 'pointer', marginRight: 10 }}
                    size={{ width: 320, height: 320 }}
                    defaultSize={{ width: 40, height: 40 }}
                    url={record?.asset_url || ''}
                />
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Lịch thay khung tự động' }),
            dataIndex: 'scheduleCount',
            key: 'scheduleCount',
            align: 'left',
            width: '20%',
            render: (item, record) => {
                return <span
                    className={item?.total_scheduled > 0 ? 'text-primary' : ''}
                    style={item?.total_scheduled > 0 ? { cursor: 'pointer' } : {}}
                    onClick={() => {
                        if (item?.total_scheduled > 0) {
                            setCurrentFrameId(record?.id);
                        }
                    }}
                >
                    {item?.total_scheduled || '--'}
                </span>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Thao tác' }),
            dataIndex: 'id',
            key: 'id',
            align: 'center',
            width: '20%',
            render: (item, record) => {
                const options = [
                    {
                        label: formatMessage({ defaultMessage: 'Tải xuống' }),
                        authKeys: ['frame_image_action'],
                        className: 'mb-1 d-flex',
                        onClick: (e) => {
                            e.preventDefault();
                            saveAs(record?.asset_url, `${record?.name}.png`);
                        },
                    },
                    ...(record?.is_static == 0
                        ? [{
                            label: formatMessage({ defaultMessage: 'Sao chép' }),
                            authKeys: ['frame_image_action'],
                            className: 'mb-1 d-flex',
                            onClick: (e) => {
                                e.preventDefault();
                                history.push({
                                    pathname: '/frame-image/create-editor',
                                    state: { frame: record },
                                });
                            },
                        }]
                        : []),
                    ...(!(record?.scheduleCount?.total_scheduled > 0)
                        ? [{
                            label: formatMessage({ defaultMessage: 'Xoá' }),
                            authKeys: ['frame_image_action'],
                            className: 'mb-1 d-flex',
                            onClick: (e) => {
                                e.preventDefault();
                                setActionType('single');
                                setIdFrameImage(record?.id);
                            },
                        }]
                        : []),
                    ...(record?.is_static == 0 && !(record?.scheduleCount?.total_scheduled > 0)
                        ? [{
                            label: formatMessage({ defaultMessage: 'Chỉnh sửa' }),
                            authKeys: ['frame_image_edit'],
                            className: 'mb-1 d-flex',
                            onClick: (e) => {
                                e.preventDefault();
                                history.push(`/frame-image/editor/${record?.id}`);
                            },
                        }]
                        : []),
                ];
                return (
                    <div className="d-flex justify-content-center align-items-center">
                        <DropdownWrapper
                            toggle={formatMessage({ defaultMessage: 'Chọn' })}
                            drop="down"
                            options={options}
                            style={{ maxWidth: '100%' }}
                            toggleProps={{ style: { maxWidth: '100%' } }}
                        />
                    </div>
                );
            },
        },
    ];

    return (
        <>
            <Helmet
                titleTemplate={`${formatMessage({ defaultMessage: 'Danh sách khung mẫu' })} - UpS`}
                defaultTitle={`${formatMessage({ defaultMessage: 'Danh sách khung mẫu' })} - UpS`}
            >
                <meta name="description" content={`${formatMessage({ defaultMessage: 'Danh sách khung mẫu' })} - UpS`} />
            </Helmet>
            {!!currentFrameId && <ModalScheduledFrame
                currentFrameId={currentFrameId}
                onHide={() => setCurrentFrameId(null)}
            />}
            {showAddFrames && <ModalAddFrames
                dataFiles={dataFiles}
                show={showAddFrames}
                onHide={() => {
                    setDataFiles([]);
                    setShowAddFrames(false)
                }}
            />}

            {openModal && <ModalFrames
                show={openModal}
                onHide={() => setOpenModal(false)}
                onSelect={(frame) => {
                    if (frame?.id) {
                        history.push({
                            pathname: '/frame-image/create-editor',
                            state: {
                                frame: frame
                            }
                        })
                    } else {
                        history.push('/frame-image/create-editor');
                    }
                }}
            />}
            {/* 1. Dòng thông báo - đầu trang */}
            <Alert
                type="info"
                message={formatMessage({ defaultMessage: 'Khung ảnh đang ở trạng thái Đang áp khung thì sẽ không được phép chỉnh sửa và xoá.' })}
                className="mb-4"
            />

            {/* 2. Nút Thêm khung ảnh mẫu hàng loạt / Thêm khung ảnh - căn phải */}
            <div className="mb-4 tw-flex tw-justify-end">
                <input
                    ref={inputFileRef}
                    style={{ display: 'none' }}
                    multiple
                    type="file"
                    accept={".png, .jpg, .jpeg"}
                    onChange={e => {
                        const filesUpload = [...e.target.files];
                        setShowAddFrames(true);
                        setDataFiles(filesUpload?.slice(0, 100));
                    }}
                />
                {(!params?.type || params?.type == 1) ? (
                    <AuthorizationWrapper keys={['frame_image_action']}>
                        <Button
                            variant="primary"
                            leftIcon={
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                                    <path fillRule="evenodd" d="M4.406 1.342A5.53 5.53 0 0 1 8 0c2.69 0 4.923 2 5.166 4.579C14.758 4.804 16 6.137 16 7.773 16 9.569 14.502 11 12.687 11H10a.5.5 0 0 1 0-1h2.688C13.979 10 15 8.988 15 7.773c0-1.216-1.02-2.228-2.313-2.228h-.5v-.5C12.188 2.825 10.328 1 8 1a4.53 4.53 0 0 0-2.941 1.1c-.757.652-1.153 1.438-1.153 2.055v.448l-.445.049C2.064 4.805 1 5.952 1 7.318 1 8.785 2.23 10 3.781 10H6a.5.5 0 0 1 0 1H3.781C1.708 11 0 9.366 0 7.318c0-1.763 1.266-3.223 2.942-3.593.143-.863.698-1.723 1.464-2.383z" />
                                    <path fillRule="evenodd" d="M7.646 4.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1-.708.708L8.5 5.707V14.5a.5.5 0 0 1-1 0V5.707L5.354 7.854a.5.5 0 1 1-.708-.708z" />
                                </svg>
                            }
                            onClick={() => inputFileRef.current?.click()}
                        >
                            {formatMessage({ defaultMessage: 'Thêm khung ảnh mẫu hàng loạt' })}
                        </Button>
                    </AuthorizationWrapper>
                ) : (
                    <AuthorizationWrapper keys={['frame_schedule_create']}>
                        <Button
                            variant="primary"
                            style={{ width: 180 }}
                            onClick={e => {
                                e.preventDefault();
                                setOpenModal(true);
                            }}
                        >
                            {formatMessage({ defaultMessage: 'Thêm khung ảnh' })}
                        </Button>
                    </AuthorizationWrapper>
                )}
            </div>

            {/* 3. Tab nav - dùng Tab common */}
            <div className="mb-4">
                <Tab
                    size="large"
                    tabs={TABS_FRAME.map(tab => ({
                        value: tab.value,
                        label: tab.label,
                        isActive: (t) => t.value == (params?.type ?? 1),
                    }))}
                    onTabClick={(tab) => {
                        setSearchKeyword('');
                        history.push(`/frame-image/list?${queryString.stringify(
                            omit({ ...params, page: 1, type: tab.value }, ['q'])
                        )}`);
                    }}
                />
            </div>

            {/* 4. Card: chỉ hàng tìm kiếm */}
            <Card className="mb-0">
                <CardBody>
                    <div className="tw-max-w-md">
                        <Input
                            value={searchKeyword}
                            onChange={(e) => setSearchKeyword(e.target.value)}
                            placeholder={formatMessage({ defaultMessage: 'Tên khung ảnh mẫu' })}
                            onKeyDown={e => {
                                if (e.keyCode === 13) {
                                    e.preventDefault();
                                    const q = e.target.value;
                                    history.push(`/frame-image/list?${queryString.stringify({
                                        ...params,
                                        q,
                                        page: 1
                                    })}`.replaceAll('%2C', ','))
                                }
                            }}
                            leftIcon={<i className="flaticon2-search-1 icon-md" />}
                        />
                    </div>
                </CardBody>
            </Card>

            {/* 5. Card: action + bảng */}
            <div className="tw-mt-4 tw-bg-white tw-rounded-lg tw-shadow-sm">

                <div className='d-flex justify-content-between align-items-center tw-p-4'>
                    <div className='d-flex align-items-center'>
                        <AuthorizationWrapper keys={['frame_image_action']}>
                            <Button
                                variant="secondary"
                                disabled={ids?.length == 0}
                                onClick={() => setActionType('multiple')}
                                className="tw-min-w-[120px]"
                            >
                                {formatMessage({ defaultMessage: "Xóa hàng loạt" })}
                            </Button>
                        </AuthorizationWrapper>
                        <div className="tw-ml-4 tw-text-sm tw-text-body tw-font-normal">
                            <span className="tw-text-body">{formatMessage({ defaultMessage: "Đã chọn" })} </span>
                            <span className={(ids?.length ?? 0) > 0 ? "tw-text-primary" : "tw-text-body"}>
                                {ids?.length ?? 0}
                            </span>
                        </div>
                    </div>
                </div>

                <TableBasic
                    columns={columns}
                    data={dataFrame ?? []}
                    loading={loading}
                    error={error}
                    refetch={refetch}
                    emptyMessage={
                        <div className='d-flex flex-column align-items-center justify-content-center my-10'>
                            <img src={toAbsoluteUrl("/media/empty.png")} alt="" width={80} />
                            <span className='mt-4'>{formatMessage({ defaultMessage: 'Chưa có danh sách khung ảnh mẫu' })}</span>
                        </div>
                    }
                    headerStickyTop={60}
                    headerRoundRadius={8}
                />
            </div>

            {/* 6. Pagination - ngoài card */}
            <Pagination
                page={page}
                totalPage={totalPage}
                loading={loading}
                limit={limit}
                totalRecord={totalRecord}
                count={dataFrame?.length}
                basePath={`/frame-image/list`}
            />

            <div
                id="kt_scrolltop1"
                className="scrolltop"
                style={{ bottom: 80 }}
                onClick={() => {
                    window.scrollTo({
                        letf: 0,
                        top: document.body.scrollHeight,
                        behavior: 'smooth'
                    });
                }}
            >
                <span className="svg-icon">
                    <SVG src={toAbsoluteUrl("/media/svg/icons/Navigation/Down-2.svg")} title={' '}></SVG>
                </span>{" "}
            </div>

            <LoadingDialog show={loadingUserDeleteProductFrames} />

            <Modal
                show={!!actionType}
                aria-labelledby="example-modal-sizes-title-lg"
                centered
                onHide={() => setActionType(null)}
            >
                <Modal.Body className="overlay overlay-block cursor-default text-center">
                    <div className="mb-6" >
                        {actionType == 'single' ? formatMessage({ defaultMessage: 'Bạn có chắc chắn muốn xoá khung ảnh mẫu này ?' }) : formatMessage({ defaultMessage: 'Hệ thống sẽ thực hiện xoá các khung mẫu đã chọn, bạn có đồng ý tiếp tục?' })}
                    </div>
                    <div>
                        <button
                            className="btn btn-secondary mr-4"
                            style={{ width: 150 }}
                            onClick={() => setActionType(null)}
                        >
                            {actionType == 'single' ? formatMessage({ defaultMessage: 'KHÔNG' }) : formatMessage({ defaultMessage: 'Huỷ' })}
                        </button>
                        <button
                            className="btn btn-primary"
                            style={{ width: 150 }}
                            onClick={async () => {
                                setActionType(null);
                                let { data } = await userDeleteProductFrames({
                                    variables: {
                                        ids: actionType == 'single' ? [idFrameImage] : ids?.map(item => item?.id)
                                    }
                                });

                                if (!!data?.userDeleteProductFrames?.success) {
                                    addToast(formatMessage({ defaultMessage: 'Xoá khung mẫu thành công' }), { appearance: 'success' });
                                } else {
                                    addToast(formatMessage({ defaultMessage: 'Xoá khung mẫu thất bại' }), { appearance: 'error' });
                                }

                                setIds([]);
                                setIdFrameImage(null);
                            }}
                        >
                            {actionType == 'single' ? formatMessage({ defaultMessage: 'CÓ, XOÁ' }) : formatMessage({ defaultMessage: 'Đồng ý' })}
                        </button>
                    </div>
                </Modal.Body>
            </Modal>
        </>
    )
});

export const actionKeys = {
    "frame_image_view": {
        router: '/frame-image/list',
        actions: ["sme_catalog_photo_frames", "sme_catalog_photo_frames_aggregate", "getSummaryScheduledFrame",
            "sc_stores"
        ],
        name: "Danh sách khung ảnh",
        group_code: 'frame_image',
        group_name: 'Quản lý khung ảnh sản phẩm',
        cate_code: 'frame_image__service',
        cate_name: 'Quản lý khung ảnh mẫu',
    },
    "frame_image_action": {
        router: '',
        actions: ["userDeleteProductFrames", "sme_catalog_photo_frames", "insert_sme_catalog_photo_frames", "sme_catalog_photo_frames_aggregate"],
        name: "Các thao tác màn danh sách khung ảnh",
        group_code: 'frame_image',
        group_name: 'Quản lý khung ảnh sản phẩm',
        cate_code: 'frame_image__service',
        cate_name: 'Quản lý khung ảnh mẫu',
    },
};