"use client"

export type ApostleForm = "armor" | "wings" | "crawler" | "brute" | "wraith" | "serpent"

export const APOSTLE_LABEL_Y: Record<ApostleForm, number> = {
  armor: -165, wings: -178, crawler: -124, brute: -149, wraith: -184, serpent: -151,
}

type Art = { color: string; plate: string; reach: number }

function WingedApostle({ color, plate, reach }: Art) {
  return (
    <>
      <g transform={`rotate(${reach * 0.31} 12 -104)`}>
        <path d="M7 -113 Q25 -161 71 -165 Q64 -143 89 -153 L77 -131 L113 -147 L91 -111 Q110 -118 124 -120 Q93 -97 103 -73 Q68 -89 51 -62 L14 -83Z" fill={plate} stroke={color} strokeWidth="1.8" />
        <path d="M21 -109 Q52 -144 71 -165 M29 -101 Q66 -126 89 -153 M33 -91 Q83 -112 112 -144 M38 -82 Q82 -93 103 -73" fill="none" stroke="#8a7397" strokeWidth="1.8" />
        <path d="M37 -95 Q73 -108 91 -111 Q70 -95 69 -76 L51 -62Z" fill="#150e28" />
      </g>
      <path d="M17 -68 Q28 -38 15 -16 Q28 -6 48 -21 L50 -14 Q29 7 14 -5 Q-2 -15 4 -43Z" fill="#261a35" stroke="#927ca3" strokeWidth="2" />
      <path d="M-22 -100 L-10 -119 L8 -113 L27 -100 L24 -84 L8 -60 L8 -41 L-2 -24 L-8 -27 L-5 -44 L-21 -65 L-28 -83Z" fill={plate} stroke="#a18bb1" strokeWidth="2" />
      <path d="M-4 -47 L-17 -21 L-25 -19 L-32 -7 L-29 -22 L-14 -33 M9 -46 L11 -19 L21 -10 L12 -12 L5 -9 L4 -20" fill="none" stroke="#9a87a8" strokeWidth="2.5" />
      <path d="M-32 -111 L-41 -135 L-22 -126 L-10 -143 L-6 -124 L6 -118 L-3 -105 L-17 -96 L-34 -99 L-42 -107Z" fill="#1a1326" stroke={color} strokeWidth="1.6" />
      <path d="M-34 -111 Q-29 -116 -23 -114 L-27 -108Z M-19 -112 L-13 -115 L-16 -108Z" fill="#fff0de" />
      <path d="M-32 -104 L-22 -104 L-16 -107 M-22 -93 L-6 -78 L3 -87 M-20 -83 L-9 -69 L-2 -76" fill="none" stroke={color} strokeWidth="1.6" />
      <g transform={`rotate(${reach - 18} -15 -99)`}>
        <path d="M-15 -99 L-36 -96 L-54 -83 L-74 -80 L-64 -89 L-78 -91 L-59 -94 L-74 -100 L-47 -98 L-33 -109Z" fill={plate} stroke="#9a85ae" strokeWidth="1.7" />
        <path d="M-76 -80 L-84 -77 M-77 -91 L-86 -91 M-73 -100 L-82 -104" stroke={color} strokeWidth="2" strokeLinecap="round" />
      </g>
    </>
  )
}

