import { ASSETS, BRAND } from "../config/brand";

interface BrandLogoProps {
  variant?: "dark" | "light";
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  spinMark?: boolean;
}

export function BrandLogo({
  variant = "dark",
  size = "md",
  showTagline = true,
  spinMark = false,
}: BrandLogoProps) {
  const isDark = variant === "dark";

  const markSizes = {
    sm: "h-11 w-11",
    md: "h-13 w-13",
    lg: "h-16 w-16",
  };

  const dividerHeights = {
    sm: "h-8",
    md: "h-9",
    lg: "h-11",
  };

  const titleSizes = {
    sm: "text-[14px] sm:text-[15px] leading-none",
    md: "text-[17px] leading-none",
    lg: "text-[20px] leading-none",
  };

  const tagSizes = {
    sm: "text-[10.5px] leading-tight",
    md: "text-[11.5px] leading-tight",
    lg: "text-[13px] leading-tight",
  };

  const lineSizes = {
    sm: "w-3",
    md: "w-4",
    lg: "w-5",
  };

  const cleanTagline = BRAND.tagline.replace(/\.+$/, "");

  return (
    <span className="inline-flex items-center gap-3 select-none">
      <img
        src={ASSETS.logoMark}
        alt={`${BRAND.name} amblemi`}
        width={64}
        height={64}
        className={`${markSizes[size]} shrink-0 object-contain drop-shadow-[0_4px_16px_rgba(147,51,234,0.42)] ${
          spinMark ? "hks-emblem-spin" : ""
        }`}
      />
      <span
        aria-hidden="true"
        className={`w-px shrink-0 rounded-full ${dividerHeights[size]} ${
          isDark
            ? "bg-gradient-to-b from-transparent via-white/35 to-transparent"
            : "bg-gradient-to-b from-transparent via-slate-400/60 to-transparent"
        }`}
      />
      <span className="flex flex-col items-center justify-center">
        <span
          className={`whitespace-nowrap font-extrabold tracking-[0.04em] uppercase ${titleSizes[size]} ${
            isDark ? "text-white" : "text-[#120D1F]"
          }`}
        >
          HİLAL KAYA SİGORTA
        </span>
        {showTagline && (
          <span
            className={`mt-1 inline-flex w-full items-center justify-center gap-2 font-semibold tracking-tight ${tagSizes[size]} ${
              isDark ? "text-[#C084FC]" : "text-[#7C3AED]"
            }`}
          >
            <span
              aria-hidden="true"
              className={`h-px ${lineSizes[size]} rounded-full ${
                isDark ? "bg-[#C084FC]/60" : "bg-[#7C3AED]/55"
              }`}
            />
            <span className="whitespace-nowrap">{cleanTagline}</span>
            <span
              aria-hidden="true"
              className={`h-px ${lineSizes[size]} rounded-full ${
                isDark ? "bg-[#C084FC]/60" : "bg-[#7C3AED]/55"
              }`}
            />
          </span>
        )}
      </span>
    </span>
  );
}
