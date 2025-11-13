export default function Table({ 
  headers = [], 
  rows = [],
  hoverable = true,
  striped = false,
  compact = false,
  loading = false,
  emptyMessage = "Нет данных для отображения",
}) {
  const cellPadding = compact ? "px-3 py-2" : "px-4 py-3";
  const hoverClass = hoverable ? "hover:bg-gray-50" : "";
  
  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200">
      <table className="w-full border-collapse">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            {headers.map((header, i) => (
              <th
                key={i}
                className={`
                  ${cellPadding}
                  text-left text-sm font-semibold text-gray-700
                  whitespace-nowrap
                `}
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={headers.length}
                className="px-4 py-12 text-center text-gray-500"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row, i) => (
              <tr
                key={i}
                className={`
                  ${hoverClass}
                  ${striped && i % 2 === 1 ? 'bg-gray-50' : ''}
                  transition-colors duration-150
                `}
              >
                {row.map((cell, j) => (
                  <td
                    key={j}
                    className={`
                      ${cellPadding}
                      text-sm text-gray-700
                    `}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

