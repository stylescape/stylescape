// ============================================================================
// Stylescape | SCSS compile checks
// ============================================================================
// Compiles the full entry once and asserts the selectors and declarations that
// the decisions in TODO.md / CHANGELOG.md promise.
// ============================================================================

import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import * as sass from "sass";

const root = path.resolve(__dirname, "../..");
let css = "";

/** Declarations of every rule whose selector list includes `selector`. */
function rule(selector: string): string {
    const re = new RegExp(
        `(?:^|\\n)\\s*([^{}]*?(?:^|[\\s,>+~])${selector.replace(/[.[\]()*+?^$|\\]/g, "\\$&")}(?![\\w-])[^{}]*)\\{([^{}]*)\\}`,
        "g",
    );
    const bodies = [...css.matchAll(re)].map((m) => m[2]);
    if (bodies.length === 0) throw new Error(`no rule for ${selector}`);
    return bodies.join("\n");
}

function has(selector: string): boolean {
    return css.includes(selector);
}

describe("stylescape SCSS", () => {
    beforeAll(() => {
        css = sass.compile(path.join(root, "src/scss/index.scss"), {
            importers: [new sass.NodePackageImporter(root)],
            quietDeps: true,
            silenceDeprecations: ["import", "global-builtin"],
        }).css;
    }, 60000);

    it("card background comes from the surface token, never a literal white", () => {
        // The 0.4 compat shim forced `#fff` on `.ss-c-card` in dark mode
        // (dropped in 0.5.0); consumers that still override the card
        // background for dark mode can stop.
        const card = rule(".ss-c-card");
        expect(card).toMatch(
            /background:\s*var\(--ss-card-bg,\s*var\(--ss-color-surface\)\)/,
        );
        expect(card).not.toMatch(/#fff\b|#ffffff|\bwhite\b/i);
        const dark = rule("[data-theme=dark]").match(
            /--ss-color-surface:\s*([^;]+)/,
        )?.[1];
        expect(dark).toBeDefined();
        expect(dark).not.toMatch(/^#fff(fff)?$/i);
    });

    it("token and compat class names are spelled correctly", () => {
        for (const typo of [
            "lgight",
            "mdedium",
            "smemi",
            "posisiton",
            "oinly",
            "lineight",
            "robins_colum_",
        ]) {
            expect(css).not.toContain(typo);
        }
        for (const name of [
            "--primitive-type-font-weight-style-Semi_Bold",
            "--primitive-type-font-weight-style-italic-Light",
            ".ss-c-robin_grid_row_position_1",
            ".ss-c-r-lineheight",
            ".ss-c-robin_small_section_only_text",
            ".ss-c-robins_column_option4_section_3",
        ]) {
            expect(has(name)).toBe(true);
        }
    });

    it("app sidebar has no padding by default and a --padded modifier", () => {
        expect(rule(".ss-l-app__sidebar")).not.toMatch(/padding/);
        expect(rule(".ss-l-app__sidebar--padded")).toMatch(
            /padding:\s*var\(--ss-space-4\)/,
        );
    });

    it("segmented has a link variant keyed on aria-current", () => {
        expect(has(".ss-c-segmented__link")).toBe(true);
        expect(has(".ss-c-segmented__link[aria-current]")).toBe(true);
        expect(rule(".ss-c-segmented__link")).toMatch(
            /text-decoration:\s*none/,
        );
    });

    it("toast styles the parts NotificationManager builds", () => {
        for (const part of [
            "__icon",
            "__message",
            "__action",
            "__progress",
            "__progress-bar",
        ]) {
            expect(has(`.ss-c-toast${part}`), part).toBe(true);
        }
        expect(has(".ss-c-toast[data-state=entering]")).toBe(true);
        expect(has(".ss-c-toast-region[data-position=top-center]")).toBe(true);
        expect(css).not.toContain("ss-notification");
    });

    it("underscore part names are BEM, with 0.3 aliases in ss.compat", () => {
        for (const bem of [
            ".ss-c-accordion__group",
            ".ss-c-accordion__group--flush",
            ".ss-c-toggle__button-group",
            ".ss-c-toggle__button",
            ".ss-c-spacer--divider",
            ".ss-c-graphic--no-margins",
        ]) {
            expect(has(bem), bem).toBe(true);
        }
        // The aliases exist, but only inside the compat layer.
        const compatStart = css.indexOf("@layer ss.compat {");
        const moduleCss = css.slice(0, compatStart);
        for (const alias of [
            ".ss-c-accordion_group",
            ".ss-c-toggle_button_group",
            ".ss-c-spacer_divider",
            ".ss-c-graphic_no-margins",
            ".ss-c-select.ss-c-error",
            ".ss-c-select.ss-c-success",
        ]) {
            expect(css.includes(alias), alias).toBe(true);
            expect(moduleCss.includes(alias), `${alias} outside compat`).toBe(
                false,
            );
        }
    });

    it("compat shims read tokens, not hex colours", () => {
        for (const sel of [
            ".ss-c-cta",
            ".ss-c-blockquote",
            ".ss-c-prose",
            ".ss-c-stat-card__value",
            ".ss-c-timeline",
            ".ss-c-timeline-marker",
        ]) {
            const body = rule(sel);
            expect(body, sel).not.toMatch(/#[0-9a-f]{3,8}\b/i);
        }
        expect(rule(".ss-c-cta")).toMatch(/var\(--ss-color-background\)/);
        // The hero is the native module's; the sites' `100vh` rule is gone.
        expect(rule(".ss-c-hero")).not.toMatch(/min-height:\s*100vh\b/);
        // The prose shim no longer resets heading sizes to `unset`.
        expect(rule(".ss-c-prose h2")).not.toMatch(/unset/);
    });

    it("scapepress site classes are module rules, not a compat shim", () => {
        // Formerly `32-utilities/_scapepress-parity.scss` in `ss.compat`.
        const compatStart = css.indexOf("@layer ss.compat {");
        const moduleCss = css.slice(0, compatStart);
        for (const sel of [
            ".ss-c-lb--two-up",
            ".ss-c-grid-square--tl-1",
            ".ss-c-programme__row",
            ".ss-c-site-header__inner",
            ".ss-c-robin_grid_row_position_1",
        ]) {
            expect(moduleCss.includes(sel), sel).toBe(true);
        }
        // Undefined site variables were mapped onto lexicon tokens.
        expect(rule(".ss-c-hero__actions")).not.toMatch(/var\(--spacing-/);
        expect(css).toMatch(/--ss-grid-cell-size:\s*1\.25vw/);
    });

    it("footer parts follow the theme instead of hardcoded white", () => {
        for (const sel of [
            ".ss-c-footer",
            ".ss-c-footer-brand-name",
            ".ss-c-footer-legal a",
            ".ss-c-footer__links a",
            ".ss-c-footer__copyright",
            ".ss-c-footer-copyright",
        ]) {
            expect(rule(sel), sel).not.toMatch(/#f{3}\b|#f{6}\b|\bwhite\b/i);
        }
        expect(rule(".ss-c-footer-legal a")).toMatch(/color:\s*inherit/);
    });

    it("code block has a line-diff variant, apart from the image ss-c-diff", () => {
        const diff = rule(".ss-c-code-block--diff");
        // A grid: no doubled lines from the markup's newlines, and lines as
        // wide as the longest, so their fills scroll with them.
        expect(diff).toMatch(/display:\s*grid/);
        expect(diff).toMatch(
            /grid-template-columns:\s*minmax\(100%,\s*max-content\)/,
        );
        expect(diff).toMatch(/padding-inline:\s*0/);
        expect(rule(".ss-c-code-block--diff > code")).toMatch(
            /display:\s*grid/,
        );
        // The lines take over the block's inline padding, a property.
        expect(rule(".ss-c-code-block")).toMatch(
            /--ss-code-block-inset:\s*var\(--ss-space-4\)/,
        );
        expect(rule(".ss-c-code-block__line")).toMatch(
            /padding-inline:\s*var\(--ss-code-block-inset\)/,
        );
        // Translucent status fills, so they read on a dark or a light block.
        expect(rule(".ss-c-code-block__line--add")).toMatch(
            /background:\s*color-mix\(in srgb, var\(--ss-color-success\) 18%, transparent\)/,
        );
        expect(rule(".ss-c-code-block__line--del")).toMatch(
            /background:\s*color-mix\(in srgb, var\(--ss-color-error\) 18%, transparent\)/,
        );
        expect(rule(".ss-c-code-block__line--hunk")).toMatch(/background:/);
        expect(rule(".ss-c-code-block__line--head")).toMatch(
            /font-weight:\s*600/,
        );
        // The image comparison keeps its own name and shape.
        expect(rule(".ss-c-diff")).toMatch(
            /grid-template-columns:\s*auto 1fr/,
        );
    });
});

describe("stylescape SCSS core", () => {
    it("01-core compiles on its own (no duplicate forwarded members)", () => {
        const result = sass.compileString(
            '@use "01-core" as core;\n' +
                ".a { width: core.px-to-rem(32px); height: core.rem-to-px(2rem); margin: core.q(4); }\n",
            {
                loadPaths: [path.join(root, "src/scss")],
                importers: [new sass.NodePackageImporter(root)],
                quietDeps: true,
                silenceDeprecations: ["import", "global-builtin"],
            },
        );
        expect(result.css).toMatch(/width:\s*2rem/);
        expect(result.css).toMatch(/height:\s*32px/);
    });

    it("figure and gallery item draw a theme-aware transparency checkerboard", () => {
        for (const selector of [
            ".ss-c-figure--checker > img",
            ".ss-c-gallery__item--checker img",
        ]) {
            const body = rule(selector);
            expect(body).toContain("conic-gradient(");
            expect(body).toContain("var(--ss-color-surface)");
            expect(body).toContain("var(--ss-color-foreground)");
            expect(body).not.toMatch(/#[0-9a-f]{3,6}\b/i);
        }
        expect(has(".ss-c-figure--checker > figcaption")).toBe(false);
    });

    it("the auto grid's minimum column comes in sm and md", () => {
        expect(rule(".ss-l-grid-auto")).toContain(
            "var(--ss-l-grid-min, 15.625rem)",
        );
        expect(rule(".ss-l-grid-min-sm")).toContain("--ss-l-grid-min: 9rem");
        expect(rule(".ss-l-grid-min-md")).toContain("--ss-l-grid-min: 12rem");
    });

    it("$scapepress-parity is still accepted, as a no-op", () => {
        const result = sass.compileString(
            '@use "index" with ($scapepress-parity: false);\n',
            {
                loadPaths: [path.join(root, "src/scss")],
                importers: [new sass.NodePackageImporter(root)],
                quietDeps: true,
                silenceDeprecations: ["import", "global-builtin"],
            },
        );
        expect(result.css).toContain(".ss-c-lb--two-up");
    }, 60000);
});
