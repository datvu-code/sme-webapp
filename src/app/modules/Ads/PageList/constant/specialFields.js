import React from 'react';
import dayjs from 'dayjs';
import { SCHEDULE_START_END } from './constant';
import { FormattedMessage } from 'react-intl';

export const SPECIAL_FIELDS = {
    schedule: {
        isSpecial: true,
        combineFrom: ['t_schedule_start_time'],
        render: (record) => {
            const start = record.t_schedule_start_time;

            const scheduleType = record?.t_schedule_type;

            if (!start) return '--';

            const formatDate = (date) => dayjs(date).format('DD/MM/YYYY HH:mm');

            if (start) {
                if (scheduleType == SCHEDULE_START_END) {
                    return (
                        <p>{formatDate(start)}</p>
                    );
                }
                return (
                    <div>
                        <p>{formatDate(start)}</p>
                        <p className='text-muted' style={{ fontSize: 14 }}><FormattedMessage defaultMessage="Liên tục" /></p>
                    </div>
                );
            }
            return '--';
        },
        tt_account_name: {
            isSpecial: true,
            combineFrom: ['item_id', 'tt_account_name', 'tt_account_profile_image_url'],
            render: (record) => {
                const { identity_id, tt_account_name, tt_account_profile_image_url } = record;

                return (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
                        <img
                            src={tt_account_profile_image_url}
                            alt=' '
                            style={{ width: tt_account_profile_image_url ? 80 : undefined, height: 20, borderRadius: 4, objectFit: 'cover' }}
                        />

                        <div style={{ textAlign: 'left' }}>
                            <div style={{ fontWeight: 500 }}>{tt_account_name ? tt_account_name : '--'}</div>
                            <span style={{ fontSize: '0.85em', color: '#666' }}>ID: {identity_id ? identity_id : '--'}</span>
                        </div>
                    </div>
                );
            }
        }
    }
};