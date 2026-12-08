import { ASSETS, BRAND } from "../config/brand";

interface BrandLogoProps {
  variant?: "dark" | "light";
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
}

export function BrandLogo({
  variant = "dark",
  size = "md",
  showTagline = true,
}: BrandLogoProps) {
  const isDark = variant === "dark";

  const markSizes = {
    sm: "h-9 w-9",
    md: "h-11 w-11",
    lg: "h-14 w-14",
  };

  const titleSizes = {
    sm: "text-[14px] leading-[1.08]",
    md: "text-[16px] leading-[1.05]",
    lg: "text-[20px] leading-[1.05]",
  };

  const tagSizes = {
    sm: "text-[10.5px]",
    md: "text-[11.5px]",
    lg: "text-[13px]",
  };

  return (
    <span className="inline-flex items-center gap-3 select-none">
      <img
        src={ASSETS.logoMark}
        alt={`${BRAND.name} amblemi`}
        width={64}
        height={64}
        className={`${markSizes[size]} shrink-0 object-contain drop-shadow-[0_4px_14px_rgba(147,51,234,0.38)]`}
      />
      <span className="flex flex-col">
        <span
          className={`font-extrabold tracking-[0.04em] uppercase ${titleSizes[size]} ${
            isDark ? "text-white" : "text-[#120D1F]"
          }`}
        >
          HİLAL KAYA
        </span>
        <span
          className={`font-extrabold tracking-[0.08em] uppercase ${titleSizes[size]} ${
            isDark ? "text-white/95" : "text-[#120D1F]"
          }`}
        >
          SİGORTA
        </span>
        {showTagline && (
          <span
            className={`mt-0.5 font-semibold tracking-tight ${tagSizes[size]} ${
              isDark ? "text-[#C084FC]" : "text-[#7C3AED]"
            }`}
          >
            {BRAND.tagline}
          </span>
        )}
      </span>
    </span>
  );
}
