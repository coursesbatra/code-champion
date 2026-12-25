/** Countries of the phone field: "ISO:calling code". Names come from the browser (Intl). */
const CODES = `
  IN:91 AF:93 AL:355 DZ:213 AD:376 AO:244 AG:1268 AR:54 AM:374 AU:61 AT:43 AZ:994 BS:1242 BH:973
  BD:880 BB:1246 BY:375 BE:32 BZ:501 BJ:229 BT:975 BO:591 BA:387 BW:267 BR:55 BN:673 BG:359 BF:226
  BI:257 KH:855 CM:237 CA:1 CV:238 CF:236 TD:235 CL:56 CN:86 CO:57 KM:269 CG:242 CD:243 CR:506
  CI:225 HR:385 CU:53 CY:357 CZ:420 DK:45 DJ:253 DM:1767 DO:1809 EC:593 EG:20 SV:503 GQ:240 ER:291
  EE:372 SZ:268 ET:251 FJ:679 FI:358 FR:33 GA:241 GM:220 GE:995 DE:49 GH:233 GR:30 GD:1473 GT:502
  GN:224 GW:245 GY:592 HT:509 HN:504 HK:852 HU:36 IS:354 ID:62 IR:98 IQ:964 IE:353 IL:972 IT:39
  JM:1876 JP:81 JO:962 KZ:7 KE:254 KI:686 KW:965 KG:996 LA:856 LV:371 LB:961 LS:266 LR:231 LY:218
  LI:423 LT:370 LU:352 MO:853 MG:261 MW:265 MY:60 MV:960 ML:223 MT:356 MH:692 MR:222 MU:230 MX:52
  FM:691 MD:373 MC:377 MN:976 ME:382 MA:212 MZ:258 MM:95 NA:264 NR:674 NP:977 NL:31 NZ:64 NI:505
  NE:227 NG:234 KP:850 MK:389 NO:47 OM:968 PK:92 PW:680 PS:970 PA:507 PG:675 PY:595 PE:51 PH:63
  PL:48 PT:351 PR:1787 QA:974 RO:40 RU:7 RW:250 KN:1869 LC:1758 VC:1784 WS:685 SM:378 ST:239 SA:966
  SN:221 RS:381 SC:248 SL:232 SG:65 SK:421 SI:386 SB:677 SO:252 ZA:27 KR:82 SS:211 ES:34 LK:94
  SD:249 SR:597 SE:46 CH:41 SY:963 TW:886 TJ:992 TZ:255 TH:66 TL:670 TG:228 TO:676 TT:1868 TN:216
  TR:90 TM:993 TV:688 UG:256 UA:380 AE:971 GB:44 US:1 UY:598 UZ:998 VU:678 VE:58 VN:84 YE:967
  ZM:260 ZW:263
`;

export interface Country {
  /** ISO code, e.g. "IN". Unique, unlike the calling code (US and Canada are both 1). */
  iso: string;
  name: string;
  /** Calling code without the +, e.g. "91". */
  code: string;
}

/** What the phone field holds: the picked country and the digits typed after its code. */
export interface PhoneValue {
  iso: string;
  number: string;
}

const names = new Intl.DisplayNames(["en"], { type: "region" });

/** India first (the default), then by name. */
export const COUNTRIES: Country[] = CODES.trim()
  .split(/\s+/)
  .map((entry) => {
    const [iso, code] = entry.split(":");
    return { iso, code, name: names.of(iso) ?? iso };
  })
  .sort((a, b) => Number(b.iso === "IN") - Number(a.iso === "IN") || a.name.localeCompare(b.name));

export const EMPTY_PHONE: PhoneValue = { iso: "IN", number: "" };

export const countryOf = (iso: string) => COUNTRIES.find((c) => c.iso === iso) ?? COUNTRIES[0];

/** { iso: "IN", number: "9876543210" } → "+919876543210" ("" while no number is typed). */
export const fullPhone = ({ iso, number }: PhoneValue) => (number ? `+${countryOf(iso).code}${number}` : "");

/** How many digits may follow the country code. India: exactly 10. Others: 10 to 15 digits including the code. */
export function phoneLength(iso: string) {
  const { code } = countryOf(iso);
  return iso === "IN" ? { min: 10, max: 10 } : { min: Math.max(6, 10 - code.length), max: 15 - code.length };
}

/** Typed, pasted or autofilled text → digits only. "+44 20 7946 0000" also switches the country. */
export function readPhone(text: string, current: PhoneValue): PhoneValue {
  const digits = text.replace(/\D/g, "");
  if (!text.trim().startsWith("+")) return { iso: current.iso, number: digits };
  const matches = COUNTRIES.filter((c) => digits.startsWith(c.code)).sort((a, b) => b.code.length - a.code.length);
  // Shared codes (+1, +7): keep the picked country if it fits, else the biggest one.
  const longest = matches.filter((c) => c.code.length === matches[0].code.length);
  const country = longest.find((c) => [current.iso, "US", "RU"].includes(c.iso)) ?? longest[0];
  return country ? { iso: country.iso, number: digits.slice(country.code.length) } : { iso: current.iso, number: digits };
}
