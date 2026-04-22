import { FormattedMessage } from "react-intl";
import React from "react";

export const PAYMENT_TABS = [
    {
        value: 'payment_method',
        label: <FormattedMessage defaultMessage="Phương thức thanh toán" />
    },
    {
        value: 'receiver',
        label: <FormattedMessage defaultMessage="Thông tin thụ hưởng" />
    }
]

export const CONNECT_METHODS = [{
    value: 1,
    label: 'Tài khoản ngân hàng'
}, {
    value: 2,
    label: 'Thẻ ngân hàng'
}]

export const PlusIcon = () => (
    <svg width="11" height="11" viewBox="0 0 11 11" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M0.601562 5.26676H9.9349M5.26823 0.600098V9.93343" stroke="black" stroke-opacity="0.65" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
);

export const UnlinkIcon = () => (
    <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
    >
        <path
            d="M12.5587 8.1667L13.7054 7.0267H13.692C14.3058 6.39073 14.6421 5.53719 14.6271 4.65349C14.6121 3.76978 14.247 2.92815 13.612 2.31337C12.99 1.7135 12.1595 1.3783 11.2954 1.3783C10.4312 1.3783 9.60073 1.7135 8.9787 2.31337L7.83203 3.45337M3.4454 7.83337L2.3054 8.97337C1.69165 9.60935 1.35535 10.4629 1.37035 11.3466C1.38535 12.2303 1.75042 13.0719 2.3854 13.6867C3.00744 14.2866 3.83791 14.6218 4.70207 14.6218C5.56623 14.6218 6.3967 14.2866 7.01874 13.6867L8.15874 12.5467M5.33203 1.33337V3.33337M1.33203 5.33337H3.33203M10.6654 12.6667V14.6667M12.6654 10.6667H14.6654"
            stroke="black"
            stroke-opacity="0.88"
            stroke-width="1.2"
            stroke-linecap="round"
            stroke-linejoin="round"
        />
    </svg>
);