import React from "react";
import logoHorizontalImg from "../../assets/logo-horizontal.png";
import logoMarkImg from "../../assets/logo-mark.png";

/**
 * Renders an education institution name with a compact inline Operating Media
 * logo when the institution includes "Operating Media", preserving resume layout.
 */
export const InstitutionWithLogo = ({
  institution,
  darkBg = false,
  className = "",
}) => {
  const text = (institution || "").trim();
  const isOperatingMedia = /operating\s*media/i.test(text);
  if (!isOperatingMedia) {
    return <span className={className}>{institution}</span>;
  }

  return (
    <span className={`inline-flex items-center gap-1.5 flex-wrap ${className}`}>
      <img
        src={darkBg ? logoMarkImg : logoHorizontalImg}
        alt="Operating Media"
        className={
          darkBg
            ? "h-3.5 w-3.5 object-contain shrink-0 rounded-xs bg-white/95 p-0.5"
            : "h-3.5 w-auto max-w-[82px] object-contain shrink-0"
        }
      />
      <span>{text}</span>
    </span>
  );
};

export default InstitutionWithLogo;
