import {
  App,
  ItemView,
  MarkdownView,
  Notice,
  Plugin,
  PluginSettingTab,
  Setting,
  WorkspaceLeaf,
  renderMath,
  setIcon
} from "obsidian";
import { CATEGORIES, FORMULA_TEMPLATES, SYMBOLS, type FormulaCategory, type FormulaTemplate } from "./formulas/catalog";
import { renderFormula, type FormulaRequest } from "./formulas/builder";

const VIEW_TYPE = "elementary-math-assistant-view";

type PluginSettings = {
  defaultDisplayMode: "inline" | "block";
  defaultPiMode: "symbol" | "3.14";
};

const DEFAULT_SETTINGS: PluginSettings = {
  defaultDisplayMode: "block",
  defaultPiMode: "symbol"
};

export default class ElementaryMathAssistantPlugin extends Plugin {
  settings: PluginSettings = DEFAULT_SETTINGS;
  private lastMarkdownView: MarkdownView | null = null;

  async onload(): Promise<void> {
    await this.loadSettings();
    this.lastMarkdownView = this.app.workspace.getActiveViewOfType(MarkdownView);
    this.registerEvent(this.app.workspace.on("active-leaf-change", (leaf) => {
      if (leaf?.view instanceof MarkdownView) this.lastMarkdownView = leaf.view;
    }));
    this.registerView(VIEW_TYPE, (leaf) => new MathAssistantView(leaf, this));
    this.addRibbonIcon("sigma", "打开小学数学公式助手", () => void this.activateView());
    this.addCommand({
      id: "open-elementary-math-assistant",
      name: "打开数学公式面板",
      callback: () => void this.activateView()
    });
    this.addSettingTab(new MathAssistantSettingTab(this.app, this));
  }

  onunload(): void {
    this.app.workspace.detachLeavesOfType(VIEW_TYPE);
  }

  async activateView(): Promise<void> {
    let leaf: WorkspaceLeaf | undefined = this.app.workspace.getLeavesOfType(VIEW_TYPE)[0];
    if (!leaf) {
      leaf = this.app.workspace.getRightLeaf(false) ?? undefined;
      await leaf?.setViewState({ type: VIEW_TYPE, active: true });
    }
    if (leaf) await this.app.workspace.revealLeaf(leaf);
  }

  insertAtCursor(text: string): void {
    const view = this.app.workspace.getActiveViewOfType(MarkdownView) ?? this.lastMarkdownView;
    if (!view) {
      new Notice("请先打开一篇 Markdown 笔记");
      return;
    }
    view.editor.replaceSelection(text);
    view.editor.focus();
  }

  async loadSettings(): Promise<void> {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData() as Partial<PluginSettings> | null);
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
  }
}

class MathAssistantView extends ItemView {
  private activeCategory: FormulaCategory = "常用";
  private query = "";
  private selectedTemplate: FormulaTemplate = FORMULA_TEMPLATES.find((item) => item.id === "circle-area") ?? FORMULA_TEMPLATES[0];
  private values: Record<string, string> = {};
  private piMode: "symbol" | "3.14";
  private displayMode: "inline" | "block";
  private previewEl?: HTMLElement;

  constructor(leaf: WorkspaceLeaf, private readonly plugin: ElementaryMathAssistantPlugin) {
    super(leaf);
    this.piMode = plugin.settings.defaultPiMode;
    this.displayMode = plugin.settings.defaultDisplayMode;
    this.resetValues();
  }

  getViewType(): string {
    return VIEW_TYPE;
  }

  getDisplayText(): string {
    return "小学数学公式助手";
  }

  getIcon(): string {
    return "sigma";
  }

  async onOpen(): Promise<void> {
    this.render();
  }

