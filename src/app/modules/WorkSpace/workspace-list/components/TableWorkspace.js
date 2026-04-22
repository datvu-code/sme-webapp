import React, { useMemo } from 'react'
import { useIntl } from 'react-intl';
import RowWorkspace from './RowWorkspace';
import { useLocation } from 'react-router-dom';
import queryString from 'querystring';
import { DropdownWrapper, TableBasic, Checkbox } from '../../../../../ui/common';

const TableWorkspace = ({ ids, setIds, loading, data, error, refetch, onUpdateWorkspace }) => {
    const { formatMessage } = useIntl()
    const location = useLocation();
    const params = queryString.parse(location.search.slice(1, 100000));

    // Kiểm tra xem đã select hết hay chưa
    const isSelectAll =
        ids.length > 0 &&
        ids.filter(x => data?.data?.some(ws => ws.id == x.id)).length ==
        data?.data?.length

    const page = useMemo(() => {
        try {
            let _page = Number(params.page);
            if (!Number.isNaN(_page)) {
                return Math.max(1, _page)
            } else {
                return 1
            }
        } catch (error) {
            return 1;
        }
    }, [params.page]);

    const limit = useMemo(() => {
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

    const totalRecord = useMemo(() => {
        return data?.data?.length || 0
    }, [data]);

    const totalPage = useMemo(() => {
        return Math.ceil(totalRecord / limit)
    }, [totalRecord, limit]);

    const filteredData = useMemo(() => {
        return (data?.data || []).filter(_ws => _ws?.is_template == false)
    }, [data]);

    const columns = useMemo(() => [
        {
            title: (
                <Checkbox
                    isSelected={isSelectAll}
                    onChange={() => {
                        if (isSelectAll) {
                            setIds(ids.filter(x => !data?.data?.some(ws => ws.id == x.id)))
                        } else {
                            const tempArray = [...ids];
                            (data?.data || []).forEach(_ws => {
                                if (_ws && !ids.some(item => item.id == _ws.id)) tempArray.push(_ws);
                            });
                            setIds(tempArray);
                        }
                    }}
                    size="checkbox-md"
                />
            ),
            key: 'select',
            width: '1%',
        },
        { title: formatMessage({ defaultMessage: 'Tên' }), key: 'name', width: '40%', align: 'left' },
        { title: formatMessage({ defaultMessage: 'Trạng thái' }), key: 'status', width: '25%', align: 'left' },
        { title: formatMessage({ defaultMessage: 'Cập nhật gần nhất' }), key: 'updated', width: '20%', align: 'left' },
        { title: formatMessage({ defaultMessage: 'Thao tác' }), key: 'actions', width: '15%', align: 'center' },
    ], [isSelectAll, ids, data, setIds, formatMessage]);

    return (
        <TableBasic
            columns={columns}
            data={filteredData}
            loading={loading}
            error={error}
            refetch={refetch}
            headerSticky={true}
            headerStickyTop={60}
            emptyMessage={formatMessage({ defaultMessage: 'Chưa có workspace nào' })}
            rowKey="id"
            renderBody={(list) => list.map(ws => (
                <RowWorkspace
                    key={`workspace-row-${ws.id}`}
                    workspace={ws}
                    isSelected={ids.some(item => item.id == ws.id)}
                    setIds={setIds}
                    onUpdateWorkspace={onUpdateWorkspace}
                />
            ))}
            pagination={
                !error && filteredData.length > 0
                    ? {
                        page,
                        totalPage,
                        loading,
                        limit,
                        totalRecord,
                        count: data?.data?.length,
                        basePath: location.pathname,
                    }
                    : undefined
            }
        />
    )
}

export default TableWorkspace
