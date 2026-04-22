import { ContentState, EditorState, convertToRaw } from 'draft-js';
import htmlToDraft from 'html-to-draftjs';
import minBy from 'lodash/minBy';

const TYPE_DES = 'description'
const TYPE_TITLE = 'title'
const TITLE_GENERATED = TYPE_TITLE + "_generated"
const DES_GENERATED = TYPE_DES + "_generated"
const id_key = 1;

/** lấy string form data để truyền vào api generate */
const getContent = (htmlText, special_type) => {
    if (special_type == 1) {
        try {
            let description_extend = []
            let rawDes = convertToRaw(htmlText.getCurrentContent());
            rawDes.blocks.forEach(__ => {
                if (__.entityRanges.length > 0) {
                    description_extend.push({
                        field_type: 'image',
                        text: `<img src='${rawDes.entityMap[__.entityRanges[0]?.key]?.data?.src}' />`,
                        // image_info: {
                        //     sme_url: rawDes.entityMap[__.entityRanges[0]?.key]?.data?.src
                        // }
                    })
                } else {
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
        } catch (e) {
            console.log(e);
        }
    }

    // const tempDiv = document.createElement('div');
    // tempDiv.innerHTML = htmlText;
    // const text = tempDiv.textContent;
    // if (text.endsWith("\n")) return text.slice(0, -1)
    return htmlText
}

/** reverse data từ form về thành data để truyền vào api */
const reverseDescriptionExtend = (connector_channel_code, _description_extend, description) => {
    let description_extend = []
    try {
        if (connector_channel_code == 'shopee') {
            let rawDes = convertToRaw(_description_extend.getCurrentContent());
            rawDes.blocks.forEach(__ => {
                if (__.entityRanges.length > 0) {
                    description_extend.push({
                        field_type: 'image',
                        text: __.text,
                        image_info: {
                            sme_url: rawDes.entityMap[__.entityRanges[0]?.key]?.data?.src
                        }
                    })
                } else {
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
        }
    } catch (error) {
        description_extend.push({
            field_type: 'text',
            text: description || ""
        })
    }

    return description_extend
}

/** Lấy tên category từ Product */
const getCategoryName = (product) => {
    let category = '';
    if (product?.category?.length) {
        category = product?.category[product?.category.length - 1]?.display_name || '';
    }
    return category
}

/** convert data từ api thành data để truyền vào form */
const handleDescriptionExtend = (data, description) => {
    let description_extend = EditorState.createEmpty()
    if (data) {
        try {
            let hasItem = false;
            const blocksFromHtml = htmlToDraft(_.flatten(data.map(__ => {
                if (__.field_type == 'text') {
                    hasItem = true;
                    return (__.text || '').split('\n').map(__ => `<p>${__}</p>`)
                }
                if (!!__.image_info) {
                    return [`${!!hasItem ? '' : '<p></p>'}<img src="${__.image_info.sme_url || __.image_info.image_url}" alt="${__.image_info.sme_url || __.image_info.image_url}" style="height: auto;width: 100%"/><p></p>`]
                }
                return null
            })).filter(__ => !!__).join(''));

            const contentState = ContentState.createFromBlockArray(blocksFromHtml.contentBlocks, blocksFromHtml.entityMap);
            description_extend = EditorState.createWithContent(contentState)
        } catch (error) {
            console.log('error', error)
        }
    } else {
        try {
            const blocksFromHtml = htmlToDraft(`<p>${description || ""}</p>`);
            const contentState = ContentState.createFromBlockArray(blocksFromHtml.contentBlocks, blocksFromHtml.entityMap);
            description_extend = EditorState.createWithContent(contentState)
        } catch (error) {
            console.log(error);
        }
    }
    return description_extend
}

/** lấy mô tả để truyền vào form */
const getDescriptionComponent = (connector_channel_code, product, special_type) => {
    let description = product?.description;
    if (connector_channel_code != 'shopee') {
        description = product?.description_html;
    }
    else if (special_type == 1) {
        description = handleDescriptionExtend(product?.description_extend, product?.description)
    }
    return description
}

/** lấy hình ảnh sản phẩm */
const getAssetUrl = (product) => {
    if (!product.productAssets) {
        return null;
    }
    try {
        let imgOrigin = (product.productAssets || []).find(_asset => _asset.type == 4)

        if (!!imgOrigin && !!imgOrigin.template_image_url) {
            return imgOrigin.sme_url || imgOrigin.ref_url
        }

        let _asset = minBy(product.productAssets?.filter(_asset => _asset.type == 1), 'position')
        if (!!_asset) {
            return _asset.sme_url || _asset.ref_url
        }
        return null
    } catch (error) {
        return null
    }
}

/** lấy data keyword từ Product để truyền vào api */
const getKeyWord = (product, type) => {
    if (type == TYPE_TITLE) return product?.name;
    if (type == TYPE_DES) {
        const special_type = product?.special_type || product?.store?.special_type;
        if (special_type == 1 && product?.connector_channel_code == 'shopee') {
            return product?.description_extend?.map(d => {
                if (d?.field_type == 'text') return d?.text;
                if (d?.field_type == 'image') return !!d?.image_info?.sme_url ?
                    `<img src='${d?.image_info?.sme_url}' />` : "";
                return ''
            }).filter(d => !!d)?.join(", ")
        }
        else if (special_type != 1 && product?.connector_channel_code == 'shopee') {
            return product?.description
        }
        else {
            return product?.description_html
        }
    }
}

export { TYPE_DES, TYPE_TITLE, TITLE_GENERATED, DES_GENERATED, getCategoryName, id_key, handleDescriptionExtend, getContent, reverseDescriptionExtend, getAssetUrl, getDescriptionComponent, getKeyWord };