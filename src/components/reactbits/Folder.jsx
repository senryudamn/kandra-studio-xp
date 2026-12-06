export function Folder({
  frontTop = '#ffe28a',
  frontBottom = '#e3a71f',
  backColor = '#c98e12',
  borderColor = '#85580c',
  size = 1,
  count = 0,
  className = ''
}) {
  const scaled = Math.round(44 * size);

  return (
    <span
      className={`rb-folder-wrap relative inline-flex items-end justify-center select-none ${className}`}
      style={{ width: scaled, height: scaled }}
      aria-hidden="true"
    >
      <span
        className="rb-folder-back absolute bottom-1 h-[68%] w-[86%] rounded-b-[4px] rounded-tr-[5px] border shadow-sm transition-transform duration-200"
        style={{ background: backColor, borderColor }}
      >
        <span
          className="absolute -top-[6px] left-0 h-[7px] w-[44%] rounded-t-[4px] border-x border-t"
          style={{ background: frontTop, borderColor }}
        />
      </span>

      <span className="rb-folder-paper rb-paper-1 absolute bottom-[10px] left-[20%] h-[50%] w-[58%] rounded-[2px] border border-slate-400 bg-white shadow-xs transition-transform duration-200" />
      <span className="rb-folder-paper rb-paper-2 absolute bottom-[11px] left-[22%] h-[50%] w-[58%] rounded-[2px] border border-slate-400 bg-[#dbeafe] shadow-xs transition-transform duration-200" />

      <span
        className="rb-folder-front relative z-10 h-[56%] w-[90%] rounded-[4px] border shadow-sm transition-transform duration-200 origin-bottom"
        style={{
          borderColor,
          background: `linear-gradient(180deg, ${frontTop} 0%, ${frontBottom} 100%)`
        }}
      >
        <span className="block h-[2px] w-full bg-white/60" />
      </span>

      {count > 0 && (
        <span className="absolute -top-1 -right-1 z-20 min-w-[18px] rounded-full border border-white bg-[#1d4ed8] px-1 text-center font-mono text-[9px] font-bold leading-[16px] text-white shadow">
          {count > 99 ? '99+' : count}
        </span>
      )}
    </span>
  );
}
