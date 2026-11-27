// Han ideographs only: CJK punctuation (、。，：「」（）＝) never gets a space next to it.
const HAN = "\\u3400-\\u4dbf\\u4e00-\\u9fff\\uf900-\\ufaff";
const HAN_THEN_LATIN = new RegExp(`([${HAN}])([A-Za-z0-9])`, "g");
const LATIN_THEN_HAN = new RegExp(`([A-Za-z0-9])([${HAN}])`, "g");

/**
 * zh spacing convention: one space between a Han character and an adjacent Latin
 * letter or digit. Existing spaces are kept (never doubled), so templates can be
 * written without spaces around {{plan}} and still render 「換成 VIP 版」.
 */
export function spaceCjkLatin(text) {
  if (typeof text !== "string" || text === "") return text;
  return text.replace(HAN_THEN_LATIN, "$1 $2").replace(LATIN_THEN_HAN, "$1 $2");
}

/** Applies the convention to Traditional / Simplified Chinese UI language only. */
export function spaceCjkLatinFor(language, text) {
  return String(language || "").toLowerCase().startsWith("zh") ? spaceCjkLatin(text) : text;
}
