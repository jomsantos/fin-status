import type { ViewMode } from '../lib/finance';

export function PeriodControls({
  periodLabel,
  periodHint,
  view,
  onMove,
  onSelectView,
}: {
  periodLabel: string;
  periodHint: string;
  view: ViewMode;
  onMove: (direction: -1 | 1) => void;
  onSelectView: (view: ViewMode) => void;
}) {
  return (
    <section className="controls-row">
      <div className="period-control">
        <button type="button" aria-label="Previous period" onClick={() => onMove(-1)}>
          ‹
        </button>
        <strong id="periodLabel">{periodLabel}</strong>
        <button type="button" aria-label="Next period" onClick={() => onMove(1)}>
          ›
        </button>
      </div>
      <fieldset className="view-switch">
        <legend className="visually-hidden">Comparison view</legend>
        <button type="button" className={view === 'month' ? 'selected' : ''} onClick={() => onSelectView('month')}>
          Month
        </button>
        <button type="button" className={view === 'year' ? 'selected' : ''} onClick={() => onSelectView('year')}>
          Year
        </button>
      </fieldset>
      <span className="period-hint" id="periodHint">
        {periodHint}
      </span>
    </section>
  );
}
