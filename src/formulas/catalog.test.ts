import { describe, expect, it } from "vitest";
import { FORMULA_TEMPLATES } from "./catalog";

describe("公式字段配置", () => {
  it("几何公式的单位由常用长度单位下拉选择", () => {
    const geometryTemplates = FORMULA_TEMPLATES.filter((template) => template.category === "几何");

    for (const template of geometryTemplates) {
      const unit = template.fields.find((field) => field.key === "unit");
      expect(unit, template.name).toMatchObject({
        type: "select",
        defaultValue: "cm",
        options: ["mm", "cm", "dm", "m", "km"]
      });
    }
  });

  it("单位换算的原单位和目标单位都使用下拉选择", () => {
    const conversion = FORMULA_TEMPLATES.find((template) => template.id === "unit-conversion");
    const from = conversion?.fields.find((field) => field.key === "fromUnit");
    const to = conversion?.fields.find((field) => field.key === "toUnit");

    for (const field of [from, to]) {
      expect(field).toMatchObject({ type: "select" });
      expect(field?.options).toEqual(expect.arrayContaining(["cm", "m", "cm²", "m²", "mL", "L", "g", "kg", "分", "时", "元"]));
    }
  });
});
