/**
 * Calling codes of all countries, with a grouping pattern and a length range for the common ones.
 *
 * One row each: `ISO code|calling code|trunk prefix|national digits|patterns`.
 * - Trunk prefix: typed at home, left out abroad (`0` in 07911 123456 → +44 7911 123456).
 * - National digits: `10` or `8-9`, without the trunk prefix. Wide enough for every landline and
 *   mobile length, so a real number is never refused.
 * - Patterns: `#` is a digit; `;` separates alternatives; `4:` limits one to numbers starting with 4.
 *   The first alternative with enough room wins, so shorter ones come first.
 * Rows without lengths or patterns take those of the main country of their calling code, if any.
 *
 * This is for grouping and for catching unfinished numbers, not a numbering plan: use the `adapter`
 * property to plug in a full library.
 */
const TABLE = `
AD|376||6-9|### ###;### ### ###
AE|971|0|8-9|# ### ####;## ### ####
AF|93|0|9|## ### ####
AG|1
AI|1
AL|355|0|
AM|374|0|8|## ######
AO|244||9|### ### ###
AR|54|0|10-11|9:# ## ####-####;## ####-####
AS|1
AT|43|0|4-13|### #########
AU|61|0|9|4:### ### ###;# #### ####
AW|297||7|### ####
AX|358
AZ|994|0|9|## ### ## ##
BA|387|0|8-9|## ### ###
BB|1
BD|880|0|6-10|####-######
BE|32|0|8-9|4:### ## ## ##;# ### ## ##
BF|226||8|## ## ## ##
BG|359|0|6-9|### ### ###
BH|973||8|#### ####
BI|257||8|## ## ## ##
BJ|229||8-10|## ## ## ## ##
BL|590
BM|1
BN|673||7|### ####
BO|591|0|8|########
BQ|599||7|### ####
BR|55|0|10-11|## ####-####;## #####-####
BS|1
BT|975||7-8|## ## ## ##
BW|267||7-8|## ### ###
BY|375||9|## ###-##-##
BZ|501||7|###-####
CA|1
CC|61
CD|243|0|
CF|236||8|## ## ## ##
CG|242||9|## ### ####
CH|41|0|9|## ### ## ##
CI|225||10|## ## ## ## ##
CK|682||5|## ###
CL|56||9|# #### ####
CM|237||9|# ## ## ## ##
CN|86|0|7-12|### #### #####
CO|57|0|8-10|### #######
CR|506||8|#### ####
CU|53|0|6-10|# #######
CV|238||7|### ## ##
CW|599||7-8|# ### ####
CX|61
CY|357||8|## ######
CZ|420||9|### ### ###
DE|49|0|5-13|### ##########
DJ|253||8|## ## ## ##
DK|45||8|## ## ## ##
DM|1
DO|1
DZ|213|0|8-9|### ## ## ##
EC|593|0|8-9|## ### ####
EE|372||7-8|#### ####
EG|20|0|8-10|### ### ####
EH|212
ER|291|0|7|# ### ###
ES|34||9|### ### ###
ET|251|0|9|## ### ####
FI|358|0|5-12|## ### #######
FJ|679||7|### ####
FK|500||5|#####
FM|691||7|### ####
FO|298||6|######
FR|33|0|9|# ## ## ## ##
GA|241||7-8|## ## ## ##
GB|44|0|9-10|2:## #### ####;#### ######
GD|1
GE|995|0|9|### ## ## ##
GF|594|0|9|### ## ## ##
GG|44
GH|233|0|9|## ### ####
GI|350||8|### #####
GL|299||6|## ## ##
GM|220||7-9|### ####
GN|224||8-9|### ## ## ##
GP|590|0|9|### ## ## ##
GQ|240||9|### ### ###
GR|30||10|### ### ####
GT|502||8|#### ####
GU|1
GW|245||7-9|### ### ###
GY|592||7|### ####
HK|852||8|#### ####
HN|504||8|####-####
HR|385|0|8-9|## ### ####
HT|509||8|## ## ####
HU|36|06|8-9|## ### ####
ID|62|0|7-12|###-####-#####
IE|353|0|7-10|## ### ####
IL|972|0|8-12|#-###-####;##-###-####
IM|44
IN|91|0|10|##### #####
IO|246||7|### ####
IQ|964|0|8-10|### ### ####
IR|98|0|6-10|### ### ####
IS|354||7-9|### ####
IT|39||6-12|### ### #####
JE|44
JM|1
JO|962|0|8-9|# #### ####
JP|81|0|9-10|#-####-####;##-####-####
KE|254|0|7-10|### ######
KG|996|0|9|### ### ###
KH|855|0|8-9|## ### ####
KI|686
KM|269||7|### ## ##
KN|1
KP|850|0|
KR|82|0|5-10|#-####-####;##-####-####
KW|965||8|#### ####
KY|1
KZ|7
LA|856|0|8-10|## ## ### ###
LB|961|0|7-8|## ### ###
LC|1
LI|423|0|7-9|### ## ##
LK|94|0|9|## ### ####
LR|231|0|7-9|## ### ####
LS|266||8|#### ####
LT|370|0|8|### #####
LU|352||4-11|### ### ###
LV|371||8|## ### ###
LY|218|0|8-9|##-#######
MA|212|0|9|###-######
MC|377|0|8-9|## ## ## ##;# ## ## ## ##
MD|373|0|8|### ## ###
ME|382|0|8-9|## ### ###
MF|590
MG|261|0|9|## ## ### ##
MH|692||7|###-####
MK|389|0|8|## ### ###
ML|223||8|## ## ## ##
MM|95|0|6-10|# ### #####
MN|976|0|8-10|#### ####
MO|853||8|#### ####
MP|1
MQ|596|0|9|### ## ## ##
MR|222||8|## ## ## ##
MS|1
MT|356||8|#### ####
MU|230||7-8|#### ####
MV|960||7|###-####
MW|265|0|7-9|### ## ## ##
MX|52||10|### ### ####
MY|60|0|8-10|#-### ####;##-### #####
MZ|258||8-9|## ### ####
NA|264|0|8-9|## ### ####
NC|687||6|##.##.##
NE|227||8|## ## ## ##
NF|672||5-6|# #####
NG|234|0|7-11|### ### #####
NI|505||8|#### ####
NL|31|0|9-11|6:# ########;## ### ####
NO|47||8|### ## ###
NP|977|0|8-10|###-#######
NR|674||7|### ####
NU|683||4-7|#### ###
NZ|64|0|8-10|2:## ### #####;#-### ####
OM|968||8|#### ####
PA|507||7-8|###-####;####-####
PE|51|0|8-9|### ### ###
PF|689||6-8|## ## ## ##
PG|675||7-8|#### ####
PH|63|0|6-10|### ### ####
PK|92|0|8-10|### #######
PL|48||7-9|### ### ###
PM|508|0|6-9|## ## ##;### ## ## ##
PR|1
PS|970|0|8-9|### ### ###
PT|351||9|### ### ###
PW|680||7|### ####
PY|595|0|7-9|### ######
QA|974||7-8|#### ####
RE|262|0|9|### ## ## ##
RO|40|0|6-9|### ### ###
RS|381|0|7-12|## #######
RU|7|8|10|### ###-##-##
RW|250|0|8-9|### ### ###
SA|966|0|9|## ### ####
SB|677||5-7|### ####
SC|248||7|# ### ###
SD|249|0|9|## ### ####
SE|46|0|7-9|## ### ## ##
SG|65||8|#### ####
SH|290||4-5|#####
SI|386|0|8|## ### ###
SJ|47
SK|421|0|6-9|### ### ###
SL|232|0|8|## ######
SM|378||6-10|#### ######
SN|221||9|## ### ## ##
SO|252|0|6-9|## #######
SR|597||6-7|###-####
SS|211|0|9|### ### ###
ST|239||7|### ####
SV|503||8|#### ####
SX|1
SY|963|0|8-9|### ### ###
SZ|268||8|#### ####
TC|1
TD|235||8|## ## ## ##
TG|228||8|## ## ## ##
TH|66|0|8-9|# ### ####;## ### ####
TJ|992||9|## ### ####
TK|690||4-7|####
TL|670||7-8|#### ####
TM|993|8|8|## ######
TN|216||8|## ### ###
TO|676||5-7|### ####
TR|90|0|10|### ### ## ##
TT|1
TV|688||5-7|## ####
TW|886|0|8-9|# #### ###;### ### ###
TZ|255|0|9|### ### ###
UA|380|0|9|## ### ## ##
UG|256|0|9|### ######
US|1|1|10|(###) ###-####
UY|598|0|8|## ### ###
UZ|998||9|## ### ## ##
VA|39
VC|1
VE|58|0|10|###-#######
VG|1
VI|1
VN|84|0|9-10|### ### ####
VU|678||5-7|### ####
WF|681||6|## ## ##
WS|685||5-10|## #####
XK|383|0|8-12|## ### ###
YE|967|0|7-9|### ### ###
YT|262
ZA|27|0|5-9|## ### ####
ZM|260|0|9|## #######
ZW|263|0|8-9|## ### ####
`;

