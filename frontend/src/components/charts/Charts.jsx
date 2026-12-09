import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const CHART_COLORS = ['#256b70', '#4aa1a4', '#ee9f25', '#7c8db5', '#c06c84', '#94a3b8']

const axisProps = {
  tickLine: false,
  axisLine: false,
  tick: { fill: '#64748b', fontSize: 12 },
}

function ChartTooltip({ active, payload, label, formatter }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg">
      {label !== undefined && <p className="mb-1 font-semibold text-slate-900">{label}</p>}
      {payload.map((item) => (
        <p key={item.dataKey ?? item.name} className="flex items-center gap-2 text-slate-600">
          <span className="size-2 rounded-full" style={{ backgroundColor: item.color ?? item.payload?.fill }} />
          {item.name}: <span className="font-medium text-slate-900">{formatter ? formatter(item.value) : item.value}</span>
        </p>
      ))}
    </div>
  )
}

/** series = [{ key, name, color? }] */
export function TrendAreaChart({ data, xKey = 'month', series, height = 280, valueFormatter, yFormatter }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
        <defs>
          {series.map((s, i) => (
            <linearGradient key={s.key} id={`grad-${s.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color ?? CHART_COLORS[i]} stopOpacity={0.25} />
              <stop offset="100%" stopColor={s.color ?? CHART_COLORS[i]} stopOpacity={0} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="3 3" />
        <XAxis dataKey={xKey} {...axisProps} />
        <YAxis {...axisProps} tickFormatter={yFormatter} width={56} />
        <Tooltip content={<ChartTooltip formatter={valueFormatter} />} />
        {series.length > 1 && <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />}
        {series.map((s, i) => (
          <Area
            key={s.key}
            type="monotone"
            dataKey={s.key}
            name={s.name}
            stroke={s.color ?? CHART_COLORS[i]}
            strokeWidth={2}
            fill={`url(#grad-${s.key})`}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function SimpleBarChart({ data, xKey, series, height = 280, valueFormatter, yFormatter, layout = 'horizontal', stacked = false }) {
  const vertical = layout === 'vertical'
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout={layout} margin={{ top: 8, right: 8, left: vertical ? 8 : -8, bottom: 0 }} barGap={4}>
        <CartesianGrid vertical={vertical} horizontal={!vertical} stroke="#e2e8f0" strokeDasharray="3 3" />
        {vertical ? (
          <>
            <XAxis type="number" {...axisProps} tickFormatter={yFormatter} />
            <YAxis type="category" dataKey={xKey} {...axisProps} width={110} />
          </>
        ) : (
          <>
            <XAxis dataKey={xKey} {...axisProps} />
            <YAxis {...axisProps} tickFormatter={yFormatter} width={56} />
          </>
        )}
        <Tooltip cursor={{ fill: '#f1f5f9' }} content={<ChartTooltip formatter={valueFormatter} />} />
        {series.length > 1 && <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />}
        {series.map((s, i) => (
          <Bar
            key={s.key}
            dataKey={s.key}
            name={s.name}
            fill={s.color ?? CHART_COLORS[i]}
            radius={stacked ? 0 : vertical ? [0, 6, 6, 0] : [6, 6, 0, 0]}
            stackId={stacked ? 'stack' : undefined}
            maxBarSize={36}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  )
}

export function SimpleLineChart({ data, xKey = 'month', series, height = 280, valueFormatter, yFormatter }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="3 3" />
        <XAxis dataKey={xKey} {...axisProps} />
        <YAxis {...axisProps} tickFormatter={yFormatter} width={56} />
        <Tooltip content={<ChartTooltip formatter={valueFormatter} />} />
        {series.length > 1 && <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />}
        {series.map((s, i) => (
          <Line
            key={s.key}
            type="monotone"
            dataKey={s.key}
            name={s.name}
            stroke={s.color ?? CHART_COLORS[i]}
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 5 }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  )
}

export function DonutChart({ data, nameKey = 'name', valueKey = 'value', height = 240, valueFormatter, centerLabel, centerValue }) {
  return (
    <div className="relative" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Tooltip content={<ChartTooltip formatter={valueFormatter} />} />
          <Pie data={data} dataKey={valueKey} nameKey={nameKey} innerRadius="62%" outerRadius="88%" paddingAngle={2} stroke="none">
            {data.map((entry, i) => (
              <Cell key={entry[nameKey]} fill={CHART_COLORS[i % CHART_COLORS.length]} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      {centerValue !== undefined && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold text-slate-900">{centerValue}</span>
          {centerLabel && <span className="text-xs text-slate-500">{centerLabel}</span>}
        </div>
      )}
    </div>
  )
}

export function ChartLegend({ items }) {
  return (
    <ul className="space-y-2 text-sm">
      {items.map((item, i) => (
        <li key={item.label} className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-slate-600">
            <span className="size-2.5 rounded-full" style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }} />
            {item.label}
          </span>
          <span className="font-medium text-slate-900 tabular-nums">{item.value}</span>
        </li>
      ))}
    </ul>
  )
}
