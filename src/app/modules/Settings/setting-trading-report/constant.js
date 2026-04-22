import React from 'react';
import { FormattedMessage } from 'react-intl';

const LARK_COST_OPTIONS = [
    { value: 1, label: <FormattedMessage defaultMessage='Có' /> },
    { value: 0, label: <FormattedMessage defaultMessage='Không' /> },
];

const STORE_STATUS = {
    DISCONNECT: 0,
    CONNECTED: 1,
    LOST_CONNECTED: 2,
};

export { STORE_STATUS, LARK_COST_OPTIONS };
