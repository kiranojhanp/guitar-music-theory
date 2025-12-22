import { fretboardDataAtom } from "@/store/atoms";
import { useAtom } from "jotai";

export const ChromaticScale = () => {
  const [data] = useAtom(fretboardDataAtom);

  return (
    <div className="flex items-center gap-1 min-w-max pointer-events-none">
      {data.chromaticScale.map((item, i) => (
        <div
          key={i}
          className={`h-9 flex flex-col items-center justify-center rounded-lg px-2 transition-all duration-200 ${
            item.isInScale ? "shadow-sm" : "opacity-60"
          }`}
          style={{
            backgroundColor: item.color,
            minWidth: "28px",
          }}
        >
          <div
            className="text-[9px] font-semibold leading-none"
            style={{ color: item.isInScale ? "#1a1a1a" : "#999" }}
          >
            {item.note}
          </div>
          {item.isInScale && (
            <div
              className="text-[11px] font-bold leading-none mt-1"
              style={{ color: "#1a1a1a" }}
            >
              {item.interval}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
