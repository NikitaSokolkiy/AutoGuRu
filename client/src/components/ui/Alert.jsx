import { 
  CheckCircleIcon, 
  ExclamationTriangleIcon, 
  InformationCircleIcon,
  XCircleIcon,
  XMarkIcon 
} from '@heroicons/react/24/outline';

export default function Alert({ 
  type = "info",
  title,
  children,
  onClose,
  className = "",
}) {
  const types = {
    success: {
      container: "bg-green-50 border-green-200 text-green-800",
      icon: CheckCircleIcon,
      iconColor: "text-green-600",
    },
    error: {
      container: "bg-red-50 border-red-200 text-red-800",
      icon: XCircleIcon,
      iconColor: "text-red-600",
    },
    warning: {
      container: "bg-yellow-50 border-yellow-200 text-yellow-800",
      icon: ExclamationTriangleIcon,
      iconColor: "text-yellow-600",
    },
    info: {
      container: "bg-blue-50 border-blue-200 text-blue-800",
      icon: InformationCircleIcon,
      iconColor: "text-blue-600",
    },
  };

  const config = types[type];
  const Icon = config.icon;

  return (
    <div 
      className={`
        relative rounded-lg border p-4
        ${config.container}
        ${className}
      `}
    >
      <div className="flex items-start">
        <Icon className={`h-5 w-5 ${config.iconColor} mr-3 flex-shrink-0 mt-0.5`} />
        
        <div className="flex-1">
          {title && (
            <h3 className="text-sm font-semibold mb-1">
              {title}
            </h3>
          )}
          <div className="text-sm">
            {children}
          </div>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className={`
              ml-3 flex-shrink-0
              ${config.iconColor}
              hover:opacity-70 transition-opacity
            `}
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>
  );
}

