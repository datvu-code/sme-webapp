import React, { Fragment, useState, useMemo, useEffect, useCallback } from 'react'
import { Card, CardBody } from '../../../../_metronic/_partials/controls'
import FilterWorkspace from './components/FilterWorkspace'
import TableWorkspace from './components/TableWorkspace'
import { useLazyQuery, useQuery } from '@apollo/client'
import query_opAllWorkSpace from '../../../../graphql/query_opAllWorkSpace'
import { useLocation, useHistory } from 'react-router-dom'
import { Helmet } from 'react-helmet'
import { useIntl } from 'react-intl'
import { useSelector } from 'react-redux'

const WorkspaceList = () => {
    const [keyword, setKeyword] = useState('')
    const [ids, setIds] = useState([])

    const location = useLocation();
    const history = useHistory();
    const { formatMessage } = useIntl()
    const user = useSelector(state => state.auth.user)

    const getParamInt = useCallback((key, fallback) => {
        try {
            const params = new URLSearchParams(location.search);
            const v = params.get(key);
            const n = Number(v);
            return Number.isNaN(n) ? fallback : n;
        } catch (e) {
            return fallback;
        }
    }, [location.search]);

    // Build variables from keyword + page & limit from URL params
    const variables = useMemo(() => {
        const params = {};
        if (keyword && keyword.trim()) params.q = keyword.trim();
        const page = getParamInt('page', undefined);
        const limit = getParamInt('limit', undefined);
        if (page !== undefined) params.page = page;
        if (limit !== undefined) params.per_page = limit;
        return params;
    }, [keyword, getParamInt])

    const { data, loading, error, refetch } = useQuery(query_opAllWorkSpace, {
        variables: {
            ...variables,
            user_id: user?.id
        },
        fetchPolicy: 'network-only',
        notifyOnNetworkStatusChange: true,
    })

    const [fetchTemplateWorkspaces, { data: templateData, loading: templateLoading }] = useLazyQuery(query_opAllWorkSpace, {
        fetchPolicy: 'network-only',
    })

    useEffect(() => {
        const handler = setTimeout(() => {
            const limit = getParamInt('limit', 25);
            const page = 1;

            const vars = {};
            if (keyword && keyword.trim()) vars.q = keyword.trim();
            vars.page = page;
            vars.per_page = limit;

            // update URL params to include only q (do not overwrite page/limit here)
            const params = new URLSearchParams(location.search);
            if (keyword && keyword.trim()) params.set('q', keyword.trim()); else params.delete('q');
            history.replace({ pathname: location.pathname, search: params.toString() });

            refetch(vars);
        }, 500)

        return () => clearTimeout(handler)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [keyword])

    const onSearch = () => {
        // when user triggers search, set page=1 in URL and keep limit if present
        const params = new URLSearchParams(location.search);
        if (keyword && keyword.trim()) params.set('q', keyword.trim()); else params.delete('q');
        history.replace({ search: params.toString() });

        const limit = getParamInt('limit', 25);
        const vars = {};
        if (keyword && keyword.trim()) vars.q = keyword.trim();
        vars.page = 1;
        vars.per_page = limit;
        refetch(vars)
    }

    const handleUpdateWorkspace = (workspaceId, updatedWorkspace) => {
        setIds(prev => prev.map(id =>
            String(id.id) === String(workspaceId) ? updatedWorkspace : id
        ))
        // preserve paging params from URL when updating
        const page = getParamInt('page', 1);
        const limit = getParamInt('limit', 25);
        const vars = {};
        if (keyword && keyword.trim()) vars.q = keyword.trim();
        vars.page = page;
        vars.per_page = limit;
        refetch(vars)
    }

    return (
        <Fragment>
            <Helmet
                titleTemplate={formatMessage({ defaultMessage: `Danh sách workspace - UpS` })}
                defaultTitle={formatMessage({ defaultMessage: `Danh sách workspace - UpS` })}
            >
                <meta name="description" content={formatMessage({ defaultMessage: `Danh sách workspace - UpS` })} />
            </Helmet>
            <FilterWorkspace
                keyword={keyword}
                setKeyword={setKeyword}
                onSearch={onSearch}
                ids={ids}
                setIds={setIds}
                workspaces={data?.opAllWorkSpace?.data}
                templateWorkspaces={templateData?.opAllWorkSpace?.data}
                templateLoading={templateLoading}
                onOpenTemplateModal={() => fetchTemplateWorkspaces({ variables: { is_template: true } })}
                onUpdateWorkspace={() => {
                    const page = getParamInt('page', 1);
                    const limit = getParamInt('limit', 25);
                    const vars = {};
                    if (keyword && keyword.trim()) vars.q = keyword.trim();
                    vars.page = page;
                    vars.per_page = limit;
                    refetch(vars);
                }}
            />
            <TableWorkspace
                ids={ids}
                setIds={setIds}
                loading={loading}
                data={data?.opAllWorkSpace}
                error={error}
                refetch={refetch}
                onUpdateWorkspace={handleUpdateWorkspace}
            />
        </Fragment>
    )
}

export default WorkspaceList

