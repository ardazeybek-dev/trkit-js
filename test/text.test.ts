import { describe, expect, it } from "vitest";
import { asciify, compare, lower, searchKey, slugify, title, upper } from "../src/index.js";

describe("case", () => {
  it("handles dotted and dotless i", () => {
    expect(lower("IĞDIR")).toBe("ığdır");
    expect(lower("İSTANBUL")).toBe("istanbul");
    expect(upper("istanbul")).toBe("İSTANBUL");
    expect(upper("ığdır")).toBe("IĞDIR");
  });
  it("round-trips", () => {
    for (const w of ["Iğdır", "İzmir", "çiçek", "ŞIRNAK"]) expect(lower(upper(lower(w)))).toBe(lower(w));
  });
  it("title-cases and keeps whitespace", () => {
    expect(title("izmir kuş cenneti")).toBe("İzmir Kuş Cenneti");
    expect(title("  ILGAZ   dağı ")).toBe("  Ilgaz   Dağı ");
  });
});

describe("asciify and slugify", () => {
  it("folds Turkish letters", () => {
    expect(asciify("Çiğdem Şahin")).toBe("Cigdem Sahin");
    expect(asciify("IĞDIR ığdır İzmir")).toBe("IGDIR igdir Izmir");
    expect(asciify("café")).toBe("cafe");
  });
  it("makes slugs", () => {
    expect(slugify("Çığır Açan Şeyler")).toBe("cigir-acan-seyler");
    expect(slugify("Merhaba  Dünya!", "_")).toBe("merhaba_dunya");
    expect(slugify("IĞDIR")).toBe("igdir");
    expect(slugify("--Ölçü 100%--")).toBe("olcu-100");
    expect(slugify("a.b", ".")).toBe("a.b");
  });
});

describe("compare", () => {
  it("sorts an accented letter with its base letter", () => {
    expect(["Hâkim", "kâr", "Habip", "kaan", "Hakan", "kar", "eda", "élan"].sort(compare)).toEqual([
      "eda", "élan", "Habip", "Hakan", "Hâkim", "kaan", "kar", "kâr",
    ]);
  });

  it("sorts letters stored as two characters like the others", () => {
    const names = ["şeker", "su", "çay", "cam", "İzmir", "Iğdır"].map((name) => name.normalize("NFD"));
    expect(names.sort(compare).map((name) => name.normalize("NFC"))).toEqual([
      "cam", "çay", "Iğdır", "İzmir", "su", "şeker",
    ]);
    expect(title("i\u0307zmir")).toBe("İzmir");
  });

  it("sorts in Turkish alphabet order", () => {
    expect(["şeker", "su", "çay", "cam", "ılık", "ilik", "öğle", "ok"].sort(compare)).toEqual([
      "cam", "çay", "ılık", "ilik", "ok", "öğle", "su", "şeker",
    ]);
  });
  it("ignores case first", () => {
    expect(["b", "A", "a", "Ç"].sort(compare)).toEqual(["A", "a", "b", "Ç"]);
  });
});

describe("searchKey", () => {
  it.each([
    ["SIVI SABUN", "sivi sabun"],
    ["sıvı sabun", "sivi sabun"],
    ["  Sivi\tSabun ", "sivi sabun"],
    ["İPEK", "ipek"],
    ["ıpek", "ipek"],
    ["i\u0307pek", "ipek"], // what "İpek".toLowerCase() leaves behind
    ["I\u0307pek", "ipek"], // İ as two characters, the way macOS writes file names
    ["Çiğ Köfte (250 gr)", "cig kofte (250 gr)"],
    ["Hâlâ", "hala"],
    ["ﬁstık", "fistik"],
    ["Straße", "strasse"],
    ["", ""],
  ])("%s", (typed, key) => {
    expect(searchKey(typed)).toBe(key);
    expect(searchKey(key)).toBe(key);
  });

  it("finds part of a name", () => {
    expect(searchKey("Işık Kliniği")).toContain(searchKey("KLİNİĞİ"));
  });

  it("dotted i written as two characters", () => {
    expect(lower("I\u0307ZMI\u0307R")).toBe("izmir");
    expect(upper("i\u0307zmi\u0307r")).toBe("İZMİR");
  });
});