function CrawlerApostle({ color, plate, reach }: Art) {
  return (
    <>
      <path d="M1 -53 Q27 -81 64 -78 L84 -91 L105 -87 L88 -81 L101 -71 L80 -73 Q52 -55 28 -31Z" fill={plate} stroke="#967c78" strokeWidth="2" />
      <path d="M20 -74 L37 -105 L40 -83 L57 -104 L61 -80 L75 -94 L77 -76 L60 -61 L37 -62Z" fill="#3e2830" stroke={color} strokeWidth="1.6" />
      <path d="M17 -56 L43 -52 L62 -27 L46 -17 L47 -6 L67 -3 L46 2 L33 -3 L31 -17 L43 -28 L26 -38Z M-9 -54 L14 -47 L22 -27 L8 -18 L3 -4 L14 1 L-12 1 L-15 -7 L-9 -22 L-3 -34Z" fill={plate} stroke="#8e767d" strokeWidth="2" />
      <path d="M-54 -65 L-37 -82 L-5 -84 L22 -73 L42 -62 L34 -44 L10 -31 L-21 -35 L-43 -49Z" fill={plate} stroke="#977e89" strokeWidth="2.1" />
      <path d="M12 -77 L20 -69 L6 -65 L14 -55 L-3 -53 L3 -44 L-16 -42 L-32 -50 M26 -66 L18 -55 L26 -49" fill="none" stroke={color} strokeWidth="1.9" />
      <path d="M-49 -61 L-68 -54 L-87 -41 L-85 -30 L-69 -32 L-59 -36 L-47 -37 L-28 -57 L-36 -76 L-54 -74Z" fill="#21151d" stroke="#a58b91" strokeWidth="2.1" />
      <path d="M-65 -53 L-52 -58 L-56 -51Z M-50 -62 L-40 -64 L-45 -57Z" fill={color} />
      <path d="M-83 -39 L-71 -40 L-62 -45 L-52 -44 L-45 -48 M-78 -39 L-75 -35 M-70 -40 L-67 -35 M-61 -43 L-59 -38" fill="none" stroke="#e9c8bc" strokeWidth="1.5" />
      <g transform={`rotate(${reach * 0.8 - 14} -37 -61)`}>
        <path d="M-38 -63 L-54 -55 L-68 -30 L-59 -22 L-70 -8 L-89 -3 L-99 3 L-74 3 L-62 -1 L-45 -18 L-47 -34 L-28 -49Z" fill={plate} stroke="#ad8d91" strokeWidth="2.1" />
        <path d="M-89 -3 L-102 -2 L-108 1 M-85 2 L-96 5 M-52 -43 L-58 -36" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      </g>
    </>
  )
}

function BruteApostle({ color, plate, reach }: Art) {
  return (
    <>
      <path d="M-12 -60 L22 -59 L47 -34 L51 -12 L68 -5 L64 2 L35 2 L26 -14 L17 -30 L-2 -35Z M-35 -67 L-8 -55 L-12 -30 L-33 -13 L-42 -2 L-58 0 L-70 -3 L-61 -11 L-46 -25 L-50 -46Z" fill={plate} stroke="#a27a73" strokeWidth="2.2" />
      <path d="M-70 -97 Q-62 -131 -37 -130 L-9 -128 Q15 -143 39 -124 Q66 -109 64 -81 L50 -54 L27 -41 L-5 -37 L-30 -48 L-58 -62Z" fill={plate} stroke="#ab8079" strokeWidth="2.4" />
      <path d="M29 -120 L47 -120 L56 -101 L49 -84 L28 -79 L4 -90 L10 -111Z M-14 -96 L7 -89 L16 -69 L7 -53 L-20 -48 L-42 -63 L-39 -82Z" fill="#2e2026" stroke="#7c545c" strokeWidth="2" />
      <path d="M-61 -119 L-38 -119 L-27 -108 L-34 -89 L-50 -85 L-68 -96 L-73 -105Z" fill="#28202a" stroke="#b68781" strokeWidth="2" />
      <path d="M-68 -105 L-48 -104 L-46 -109 L-37 -108 M-65 -97 L-55 -94 L-40 -98" fill="none" stroke={color} strokeWidth="2.8" />
      <path d="M50 -114 L39 -103 L48 -92 M18 -82 L11 -72 L3 -69 L-5 -57 M-26 -75 L-35 -63 L-23 -56 M36 -33 L43 -16 M-39 -37 L-48 -24" fill="none" stroke={color} strokeWidth="1.9" />
      <g transform={`rotate(${reach * 0.72 - 2} -49 -97)`}>
        <path d="M-46 -108 L-66 -112 L-77 -99 L-81 -86 L-102 -76 L-113 -64 L-112 -46 L-97 -37 L-78 -42 L-69 -54 L-53 -60 L-36 -77Z" fill={plate} stroke="#b88b81" strokeWidth="2.4" />
        <path d="M-107 -73 L-96 -64 L-80 -65 L-77 -58 L-86 -52 L-92 -41 M-108 -55 L-97 -49 M-76 -88 L-64 -83 L-67 -70" fill="none" stroke={color} strokeWidth="2.1" />
      </g>
    </>
  )
}

