'use strict';

'use client';

import React, { useEffect, useState } from 'react';
import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

interface DonutDataItem {
  name: string;
  value: number;
}

interface DonutChartProps {
  data: DonutDataItem[];
  colors?: string[];
  height?: number | string;
  valueFormatter?: (value: number) => string;
}

export default function DonutChart({
  data,
  colors = ['#3B82F6', '#06B6D4', '#10B981', '#F59E0B', '#F43F5E', '#8B5CF6'],
  height = 300,
  valueFormatter = (value) => String(value),
}: DonutChartProps) {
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

  // Filter out zero values to avoid empty slices
  const activeData = data.filter((item) => item.value > 0);

  return (
    <div style={{ width: '100%', height: typeof height === 'number' ? `${height}px` : height }}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsPieChart>
          <Tooltip
            contentStyle={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--border-radius-md)',
              color: 'var(--text-primary)',
              fontSize: 'var(--font-size-xs)',
              boxShadow: 'var(--shadow-md)',
            }}
            formatter={(value: unknown) => [valueFormatter(value as number), 'Value']}
          />
          <Legend
            verticalAlign="bottom"
            height={36}
            iconType="circle"
            iconSize={8}
            wrapperStyle={{
              fontSize: '11px',
              color: 'var(--text-secondary)',
            }}
          />
          <Pie
            data={activeData.length > 0 ? activeData : [{ name: 'No data', value: 1 }]}
            cx="50%"
            cy="50%"
            innerRadius="60%"
            outerRadius="80%"
            paddingAngle={3}
            dataKey="value"
          >
            {activeData.length > 0 ? (
              activeData.map((_entry, index) => (
                <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
              ))
            ) : (
              <Cell key="cell-empty" fill="var(--bg-elevated)" />
            )}
          </Pie>
        </RechartsPieChart>
      </ResponsiveContainer>
    </div>
  );
}
