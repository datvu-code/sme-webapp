import { useMutation, useQuery } from '@apollo/client'
import React, { useState } from 'react'
import query_crmGetConfigUnified from '../../../../../graphql/query_crmGetConfigUnified'
import mutate_crmSaveConfigUnified from '../../../../../graphql/mutate_crmSaveConfigUnified'
import { useIntl } from 'react-intl'
import ConfirmDialog from '../dialogs/ConfirmDialog'
import { useSelector } from 'react-redux'
import { useToasts } from 'react-toast-notifications'
import { SwitchStandalone } from '@/ui/common/Switch'
import Alert from '@/ui/common/Alert'

const TabSetting = () => {
    const [isAuto, setIsAuto] = useState(false)
    const { addToast } = useToasts();
    const { formatMessage } = useIntl()
    const [show, setShow] = useState(false)
    const { loading } = useQuery(query_crmGetConfigUnified, {
        onCompleted: (data) => {
            setIsAuto(!!data?.crmGetConfigUnified?.is_auto)
        }
    })
    const [saveConfigUnified, { loading: loadingSaveConfigUnified }] = useMutation(mutate_crmSaveConfigUnified, { awaitRefetchQueries: true, refetchQueries: ["crmGetConfigUnified"] })
    const user = useSelector(state => state.auth.user)
    return (
        <div>
            <div className="tw-flex tw-items-center tw-gap-3">
                <div>{formatMessage({ defaultMessage: 'Tự động gộp thông tin khách hàng:' })}</div>
                <SwitchStandalone
                    checked={isAuto}
                    size="sm"
                    disabled={loading || loadingSaveConfigUnified}
                    onChange={(checked) => {
                        if (!isHasConfigPermission(user)) {
                            addToast(formatMessage({ defaultMessage: 'Bạn không có quyền thực hiện thao tác này' }), { appearance: 'error' });
                            return;
                        }
                        setShow({ is_auto: checked ? 1 : 0 });
                    }}
                    className="tw-mt-2"
                />
            </div>
            <Alert
                type="info"
                message={formatMessage({ defaultMessage: 'Hệ thống sẽ tự động tìm kiếm và gộp các khách hàng có trùng thông tin về Số điện thoại, Email, CMND/CCCD, Mã số thuế (cá nhân)' })}
                className="tw-mt-4"
            />
            {show && <ConfirmDialog
                show={show}
                onHide={() => setShow(null)}
                onConfirm={() => {
                    saveConfigUnified({
                        variables: show,
                        onCompleted: (data) => {
                            if (data?.crmSaveConfigUnified?.success) {
                                setIsAuto(!!data?.crmSaveConfigUnified?.config?.is_auto)
                            }
                        }
                    })
                    setShow(null)
                }}
                title={"Khi <bật/tắt> cấu hình này, hệ thống sẽ <tự động/không tự động> gộp các khách hàng có cùng thông tin. Bạn có chắc chắn muốn thay đổi không?"}
            />}
        </div>
    )
}

const isHasConfigPermission = (user) => {
    return !user?.is_subuser || ["customer_service_auto_merge_config"]?.some(key => user?.permissions?.includes(key))
};
export default TabSetting