import React from 'react';

const groupBase = 'tw-flex tw-flex-wrap tw-items-center';
const btnBase =
  'tw-inline-flex tw-items-center tw-gap-2 tw-h-8 tw-py-2 tw-rounded-full tw-border tw-bg-white tw-text-sm tw-font-normal tw-cursor-pointer tw-transition tw-duration-200';
const btnDefault = 'tw-border-line tw-text-body';
const btnSelected = 'tw-border-primary tw-text-primary';
const btnHover = 'hover:tw-bg-bg-hover-subtle';
const btnDisabled = 'disabled:tw-cursor-not-allowed disabled:tw-opacity-60';

export function RadioButtonGroup({
  options = [],
  value,
  onChange,
  name,
  direction = 'row',
  gap = '10px',
  disabled = false,
}) {
  return (
    <div
      className={groupBase}
      role="radiogroup"
      aria-label={name}
      style={{
        flexDirection: direction === 'column' ? 'column' : 'row',
        gap,
      }}
    >
      {options.map((opt) => {
        const selected = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled}
            className={`${btnBase} ${selected ? btnSelected : `${btnDefault} ${btnHover}`} ${btnDisabled}`}
            onClick={() => !disabled && onChange?.(opt.value)}
            style={{ paddingLeft: '10px', paddingRight: '10px' }}
          >
            {opt.icon != null && (
              <span className="tw-inline-flex tw-shrink-0 tw-w-5 tw-h-5 tw-items-center tw-justify-center">
                {typeof opt.icon === 'string' ? (
                  <img src={opt.icon} alt="" className="tw-w-5 tw-h-5 tw-object-contain" />
                ) : (
                  opt.icon
                )}
              </span>
            )}
            <span className="tw-inline-flex tw-items-baseline tw-gap-1">
              <span className="tw-font-normal">{opt.label}</span>
              {opt.secondaryLabel != null && (
                <span className="tw-font-normal tw-opacity-90"> {opt.secondaryLabel}</span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
