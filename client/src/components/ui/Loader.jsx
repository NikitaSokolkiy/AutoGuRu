export default function Loader({ 
  size = "md", 
  text,
  fullScreen = false,
}) {
  const sizes = {
    sm: "h-6 w-6",
    md: "h-10 w-10",
    lg: "h-16 w-16",
    xl: "h-24 w-24",
  };

  const content = (
    <div className="flex flex-col items-center justify-center gap-4">
      <div 
        className={`
          ${sizes[size]}
          border-4 border-primary-200 border-t-primary-600
          rounded-full animate-spin
        `}
      />
      {text && (
        <p className="text-gray-600 text-sm font-medium">
          {text}
        </p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-50">
        {content}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center py-12">
      {content}
    </div>
  );
}

export function Spinner({ size = "md", className = "" }) {
  const sizes = {
    sm: "h-4 w-4",
    md: "h-6 w-6",
    lg: "h-8 w-8",
  };

  return (
    <div 
      className={`
        ${sizes[size]}
        border-2 border-current border-t-transparent
        rounded-full animate-spin
        ${className}
      `}
    />
  );
}

