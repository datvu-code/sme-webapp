import axios from "axios";
import { EditorState, Modifier, convertToRaw } from 'draft-js';
import { stateFromHTML } from "draft-js-import-html";
import React, { useCallback, useMemo, useRef } from "react";
import { Editor } from 'react-draft-wysiwyg';
import 'react-draft-wysiwyg/dist/react-draft-wysiwyg.css';
import { useIntl } from "react-intl";
import { useSelector } from "react-redux";
import { loadSizeImage } from '../../../../utils';

export function TextEditorShopeeNoFormik({
  label,
  type = "text",
  required = false,
  countChar = false,
  allowCopy = false,
  maxChar = 5000,
  toolbarClassName = "toolbarClassName",
  editorClassName = 'editorClassName',
  value,
  setValue,
  cols = ['col-3', 'col-9'],
  toolbar,
  disabled = false,
  onErrorUpload,
  ...props
}) {
  const user = useSelector((state) => state.auth.user)
  const { formatMessage } = useIntl()
  const _imageCountRef = useRef(0)

  const _uploadImageCallBack = useCallback((file) => {
    return new Promise(
      async (resolve, reject) => {

        if (_imageCountRef.current >= 12) {
          !!onErrorUpload && onErrorUpload(formatMessage({ defaultMessage: 'Bạn chỉ có thể tải lên tối đa 12 ảnh' }))
          reject()
          return
        }

        let resSize = await loadSizeImage(file)
        console.log('resSize', resSize)
        let ratio = resSize.width / resSize.height
        if (resSize.width < 700 || resSize.height < 32 || resSize.size > 2 * 1024 * 1024 || ratio < 0.5 || ratio > 32) {

          !!onErrorUpload && onErrorUpload(formatMessage({ defaultMessage: 'Size không đúng định dạng' }))
          reject(formatMessage({ defaultMessage: 'Size không đúng định dạng' }))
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
          !!onErrorUpload && onErrorUpload(formatMessage({ defaultMessage: 'Gặp lỗi trong quá trình tải lên' }))
          reject(formatMessage({ defaultMessage: 'Gặp lỗi trong quá trình tải lên' }))
        }

      }
    );
  }, [])

  const [count] = useMemo(() => {
    let _count = 0;
    let _imageCount = 0
    try {
      let { blocks } = convertToRaw(value.getCurrentContent());
      _count = blocks.reduce(
        (previousValue, currentValue) => {
          if (currentValue.entityRanges.length > 0) {
            _imageCount++;
            return previousValue
          }
          return previousValue + currentValue.text.length
        },
        0
      )
    } catch (error) {
    }

    _imageCountRef.current = _imageCount;
    return [_count]
  }, [value])

  return (
    <div className="form-group row " style={{ position: 'relative' }} >
      {label && <label className={`${cols[0]} col-form-label`}>{label}{!!required && <span className='text-danger' > *</span>}</label>}
      <div className={`${cols[1]}`}>
        <div className='w-100 ' style={{ position: 'relative' }}>
          <Editor
            editorState={value}
            toolbarClassName={toolbarClassName}
            wrapperClassName="wrapperClassName"
            editorClassName={editorClassName}
            readOnly={disabled}
            toolbar={toolbar || {
              options: ['image'],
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
            handlePastedText={(text, html) => {
              // if they try to paste something they shouldn't let's handle it
              if (!!text && text.length > 0 && !html) {

                // we'll add a message for the offending user to the editor state
                // let content = EditorState.createEmpty()
                // text.replace(/([^>\r\n]?)(\r\n|\n\r|\r|\n)/g, '<br />').split("<br />").map(__ => {})
                try {
                  const newContent = Modifier.insertText(
                    value.getCurrentContent(),
                    value.getSelection(),
                    text.replace(/(\r\n|\n\r|\r|\n)/g, `
`)
                  );

                  // update our state with the new editor content
                  setValue(EditorState.push(
                    value,
                    newContent,
                    'insert-characters'
                  ))
                } catch (error) {
                  let content = EditorState.createEmpty()
                  const newContent = Modifier.insertText(
                    content.getCurrentContent(),
                    content.getSelection(),
                    text.replace(/(\r\n|\n\r|\r|\n)/g, `
`)
                  );

                  // update our state with the new editor content
                  setValue(EditorState.push(
                    content,
                    newContent,
                    'insert-characters'
                  ))
                }
                return true;
              } else {
                if (!!html) {
                  try {
                    const blockMap = stateFromHTML(html).blockMap;
                    const newContent = Modifier.replaceWithFragment(
                      value.getCurrentContent(),
                      value.getSelection(),
                      blockMap,
                    );
                    setValue(EditorState.push(
                      value,
                      newContent,
                      'insert-characters'
                    ))
                  } catch (error) {
                    let content = EditorState.createEmpty()
                    const blockMap = stateFromHTML(html).blockMap;
                    const newContent = Modifier.replaceWithFragment(
                      value.getCurrentContent(),
                      value.getSelection(),
                      blockMap,
                    );

                    // update our state with the new editor content
                    setValue(EditorState.push(
                      content,
                      newContent,
                      'insert-characters'
                    ))
                  }
                  return true;
                }
              }
              return false;
            }}
            placeholder={props.placeholder}
            onEditorStateChange={(editorState) => {
              setValue(editorState)
            }}
            onBlur={(e) => {
              if (!!props?.onBlur) props?.onBlur(e)
            }}
          />
          {
            (!!countChar || !!allowCopy) && <p>
              {countChar && <span className="" style={{ position: 'absolute', right: allowCopy ? 40 : 0, bottom: -22, color: 'rgba(0,0,0, 0.45)' }} >{`${count}/${maxChar}`}</span>}
            </p>
          }
        </div>
      </div>
    </div >
  );
}
