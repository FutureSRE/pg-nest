import { cx } from './cx'
import EmptyState from './EmptyState'

/**
 * columns: [{ key, header, render?(row), className?, align?: 'right' }]
 */
export default function DataTable({ columns, rows, rowKey = 'id', empty, onRowClick, className, dense = false }) {
  if (!rows.length) {
    return empty ?? <EmptyState title="Nothing to show" description="No records match the current filters." />
  }

  return (
    <div className={cx('-mx-5 overflow-x-auto scrollbar-thin sm:-mx-6', className)}>
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={cx(
                  'px-3 py-3 text-xs font-semibold tracking-wide whitespace-nowrap text-slate-500 uppercase first:pl-5 last:pr-5 sm:first:pl-6 sm:last:pr-6',
                  col.align === 'right' ? 'text-right' : 'text-left',
                  col.className,
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row) => (
            <tr
              key={row[rowKey]}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={cx('transition-colors', onRowClick && 'cursor-pointer hover:bg-slate-50')}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={cx(
                    'px-3 whitespace-nowrap text-slate-700 first:pl-5 last:pr-5 sm:first:pl-6 sm:last:pr-6',
                    dense ? 'py-2.5' : 'py-3.5',
                    col.align === 'right' && 'text-right',
                    col.className,
                  )}
                >
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
