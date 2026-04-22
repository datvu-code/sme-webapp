import React, { useCallback, useEffect, useRef, useState } from "react";
import 'react-draft-wysiwyg/dist/react-draft-wysiwyg.css';
import { EditorState, convertToRaw, ContentState } from 'draft-js';
import { Editor } from 'react-draft-wysiwyg';
import draftToHtml from 'draftjs-to-html';
import htmlToDraft from 'html-to-draftjs';
import axios from "axios";
import { loadSizeImage } from '../../../../utils'
import _ from "lodash";
import { useIntl } from "react-intl";
import { useSelector } from "react-redux";

/*** initValue không được truyền biến mà nó được update tại setValue */
export function TextEditorNoFormik({
  label,
  type = "text",
  required = false,
  countChar = false,
  maxChar = 0,
  rows = 10,
  initValue = '',
  value,
  setValue = () => { },
  cols = ['col-3', 'col-9'],
  toolbarClassName = "toolbarClassName",
  editorClassName = "editorClassName",
  toolbar,
  disabled = false,
  ...props
}) {
  const { formatMessage } = useIntl()
  const user = useSelector((state) => state.auth.user)
  const [editorState, setEditorState] = useState(EditorState.createEmpty())
  const _refdebounce = useRef(_.debounce((_state) => {
    let raw = convertToRaw(_state.getCurrentContent());
    raw.blocks = raw.blocks.map(__ => {
      if (__.text.trim().length != 0) {
        return {
          ...__,
          entityRanges: []
        }
      }
      return __
    })

    setValue(draftToHtml(raw), true)
  }, 300))

  useEffect(() => {
    let _html = !!initValue ? initValue.trim() : ''
    const blocksFromHtml = htmlToDraft(`<div>${_html}</div>`);
    const { contentBlocks, entityMap } = blocksFromHtml;
    const contentState = ContentState.createFromBlockArray(contentBlocks, entityMap);
    const _state = EditorState.createWithContent(contentState);
    setEditorState(_state);
    setValue(draftToHtml(convertToRaw(_state.getCurrentContent())))
  }, [initValue])

  const _imageCountRef = useRef(0)
  const _uploadImageCallBack = useCallback((file) => {
    return new Promise(
      async (resolve, reject) => {

        if (_imageCountRef.current >= 30) {
          !!onErrorUpload && onErrorUpload(formatMessage({ defaultMessage: 'Bạn chỉ có thể tải lên tối đa 30 ảnh' }))
          reject()
          return
        }

        let resSize = await loadSizeImage(file)
        if (resSize.width < 100 || resSize.height < 100) {
          !!onErrorUpload && onErrorUpload(formatMessage({ defaultMessage: 'Không thể được tải lên. Kích thước ảnh tối thiểu phải đạt 100x100.' }))
          reject();
          return
        }

        if (resSize.size > 5 * 1024 * 1024) {
          !!onErrorUpload && onErrorUpload(formatMessage({ defaultMessage: 'Không thể tải ảnh lên. Dung lượng ảnh tối đa 5.0 MB.' }))
          reject()
          return
        }

        let formData = new FormData();
        formData.append('type', 'file')
        formData.append('file', file, file.name || 'file.jpg')
        let res = await axios.post(process.env.REACT_APP_URL_FILE_UPLOAD, formData, {
          isSubUser: user?.is_subuser,
        })
        if (res.data.success) {
          resolve({ data: { link: res.data.data.source } });
        } else {
          !!onErrorUpload && onErrorUpload("-1")
          reject(formatMessage({ defaultMessage: 'Gặp lỗi trong quá trình tải lên' }))
        }

      }
    );
  }, [])
  return (
    <div className="form-group row " style={{ position: 'relative' }} >
      {label && <label className={`${cols[0]} col-form-label`}>{label}{!!required && <span className='text-danger' > *</span>}</label>}
      <div className={`${cols[1]}`}>
        <div className='w-100 ' style={{ position: 'relative' }}>
          <Editor
            readOnly={disabled}
            editorState={editorState}
            toolbarClassName={toolbarClassName}
            wrapperClassName="wrapperClassName"
            editorClassName={editorClassName}
            toolbar={toolbar || {
              options: ['list', 'image'],
              image: {
                uploadCallback: _uploadImageCallBack,
                previewImage: true,
                inputAccept: 'image/jpeg,image/jpg,image/png',
                defaultSize: {
                  height: 'auto',
                  width: '100%',
                },
              },
            }}
            handlePastedText={() => false}
            placeholder={props.placeholder}
            onEditorStateChange={(_editorState) => {
              setEditorState(_editorState)
              _refdebounce.current(_editorState)
            }}
            onBlur={(e) => {
              if (!!props?.onBlur) props?.onBlur(e)
            }}
          />
          {countChar && <span className="" style={{ position: 'absolute', right: 0, bottom: -20, color: 'rgba(0,0,0, 0.45)' }} >{`${value?.length}/${maxChar}`}</span>}
        </div>
      </div>
    </div >
  );
}
