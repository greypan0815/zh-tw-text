/**
 * Taiwan Mandarin (zh-TW) glossary check.
 *
 * Each rule is [term to avoid, zh-TW replacement]. Terms are written in Traditional
 * characters on purpose: the check catches mainland-leaning vocabulary that survives
 * a Simplified → Traditional character conversion (「視頻」 instead of 「影片」).
 *
 * CORE_RULES are unambiguous in UI copy. EXTENDED_RULES are common but can be correct
 * in some contexts (「用戶」 is also used in Taiwan), so they are opt-in.
 */

export const CORE_RULES = Object.freeze([
  ["創建", "建立"],
  ["信息", "資訊"],
  ["設置", "設定"],
  ["保存", "儲存"],
  ["支持", "支援"],
]);

export const EXTENDED_RULES = Object.freeze([
  ["視頻", "影片"],
  ["軟件", "軟體"],
  ["硬件", "硬體"],
  ["網絡", "網路"],
  ["默認", "預設"],
  ["屏幕", "螢幕"],
  ["鼠標", "滑鼠"],
  ["內存", "記憶體"],
  ["服務器", "伺服器"],
  ["文件夾", "資料夾"],
  ["菜單", "選單"],
  ["激活", "啟用"],
  ["鏈接", "連結"],
  ["二維碼", "QR Code"],
  ["質量", "品質"],
  ["博客", "部落格"],
  ["短信", "簡訊"],
  ["打印", "列印"],
  ["刷新", "重新整理"],
  ["賬戶", "帳戶"],
  ["賬號", "帳號"],
  ["登錄", "登入"],
  ["用戶", "使用者"],
]);

/** A line containing this marker is skipped (an intentional exception). */
export const DEFAULT_ALLOW_COMMENT = "glossary-allow";

/**
 * Finds every rule match in `text`.
 * Returns [{ line, column, blocked, suggestion, text }] with 1-based line and column.
 */
export function findGlossaryTerms(text, { rules = CORE_RULES, allowComment = DEFAULT_ALLOW_COMMENT } = {}) {
  if (typeof text !== "string" || text === "") return [];
  const findings = [];
  text.split(/\r?\n/).forEach((line, index) => {
    if (allowComment && line.includes(allowComment)) return;
    for (const [blocked, suggestion] of rules) {
      let from = 0;
      let column;
      while ((column = line.indexOf(blocked, from)) !== -1) {
        findings.push({ line: index + 1, column: column + 1, blocked, suggestion, text: line });
        from = column + blocked.length;
      }
    }
  });
  return findings;
}