  private render(): void {
    const root = this.contentEl;
    root.empty();
    root.addClass("ema-root");

    const header = root.createDiv({ cls: "ema-header" });
    const mark = header.createSpan({ cls: "ema-mark" });
    mark.setText("Σ");
    header.createDiv({ text: "小学数学公式助手", cls: "ema-title" });

    const searchWrap = root.createDiv({ cls: "ema-search" });
    const searchIcon = searchWrap.createSpan();
    setIcon(searchIcon, "search");
    const search = searchWrap.createEl("input", { type: "search", placeholder: "搜索公式或符号" });
    search.value = this.query;
    search.addEventListener("input", () => {
      this.query = search.value.trim().toLowerCase();
      this.renderPicker(picker);
    });

    const tabs = root.createDiv({ cls: "ema-tabs" });
    for (const category of CATEGORIES) {
      const tab = tabs.createEl("button", { text: category, cls: this.activeCategory === category ? "is-active" : "" });
      tab.addEventListener("click", () => {
        this.activeCategory = category;
        this.render();
      });
    }

    const picker = root.createDiv({ cls: "ema-picker" });
    this.renderPicker(picker);

    const divider = root.createDiv({ cls: "ema-divider" });
    divider.setAttribute("aria-hidden", "true");
    this.renderTemplateForm(root);
  }

  private renderPicker(container: HTMLElement): void {
    container.empty();
    const symbols = SYMBOLS.filter((symbol) => {
      const inCategory = this.query ? true : this.activeCategory === "常用" ? symbol.category === "常用" : symbol.category === this.activeCategory;
      const matches = !this.query || symbol.label.toLowerCase().includes(this.query) || symbol.title.toLowerCase().includes(this.query);
      return inCategory && matches;
    });

    if (symbols.length > 0) {
      const grid = container.createDiv({ cls: "ema-symbol-grid" });
      for (const symbol of symbols) {
        const button = grid.createEl("button", { text: symbol.label, attr: { title: symbol.title, "aria-label": symbol.title } });
        button.addEventListener("click", () => {
          const wrapped = this.displayMode === "block" ? `$$\n${symbol.insert}\n$$` : `$${symbol.insert}$`;
          this.plugin.insertAtCursor(wrapped);
        });
      }
    }

    const commonIds = new Set(["fraction", "rectangle-area", "circle-area", "circle-circumference", "unit-conversion"]);
    const templates = FORMULA_TEMPLATES.filter((template) => {
      const inCategory = this.query ? true : this.activeCategory === "常用" ? commonIds.has(template.id) : template.category === this.activeCategory;
      const matches = !this.query || template.name.toLowerCase().includes(this.query) || template.description.toLowerCase().includes(this.query);
      return inCategory && matches;
    });

    if (templates.length > 0) {
      container.createDiv({ text: "公式模板", cls: "ema-section-label" });
      const cards = container.createDiv({ cls: "ema-template-grid" });
      for (const template of templates) {
        const card = cards.createEl("button", { cls: this.selectedTemplate.id === template.id ? "ema-template is-selected" : "ema-template" });
        card.createSpan({ text: template.icon, cls: "ema-template-icon" });
        const text = card.createSpan({ cls: "ema-template-text" });
        text.createSpan({ text: template.name, cls: "ema-template-name" });
        text.createSpan({ text: template.description, cls: "ema-template-description" });
        card.addEventListener("click", () => {
          this.selectedTemplate = template;
          this.resetValues();
          this.render();
        });
      }
    }

    if (symbols.length === 0 && templates.length === 0) {
      container.createDiv({ text: "没有找到相关符号或公式", cls: "ema-empty" });
    }
  }

