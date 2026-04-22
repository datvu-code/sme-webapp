import { ContentState, EditorState, Modifier, convertToRaw } from 'draft-js';
import { stateFromHTML } from "draft-js-import-html";
import draftToHtml from 'draftjs-to-html';
import { useFormikContext } from "formik";
import htmlToDraft from 'html-to-draftjs';
import React, { useEffect, useRef, useState } from "react";
import { Editor } from 'react-draft-wysiwyg';
import 'react-draft-wysiwyg/dist/react-draft-wysiwyg.css';
import { FieldFeedbackLabel } from '../../../../../_metronic/_partials/controls';

/** value Component này được validate theo [name]_for_validate, và init value theo [name]_init*/
const VALIDATE_KEY_SUFFIX = "_for_validate"
export function SmeTextEditor({
  field, // { name, value, onChange, onBlur }
  form: { touched, errors, submitCount, ...rest }, // also values, setXXXX, handleXXXX, dirty, isValid, status, etc.
  label,
  withFeedbackLabel = true,
  customFeedbackLabel,
  type = "text",
  required = false,
  countChar = false,
  maxChar = 0,
  rows = 10,
  cols = ['col-3', 'col-9'],
  toolbar,
  toolbarCustomButtons = [],
  ...props
}) {
  const { setFieldValue, values, setFieldTouched } = useFormikContext()
  const [editorState, setEditorState] = useState(EditorState.createEmpty())
  useEffect(() => {
    const blocksFromHtml = htmlToDraft(values[`${field.name}_init`] ? values[`${field.name}_init`] : ``);
    const { contentBlocks, entityMap } = blocksFromHtml;
    const contentState = ContentState.createFromBlockArray(contentBlocks, entityMap);
    const _state = EditorState.createWithContent(contentState);
    setEditorState(_state);
  }, [values[`${field.name}_init`]])

  const validate_key = field.name + VALIDATE_KEY_SUFFIX
  const _refSubmitCount = useRef(submitCount)

  return (
    <div className="form-group row " style={{ position: 'relative' }} >
      {label && <label className={`${cols[0]} col-form-label`}>{label}{!!required && <span className='text-danger' > *</span>}</label>}
      <div className={`${cols[1]}`}>
        <div className='w-100' style={{ position: 'relative' }}>
          <Editor
            editorState={editorState}
            toolbarClassName="toolbarClassName"
            wrapperClassName="wrapperClassName"
            editorClassName={`editorClassName ${(submitCount != _refSubmitCount.current || touched[field.name]) && errors[validate_key] ? 'border-error' : ''}`}
            toolbar={toolbar || {
              options: ['inline', 'list', 'textAlign', 'history'],
            }}
            handlePastedText={(text, html) => {
              // if they try to paste something they shouldn't let's handle it
              if (!!text && text.length > 0 && !html) {
                // we'll add a message for the offending user to the editor state
                try {
                  const newContent = Modifier.insertText(
                    editorState.getCurrentContent(),
                    editorState.getSelection(),
                    text.replace(/(\r\n|\n\r|\r|\n)/g, ``)
                  );

                  // update our state with the new editor content
                  let newEditor = EditorState.push(
                    editorState,
                    newContent,
                    'insert-characters'
                  )
                  setEditorState(newEditor)
                  setFieldValue('__changed__', true)
                  const draft = draftToHtml(convertToRaw(newEditor.getCurrentContent()))
                  setFieldValue(validate_key, getContentFromHtml(draft), true)
                  setFieldValue(field.name, draft, true)

                } catch (error) {
                  let content = EditorState.createEmpty()
                  const newContent = Modifier.insertText(
                    content.getCurrentContent(),
                    content.getSelection(),
                    text.replace(/(\r\n|\n\r|\r|\n)/g, ``)
                  );

                  let newEditor = EditorState.push(
                    content,
                    newContent,
                    'insert-characters'
                  )

                  setEditorState(newEditor)
                  setFieldValue('__changed__', true)
                  const draft = draftToHtml(convertToRaw(newEditor.getCurrentContent()))
                  setFieldValue(validate_key, getContentFromHtml(draft), true)
                  setFieldValue(field.name, draft, true)
                }
                return true;
              } else {
                if (!!html) {
                  try {
                    const blockMap = stateFromHTML(html).blockMap;
                    const newState = Modifier.replaceWithFragment(
                      editorState.getCurrentContent(),
                      editorState.getSelection(),
                      blockMap,
                    );
                    let newEditor = EditorState.push(editorState, newState, 'insert-fragment')
                    setEditorState(newEditor)
                    setFieldValue('__changed__', true)
                    const draft = draftToHtml(convertToRaw(newEditor.getCurrentContent()))
                    setFieldValue(validate_key, getContentFromHtml(draft), true)
                    setFieldValue(field.name, draft, true)
                    return true;
                  } catch (error) {
                    const blockMap = stateFromHTML(html).blockMap;
                    let content = EditorState.createEmpty()
                    const newContent = Modifier.replaceWithFragment(
                      content.getCurrentContent(),
                      content.getSelection(),
                      blockMap,
                    );

                    let newEditor = EditorState.push(
                      content,
                      newContent,
                      'insert-characters'
                    )

                    setEditorState(newEditor)
                    setFieldValue('__changed__', true)
                    const draft = draftToHtml(convertToRaw(newEditor.getCurrentContent()))
                    setFieldValue(validate_key, getContentFromHtml(draft), true)
                    setFieldValue(field.name, draft, true)
                  }

                }
              }
              return false
            }}
            placeholder={props.placeholder}
            onEditorStateChange={(editorState) => {
              setEditorState(editorState)
              setFieldValue('__changed__', true)
              const draft = draftToHtml(convertToRaw(editorState.getCurrentContent()))
              setFieldValue(validate_key, getContentFromHtml(draft), true)
              setFieldValue(field.name, draft, true)
            }}
            onBlur={(e) => {
              if (!!props?.onBlur) props.onBlur(e)
              setFieldTouched(field.name, true)
            }}
            toolbarCustomButtons={toolbarCustomButtons}
          />
          {countChar && <span className="" style={{ position: 'absolute', right: 0, bottom: -20, color: 'rgba(0,0,0, 0.45)' }} >{`${(values[validate_key] || '').length}`}{!!maxChar ? `/${maxChar}` : ``}</span>}
        </div>
        {withFeedbackLabel && (
          <FieldFeedbackLabel
            error={errors[validate_key]}
            touched={submitCount != _refSubmitCount.current || touched[field.name]}
            label={label}
            type={type}
            customFeedbackLabel={customFeedbackLabel}
          />
        )}
      </div>
    </div >
  );
}

export const getContentFromHtml = (htmlText, special_type) => {
  if (special_type == 1) {
    let description_extend = []
    let rawDes = convertToRaw(htmlText.getCurrentContent());
    rawDes.blocks.forEach(__ => {
      if (__.entityRanges.length <= 0) {
        let last = description_extend[description_extend.length - 1]
        if (!!last && last.field_type == 'text') {
          last.text = `${last.text}\n${__.text}`
        } else {
          description_extend.push({
            field_type: 'text',
            text: __.text
          })
        }
      }
    })

    return description_extend.map(__ => __?.text).join(" ")
  }

  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = htmlText;
  const text = tempDiv.textContent;
  if (text.endsWith("\n")) return text.slice(0, -1)
  return text
}