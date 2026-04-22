import React, { useEffect, useState } from 'react';
import { useIntl } from 'react-intl';
import { useHistory } from 'react-router-dom';
import { Formik, Field, useFormikContext } from 'formik';
import { useFacetContext } from '../../context/FacetContext';
import { InputVertical } from '../../../../../ui/common';
import { DropdownWrapper } from '../../../../../ui/common/Dropdown';
import { Button } from '../../../../../ui/common/Button';
import { Tab } from '../../../../../ui/common';
import { Alert } from '../../../../../ui/common';

const SearchInputSync = ({ searchValue, setSearchValue, placeholder }) => {
    const { setFieldValue, values } = useFormikContext();

    useEffect(() => {
        if (searchValue !== values.search) {
            setFieldValue('search', searchValue || '', false);
        }
    }, [searchValue]);

    return (
        <Field
            name="search"
            component={InputVertical}
            type="text"
            labelPosition="outside"
            label="Tìm kiếm"
            placeholder={placeholder}
            leftIcon={<i className="flaticon2-search-1" style={{ fontSize: '16px' }}></i>}
            rightIcon={<i className="flaticon2-search-1" style={{ fontSize: '16px' }}></i>}
            onChangeValue={(value) => {
                setSearchValue(value);
            }}
            addOnRight="px"
            // countChar={true}
            maxChar={100}
            size="small"
            required={true}
            // loading={true}
            // disabled={true}
            withFeedbackLabel={true}
            style={{ width: '100%' }}
        />
    );
};

const FacetHeader = () => {
    const { formatMessage } = useIntl();
    const history = useHistory();
    const { searchValue, setSearchValue } = useFacetContext();
    const [activeTab, setActiveTab] = useState('tab1');

    const tabs = [
        {
            value: 'tab1',
            label: { defaultMessage: 'Tab 1' },
            path: '/website/facets',
            isActive: (tab) => activeTab === tab.value,
            onClick: (tab) => {
                setActiveTab(tab.value);
                console.log('Tab 1 clicked');
            },
        },
        {
            value: 'tab2',
            label: { defaultMessage: 'Tab 2' },
            path: '/website/facets',
            isActive: (tab) => activeTab === tab.value,
            onClick: (tab) => {
                setActiveTab(tab.value);
                console.log('Tab 2 clicked');
            },
        },
        {
            value: 'tab3',
            label: { defaultMessage: 'Tab 3' },
            path: '/website/facets',
            isActive: (tab) => activeTab === tab.value,
            onClick: (tab) => {
                setActiveTab(tab.value);
                console.log('Tab 3 clicked');
            },
        },
    ];

    return (
        <div>
            <div style={{ marginBottom: '24px' }}>
                <Tab
                    tabs={tabs}
                    size="large"
                />
            </div>
            <div style={{ marginBottom: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <Alert
                    type="error"
                    title="Alert title"
                    message="Interactively monetize corporate alignments and fully tested niche markets."
                    onClose={() => console.log('Error alert closed')}
                />
                <Alert
                    type="info"
                    title="Alert title"
                    message="Interactively monetize corporate alignments and fully tested niche markets."
                    onClose={() => console.log('Info alert closed')}
                />
                <Alert
                    type="success"
                    title="Alert title"
                    onClose={() => console.log('Success alert closed')}
                />
                <Alert
                    type="warning"
                    title="Alert title"
                    onClose={() => console.log('Warning alert closed')}
                />
            </div>
            <div style={{
                display: 'flex',
                width: '100%',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '12px 0',
                gap: '12px'
            }}>
                <div style={{ width: '400px' }}>
                    <Formik
                        initialValues={{ search: searchValue || '' }}
                        enableReinitialize
                        onSubmit={() => { }}
                    >
                        <SearchInputSync
                            searchValue={searchValue}
                            setSearchValue={setSearchValue}
                            placeholder={formatMessage({ defaultMessage: "Tìm kiếm theo tên hoặc mã Facet" })}
                        />
                    </Formik>
                </div>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <DropdownWrapper
                        toggle={formatMessage({ defaultMessage: "Chọn" })}
                        toggleProps={{ className: "btn-outline-secondary btn-sm" }}
                        options={[
                            {
                                label: formatMessage({ defaultMessage: "Tùy chọn 1" }),
                                onClick: () => {
                                    console.log('Option 1 clicked');
                                },
                                className: "d-flex text-back",
                                condition: true
                            },
                            {
                                label: formatMessage({ defaultMessage: "Tùy chọn 2" }),
                                onClick: () => {
                                    console.log('Option 2 clicked');
                                },
                                className: "d-flex text-back",
                                condition: true
                            },
                            {
                                label: formatMessage({ defaultMessage: "Tùy chọn 3" }),
                                onClick: () => {
                                    console.log('Option 3 clicked');
                                },
                                className: "d-flex text-back",
                                condition: false // Option này sẽ bị ẩn
                            }
                        ]}
                    />
                    <Button
                        variant="primary"
                        size="small"
                        onClick={() => history.push('/website/create-facet')}
                    >
                        {formatMessage({ defaultMessage: "Tạo Facet mới" })}
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default FacetHeader;
