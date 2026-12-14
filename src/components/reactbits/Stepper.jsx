export function Stepper({ steps = [], currentStep = 0, onStepClick }) {
  return (
    <ol className="flex w-full items-center gap-1.5 rounded-[4px] border border-[#95bdee] bg-[#eef4ff] px-2.5 py-2" aria-label="Tahapan proses">
      {steps.map((label, idx) => {
        const isDone = idx < currentStep;
        const isCurrent = idx === currentStep;
        return (
          <li key={label} className="flex min-w-0 flex-1 items-center gap-1.5">
            <button
              type="button"
              disabled={!onStepClick}
              onClick={() => onStepClick?.(idx)}
              className={`flex min-h-[34px] w-full items-center gap-1.5 rounded-[3px] border px-2 py-1 text-left font-mono text-[10.5px] font-bold transition-colors ${
                isCurrent
                  ? 'border-[#003c9d] bg-[#1d4ed8] text-white shadow-xs'
                  : isDone
                    ? 'border-[#15803d] bg-[#dcfce7] text-[#14532d]'
                    : 'border-[#cbd5e1] bg-white text-[#334155]'
              }`}
            >
              <span
                className={`inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full text-[10px] ${
                  isCurrent
                    ? 'bg-white text-[#1d4ed8]'
                    : isDone
                      ? 'bg-[#15803d] text-white'
                      : 'bg-[#e2e8f0] text-[#1e293b]'
                }`}
              >
                {isDone ? '✓' : idx + 1}
              </span>
              <span className="leading-tight">{label}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
