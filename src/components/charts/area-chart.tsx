'use strict';

'use client';

import React, { useEffect, useState } from 'react';
import {
  AreaChart as RechartsAreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface ChartDataItem {
  [key: string]: string | number | boolean | null | undefined;
}

interface AreaChartProps {
  data: ChartDataItem[];
  dataKey: string;
  category: string;
  colors?: [string, string]; // [start, stop]
  height?: number | string;
  xAxisKey?: string;
  valueFormatter?: (value: number) => string;
}

export default function AreaChart({
  data,
  dataKey,
  category,
  colors = ['#3B82F6', '#06B6D4'],
  height = 300,
  xAxisKey = 'name',
  valueFormatter = (value) => String(value),
}: AreaChartProps) {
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
        <RechartsAreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={colors[0]} stopOpacity={0.2} />
              <stop offset="95%" stopColor={colors[1]} stopOpacity={0.0} />
            </linearGradient>
          </defs>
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
          <Area
            type="monotone"
            dataKey={dataKey}
            stroke={colors[0]}
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#colorArea)"
          />
        </RechartsAreaChart>
      </ResponsiveContainer>
    </div>
  );
}
