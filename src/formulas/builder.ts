export type TemplateId =
  | "fraction"
  | "rectangle-area"
  | "rectangle-perimeter"
  | "square-area"
  | "square-perimeter"
  | "triangle-area"
  | "parallelogram-area"
  | "trapezoid-area"
  | "circle-area"
  | "circle-circumference"
  | "circle-circumference-diameter"
  | "semicircle-area"
  | "semicircle-perimeter"
  | "unit-conversion";

export type FormulaRequest = {
  templateId: TemplateId;
  values: Record<string, string | number>;
  piMode: "symbol" | "3.14";
  displayMode: "inline" | "block";
};

function numberValue(request: FormulaRequest, key: string): number {
  const value = Number(request.values[key]);
  if (!Number.isFinite(value)) throw new Error(`请输入有效的${key}`);
  return value;
}

function format(value: number): string {
  return String(Math.round((value + Number.EPSILON) * 1e10) / 1e10);
}

function unit(request: FormulaRequest, power = 1): string {
  const value = String(request.values.unit ?? "").trim();
  if (!value) return "";
  return `\\text{ ${value}}${power > 1 ? `^${power}` : ""}`;
}

function buildLatex(request: FormulaRequest): string {
  const v = (key: string) => numberValue(request, key);
  const pi = request.piMode === "symbol" ? "\\pi" : "3.14";
  const piValue = request.piMode === "symbol" ? Math.PI : 3.14;

  switch (request.templateId) {
    case "fraction": {
      const numerator = String(request.values.numerator ?? "");
      const denominator = String(request.values.denominator ?? "");
      if (!numerator || !denominator) throw new Error("请填写分子和分母");
      return `\\frac{${numerator}}{${denominator}}`;
    }
    case "rectangle-area": {
      const length = v("length");
      const width = v("width");
      return `S = ${length} \\times ${width} = ${format(length * width)}${unit(request, 2)}`;
    }
    case "rectangle-perimeter": {
      const length = v("length");
      const width = v("width");
      return `C = (${length} + ${width}) \\times 2 = ${format((length + width) * 2)}${unit(request)}`;
    }
    case "square-area": {
      const side = v("side");
      return `S = ${side}^2 = ${format(side ** 2)}${unit(request, 2)}`;
    }
    case "square-perimeter": {
      const side = v("side");
      return `C = ${side} \\times 4 = ${format(side * 4)}${unit(request)}`;
    }
    case "triangle-area": {
      const base = v("base");
      const height = v("height");
      return `S = ${base} \\times ${height} \\div 2 = ${format(base * height / 2)}${unit(request, 2)}`;
    }
    case "parallelogram-area": {
      const base = v("base");
      const height = v("height");
      return `S = ${base} \\times ${height} = ${format(base * height)}${unit(request, 2)}`;
    }
    case "trapezoid-area": {
      const top = v("top");
      const bottom = v("bottom");
      const height = v("height");
      return `S = (${top} + ${bottom}) \\times ${height} \\div 2 = ${format((top + bottom) * height / 2)}${unit(request, 2)}`;
    }
    case "circle-area": {
      const radius = v("radius");
      const result = request.piMode === "symbol" ? `${format(radius ** 2)}\\pi` : format(piValue * radius ** 2);
      return `S = ${pi} \\times ${radius}^2 = ${result}${unit(request, 2)}`;
    }
    case "circle-circumference": {
      const radius = v("radius");
      const result = request.piMode === "symbol" ? `${format(2 * radius)}\\pi` : format(2 * piValue * radius);
      return `C = 2 \\times ${pi} \\times ${radius} = ${result}${unit(request)}`;
    }
    case "circle-circumference-diameter": {
      const diameter = v("diameter");
      const result = request.piMode === "symbol" ? `${format(diameter)}\\pi` : format(piValue * diameter);
      return `C = ${pi} \\times ${diameter} = ${result}${unit(request)}`;
    }
    case "semicircle-area": {
      const radius = v("radius");
      const coefficient = format(radius ** 2 / 2);
      const result = request.piMode === "symbol" ? `${coefficient}\\pi` : format(piValue * radius ** 2 / 2);
      return `S = \\frac{1}{2} \\times ${pi} \\times ${radius}^2 = ${result}${unit(request, 2)}`;
    }
    case "semicircle-perimeter": {
      const radius = v("radius");
      const result = request.piMode === "symbol"
        ? `${format(radius)}\\pi + ${format(radius * 2)}`
        : format(piValue * radius + radius * 2);
      return `C = ${pi} \\times ${radius} + 2 \\times ${radius} = ${result}${unit(request)}`;
    }
    case "unit-conversion": {
      const amount = String(request.values.amount ?? "");
      const from = String(request.values.fromUnit ?? "");
      const result = String(request.values.result ?? "");
      const to = String(request.values.toUnit ?? "");
      if (!amount || !from || !result || !to) throw new Error("请填写完整的单位换算");
      return `${amount}\\text{ ${from}} = ${result}\\text{ ${to}}`;
    }
  }
}

export function renderFormula(request: FormulaRequest): string {
  const latex = buildLatex(request);
  return request.displayMode === "block" ? `$$\n${latex}\n$$` : `$${latex}$`;
}