function WraithApostle({ color, plate, reach }: Art) {
  return (
    <>
      <path d="M-14 -144 Q-4 -172 25 -168 Q6 -149 23 -144 L39 -145 L50 -118 L35 -96 Q48 -71 22 -57 Q12 -46 24 -34 L42 -17 Q19 -20 10 -33 L7 -18 L-6 -37 Q-19 -15 -33 -7 L-33 -24 Q-48 -14 -62 -13 Q-38 -34 -34 -60 Q-55 -64 -53 -87 Q-67 -103 -54 -123 L-41 -141Z" fill={plate} stroke={color} strokeWidth="1.7" />
      <path d="M28 -139 L27 -116 L16 -101 L12 -82 L22 -72 M-4 -144 L-19 -130 L-21 -119 M-39 -104 Q-47 -84 -35 -69 Q-21 -58 -24 -42 L-32 -31 M3 -100 Q-10 -81 5 -62 Q10 -50 2 -40" fill="none" stroke="#a382af" strokeWidth="1.9" />
      <path d="M-37 -132 Q-17 -143 2 -129 L1 -109 L-13 -88 L-29 -96 L-39 -112Z" fill="#c3b3c2" stroke="#161020" strokeWidth="2.2" />
      <path d="M-36 -119 L-27 -124 L-21 -116 L-25 -104 L-35 -111Z M-16 -118 L-4 -124 L-3 -116 L-11 -107Z M-23 -101 L-19 -94 L-16 -104Z" fill="#25152e" />
      <path d="M-32 -114 L-26 -112 M-12 -114 L-7 -118" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      <g transform={`rotate(${reach * 0.88 - 12} -39 -106)`}>
        <path d="M-38 -111 Q-55 -120 -67 -114 Q-80 -113 -91 -116 Q-105 -118 -107 -110 Q-100 -106 -91 -103 Q-110 -104 -113 -98 Q-105 -94 -95 -92 Q-107 -92 -108 -86 Q-99 -81 -87 -86 Q-72 -80 -61 -90 L-40 -88Z" fill="#2d1b35" stroke={color} strokeWidth="1.6" />
        <path d="M-91 -103 L-80 -100 L-75 -91 M-94 -92 L-82 -94 M-66 -105 L-54 -103" fill="none" stroke="#b99cbd" strokeWidth="1.5" />
      </g>
    </>
  )
}

function SerpentApostle({ color, plate, reach }: Art) {
  return (
    <>
      <path d="M11 -99 Q37 -78 29 -61 Q23 -51 47 -46 Q74 -42 77 -25 Q83 -6 56 0 L-40 1 Q-67 -1 -66 -13 Q-65 -24 -42 -30 L-11 -28 Q3 -28 1 -36 Q-4 -41 -23 -47 Q-51 -58 -45 -82 L-27 -109Z" fill={plate} stroke="#9b8a9e" strokeWidth="2.3" />
      <path d="M62 -42 Q104 -56 109 -26 Q113 -10 95 -10 L81 -15 Q99 -10 99 -25 Q99 -42 74 -32Z" fill="#3b2538" stroke={color} strokeWidth="1.7" />
      <path d="M-36 -84 Q-30 -64 -11 -57 Q6 -52 21 -59 M-31 -74 Q-21 -68 -3 -68 M-36 -64 L-17 -61 M15 -46 Q12 -32 38 -28 Q64 -24 56 -12 Q21 -5 -14 -12 Q-35 -18 -47 -13 M-6 -9 Q8 -2 31 -4" fill="none" stroke={color} strokeWidth="1.75" />
      <g transform={`rotate(${reach * 0.58 - 12} -25 -100)`}>
        <path d="M-20 -99 Q-36 -112 -43 -134 L-54 -121 L-66 -143 L-70 -124 L-85 -124 L-100 -112 L-110 -102 L-103 -87 L-78 -92 L-63 -91 L-52 -100 Q-36 -86 -18 -93Z" fill={plate} stroke="#ab94a5" strokeWidth="2.1" />
        <path d="M-100 -99 L-81 -106 L-73 -105 L-66 -110 L-55 -109 M-102 -92 L-86 -95 L-78 -99 L-72 -97" fill="none" stroke={color} strokeWidth="2" />
        <path d="M-88 -107 L-74 -115 L-76 -109 L-84 -106Z" fill="#fff0d6" />
        <path d="M-103 -92 L-101 -87 L-94 -94 M-88 -95 L-86 -90 L-81 -98" fill="#cbb5bc" />
      </g>
    </>
  )
}

export default function ApostleArt({ form, ...art }: Art & { form: Exclude<ApostleForm, "armor"> }) {
  switch (form) {
    case "wings": return <WingedApostle {...art} />
    case "crawler": return <CrawlerApostle {...art} />
    case "brute": return <BruteApostle {...art} />
    case "wraith": return <WraithApostle {...art} />
    case "serpent": return <SerpentApostle {...art} />
  }
}