  private renderTemplateForm(root: HTMLElement): void {
    const form = root.createDiv({ cls: "ema-form" });
    const heading = form.createDiv({ cls: "ema-form-heading" });
    heading.createSpan({ text: this.selectedTemplate.icon, cls: "ema-form-icon" });
    const headingText = heading.createDiv();
    headingText.createEl("h3", { text: this.selectedTemplate.name });
    headingText.createDiv({ text: this.selectedTemplate.description, cls: "ema-muted" });

    for (const field of this.selectedTemplate.fields) {
      const row = form.createDiv({ cls: "ema-field" });
      row.createEl("label", { text: field.label });
      if (field.type === "select") {
        const select = row.createEl("select");
        for (const option of field.options ?? []) {
          select.createEl("option", { text: option, value: option });
        }
        select.value = this.values[field.key] ?? field.defaultValue;
        select.addEventListener("change", () => {
          this.values[field.key] = select.value;
          this.updatePreview();
        });
      } else {
        const input = row.createEl("input", { type: field.type ?? "text" });
        input.value = this.values[field.key] ?? field.defaultValue;
        input.addEventListener("input", () => {
          this.values[field.key] = input.value;
          this.updatePreview();
        });
      }
    }

    if (this.selectedTemplate.usesPi) {
      const piRow = form.createDiv({ cls: "ema-field" });
      piRow.createEl("label", { text: "圆周率 π" });
      const select = piRow.createEl("select");
      select.createEl("option", { text: "保留 π", value: "symbol" });
      select.createEl("option", { text: "π = 3.14", value: "3.14" });
      select.value = this.piMode;
      select.addEventListener("change", () => {
        this.piMode = select.value as "symbol" | "3.14";
        this.updatePreview();
      });
    }

    form.createDiv({ text: "公式预览", cls: "ema-section-label" });
    this.previewEl = form.createDiv({ cls: "ema-preview" });
    this.updatePreview();

    const insertButton = form.createEl("button", { text: "插入到光标位置", cls: "mod-cta ema-insert" });
    insertButton.addEventListener("click", () => {
      try {
        this.plugin.insertAtCursor(renderFormula(this.request()));
      } catch (error) {
        new Notice(error instanceof Error ? error.message : "公式生成失败");
      }
    });

    const modes = form.createDiv({ cls: "ema-modes" });
    this.createModeButton(modes, "inline", "行内公式");
    this.createModeButton(modes, "block", "独立公式块");
  }

  private createModeButton(container: HTMLElement, mode: "inline" | "block", label: string): void {
    const button = container.createEl("button", { cls: this.displayMode === mode ? "is-active" : "" });
    button.createSpan({ cls: "ema-radio" });
    button.createSpan({ text: label });
    button.addEventListener("click", () => {
      this.displayMode = mode;
      this.render();
    });
  }

  private request(): FormulaRequest {
    return {
      templateId: this.selectedTemplate.id,
      values: this.values,
      piMode: this.piMode,
      displayMode: this.displayMode
    };
  }

  private updatePreview(): void {
    if (!this.previewEl) return;
    this.previewEl.empty();
    try {
      const wrapped = renderFormula(this.request());
      const latex = wrapped.replace(/^\$\$?\n?/, "").replace(/\n?\$\$?$/, "");
      this.previewEl.appendChild(renderMath(latex, true));
    } catch (error) {
      this.previewEl.createSpan({ text: error instanceof Error ? error.message : "请完善输入", cls: "ema-preview-error" });
    }
  }

  private resetValues(): void {
    this.values = Object.fromEntries(this.selectedTemplate.fields.map((field) => [field.key, field.defaultValue]));
  }
}

class MathAssistantSettingTab extends PluginSettingTab {
  constructor(app: App, private readonly plugin: ElementaryMathAssistantPlugin) {
    super(app, plugin);
  }

  display(): void {
    this.containerEl.empty();
    this.containerEl.createEl("h2", { text: "小学数学公式助手" });

    new Setting(this.containerEl)
      .setName("默认插入模式")
      .setDesc("公式默认作为行内公式或独立公式块插入")
      .addDropdown((dropdown) => dropdown
        .addOption("inline", "行内公式")
        .addOption("block", "独立公式块")
        .setValue(this.plugin.settings.defaultDisplayMode)
        .onChange(async (value) => {
          this.plugin.settings.defaultDisplayMode = value as "inline" | "block";
          await this.plugin.saveSettings();
        }));

    new Setting(this.containerEl)
      .setName("默认圆周率")
      .setDesc("保留 π 适合公式推导，3.14 适合小学数值计算")
      .addDropdown((dropdown) => dropdown
        .addOption("symbol", "保留 π")
        .addOption("3.14", "π = 3.14")
        .setValue(this.plugin.settings.defaultPiMode)
        .onChange(async (value) => {
          this.plugin.settings.defaultPiMode = value as "symbol" | "3.14";
          await this.plugin.saveSettings();
        }));
  }
}
