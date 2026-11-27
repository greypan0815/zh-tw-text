import { describe, expect, it } from "vitest";
import { spaceCjkLatin, spaceCjkLatinFor } from "./index.js";

describe("spaceCjkLatin", () => {
  it("inserts one space between Han and Latin letters or digits, both directions", () => {
    expect(spaceCjkLatin("換成VIP 版")).toBe("換成 VIP 版");
    expect(spaceCjkLatin("17.75天的VIP 版")).toBe("17.75 天的 VIP 版");
    expect(spaceCjkLatin("Bitfinex帳戶")).toBe("Bitfinex 帳戶");
  });

  it("is idempotent and leaves CJK punctuation alone", () => {
    expect(spaceCjkLatin(spaceCjkLatin("換成VIP 版"))).toBe("換成 VIP 版");
    expect(spaceCjkLatin("接下來：VIP 版，2099/01/31")).toBe("接下來：VIP 版，2099/01/31");
  });

  it("passes empty and non-string input through", () => {
    expect(spaceCjkLatin("")).toBe("");
    expect(spaceCjkLatin(null)).toBeNull();
  });

  it("only applies to Chinese UI languages", () => {
    expect(spaceCjkLatinFor("zh-TW", "換成VIP 版")).toBe("換成 VIP 版");
    expect(spaceCjkLatinFor("en", "換成VIP 版")).toBe("換成VIP 版");
  });
});
