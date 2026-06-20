import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");

describe("狭窄 Obsidian 侧边栏布局", () => {
  it("模板卡片不被 Obsidian 全局按钮高度压扁", () => {
    expect(css).toMatch(/\.ema-template\s*\{[^}]*height:\s*auto[^}]*min-height:\s*60px/s);
  });

  it("使用容器宽度而不是整个窗口宽度切换单列", () => {
    expect(css).toMatch(/\.ema-root\s*\{[^}]*container-type:\s*inline-size/s);
    expect(css).toMatch(/@container\s*\(max-width:\s*440px\)[\s\S]*?\.ema-template-grid\s*\{[^}]*grid-template-columns:\s*1fr/s);
  });

  it("长公式名允许换行", () => {
    expect(css).toMatch(/\.ema-template-name\s*\{[^}]*white-space:\s*normal[^}]*line-height:/s);
  });
});
