import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LabelList,
} from 'recharts';
import { TrendingUp } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export interface PacePoint {
  durationLabel: string;
  durationMinutes: number;
  pace: number; // min/km
  distanceKm?: number;
  label?: string;
}

interface PaceProgressChartProps {
  data: PacePoint[];
  title?: string;
  subtitle?: string;
  variant?: 'card' | 'glass';
  height?: number;
}

export function formatPaceMinSec(pace: number): string {
  if (!Number.isFinite(pace) || pace <= 0) return '-';
  const totalSeconds = Math.round(pace * 60);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function formatDurationLabel(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function summarizeIntoBlocks(data: PacePoint[], maxBlocks = 5): PacePoint[] {
  if (data.length <= maxBlocks) {
    return data.map((point, idx) => ({
      ...point,
      label: point.label || `Bloco ${idx + 1}`,
    }));
  }

  const blocks: PacePoint[] = [];
  const chunkSize = data.length / maxBlocks;

  for (let i = 0; i < maxBlocks; i++) {
    const start = Math.floor(i * chunkSize);
    const end = i === maxBlocks - 1 ? data.length : Math.floor((i + 1) * chunkSize);
    const slice = data.slice(start, Math.max(start + 1, end));
    const avgPace =
      slice.reduce((sum, item) => sum + item.pace, 0) / slice.length;
    const last = slice[slice.length - 1];

    blocks.push({
      durationLabel: last.durationLabel,
      durationMinutes: last.durationMinutes,
      pace: Number(avgPace.toFixed(2)),
      distanceKm: last.distanceKm,
      label: `Bloco ${i + 1}`,
    });
  }

  return blocks;
}

export function PaceProgressChart({
  data,
  title = 'Ritmo em Blocos',
  variant = 'card',
  height = 115,
}: PaceProgressChartProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const isGlass = variant === 'glass';

  if (!data || data.length === 0) {
    return null;
  }

  const blocks = summarizeIntoBlocks(data, 5).map((block) => ({
    ...block,
    paceFormatted: formatPaceMinSec(block.pace),
  }));

  const paces = blocks.map((b) => b.pace).filter((p) => Number.isFinite(p) && p > 0);
  const avgPace =
    paces.length > 0 ? paces.reduce((sum, p) => sum + p, 0) / paces.length : 0;
  const bestPace = paces.length > 0 ? Math.min(...paces) : 0;
  const maxPace = paces.length > 0 ? Math.max(...paces) : 8;
  const minPace = paces.length > 0 ? Math.min(...paces) : 4;

  const axisColor = isGlass
    ? 'rgba(255, 255, 255, 0.78)'
    : isDark
    ? '#94a3b8'
    : '#64748b';
  const valueLabelColor = isGlass
    ? '#ffffff'
    : isDark
    ? '#e2e8f0'
    : '#1e293b';

  const defaultBarColor = isGlass
    ? 'rgba(255, 255, 255, 0.55)'
    : isDark
    ? '#7c3aed'
    : '#8b5cf6';
  const bestBarColor = isGlass
    ? '#fde047'
    : isDark
    ? '#60a5fa'
    : '#2563eb';

  const containerClasses = isGlass
    ? 'bg-white/10 backdrop-blur-lg rounded-2xl p-4 text-white'
    : 'bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-4 shadow-md transition-colors';

  return (
    <div className={containerClasses}>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <h3
          className={`text-sm font-bold flex items-center gap-1.5 whitespace-nowrap ${
            isGlass ? 'text-white' : 'text-gray-900 dark:text-slate-100'
          }`}
        >
          <TrendingUp
            size={16}
            className={
              isGlass
                ? 'text-yellow-300'
                : 'text-purple-600 dark:text-purple-400'
            }
          />
          {title}
        </h3>

        <div className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-bold tabular-nums">
          <span
            className={`px-2 py-0.5 rounded-md whitespace-nowrap ${
              isGlass
                ? 'bg-white/15 text-white'
                : 'bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300'
            }`}
          >
            Médio {formatPaceMinSec(avgPace)}
          </span>
          <span
            className={`px-2 py-0.5 rounded-md whitespace-nowrap ${
              isGlass
                ? 'bg-yellow-300/20 text-yellow-200'
                : 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300'
            }`}
          >
            Melhor {formatPaceMinSec(bestPace)}
          </span>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={height}>
        <BarChart
          data={blocks}
          margin={{ top: 18, right: 4, left: 4, bottom: 0 }}
          barCategoryGap="18%"
        >
          <XAxis
            dataKey="durationLabel"
            axisLine={false}
            tickLine={false}
            tick={{ fill: axisColor, fontSize: 11 }}
            dy={2}
          />
          <YAxis
            hide
            domain={[Math.max(0, minPace - 0.8), maxPace + 0.35]}
          />
          <Tooltip
            cursor={{
              fill: isGlass
                ? 'rgba(255, 255, 255, 0.08)'
                : isDark
                ? 'rgba(148, 163, 184, 0.08)'
                : 'rgba(139, 92, 246, 0.08)',
              radius: 8,
            }}
            content={({ active, payload }) => {
              if (!active || !payload || !payload.length) return null;
              const point = payload[0].payload as PacePoint;
              return (
                <div
                  className={`rounded-lg px-2.5 py-1.5 text-xs shadow-lg border ${
                    isDark || isGlass
                      ? 'bg-slate-900/95 border-slate-700 text-slate-100'
                      : 'bg-white border-gray-200 text-gray-900'
                  }`}
                >
                  <div className="font-semibold">
                    {point.label} • {point.durationLabel}
                  </div>
                  <div className="tabular-nums">
                    Ritmo: <span className="font-semibold">{formatPaceMinSec(point.pace)} /km</span>
                  </div>
                </div>
              );
            }}
          />
          <Bar
            dataKey="pace"
            radius={[8, 8, 8, 8]}
            maxBarSize={48}
            isAnimationActive={false}
          >
            <LabelList
              dataKey="paceFormatted"
              position="top"
              fill={valueLabelColor}
              fontSize={11}
              fontWeight={600}
              offset={5}
            />
            {blocks.map((entry, idx) => (
              <Cell
                key={`block-${idx}`}
                fill={entry.pace === bestPace ? bestBarColor : defaultBarColor}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
