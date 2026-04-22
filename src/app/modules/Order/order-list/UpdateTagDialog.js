import { useMutation, useQuery } from '@apollo/client';
import React, { useEffect, useMemo, useState } from 'react';
import Modal from 'react-bootstrap/Modal';
import { useIntl } from 'react-intl';
import CreatableSelect from 'react-select/creatable';
import { useToasts } from 'react-toast-notifications';
import mutation_scCreateTag from '../../../../graphql/mutation_scCreateTag';
import query_scGetTags from '../../../../graphql/query_scGetTags';
import mutation_scUpdatePackageTags from '../../../../graphql/mutation_scUpdatePackageTags';
import { useSelector } from 'react-redux';

const UpdateTagDialog = ({ orderAddTag, onHide, roles = [] }) => {
  const { formatMessage } = useIntl();
  const { addToast, removeAllToasts } = useToasts()
  const [tags, setTags] = useState([])
  const user = useSelector((state) => state.auth.user)
  const { data: dataTags, loading: loadingGetTag } = useQuery(query_scGetTags) // api này có gọi ở phần filter nên sẽ cache vậy nên mở popup này lên có thể sẽ không nhìn thấy request trong network

  const [createTag, { loading: loadingCreateTag }] = useMutation(mutation_scCreateTag, { refetchQueries: ['scGetTags'] })
  const [updatePackageTags, { loading: loadingSubmit }] = useMutation(mutation_scUpdatePackageTags, { refetchQueries: ['scGetPackages'] })

  const isHasPermission = useMemo(() => {
    return !user?.is_subuser || roles.some(key => user?.permissions?.includes(key))
  }, [user]);

  const disabled = !isHasPermission || loadingCreateTag || loadingGetTag || loadingSubmit
  useEffect(() => {
    if (!!orderAddTag) {
      // case update này chỉ có 1 order trong orderAddTag thôi
      let order = orderAddTag?.idsOrder[0];
      console.log(order?.tags);
      setTags(order?.tags?.map(_ => ({ value: _?.id, label: _?.name })))
    }
  }, [orderAddTag])
  return (
    <Modal size="lg"
      show={!!orderAddTag}
      aria-labelledby="example-modal-sizes-title-sm"
      dialogClassName="modal-show-connect-product"
      centered
      onHide={onHide}
      backdrop={true}
    >
      <Modal.Header closeButton={true}>
        <Modal.Title>
          {formatMessage({ defaultMessage: 'Cập nhật tag cho đơn hàng' })}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div>
          <CreatableSelect
            placeholder={formatMessage({ defaultMessage: "Nhập tag" })}
            isMulti
            isClearable
            isDisabled={disabled}
            isLoading={loadingCreateTag || loadingGetTag}
            value={tags}
            onChange={async value => {
              if (!!disabled) return
              if (!value) { setTags([]); return; }
              if (value?.length > 0 && value?.some(_value => _value?.label?.trim()?.length > 255)) {
                removeAllToasts();
                addToast(formatMessage({ defaultMessage: 'Tag sản phẩm tối đa chỉ được 255 ký tự' }), { appearance: 'error' });
                return;
              }
              for (let tag of value) {
                if (!(dataTags?.scGetTags ?? [])?.some(_ => _?.id == tag?.value)) {
                  // nếu là tạo mới thì gọi api tạo tag luôn
                  let res = await createTag({ variables: { name: tag?.label } })
                  if (!res?.data?.scCreateTag?.success) {
                    addToast(res?.data?.scCreateTag?.message || formatMessage({ defaultMessage: "Tạo tag không thành công!" }), { appearance: 'error' })
                    return;
                  }
                  tag.value = res?.data?.scCreateTag?.tag_id; // gán qua tham chiếu
                }
              }
              setTags(value)
            }}
            options={(dataTags?.scGetTags ?? [])?.map(_ => ({ value: _?.id, label: _?.name }))}
            formatCreateLabel={(inputValue) => formatMessage({ defaultMessage: "Tạo mới: {value}" }, { value: inputValue })}
          />
        </div>
      </Modal.Body>
      <Modal.Footer className="form" style={{ borderTop: "1px solid #dbdbdb", justifyContent: "end", addingTop: 10, paddingBottom: 10, }}>
        <div className="form-group">
          <button onClick={onHide} type="button" className="btn mr-3" style={{ width: 100, background: 'gray', color: "#fff" }}>
            {formatMessage({ defaultMessage: 'Huỷ bỏ' })}
          </button>
          {isHasPermission && <button disabled={disabled} type="submit" onClick={async () => {
            const res = await updatePackageTags({
              variables: {
                package_id: orderAddTag?.idsOrder?.map(_ => _?.id)[0],
                tag_ids: tags?.map(_ => _?.value)
              }
            })

            if (!res?.data?.scUpdatePackageTags?.success) {
              addToast(res?.data?.scUpdatePackageTags?.message || formatMessage({ defaultMessage: "Thêm tag thất bại" }), { appearance: "error" })
            }
            else {
              addToast(res?.data?.scUpdatePackageTags?.message || formatMessage({ defaultMessage: "Thêm tag thành công" }), { appearance: "success" })
            }
            onHide()
          }} className="btn btn-primary btn-elevate mr-3" style={{ width: 100 }}>
            {formatMessage({ defaultMessage: 'Lưu lại' })}
          </button>}
        </div>
      </Modal.Footer>
    </Modal >
  )
}

export default UpdateTagDialog