/** Country that stands for a shared calling code when nothing else tells them apart. */
const MAIN: Record<string, string> = {
  "1": "US",
  "7": "RU",
  "39": "IT",
  "44": "GB",
  "47": "NO",
  "61": "AU",
  "212": "MA",
  "262": "RE",
  "358": "FI",
  "590": "GP",
  "599": "CW",
};

/** First national digits that belong to one country of a shared calling code. */
const LEADS: Record<string, string> = {
  CA: "204 226 236 249 250 257 263 289 306 343 354 365 367 368 382 387 403 416 418 428 431 437 438 450 460 468 474 506 514 519 548 579 581 584 587 604 613 639 647 672 683 705 709 742 753 778 780 782 807 819 825 867 873 879 902 905 942",
  BS: "242",
  BB: "246",
  AI: "264",
  AG: "268",
  VG: "284",
  VI: "340",
  KY: "345",
  BM: "441",
  GD: "473",
  TC: "649",
  JM: "658 876",
  MS: "664",
  MP: "670",
  GU: "671",
  AS: "684",
  SX: "721",
  LC: "758",
  DM: "767",
  VC: "784",
  PR: "787 939",
  DO: "809 829 849",
  TT: "868",
  KN: "869",
  KZ: "6 7",
  GG: "1481 7781 7839",
  JE: "1534 7509 77003 77007 77008 7797 7829 7937",
  IM: "1624 7624",
  VA: "06698",
  SJ: "79",
  CC: "89162",
  CX: "89164",
  EH: "5288 5289",
  YT: "269 639",
  AX: "18",
  BQ: "3 4 7",
};

