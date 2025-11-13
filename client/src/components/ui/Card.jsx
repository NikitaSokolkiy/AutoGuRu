export default function Card({ 
  title, 
  subtitle, 
  children, 
  className = "",
  hoverable = false,
  padding = "default",
  headerAction,
  footer,
}) {
  const paddingClasses = {
    none: "",
    sm: "p-3",
    default: "p-4",
    lg: "p-6",
    xl: "p-8",
  };

  const hoverClass = hoverable ? "hover:shadow-lg transition-shadow duration-200" : "";

  return (
    <div className={`bg-white shadow-soft border border-gray-200 rounded-xl ${hoverClass} ${className}`}>
      {/* Header */}
      {(title || subtitle || headerAction) && (
        <div className={`border-b border-gray-200 ${paddingClasses[padding]}`}>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              {title && (
                <h3 className="text-lg font-semibold text-textDark">
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className="text-gray-500 text-sm mt-1">
                  {subtitle}
                </p>
              )}
            </div>
            {headerAction && (
              <div className="ml-4">
                {headerAction}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Content */}
      <div className={paddingClasses[padding]}>
        {children}
      </div>

      {/* Footer */}
      {footer && (
        <div className={`border-t border-gray-200 ${paddingClasses[padding]} bg-gray-50 rounded-b-xl`}>
          {footer}
        </div>
      )}
    </div>
  );
}

