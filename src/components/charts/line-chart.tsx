'use strict';

'use client';

import React, { useEffect, useState } from 'react';
import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface ChartDataItem {
  [key: string]: string | number | boolean | null | undefined;
}

interface LineChartProps {
  data: ChartDataItem[];
  dataKey: string;
  category: string;
  color?: string;
  height?: number | string;
  xAxisKey?: string;
  valueFormatter?: (value: number) => string;
}

export default function LineChart({
  data,
  dataKey,
  category,
  color = '#3B82F6',
  height = 300,
  xAxisKey = 'name',
  valueFormatter = (value) => String(value),
}: LineChartProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div
        className="skeleton"
        style={{ width: '100%', height: typeof height === 'number' ? `${height}px` : height }}
      />
    );
  }

  return (
    <div style={{ width: '100%', height: typeof height === 'number' ? `${height}px` : height }}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsLineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
          <XAxis
            dataKey={xAxisKey}
            stroke="var(--text-tertiary)"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            dy={10}
          />
          <YAxis
            stroke="var(--text-tertiary)"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            tickFormatter={valueFormatter}
            dx={-10}
            domain={['auto', 'auto']}
          />
          <Tooltip
            contentStyle={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--border-radius-md)',
              color: 'var(--text-primary)',
              fontSize: 'var(--font-size-xs)',
              boxShadow: 'var(--shadow-md)',
            }}
            labelStyle={{ fontWeight: 600, marginBottom: '4px' }}
            formatter={(value: unknown) => [valueFormatter(value as number), category]}
          />
          <Line
            type="monotone"
            dataKey={dataKey}
            stroke={color}
            strokeWidth={2}
            activeDot={{ r: 6 }}
            dot={{ r: 3 }}
          />
        </RechartsLineChart>
      </ResponsiveContainer>
    </div>
  );
}
