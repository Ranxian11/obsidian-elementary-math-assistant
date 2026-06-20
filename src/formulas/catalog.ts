import type { TemplateId } from "./builder";

export type FormulaCategory = "常用" | "运算" | "分数" | "几何" | "单位";

export type FormulaField = {
  key: string;
  label: string;
  defaultValue: string;
  type?: "number" | "text" | "select";
  options?: string[];
};

export type FormulaTemplate = {
  id: TemplateId;
  name: string;
  icon: string;
  category: FormulaCategory;
  description: string;
  fields: FormulaField[];
  usesPi?: boolean;
};

export type MathSymbol = {
  label: string;
  insert: string;
  category: FormulaCategory;
  title: string;
};

export const CATEGORIES: FormulaCategory[] = ["常用", "运算", "分数", "几何", "单位"];

export const SYMBOLS: MathSymbol[] = [
  { label: "+", insert: "+", category: "常用", title: "加" },
  { label: "−", insert: "-", category: "常用", title: "减" },
  { label: "×", insert: "\\times", category: "常用", title: "乘" },
  { label: "÷", insert: "\\div", category: "常用", title: "除" },
  { label: "=", insert: "=", category: "常用", title: "等于" },
  { label: "≠", insert: "\\ne", category: "常用", title: "不等于" },
  { label: ">", insert: ">", category: "运算", title: "大于" },
  { label: "<", insert: "<", category: "运算", title: "小于" },
  { label: "≥", insert: "\\ge", category: "运算", title: "大于等于" },
  { label: "≤", insert: "\\le", category: "运算", title: "小于等于" },
  { label: "≈", insert: "\\approx", category: "运算", title: "约等于" },
  { label: "%", insert: "\\%", category: "运算", title: "百分号" },
  { label: "π", insert: "\\pi", category: "几何", title: "圆周率" },
  { label: "r", insert: "r", category: "几何", title: "半径" },
  { label: "d", insert: "d", category: "几何", title: "直径" },
  { label: "C", insert: "C", category: "几何", title: "周长" },
  { label: "S", insert: "S", category: "几何", title: "面积" },
  { label: "²", insert: "^2", category: "几何", title: "平方" },
  { label: "³", insert: "^3", category: "几何", title: "立方" },
  { label: "°", insert: "^{\\circ}", category: "几何", title: "度" },
  { label: "∠", insert: "\\angle", category: "几何", title: "角" },
  { label: "△", insert: "\\triangle", category: "几何", title: "三角形" },
  { label: "□", insert: "\\square", category: "几何", title: "正方形" },
  { label: "½", insert: "\\frac{1}{2}", category: "分数", title: "二分之一" },
  { label: "¼", insert: "\\frac{1}{4}", category: "分数", title: "四分之一" },
  { label: "¾", insert: "\\frac{3}{4}", category: "分数", title: "四分之三" },
  { label: "cm²", insert: "\\text{ cm}^2", category: "单位", title: "平方厘米" },
  { label: "m²", insert: "\\text{ m}^2", category: "单位", title: "平方米" },
  { label: "cm³", insert: "\\text{ cm}^3", category: "单位", title: "立方厘米" },
  { label: "m³", insert: "\\text{ m}^3", category: "单位", title: "立方米" }
];

const unitField: FormulaField = {
  key: "unit",
  label: "单位",
  defaultValue: "cm",
  type: "select",
  options: ["mm", "cm", "dm", "m", "km"]
};

const conversionUnits = [
  "mm", "cm", "dm", "m", "km",
  "mm²", "cm²", "dm²", "m²", "km²", "公顷",
  "mm³", "cm³", "dm³", "m³", "mL", "L",
  "mg", "g", "kg", "t",
  "秒", "分", "时", "天",
  "元", "角"
];

