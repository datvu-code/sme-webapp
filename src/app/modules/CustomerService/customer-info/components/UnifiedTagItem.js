import { useMutation } from '@apollo/client';
import React, { useCallback, useState } from 'react'
import mutate_crmSaveCustomerTagsUnified from '../../../../../graphql/mutate_crmSaveCustomerTagsUnified';
import { useToasts } from 'react-toast-notifications';
import { useIntl } from 'react-intl';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import UnifiedTagDialog from '../dialogs/UnifiedTagDialog';

const UnifiedTagItem = ({ tags, optionsTags, unifiedId, viewOnly = false }) => {
    const { addToast } = useToasts();
    const { formatMessage } = useIntl();
    const [isExpand, setIsExpand] = useState(false);
    const [currentIdCustomer, setCurrentIdCustomer] = useState(null);

    const [crmSaveCustomerTags, { loading: loadingCrmSaveCustomerTags }] = useMutation(mutate_crmSaveCustomerTagsUnified, {
        awaitRefetchQueries: true,
        refetchQueries: ['crmGetCustomersUnified', 'crmFindCustomerUnified']
    });
    const onDeleteTag = useCallback(async (id, unifiedId, crmTags) => {
        try {
            const { data } = await crmSaveCustomerTags({
                variables: {
                    action_type: 0,
                    list_customer_unified_id: [Number(unifiedId)],
                    tags: crmTags?.filter(tag => tag?.id != id)?.map(tag => ({
                        id: tag?.id,
                        title: tag?.title
                    })),
                }
            });

            if (!!data?.crmSaveCustomerTagsUnified?.success) {
                addToast(formatMessage({ defaultMessage: 'Xóa tag khách hàng thành công' }), { appearance: "success" });
            } else {
                addToast(data?.crmSaveCustomerTagsUnified?.message || formatMessage({ defaultMessage: 'Xóa tag khách hàng thất bại' }), { appearance: "error" });
            }
        } catch (error) {
            addToast(formatMessage({ defaultMessage: 'Đã có lỗi xảy ra, xin vui lòng thử lại' }), { appearance: "error" });
        }
    }, []);

    return (<>
        {tags?.length > 0 ?
            <div className='d-flex align-items-center flex-wrap' style={{ gap: 10, justifyContent: "flex-start" }}>
                {tags?.slice(0, isExpand ? tags?.length : 2)?.map((tag, index) => (
                    <div className='upbase-tag' key={`upbase-tag-customer-${index}`}>
                        <span className='mr-2' title={tag?.title}>
                            {tag?.title?.length > 12 ? `${tag?.title?.slice(0, 12)}...` : tag?.title}
                        </span>
                        {loadingCrmSaveCustomerTags ?
                            <div className="circle-progress ml-1 h-10px">
                                <div className="rotate-ifinite w-10px h-10px" style={{ borderLeftColor: "#fff", borderRightColor: "#fff", borderBottomColor: "#fff", borderWidth: "1px" }} />
                            </div>
                            :
                            (!!viewOnly ? <></> : <span role='button' onClick={() => {
                                onDeleteTag(tag?.id, unifiedId, tags);
                            }}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-x" viewBox="0 0 16 16">
                                    <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708" />
                                </svg>
                            </span>)
                        }
                    </div>))}
                <div className='d-flex justify-content-center align-items-center'>
                    {!viewOnly && <OverlayTrigger overlay={
                        <Tooltip>
                            {formatMessage({ defaultMessage: 'Thêm tag' })}
                        </Tooltip>
                    }
                    >
                        <span role='button'
                            onClick={() => {
                                setCurrentIdCustomer(unifiedId);
                            }}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" color='#ff5629' width="16" height="16" fill="currentColor" class="bi bi-plus-square-fill" viewBox="0 0 16 16">
                                <path d="M2 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2zm6.5 4.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3a.5.5 0 0 1 1 0" />
                            </svg>
                        </span>
                    </OverlayTrigger>}
                    {tags?.length > 2 && (
                        <span
                            role="button"
                            className='text-primary ml-2'
                            onClick={() => {
                                setIsExpand(prev => !prev);
                            }}
                        >
                            {isExpand ? formatMessage({ defaultMessage: 'Thu gọn' }) : formatMessage({ defaultMessage: 'Xem thêm' })}
                        </span>
                    )}
                </div>
            </div> :
            <div className='d-flex'>
                {!viewOnly && <OverlayTrigger
                    overlay={
                        <Tooltip>
                            {formatMessage({ defaultMessage: 'Thêm tag' })}
                        </Tooltip>
                    }
                >
                    <span
                        role='button'
                        onClick={() => {
                            setCurrentIdCustomer(unifiedId);
                        }}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" color='#ff5629' width="16" height="16" fill="currentColor" class="bi bi-plus-square-fill" viewBox="0 0 16 16">
                            <path d="M2 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2zm6.5 4.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3a.5.5 0 0 1 1 0" />
                        </svg>
                    </span>
                </OverlayTrigger>}
            </div>
        }
        {!!currentIdCustomer && <UnifiedTagDialog
            show={!!currentIdCustomer}
            onHide={() => {
                setCurrentIdCustomer(null);
            }}
            dataTags={tags}
            list_customer_unified_id={[Number(currentIdCustomer)]}
            optionsTags={optionsTags}
        />}
    </>
    )
}

export default UnifiedTagItem