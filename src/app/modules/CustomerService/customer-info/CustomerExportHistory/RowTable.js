import React, { useCallback, useMemo } from 'react'
import { useIntl } from 'react-intl'
import { AssignmentReturned } from '@material-ui/icons'
import { saveAs } from "file-saver";
import { useToasts } from "react-toast-notifications";
import { useMutation } from '@apollo/client'
import mutate_crmRetryExportCustomer from '../../../../../graphql/mutate_crmRetryExportCustomer'
import { formatNumberToCurrency } from '../../../../../utils';

const RowTable = ({ stores, channels, item, optionsTags, optionsChannelCode }) => {
    const { formatMessage } = useIntl()
    const { addToast } = useToasts();

    const STATUS_CODE = {
        WAITING: 0,
        DONE: 1,
        FAILED: 2,
    }

    const status = {
        [STATUS_CODE.WAITING]: formatMessage({ defaultMessage: "Đang xử lý" }),
        [STATUS_CODE.DONE]: formatMessage({ defaultMessage: "Thành công" }),
        [STATUS_CODE.FAILED]: formatMessage({ defaultMessage: "Thất bại" }),
    }

    const dowloadFile = useCallback(() => {
        saveAs(item?.link_file_export, item?.file_name);
    }, [item])


    const [crmRetryExportCustomer, { loading: retryLoading }] = useMutation(mutate_crmRetryExportCustomer, {
        awaitRefetchQueries: true,
        refetchQueries: ['crmGetJobTrackingExport'],
        variables: { id: item.id },
        onCompleted: (data) => {
            if (!!data?.crmRetryExportCustomer?.success) {
                addToast(data?.crmRetryExportCustomer.message || '', { appearance: "success" });
                return
            }
            addToast(data?.crmRetryExportCustomer.message || formatMessage({ defaultMessage: 'Có lỗi xảy ra' }), { appearance: "error" });
        }
    });

    const viewTags = useMemo(() => {
        const payload = JSON.parse(item?.payload_params);
        const listTag = payload?.search_customer_unified_entity?.list_tag;

        if (!listTag || listTag.length === 0)
            return formatMessage({ defaultMessage: 'Tất cả' });

        const tags = optionsTags?.filter(op =>
            listTag?.some(tag => tag === op?.value)
        );

        return tags?.map(tag => tag?.label)?.join(', ');
    }, [optionsTags, item]);


    return (
        <tr>
            <td>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    {viewTags}
                </div>
            </td>
            <td className='text-center'>{formatNumberToCurrency(item?.total)}</td>
            <td className='text-center'>{status[item?.status]}</td>
            <td className='text-center'>
                {item?.status == STATUS_CODE.DONE ? (
                    <button onClick={(e) => {
                        e.stopPropagation()
                        dowloadFile()
                    }} className="btn btn-primary">
                        <AssignmentReturned /> {formatMessage({ defaultMessage: "Tải file" })}
                    </button>
                ) :
                    item?.status == STATUS_CODE.FAILED ?
                        retryLoading ? <span className="spinner spinner-primary"></span> :
                            <span role="button" className='text-primary' onClick={async () => { await crmRetryExportCustomer() }}>Thử lại</span> : ''}
            </td>
        </tr>
    )
}

export default RowTable