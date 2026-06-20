import { describe, expect, it } from "vitest";
import { renderFormula } from "./builder";

describe("renderFormula", () => {
  it("用 3.14 生成带单位的圆面积公式块", () => {
    expect(renderFormula({
      templateId: "circle-area",
      values: { radius: 5, unit: "cm" },
      piMode: "3.14",
      displayMode: "block"
    })).toBe("$$\nS = 3.14 \\times 5^2 = 78.5\\text{ cm}^2\n$$");
  });

  it("保留 pi 时生成行内圆面积公式", () => {
    expect(renderFormula({
      templateId: "circle-area",
      values: { radius: 5, unit: "m" },
      piMode: "symbol",
      displayMode: "inline"
    })).toBe("$S = \\pi \\times 5^2 = 25\\pi\\text{ m}^2$");
  });

  it("用半径生成圆周长公式", () => {
    expect(renderFormula({
      templateId: "circle-circumference",
      values: { radius: 4, unit: "cm" },
      piMode: "3.14",
      displayMode: "inline"
    })).toBe("$C = 2 \\times 3.14 \\times 4 = 25.12\\text{ cm}$");
  });

  it("生成长方形面积并计算结果", () => {
    expect(renderFormula({
      templateId: "rectangle-area",
      values: { length: 8, width: 5, unit: "cm" },
      piMode: "symbol",
      displayMode: "block"
    })).toBe("$$\nS = 8 \\times 5 = 40\\text{ cm}^2\n$$");
  });

  it("生成可直接插入的分数", () => {
    expect(renderFormula({
      templateId: "fraction",
      values: { numerator: 3, denominator: 4 },
      piMode: "symbol",
      displayMode: "inline"
    })).toBe("$\\frac{3}{4}$");
  });

  it("支持直径周长和半圆公式", () => {
    expect(renderFormula({
      templateId: "circle-circumference-diameter",
      values: { diameter: 10, unit: "cm" },
      piMode: "symbol",
      displayMode: "inline"
    })).toBe("$C = \\pi \\times 10 = 10\\pi\\text{ cm}$");

    expect(renderFormula({
      templateId: "semicircle-area",
      values: { radius: 3, unit: "m" },
      piMode: "3.14",
      displayMode: "block"
    })).toBe("$$\nS = \\frac{1}{2} \\times 3.14 \\times 3^2 = 14.13\\text{ m}^2\n$$");
  });
});
