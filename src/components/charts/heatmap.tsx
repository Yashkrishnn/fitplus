'use strict';

'use client';

import React, { useMemo } from 'react';

interface HeatmapProps {
  data: { date: string; value: number }[]; // date is YYYY-MM-DD
  year?: number;
}

const monthLabels = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export default function Heatmap({ data, year = new Date().getFullYear() }: HeatmapProps) {
  // Map value to intensity level (0 to 4)
  const dataMap = useMemo(() => {
    const map = new Map<string, number>();
    data.forEach((item) => {
      // Format to YYYY-MM-DD
      const dateStr = new Date(item.date).toISOString().split('T')[0];
      map.set(dateStr, item.value);
    });
    return map;
  }, [data]);

  // Generate calendar days for the given year
  const calendarGrid = useMemo(() => {
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31);
    
    // Adjust start date to previous Sunday to align rows (Sunday = 0)
    const startOffset = startDate.getDay();
    const days: Date[] = [];
    
    for (let i = startOffset; i > 0; i--) {
      const d = new Date(year, 0, 1 - i);
      days.push(d);
    }

    const current = new Date(startDate);
    while (current <= endDate) {
      days.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }

    // Pad end date to complete the last week (Saturday)
    const endOffset = 6 - endDate.getDay();
    for (let i = 1; i <= endOffset; i++) {
      const d = new Date(year, 11, 31 + i);
      days.push(d);
    }

    // Group into weeks (arrays of 7 days)
    const weeks: Date[][] = [];
    for (let i = 0; i < days.length; i += 7) {
      weeks.push(days.slice(i, i + 7));
    }

    return weeks;
  }, [year]);

  // Helper to get month label indices at week starts
  const monthLabelOffsets = useMemo(() => {
    const offsets: { month: string; index: number }[] = [];
    let lastMonth = -1;

    calendarGrid.forEach((week, index) => {
      const firstDayOfWeek = week[0];
      const month = firstDayOfWeek.getMonth();
      
      // If it's the first week of a new month, mark its column index
      if (month !== lastMonth && firstDayOfWeek.getFullYear() === year) {
        offsets.push({ month: monthLabels[month], index });
        lastMonth = month;
      }
    });

    return offsets;
  }, [calendarGrid, year]);

  const getIntensityColor = (value: number) => {
    if (value <= 0) return 'var(--bg-elevated)';
    if (value < 30) return 'rgba(16, 185, 129, 0.25)'; // Light emerald
    if (value < 60) return 'rgba(16, 185, 129, 0.5)';
    if (value < 90) return 'rgba(16, 185, 129, 0.75)';
    return 'rgba(16, 185, 129, 1)'; // Intense emerald
  };

  const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-3)',
        overflowX: 'auto',
        padding: 'var(--space-2) 0',
        width: '100%',
      }}
    >
      <div style={{ display: 'flex', minWidth: '720px', position: 'relative' }}>
        {/* Day of week labels */}
        <div
          style={{
            display: 'grid',
            gridTemplateRows: 'repeat(7, 10px)',
            gap: '3px',
            marginRight: '8px',
            marginTop: '20px',
            color: 'var(--text-tertiary)',
            fontSize: '9px',
            lineHeight: '10px',
          }}
        >
          {dayLabels.map((day, idx) => (
            <span key={day} style={{ visibility: idx % 2 === 1 ? 'visible' : 'hidden' }}>
              {day}
            </span>
          ))}
        </div>

        {/* Heatmap Grid */}
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          {/* Month Labels */}
          <div style={{ display: 'flex', height: '20px', position: 'relative', width: '100%' }}>
            {monthLabelOffsets.map((offset) => (
              <span
                key={`${offset.month}-${offset.index}`}
                style={{
                  position: 'absolute',
                  left: `${offset.index * 13}px`,
                  color: 'var(--text-secondary)',
                  fontSize: '10px',
                  fontWeight: 500,
                }}
              >
                {offset.month}
              </span>
            ))}
          </div>

          {/* Columns of Weeks */}
          <div style={{ display: 'flex', gap: '3px' }}>
            {calendarGrid.map((week, wIdx) => (
              <div key={`week-${wIdx}`} style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                {week.map((day) => {
                  const dateStr = day.toISOString().split('T')[0];
                  const value = dataMap.get(dateStr) || 0;
                  const isCurrentYear = day.getFullYear() === year;

                  return (
                    <div
                      key={dateStr}
                      className="tooltip"
                      data-tooltip={`${day.toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                      })}: ${value} mins workout`}
                      style={{
                        width: '10px',
                        height: '10px',
                        borderRadius: '2px',
                        background: getIntensityColor(value),
                        opacity: isCurrentYear ? 1 : 0.15,
                        transition: 'transform var(--transition-fast)',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.2)')}
                      onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-2)',
          fontSize: '10px',
          color: 'var(--text-tertiary)',
          justifyContent: 'flex-end',
        }}
      >
        <span>Less</span>
        <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: 'var(--bg-elevated)' }} />
        <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: 'rgba(16, 185, 129, 0.25)' }} />
        <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: 'rgba(16, 185, 129, 0.5)' }} />
        <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: 'rgba(16, 185, 129, 0.75)' }} />
        <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: 'rgba(16, 185, 129, 1)' }} />
        <span>More</span>
      </div>
    </div>
  );
}
