import React, { memo, forwardRef } from 'react';

const Card = memo(forwardRef(({
  title,
  extra,
  children,
  className,
  bodyClassName,
  headClassName,
  bordered = false,
  hoverable = false,
  size,
  cover,
  actions,
  style,
  bodyStyle,
  headStyle,
  isCardInline = false,
  hideScrollbar = true,
  overFlowX = true,
  ...rest
}, ref) => {
  const baseClass = isCardInline
    ? 'tw-w-full tw-bg-white tw-rounded-t-lg tw-shadow-[0_-1px_3px_0_rgba(0,0,0,0.08)]'
    : 'tw-w-full tw-bg-white tw-rounded-lg tw-shadow-sm';
  const borderClass = bordered ? 'tw-border tw-border-gray-200' : '';
  const hoverClass = hoverable ? 'hover:tw-shadow-md tw-transition-shadow tw-duration-200' : '';
  const sizeClass = size === 'small' ? '' : '';
  const scrollbarClass = hideScrollbar ? '[&::-webkit-scrollbar]:tw-hidden' : '';
  const overflowClass = overFlowX ? 'tw-overflow-x-scroll' : '';

  const hasHead = title || extra;

  return (
    <div
      ref={ref}
      className={`${baseClass} ${borderClass} ${hoverClass} ${sizeClass} ${scrollbarClass} ${className || ''} ${overflowClass}`}
      style={{
        ...(hideScrollbar && { scrollbarWidth: 'none', msOverflowStyle: 'none' }),
        ...style,
      }}
      {...rest}
    >
      {cover && (
        <div className="tw-rounded-t-lg tw-overflow-hidden">
          {cover}
        </div>
      )}

      {hasHead && (
        <div
          className={`tw-flex tw-items-center tw-justify-between tw-p-4 tw-border-b tw-border-gray-200 ${size === 'small' ? 'tw-py-2' : 'tw-py-4'
            } ${headClassName || ''}`}
          style={headStyle}
        >
          <div className={`tw-font-semibold tw-text-gray-900 ${size === 'small' ? 'tw-text-sm' : 'tw-text-base'}`}>
            {title}
          </div>
          {extra && <div>{extra}</div>}
        </div>
      )}

      <div
        className={`${size === 'small' ? 'tw-p-4' : 'tw-p-4'} ${bodyClassName || ''}`}
        style={bodyStyle}
      >
        {children}
      </div>

      {actions && actions.length > 0 && (
        <div className="tw-border-t tw-border-gray-200 tw-flex tw-items-center tw-divide-x tw-divide-gray-200">
          {actions.map((action, idx) => (
            <div
              key={idx}
              className="tw-flex-1 tw-flex tw-items-center tw-justify-center tw-py-3 tw-cursor-pointer tw-text-gray-500 hover:tw-text-gray-700 tw-transition-colors"
            >
              {action}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}));

const Meta = memo(({ avatar, title, description, className, style }) => (
  <div className={`tw-flex tw-gap-3 ${className || ''}`} style={style}>
    {avatar && <div className="tw-flex-shrink-0">{avatar}</div>}
    <div className="tw-flex-1 tw-min-w-0">
      {title && (
        <div className="tw-font-medium tw-text-gray-900 tw-text-sm">{title}</div>
      )}
      {description && (
        <div className="tw-text-gray-500 tw-text-xs tw-mt-1">{description}</div>
      )}
    </div>
  </div>
));

Card.Meta = Meta;

export default Card;