export type PhonePattern = { lead: string; mask: string; room: number };

export type PhoneCountry = {
  /** ISO 3166-1 alpha-2. */
  code: string;
  /** Calling code without `+`. */
  dial: string;
  trunk: string;
  min: number;
  max: number;
  patterns: PhonePattern[];
  leads: string[];
};

/** E.164 allows 15 digits with the calling code. */
export const MAX_DIGITS = 15;

function parseTable(): Map<string, PhoneCountry> {
  const rows = TABLE.trim()
    .split("\n")
    .map((line) => line.split("|"));
  const byCode = new Map(rows.map((row) => [row[0]!, row]));
  const countries = new Map<string, PhoneCountry>();
  for (const row of rows) {
    const [code = "", dial = ""] = row;
    const [, , trunk = "", range = "", masks = ""] =
      row.length > 2 ? row : (byCode.get(MAIN[dial] ?? code) ?? row);
    const [min = "4", max = min] = range
      ? range.split("-")
      : ["4", String(MAX_DIGITS - dial.length)];
    countries.set(code, {
      code,
      dial,
      trunk,
      min: Number(min),
      max: Number(max),
      patterns: masks
        .split(";")
        .filter(Boolean)
        .map((entry) => {
          const [lead, mask] = entry.includes(":") ? entry.split(":") : ["", entry];
          return { lead: lead!, mask: mask!, room: mask!.replace(/[^#]/g, "").length };
        }),
      leads: LEADS[code]?.split(" ") ?? [],
    });
  }
  return countries;
}

let cache: Map<string, PhoneCountry> | undefined;

/** All countries by ISO code; parsed on first use. */
export function phoneCountries(): Map<string, PhoneCountry> {
  return (cache ??= parseTable());
}

export function phoneCountry(code: string): PhoneCountry | undefined {
  return phoneCountries().get(code.trim().toUpperCase());
}

/** The countries of `dial`, the main one first. */
export function countriesOfDial(dial: string): PhoneCountry[] {
  const main = MAIN[dial];
  return [...phoneCountries().values()]
    .filter((country) => country.dial === dial)
    .sort((a, b) => Number(b.code === main) - Number(a.code === main));
}

let dials: Set<string> | undefined;

/** Calling code at the start of `digits`, or empty. No code is the start of another one. */
export function leadingDial(digits: string): string {
  dials ??= new Set([...phoneCountries().values()].map((country) => country.dial));
  for (let length = 1; length <= 3; length++) {
    const head = digits.slice(0, length);
    if (head.length === length && dials.has(head)) return head;
  }
  return "";
}
