import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useIntl } from 'react-intl';
import { useQuery, useMutation } from '@apollo/client';
import query_sme_catalog_category from '../../../../graphql/query_sme_catalog_category';
import mutate_insert_sme_catalog_category_one from '../../../../graphql/mutate_insert_sme_catalog_category_one';
import mutate_update_sme_catalog_category from '../../../../graphql/mutate_update_sme_catalog_category';
import mutate_userDeleteCatalogCategory from '../../../../graphql/mutate_userDeleteCatalogCategory';
import DialogAddCategory from './dialogs/DialogAddCategory';
import dayjs from "dayjs";
import { useToasts } from 'react-toast-notifications';
import { useLocation, useHistory, Link } from "react-router-dom";
import queryString from 'querystring'
import { stubTrue } from 'lodash';
import DialogConfirm from './dialogs/DialogConfirm';
import AuthorizationWrapper from '../../../../components/AuthorizationWrapper';
import { TableBasic } from '../../../../ui/common';
import Button from '../../../../ui/common/Button';

const TableProductCategories = ({ onPaginationChange }) => {
  const [dataDialogCategory, setDataDialogCategory] = useState({
    isOpen: false
  })
  const [paginationContainerReady, setPaginationContainerReady] = useState(false);

  const { addToast } = useToasts()
  const params = queryString.parse(useLocation().search.slice(1, 100000))
  const { formatMessage } = useIntl()
  // ================= ****** =========================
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
  }, [params.page])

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
  // ===============================================
  const { loading, data, error, refetch } = useQuery(query_sme_catalog_category, {
    variables: {
      limit,
      offset: (page - 1) * limit,
      order_by: { updated_at: 'desc' }
    },
    fetchPolicy: "cache-and-network",
  });

  const [insertCatalogCategory] = useMutation(mutate_insert_sme_catalog_category_one, {
    awaitRefetchQueries: true,
    refetchQueries: ['sme_catalog_category']
  })

  const [deleteCatalogCategory] = useMutation(mutate_userDeleteCatalogCategory, {
    awaitRefetchQueries: true,
    refetchQueries: ['sme_catalog_category']
  })

  const [updateCatalogCategory] = useMutation(mutate_update_sme_catalog_category, {
    awaitRefetchQueries: true,
    refetchQueries: ['sme_catalog_category']
  })
  const toast = (status, msgSuccess, msgError) => {
    addToast(!!status ? msgSuccess : msgError, { appearance: !!status ? 'success' : 'error' })

    setDataDialogCategory({
      isOpen: false
    })
  }

  const updateAddCategory = async (id, name) => {
    try {
      const { data } = await updateCatalogCategory({
        variables: {
          id: id,
          name: name
        }
      })
      toast(data?.update_sme_catalog_category?.affected_rows, formatMessage({ defaultMessage: 'Cập nhật danh mục thành công' }), formatMessage({ defaultMessage: 'Cập nhật danh mục thất bại' }))

    } catch (err) {

    }
  }


  const handleAddCategory = async (name) => {
    try {
      const { data } = await insertCatalogCategory({
        variables: {
          object: {
            name: name
          }
        }
      })
      toast(data?.insert_sme_catalog_category_one, formatMessage({ defaultMessage: 'Thêm danh mục thành công' }), formatMessage({ defaultMessage: 'Thêm danh mục thất bại' }))
    } catch (err) {

    }
  }

  const handleDeleteCategory = async (id) => {
    try {
      const { data } = await deleteCatalogCategory({
        variables: {
          id: id
        }
      })
      toast(data?.userDeleteCatalogCategory?.success, formatMessage({ defaultMessage: 'Xóa danh mục thành công' }), formatMessage({ defaultMessage: 'Xóa danh mục thất bại' }))
    } catch (err) {

    }

  }

  const columns = useMemo(() => [
    {
      title: formatMessage({ defaultMessage: 'ID' }),
      key: 'id',
      align: 'left',
      width: '10%',
      render: (item, record) => {
        return (
          <div style={{ padding: '5px' }}>
            {record?.id}
          </div>
        )
      }
    },
    {
      title: formatMessage({ defaultMessage: 'Tên danh mục' }),
      key: 'name',
      align: 'left',
      width: '40%',
      render: (item, record) => {
        return (
          <div className='d-flex align-items-center'>
            {record?.name || '--'}
            <AuthorizationWrapper keys={["warehouse_category_action"]}>
              <i onClick={() => setDataDialogCategory({
                isOpen: true,
                id: record?.id,
                name: record?.name,
                action: 'UPDATE'
              })} style={{ cursor: 'pointer' }} className="ml-2 text-dark far fa-edit" />
            </AuthorizationWrapper>
          </div>
        )
      }
    },
    {
      title: formatMessage({ defaultMessage: 'Ngày cập nhật' }),
      key: 'updated_at',
      align: 'center',
      width: '30%',
      render: (item, record) => {
        return (
          <div>
            {dayjs(record?.updated_at).format("HH:mm DD/MM/YYYY") || '--'}
          </div>
        )
      }
    },
    {
      title: formatMessage({ defaultMessage: 'Thao tác' }),
      key: 'actions',
      align: 'center',
      width: '20%',
      render: (item, record) => {
        return (
          <div>
            <AuthorizationWrapper keys={['warehouse_category_action']}>
              <span style={{ cursor: 'pointer' }}
                onClick={() => setDataDialogCategory({ isOpen: true, id: record?.id, action: 'DELETE' })}>
                {formatMessage({ defaultMessage: 'Xóa' })}
              </span>
            </AuthorizationWrapper>
          </div>
        )
      }
    }
  ], [formatMessage, setDataDialogCategory])

  let totalRecord = data?.sme_catalog_category_aggregate?.aggregate?.count || 0

  let totalPage = Math.ceil(totalRecord / limit)

  useEffect(() => {
    if (onPaginationChange) {
      onPaginationChange(
        !error
          ? {
              page,
              totalPage,
              limit,
              totalRecord,
              count: data?.sme_catalog_category?.length || 0,
              loading,
              basePath: '/products/warehouse-bill/product-categories',
              showOptions: true,
            }
          : null
      );
    }
  }, [error, page, totalPage, limit, totalRecord, data?.sme_catalog_category?.length, loading, onPaginationChange]);

  return (
    <div>
      <style>{`.table-product-categories tbody td { font-size: 12px; }`}</style>
      <DialogConfirm handleDeleteCategory={() => handleDeleteCategory(dataDialogCategory?.id)} show={dataDialogCategory?.isOpen && dataDialogCategory?.action == 'DELETE'} onHide={() => setDataDialogCategory({ isOpen: false })} />
      {(dataDialogCategory.isOpen && ['UPDATE', 'ADD'].includes(dataDialogCategory.action)) && (
        <DialogAddCategory
          updateAddCategory={(id, name) => updateAddCategory(id, name)}
          handleAddCategory={(name) => handleAddCategory(name)}
          dataDialogAddCategory={dataDialogCategory} onHide={() => setDataDialogCategory(false)}
        />
      )}
      <AuthorizationWrapper keys={['warehouse_category_action']}>
        <Button
          variant="primary"
          size="default"
          onClick={() => setDataDialogCategory({ isOpen: true, action: 'ADD' })}
          className="mb-4"
          style={{ marginLeft: 'auto' }}
        >
          {formatMessage({ defaultMessage: 'Thêm danh mục' })}
        </Button>
      </AuthorizationWrapper>
      <TableBasic
        columns={columns}
        data={data?.sme_catalog_category || []}
        loading={loading}
        error={error}
        refetch={refetch}
        headerSticky={true}
        headerStickyTop={60}
        emptyMessage={formatMessage({ defaultMessage: 'Không có dữ liệu' })}
        tableClassName="table-product-categories"
      />
    </div>
  )
}

export default TableProductCategories