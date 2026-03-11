import React, { useMemo } from "react";
import { Select } from "antd";

const { Option } = Select;

/**
 * Reusable Select component with built-in mobile scroll fix.
 *
 * Props:
 * - options: array of { label, value }
 * - placeholder: string
 * - value: current selected value
 * - onChange: function
 * - allowSearch: boolean (default true)
 * - zIndex: number (optional, for stacked modals)
 * - popupClassName: string (optional extra class)
 */
const CustomSelect = ({
  options = [],
  placeholder = "Select option",
  value,
  onChange,
  allowSearch = true,
  // zIndex = 999,
  id,
  ...rest
}) => {
  const uniqueDropdownClass = useMemo(() => `custom-select-dropdown-${id}`, [id]);

  const handleDropdownVisibleChange = (open) => {
    if (open) {
      // Wait for dropdown to exist in the DOM
      requestAnimationFrame(() => {
        const dropdown = document.querySelector(`.${uniqueDropdownClass}`);
        console.log("found dropdown", dropdown);
        if (dropdown) {
          const stopScroll = (e) => e.stopPropagation();
          dropdown.addEventListener("touchmove", stopScroll, { passive: false });

          // Save for cleanup
          dropdown.dataset.cleanup = "true";
          dropdown._stopScroll = stopScroll;
        }
      });
    } else {
      const dropdown = document.querySelector(`.${uniqueDropdownClass}`);
      if (dropdown && dropdown.dataset.cleanup && dropdown._stopScroll) {
        dropdown.removeEventListener("touchmove", dropdown._stopScroll);
        delete dropdown._stopScroll;
        delete dropdown.dataset.cleanup;
      }
    }
  };

  return (
    <Select
      {...rest}
      showSearch={allowSearch}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      onDropdownVisibleChange={handleDropdownVisibleChange}
      popupMatchSelectWidth
      // virtual={false}
      className={`custom-select ${rest.className || ""}`}
      popupClassName={`custom-select-dropdown ${uniqueDropdownClass}`}
      getPopupContainer={(triggerNode) => triggerNode.parentNode}
      dropdownAlign={{
        points: ["tl", "bl"],
        offset: [0, 4],
        overflow: { adjustX: false, adjustY: false },
      }}
      dropdownStyle={{ position: "absolute" }}
      filterOption={(input, option) =>
        option?.children?.toLowerCase().includes(input.toLowerCase())
      }
    >
      {options.map((opt) => (
        <Option key={opt.value} value={opt.value}>
          {opt.label}
        </Option>
      ))}
    </Select>
  );
};

export default CustomSelect;
