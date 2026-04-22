import { useMutation, useQuery } from '@apollo/client';
import { useFormikContext } from "formik";
import React, { useMemo, useState } from 'react';
import { useIntl } from "react-intl";
import CreatableSelect from 'react-select/creatable';
import { useToasts } from 'react-toast-notifications';
import mutate_scSaveFacetValues from '../../../../graphql/mutate_scSaveFacetValues';
import query_scFacets from '../../../../graphql/query_scFacets';

const FacetUnit = ({ store, prefix = '', currentFacet = {}, callback }) => {
    const { addToast, removeAllToasts } = useToasts();
    const { formatMessage } = useIntl();
    const { setFieldValue, values } = useFormikContext();
    const [facets, setFacets] = useState(currentFacet)

    const { data: dataFacets, loading: loadingFc } = useQuery(query_scFacets, {
        variables: {
            connector_channel_code: store?.connector_channel_code,
            store_id: store?.value
        },
    });

    const [saveFacet, { loading: loadingCreateFc }] = useMutation(mutate_scSaveFacetValues, { refetchQueries: ['scFacets'] })

    const __facets = useMemo(() => {
        return dataFacets?.scFacets || [];
        // return sample_facet
    }, [dataFacets])

    return <>
        {__facets.map((fc, indx) => {
            return <div key={indx}>
                <label className={`col-form-label`}>{fc?.name}:</label>
                <CreatableSelect
                    placeholder={"Chọn " + (fc?.name || '').toLowerCase()}
                    isClearable
                    isDisabled={loadingCreateFc || loadingFc}
                    isLoading={loadingCreateFc || loadingFc}
                    value={facets?.[fc?.id]}
                    onChange={async value => {
                        const _facets = { ...values?.facets }
                        if (!value) {
                            setFacets(prev => ({
                                ...prev,
                                [fc?.id]: null
                            }));
                            _facets[prefix + fc?.id] = null;
                            !!callback && callback(_facets)
                            setFieldValue('facets', _facets)
                            return;
                        }
                        if (value?.label?.trim()?.length > 255) {
                            removeAllToasts();
                            addToast(formatMessage({ defaultMessage: 'Giá trị thuộc tính tối đa chỉ được 255 ký tự' }), { appearance: 'error' });
                            return;
                        }
                        if (!(fc.facetValues ?? [])?.some(_ => _?.id == value?.value)) {
                            // nếu là tạo mới thì gọi api tạo tag luôn
                            let res = await saveFacet({
                                variables: {
                                    connector_channel_code: store?.connector_channel_code,
                                    facet_key: fc.key,
                                    facet_value: value?.label,
                                    store_id: store?.value
                                }
                            })
                            if (!res?.data?.scSaveFacetValues?.id) {
                                addToast(formatMessage({ defaultMessage: "Tạo giá trị thuộc tính không thành công!" }), { appearance: 'error' })
                                return;
                            }
                            value.value = res?.data?.scSaveFacetValues?.id; // gán qua tham chiếu
                        }

                        _facets[prefix + fc?.id] = {
                            sc_facet_id: fc?.id,
                            sc_facet_name: fc?.name,
                            sc_facet_value: value?.label,
                            sc_facet_value_id: value?.value,
                            sc_facet_value_ref_id: value?.ref_id
                        }
                        setFacets(prev => ({
                            ...prev,
                            [fc?.id]: {
                                label: value.label,
                                value: value.value,
                            }
                        }))
                        !!callback && callback(_facets)
                        setFieldValue('facets', _facets)
                    }}
                    options={(fc?.facetValues || [])?.map(_ => ({ value: _?.id, label: _?.value, ref_id: _?.ref_id }))}
                    formatCreateLabel={(inputValue) => formatMessage({ defaultMessage: "Tạo mới: {value}" }, { value: inputValue })}
                />

            </div>
        })}
    </>
}
export default FacetUnit

const sample_facet = [
    {
        "id": "1",
        "key": "supplier",
        "name": "Nhà cung cấp",
        "connector_channel_code": "haravan",
        "store_id": null,
        "sme_id": 250,
        "created_at": null,
        "updated_at": null,
        "facetValues": []
    },
    {
        "id": "2",
        "key": "product_type",
        "name": "Loại",
        "connector_channel_code": "haravan",
        "store_id": 718,
        "sme_id": 250,
        "created_at": null,
        "updated_at": null,
        "facetValues": [
            {
                "id": "5",
                "value": "product_type",
                "ref_id": "product_type",
                "facet_id": 2
            },
            {
                "id": "6",
                "value": "Đẹp",
                "ref_id": "Đẹp",
                "facet_id": 2
            },
            {
                "id": "7",
                "value": "Snowboard",
                "ref_id": "Snowboard",
                "facet_id": 2
            },
            {
                "id": "8",
                "value": "fdsaf",
                "ref_id": "fdsaf",
                "facet_id": 2
            },
            {
                "id": "9",
                "value": "loai sp",
                "ref_id": "loai sp",
                "facet_id": 2
            },
            {
                "id": "10",
                "value": "loai sp",
                "ref_id": "loai sp",
                "facet_id": 2
            },
            {
                "id": "11",
                "value": "Áo thun",
                "ref_id": "Áo thun",
                "facet_id": 2
            },
            {
                "id": "12",
                "value": "Khác",
                "ref_id": "Khác",
                "facet_id": 2
            }
        ]
    }
]