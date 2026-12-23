import { useLocale } from '../lib/locale';

export function PeriodControls({
  periodLabel,
  periodHint,
  onMove,
}: {
  periodLabel: string;
  periodHint: string;
  onMove: (direction: -1 | 1) => void;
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
      <span className="period-hint" id="periodHint">
        {periodHint}
      </span>
    </section>
  );
}
