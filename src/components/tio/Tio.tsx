/** The log himself: barretina, face, front legs and blanket. */
export default function Tio({ happy, className = "", ...box }: {
  happy: boolean;
  className?: string;
} & Pick<React.SVGProps<SVGSVGElement>, "x" | "y" | "width" | "height">) {
  return (
    <svg viewBox="0 0 320 230" className={className} {...box} role="img" aria-label="El Tió">
      <path d="M88 168 70 222M128 176l-8 46" stroke="#6b3f1f" strokeWidth="14" strokeLinecap="round" />
      <rect x="70" y="82" width="235" height="100" rx="48" fill="#8a5429" />
      <path d="M160 82h97c27 0 48 22 48 50v62c-50 14-100 14-145 0z" fill="#c8372d" />
      <path d="M160 112h144M160 160h145M200 82v118M250 82v121" stroke="#f3d9a4" strokeWidth="5" opacity=".75" />
      <ellipse cx="88" cy="132" rx="56" ry="58" fill="#e2b274" />
      <ellipse cx="88" cy="132" rx="47" ry="49" fill="none" stroke="#c58f4e" strokeWidth="3" />
      <path d="M36 104C40 40 96 18 152 44c20 10 32 6 42-4 4 26-14 42-40 36 0 14-6 22-14 30-34-20-70-20-104-2z" fill="#d6392e" />
      <path d="M34 106c34-20 72-20 108 0" fill="none" stroke="#231108" strokeWidth="13" strokeLinecap="round" />
      {happy ? (
        <path d="M58 128q8-11 16 0M100 128q8-11 16 0" fill="none" stroke="#231108" strokeWidth="5" strokeLinecap="round" />
      ) : (
        <>
          <circle cx="66" cy="127" r="6" fill="#231108" />
          <circle cx="108" cy="127" r="6" fill="#231108" />
        </>
      )}
      <circle cx="87" cy="142" r="8" fill="#d6392e" />
      <path d={happy ? "M62 154q25 30 50 0z" : "M68 160q19 12 38 0"} fill={happy ? "#231108" : "none"} stroke="#231108" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