export const FORMULA_TEMPLATES: FormulaTemplate[] = [
  { id: "fraction", name: "分数", icon: "¾", category: "分数", description: "生成分数", fields: [
    { key: "numerator", label: "分子", defaultValue: "3", type: "text" },
    { key: "denominator", label: "分母", defaultValue: "4", type: "text" }
  ] },
  { id: "rectangle-area", name: "长方形面积", icon: "▭", category: "几何", description: "S = a × b", fields: [
    { key: "length", label: "长 a", defaultValue: "8", type: "number" }, { key: "width", label: "宽 b", defaultValue: "5", type: "number" }, unitField
  ] },
  { id: "rectangle-perimeter", name: "长方形周长", icon: "▭", category: "几何", description: "C = (a + b) × 2", fields: [
    { key: "length", label: "长 a", defaultValue: "8", type: "number" }, { key: "width", label: "宽 b", defaultValue: "5", type: "number" }, unitField
  ] },
  { id: "square-area", name: "正方形面积", icon: "□", category: "几何", description: "S = a²", fields: [{ key: "side", label: "边长 a", defaultValue: "5", type: "number" }, unitField] },
  { id: "square-perimeter", name: "正方形周长", icon: "□", category: "几何", description: "C = a × 4", fields: [{ key: "side", label: "边长 a", defaultValue: "5", type: "number" }, unitField] },
  { id: "triangle-area", name: "三角形面积", icon: "△", category: "几何", description: "S = ah ÷ 2", fields: [{ key: "base", label: "底 a", defaultValue: "6", type: "number" }, { key: "height", label: "高 h", defaultValue: "4", type: "number" }, unitField] },
  { id: "parallelogram-area", name: "平行四边形面积", icon: "▱", category: "几何", description: "S = ah", fields: [{ key: "base", label: "底 a", defaultValue: "6", type: "number" }, { key: "height", label: "高 h", defaultValue: "4", type: "number" }, unitField] },
  { id: "trapezoid-area", name: "梯形面积", icon: "⏢", category: "几何", description: "S = (a + b)h ÷ 2", fields: [{ key: "top", label: "上底 a", defaultValue: "4", type: "number" }, { key: "bottom", label: "下底 b", defaultValue: "8", type: "number" }, { key: "height", label: "高 h", defaultValue: "3", type: "number" }, unitField] },
  { id: "circle-area", name: "圆的面积", icon: "○", category: "几何", description: "S = πr²", usesPi: true, fields: [{ key: "radius", label: "半径 r", defaultValue: "5", type: "number" }, unitField] },
  { id: "circle-circumference", name: "圆的周长（半径）", icon: "○", category: "几何", description: "C = 2πr", usesPi: true, fields: [{ key: "radius", label: "半径 r", defaultValue: "5", type: "number" }, unitField] },
  { id: "circle-circumference-diameter", name: "圆的周长（直径）", icon: "⌀", category: "几何", description: "C = πd", usesPi: true, fields: [{ key: "diameter", label: "直径 d", defaultValue: "10", type: "number" }, unitField] },
  { id: "semicircle-area", name: "半圆面积", icon: "◒", category: "几何", description: "S = ½πr²", usesPi: true, fields: [{ key: "radius", label: "半径 r", defaultValue: "5", type: "number" }, unitField] },
  { id: "semicircle-perimeter", name: "半圆周长", icon: "◒", category: "几何", description: "C = πr + 2r", usesPi: true, fields: [{ key: "radius", label: "半径 r", defaultValue: "5", type: "number" }, unitField] },
  { id: "unit-conversion", name: "单位换算", icon: "⇄", category: "单位", description: "填写换算结果", fields: [
    { key: "amount", label: "数值", defaultValue: "5", type: "text" },
    { key: "fromUnit", label: "原单位", defaultValue: "m", type: "select", options: conversionUnits },
    { key: "result", label: "换算结果", defaultValue: "500", type: "text" },
    { key: "toUnit", label: "目标单位", defaultValue: "cm", type: "select", options: conversionUnits }
  ] }
];
