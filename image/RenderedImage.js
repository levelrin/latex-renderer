export class RenderedImage {
  #output;
  #stylesheetUrl;
  #fetchResource;
  #canvasFactory;
  #imageFactory;
  #serializer;
  #additionalCss;
  #embeddedStylesheet;

  constructor(
    output,
    stylesheetUrl,
    fetchResource,
    canvasFactory,
    imageFactory,
    serializer,
    additionalCss = "",
  ) {
    this.#output = output;
    this.#stylesheetUrl = stylesheetUrl;
    this.#fetchResource = fetchResource;
    this.#canvasFactory = canvasFactory;
    this.#imageFactory = imageFactory;
    this.#serializer = serializer;
    this.#additionalCss = additionalCss;
    this.#embeddedStylesheet = "";
  }

  get available() {
    return (
      !this.#output.classList.contains("text-danger") &&
      this.#output.innerHTML.trim().length > 0
    );
  }

  svg(css, markup, width, height) {
    const padding = 24;
    const contentWidth = Math.ceil(width) + 4;
    const contentHeight = Math.ceil(height) + 4;
    const totalWidth = contentWidth + padding * 2;
    const totalHeight = contentHeight + padding * 2;

    return [
      `<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="${totalHeight}">`,
      `<style><![CDATA[${css}]]></style>`,
      `<rect width="100%" height="100%" fill="#ffffff"/>`,
      `<foreignObject x="${padding}" y="${padding}" width="${contentWidth}" height="${contentHeight}">`,
      `<div xmlns="http://www.w3.org/1999/xhtml" style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:#212529;font-size:16px;line-height:1.5;">${markup}</div>`,
      `</foreignObject>`,
      `</svg>`,
    ].join("");
  }

  async png() {
    const css = await this.#stylesheet();
    const target = this.#contentElement();
    const bounds = this.#measureBounds(target);
    const markup = this.#serializer.serializeToString(target);
    const svgText = this.svg(css, markup, bounds.width, bounds.height);
    const padding = 24;
    const totalWidth = Math.ceil(bounds.width) + 4 + padding * 2;
    const totalHeight = Math.ceil(bounds.height) + 4 + padding * 2;

    const image = await this.#loadedImage(svgText);
    const scale = 2;
    const canvas = this.#canvasFactory();
    canvas.width = totalWidth * scale;
    canvas.height = totalHeight * scale;

    const context = canvas.getContext("2d");
    context.scale(scale, scale);
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, totalWidth, totalHeight);
    context.drawImage(image, 0, 0, totalWidth, totalHeight);

    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error("Failed to create image from rendered LaTeX."));
          return;
        }
        resolve(blob);
      }, "image/png");
    });
  }

  #contentElement() {
    const formula = this.#output.querySelector(".katex");
    if (formula) {
      return formula;
    }
    return this.#output;
  }

  #measureBounds(target) {
    const targetRect = target.getBoundingClientRect();
    const katexHtml =
      typeof target.querySelector === "function"
        ? target.querySelector(".katex-html")
        : undefined;

    if (!katexHtml || !katexHtml.children || katexHtml.children.length === 0) {
      return { width: targetRect.width, height: targetRect.height };
    }

    let minLeft = Infinity;
    let maxRight = -Infinity;
    let minTop = Infinity;
    let maxBottom = -Infinity;

    for (const child of Array.from(katexHtml.children)) {
      const childRect = child.getBoundingClientRect();
      if (childRect.width === 0 && childRect.height === 0) {
        continue;
      }
      minLeft = Math.min(minLeft, childRect.left);
      maxRight = Math.max(maxRight, childRect.right);
      minTop = Math.min(minTop, childRect.top);
      maxBottom = Math.max(maxBottom, childRect.bottom);
    }

    if (!Number.isFinite(minLeft) || !Number.isFinite(maxRight)) {
      return { width: targetRect.width, height: targetRect.height };
    }

    return {
      width: maxRight - minLeft,
      height: Math.max(targetRect.height, maxBottom - minTop),
    };
  }

  async #stylesheet() {
    if (this.#embeddedStylesheet.length > 0) {
      return this.#embeddedStylesheet;
    }

    const response = await this.#fetchResource(this.#stylesheetUrl);
    if (!response.ok) {
      throw new Error("Failed to load KaTeX stylesheet.");
    }

    const rawCss = await response.text();
    const cleanedCss = rawCss.replace(
      /,url\([^)]+\.(?:woff|ttf)\)\s*format\(["']?(?:woff|truetype)["']?\)/g,
      "",
    );

    const fontPattern = /url\(([^)]+\.woff2)\)/g;
    const matches = Array.from(cleanedCss.matchAll(fontPattern));
    const uniquePaths = Array.from(new Set(matches.map((match) => match[1])));

    const replacements = new Map();
    await Promise.all(
      uniquePaths.map(async (relativePath) => {
        const cleanPath = relativePath.replace(/^["']|["']$/g, "");
        const absoluteUrl = new URL(cleanPath, this.#stylesheetUrl).href;
        const dataUrl = await this.#fontDataUrl(absoluteUrl);
        replacements.set(relativePath, dataUrl);
      }),
    );

    const inlinedCss = cleanedCss.replace(fontPattern, (full, path) => {
      const dataUrl = replacements.get(path);
      if (!dataUrl) {
        return full;
      }
      return `url(${dataUrl})`;
    });

    this.#embeddedStylesheet = this.#additionalCss
      ? `${inlinedCss}\n${this.#additionalCss}`
      : inlinedCss;

    return this.#embeddedStylesheet;
  }

  async #fontDataUrl(url) {
    const response = await this.#fetchResource(url);
    if (!response.ok) {
      throw new Error(`Failed to load font: ${url}`);
    }
    const buffer = await response.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    let binary = "";
    for (let index = 0; index < bytes.length; index += 1) {
      binary += String.fromCharCode(bytes[index]);
    }
    return `data:font/woff2;base64,${btoa(binary)}`;
  }

  #loadedImage(svgText) {
    return new Promise((resolve, reject) => {
      const image = this.#imageFactory();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Failed to render SVG image."));
      image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgText)}`;
    });
  }
}
