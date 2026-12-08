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
    lg: "h-13 w-13",
  };

  const titleSizes = {
    sm: "text-[14px] sm:text-[15px] leading-none",
    md: "text-[17px] leading-none",
    lg: "text-[20px] leading-none",
  };

  const tagSizes = {
    sm: "text-[11px] leading-tight",
    md: "text-[12px] leading-tight",
    lg: "text-[13.5px] leading-tight",
  };

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <img
        src={ASSETS.logoMark}
        alt={`${BRAND.name} amblemi`}
        width={64}
        height={64}
        className={`${markSizes[size]} shrink-0 object-contain drop-shadow-[0_4px_14px_rgba(147,51,234,0.38)]`}
      />
      <span className="flex flex-col justify-center">
        <span
          className={`whitespace-nowrap font-extrabold tracking-[0.04em] uppercase ${titleSizes[size]} ${
            isDark ? "text-white" : "text-[#120D1F]"
          }`}
        >
          HİLAL KAYA SİGORTA
        </span>
        {showTagline && (
          <span
            className={`mt-1 font-semibold tracking-tight ${tagSizes[size]} ${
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
