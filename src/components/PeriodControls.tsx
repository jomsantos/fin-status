import type { ViewMode } from '../lib/finance';
import { useLocale } from '../lib/locale';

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
  const { text } = useLocale();
  return (
    <section className="controls-row">
      <div className="period-control">
        <button type="button" aria-label={text.previousPeriod} onClick={() => onMove(-1)}>
          ‹
        </button>
        <strong id="periodLabel">{periodLabel}</strong>
        <button type="button" aria-label={text.nextPeriod} onClick={() => onMove(1)}>
          ›
        </button>
      </div>
      <fieldset className="view-switch">
        <legend className="visually-hidden">{text.comparisonView}</legend>
        <button type="button" className={view === 'month' ? 'selected' : ''} onClick={() => onSelectView('month')}>
          {text.month}
        </button>
        <button type="button" className={view === 'year' ? 'selected' : ''} onClick={() => onSelectView('year')}>
          {text.year}
        </button>
      </fieldset>
      <span className="period-hint" id="periodHint">
        {periodHint}
      </span>
    </section>
  );
}
