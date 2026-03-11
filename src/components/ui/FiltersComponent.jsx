import { CheckOutlined, CloseOutlined, FilterOutlined, ClearOutlined } from '@ant-design/icons';
import { Radio, Modal, Button, Divider, Badge, Tooltip } from 'antd';
import React, { useState, useEffect } from 'react';

const FiltersComponent = ({ closeFilter, showFilter, onApply, filters, initialValues = {} }) => {
  const [selectedFilters, setSelectedFilters] = useState({});
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (showFilter) {
      const initialState = {};
      filters.forEach(filter => {
        initialState[filter.key] = initialValues[filter.key] ?? null;
      });
      setSelectedFilters(initialState);
      setHasChanges(false);
    }
  }, [filters, initialValues, showFilter]);

  // Check if there are any changes from initial values
  useEffect(() => { 
    const hasAnyChanges = Object.keys(selectedFilters).some(key => {
      return selectedFilters[key] !== (initialValues[key] ?? null);
    });
    setHasChanges(hasAnyChanges);
  }, [selectedFilters, initialValues]);

  const handleChange = (filterKey, value) => {
    setSelectedFilters(prev => ({
      ...prev,
      [filterKey]: value
    }));
  };

  const handleApply = () => {
    if (onApply) onApply(selectedFilters);
    closeFilter();
  };

  const handleReset = () => {
    const resetState = {};
    Object.keys(selectedFilters).forEach(key => {
      resetState[key] = null;
    });
    setSelectedFilters(resetState);
  };

  const handleCancel = () => {
    if (hasChanges) {
      Modal.confirm({
        title: 'Discard Changes?',
        content: 'You have unsaved changes. Are you sure you want to close without applying?',
        okText: 'Discard',
        cancelText: 'Stay',
        onOk: closeFilter,
        okButtonProps: {
          danger: true
        }
      });
    } else {
      closeFilter();
    }
  };

  // Count active filters
  const activeFiltersCount = Object.values(selectedFilters).filter(value => value !== null && value !== undefined).length;

  // Check if any filter has selected values
  const hasActiveFilters = activeFiltersCount > 0;

  return (
    <Modal
      title={
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FilterOutlined />
            <span>Filters</span>
            {activeFiltersCount > 0 && (
              <Badge count={activeFiltersCount} size="small" />
            )}
          </div>
        </div>
      }
      open={showFilter}
      onCancel={handleCancel}
      width={480}
      centered
      footer={null}
      closeIcon={<CloseOutlined />}
      className="filter-modal"
      maskClosable={!hasChanges}
      destroyOnClose={true}
    >
      <div className="py-4">
        {/* Filters Section */}
        <div className="space-y-6 max-h-[60vh] overflow-y-auto pr-2">
          {filters.map(({ label, key, options }, index) => (
            <div key={key}>
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h6 className="text-lightGray text-xs font-medium uppercase tracking-wide">
                    {label}
                  </h6>
                  {selectedFilters[key] && (
                    <Tooltip title="Clear this filter">
                      <Button
                        type="text"
                        size="small"
                        icon={<ClearOutlined />}
                        onClick={() => handleChange(key, null)}
                        className="text-lightGray hover:text-gray-600"
                      />
                    </Tooltip>
                  )}
                </div>
                
                <Radio.Group
                  onChange={(e) => handleChange(key, e.target.value)}
                  value={selectedFilters[key]}
                >
                  <div className="flex items-center gap-2 flex-wrap">
                    {options.map(opt => {
                      const optionId = `${key}-${opt.value}`;
                      const isSelected = selectedFilters[key] === opt.value;
                      
                      return (
                        <div
                          className={`
                            rounded-2xl cursor-pointer border-[1px] transition-all duration-200
                            ${isSelected 
                              ? 'border-primaryDark bg-primaryDark' 
                              : 'border-stroke hover:border-gray-400'
                            }
                            py-2 px-3 flex items-center gap-2 hover:shadow-sm
                          `}
                          key={optionId}
                        >
                          <Radio
                            id={optionId}
                            value={opt.value}
                            className="custom-rounded-radio"
                          />
                          <label
                            htmlFor={optionId}
                            className={`
                              text-sm cursor-pointer transition-colors
                              ${isSelected ? 'text-white font-medium' : 'text-lightGray'}
                            `}
                          >
                            {opt.label}
                          </label>
                        </div>
                      );
                    })}
                  </div>
                </Radio.Group>
              </div>
              
              {/* Add divider between filter groups except for the last one */}
              {index < filters.length - 1 && <Divider className="my-6" />}
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="mt-6 pt-4 border-t-[1px] border-stroke flex justify-between items-center gap-3">
          <Button
            onClick={handleReset}
            disabled={!hasActiveFilters}
            icon={<ClearOutlined />}
            className="flex items-center gap-1"
          >
            Reset All
          </Button>
          
          <div className="flex gap-2">
            <Button onClick={handleCancel}>
              Cancel
            </Button>
            <Button
              type="primary"
              onClick={handleApply}
              icon={<CheckOutlined />}
              className="bg-primaryDark border-primaryDark hover:bg-primaryDark hover:border-primaryDark"
              disabled={!hasChanges}
            >
              Apply Filters
              {activeFiltersCount > 0 && ` (${activeFiltersCount})`}
            </Button>
          </div>
        </div>

        {/* Status indicator */}
        {hasChanges && (
          <div className="mt-2 text-xs text-orange-600 text-center">
            You have unsaved changes
          </div>
        )}
      </div>
    </Modal>
  );
};

export default FiltersComponent;