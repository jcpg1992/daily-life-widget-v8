(() => {
const {
  defaultIconColor,
  defaultTheme,
  designControls,
  themeSections,
  controlParts,
  detailParts,
  gradientById,
  textColorValues,
  iconColorValues,
  lightText,
  darkText,
  darkBackgrounds,
} = window.HabitTrackerThemeData;

function runtimeIconSet() {
  return window.HabitTrackerRuntime?.iconSet || new Set();
}

function hexToRgb(hex) {
  const normalized = String(hex).replace("#", "");
  return {
    r: parseInt(normalized.slice(0, 2), 16),
    g: parseInt(normalized.slice(2, 4), 16),
    b: parseInt(normalized.slice(4, 6), 16),
  };
}

function luminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const values = [r, g, b].map((value) => {
    const channel = value / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return values[0] * 0.2126 + values[1] * 0.7152 + values[2] * 0.0722;
}

function contrastRatio(foreground, background) {
  const light = Math.max(luminance(foreground), luminance(background));
  const dark = Math.min(luminance(foreground), luminance(background));
  return (light + 0.05) / (dark + 0.05);
}

function mixHex(foreground, background, amount) {
  const start = hexToRgb(foreground);
  const end = hexToRgb(background);
  const mix = (a, b) => Math.round(a + (b - a) * amount).toString(16).padStart(2, "0");
  return `#${mix(start.r, end.r)}${mix(start.g, end.g)}${mix(start.b, end.b)}`;
}

function tankVisibleColor(color) {
  const requested = validTextColor(color, defaultIconColor);
  if (luminance(requested) < 0.08) return mixHex(requested, "#c6cdbb", 0.24);
  if (luminance(requested) > 0.58) return mixHex(requested, "#000000", 0.18);
  return requested;
}

function optionTextColor(background) {
  return contrastRatio("#000000", background) >= 4.5 ? "#000000" : lightText;
}

function colorOptionStyle(color) {
  const base = color.base || color.value;
  return { background: base, color: optionTextColor(base) };
}

function colorOptionLabel(name) {
  return `■ ${name}`;
}

function rgbaFromHex(hex, alpha) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${Number(alpha).toFixed(2)})`;
}

function normalizeSignalImage(src) {
  const image = String(src || "").trim();
  if (!image) return "";
  if (image.startsWith("data:") || image.startsWith("blob:") || image.startsWith("http://") || image.startsWith("https://")) return image;
  const toAppUrl = (path) => new URL(path.replace(/^\.\//, "").replace(/^\//, ""), window.location.href).href;
  if (image.startsWith("/public/assets/")) return toAppUrl(image);
  if (image.startsWith("public/assets/")) return toAppUrl(image);
  if (image.startsWith("./public/assets/")) return toAppUrl(image);
  if (image.startsWith("/assets/backgrounds/")) return toAppUrl(image.replace("/assets/backgrounds/", "public/assets/backgrounds/"));
  if (image.startsWith("assets/backgrounds/")) return toAppUrl(image.replace("assets/backgrounds/", "public/assets/backgrounds/"));
  if (image.startsWith("./assets/backgrounds/")) return toAppUrl(image.replace("./assets/backgrounds/", "public/assets/backgrounds/"));
  return image;
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

async function prepareBackdropImage(file) {
  const original = await readFileAsDataUrl(file);
  if (!file.type.startsWith("image/") || file.type === "image/gif") return original;

  const image = await loadImage(original);
  const maxSize = 1800;
  const scale = Math.min(1, maxSize / Math.max(image.naturalWidth, image.naturalHeight));
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  context.drawImage(image, 0, 0, width, height);
  return canvas.toDataURL("image/jpeg", 0.88);
}

function readableTextForBackground(backgroundId) {
  return darkBackgrounds.has(backgroundId) ? lightText : darkText;
}

function validTextColor(requestedText, fallback = darkText) {
  return textColorValues.includes(String(requestedText || "").toLowerCase()) ? requestedText : fallback;
}

function validIconColor(requestedColor, fallback = defaultIconColor) {
  return iconColorValues.has(String(requestedColor || "").toLowerCase()) ? requestedColor : fallback;
}

function clampNumber(value, min, max, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, number));
}

function safeTextForBackground(backgroundId, requestedText) {
  const background = gradientById[backgroundId] || gradientById[defaultTheme.grid];
  const text = validTextColor(requestedText, readableTextForBackground(backgroundId));
  return contrastRatio(text, background.base || background.value) >= 4.5
    ? text
    : readableTextForBackground(backgroundId);
}

function buildReadableTheme(templateTheme) {
  const next = { ...defaultTheme, ...templateTheme };
  themeSections.forEach((section) => {
    if (!templateTheme[`${section.key}Text`]) {
      next[`${section.key}Text`] = safeTextForBackground(next[section.key], next[`${section.key}Text`]);
    }
  });
  controlParts.forEach((part) => {
    const fallbackBackground = next.controls || defaultTheme.controls;
    const fallbackText = next.controlsText || defaultTheme.controlsText;
    next[part.key] = gradientById[templateTheme[part.key]] ? templateTheme[part.key] : fallbackBackground;
    next[`${part.key}Text`] = validTextColor(templateTheme[`${part.key}Text`], safeTextForBackground(next[part.key], fallbackText));
  });
  detailParts.forEach((part) => {
    const fallbackBackground = next[part.fallbackSection] || defaultTheme[part.fallbackSection];
    const fallbackText = next[`${part.fallbackSection}Text`] || defaultTheme[`${part.fallbackSection}Text`];
    next[part.key] = gradientById[templateTheme[part.key]]
      ? templateTheme[part.key]
      : gradientById[defaultTheme[part.key]]
        ? defaultTheme[part.key]
        : fallbackBackground;
    if (part.text) {
      next[`${part.key}Text`] = validTextColor(templateTheme[`${part.key}Text`], safeTextForBackground(next[part.key], fallbackText));
    }
  });
  next.signalTint = templateTheme.signalTint || defaultTheme.signalTint;
  next.signalFilter = templateTheme.signalFilter || defaultTheme.signalFilter;
  next.signalColor = templateTheme.signalColor || defaultTheme.signalColor;
  next.signalOpacity = templateTheme.signalOpacity ?? defaultTheme.signalOpacity;
  next.signalHue = templateTheme.signalHue ?? defaultTheme.signalHue;
  next.signalSaturation = templateTheme.signalSaturation ?? defaultTheme.signalSaturation;
  next.signalZoom = templateTheme.signalZoom ?? defaultTheme.signalZoom;
  next.signalX = templateTheme.signalX ?? defaultTheme.signalX;
  next.signalY = templateTheme.signalY ?? defaultTheme.signalY;
  next.signalImage = normalizeSignalImage(templateTheme.signalImage) || defaultTheme.signalImage;
  next.todayMarkerIcon = runtimeIconSet().has(templateTheme.todayMarkerIcon) ? templateTheme.todayMarkerIcon : defaultTheme.todayMarkerIcon;
  next.todayMarkerColor = "#000000";
  designControls.forEach((control) => {
    next[control.key] = clampNumber(templateTheme[control.key], control.min, control.max, defaultTheme[control.key]);
  });
  return next;
}

function normalizeTheme(theme = {}) {
  const next = { ...defaultTheme };
  themeSections.forEach((section) => {
    const background = gradientById[theme[section.key]] ? theme[section.key] : defaultTheme[section.key];
    const text = validTextColor(theme[`${section.key}Text`], safeTextForBackground(background, defaultTheme[`${section.key}Text`]));
    next[section.key] = background;
    next[`${section.key}Text`] = text;
  });
  controlParts.forEach((part) => {
    const fallbackBackground = gradientById[theme.controls] ? theme.controls : defaultTheme.controls;
    const fallbackText = validTextColor(theme.controlsText, defaultTheme.controlsText);
    const background = gradientById[theme[part.key]] ? theme[part.key] : fallbackBackground;
    next[part.key] = background;
    next[`${part.key}Text`] = validTextColor(theme[`${part.key}Text`], safeTextForBackground(background, fallbackText));
  });
  detailParts.forEach((part) => {
    const fallbackBackground = gradientById[theme[part.fallbackSection]] ? theme[part.fallbackSection] : defaultTheme[part.fallbackSection];
    const fallbackText = validTextColor(theme[`${part.fallbackSection}Text`], defaultTheme[`${part.fallbackSection}Text`]);
    const background = gradientById[theme[part.key]]
      ? theme[part.key]
      : gradientById[defaultTheme[part.key]]
        ? defaultTheme[part.key]
        : fallbackBackground;
    next[part.key] = background;
    if (part.text) {
      next[`${part.key}Text`] = validTextColor(theme[`${part.key}Text`], safeTextForBackground(background, fallbackText));
    }
  });
  next.signalTint = theme.signalTint || defaultTheme.signalTint;
  next.signalFilter = theme.signalFilter || defaultTheme.signalFilter;
  next.signalColor = theme.signalColor || defaultTheme.signalColor;
  next.signalOpacity = theme.signalOpacity ?? defaultTheme.signalOpacity;
  next.signalHue = theme.signalHue ?? defaultTheme.signalHue;
  next.signalSaturation = theme.signalSaturation ?? defaultTheme.signalSaturation;
  next.signalZoom = theme.signalZoom ?? defaultTheme.signalZoom;
  next.signalX = theme.signalX ?? defaultTheme.signalX;
  next.signalY = theme.signalY ?? defaultTheme.signalY;
  next.signalImage = normalizeSignalImage(theme.signalImage) || defaultTheme.signalImage;
  next.todayMarkerIcon = runtimeIconSet().has(theme.todayMarkerIcon) ? theme.todayMarkerIcon : defaultTheme.todayMarkerIcon;
  next.todayMarkerColor = "#000000";
  designControls.forEach((control) => {
    next[control.key] = clampNumber(theme[control.key], control.min, control.max, defaultTheme[control.key]);
  });
  if (next.titleBar === "vinik-garden" && next.header === "vinik-pale-sage") {
    ["controls", "prevButton", "nextButton", "todayButton", "monthLabel", "displayMenu"].forEach((key) => {
      if (next[key] === "vinik-forest") next[key] = "vinik-green";
    });
  }
  const todayDetailKeys = [
    "todayBorder",
    "todayTitle",
    "todayCard",
    "todayLabel",
    "todayButtonBox",
    "todayButtonHover",
    "todayButtonActive",
    "todaySwitchInactive",
    "todaySwitchActive",
    "todayToggle",
    "todayIcon",
  ];
  const todayDetailsAreMissing = todayDetailKeys.every((key) => theme[key] === undefined || theme[key] === null || theme[key] === "");
  if (todayDetailsAreMissing) {
    [
      "todayBorder",
      "todayTitle",
      "todayCard",
      "todayLabel",
      "todayButtonBox",
      "todayButtonHover",
      "todayButtonActive",
      "todaySwitchInactive",
      "todaySwitchActive",
      "todayToggle",
      "todayIcon",
    ].forEach((key) => {
      next[key] = defaultTheme[key];
      if (defaultTheme[`${key}Text`]) next[`${key}Text`] = defaultTheme[`${key}Text`];
    });
  }
  return next;
}

function themeStyle(theme) {
  const backgroundOption = (key, fallbackKey) => {
    const fallback = gradientById[defaultTheme[fallbackKey]] || gradientById[defaultTheme[fallbackKey || key]] || gradientById[defaultTheme.header];
    return gradientById[theme[key]] || gradientById[defaultTheme[key]] || fallback;
  };
  const backgroundValue = (key, fallbackKey) => {
    return backgroundOption(key, fallbackKey).value;
  };
  const styles = themeSections.reduce((currentStyles, section) => {
    const background = gradientById[theme[section.key]] || gradientById[defaultTheme[section.key]];
    currentStyles[`--${section.key}-bg`] = background.value;
    currentStyles[`--${section.key}-solid-bg`] = background.base || background.value;
    currentStyles[`--${section.key}-text`] = theme[`${section.key}Text`] || defaultTheme[`${section.key}Text`];
    return currentStyles;
  }, {});

  controlParts.forEach((part) => {
    styles[`--${part.key}-bg`] = backgroundValue(part.key, "controls");
    styles[`--${part.key}-text`] = theme[`${part.key}Text`] || defaultTheme[`${part.key}Text`];
  });
  detailParts.forEach((part) => {
    const background = backgroundOption(part.key, part.fallbackSection);
    styles[`--${part.key}-bg`] = background.value;
    styles[`--${part.key}-solid-bg`] = background.base || background.value;
    if (part.text) {
      styles[`--${part.key}-text`] = theme[`${part.key}Text`] || defaultTheme[`${part.key}Text`];
    }
  });

  styles["--signal-tint"] = rgbaFromHex(theme.signalColor || defaultTheme.signalColor, theme.signalOpacity ?? defaultTheme.signalOpacity);
  styles["--signal-filter"] = `saturate(${theme.signalSaturation ?? defaultTheme.signalSaturation}) hue-rotate(${theme.signalHue ?? defaultTheme.signalHue}deg)`;
  styles["--signal-zoom"] = `${theme.signalZoom ?? defaultTheme.signalZoom}%`;
  styles["--signal-x"] = `${theme.signalX ?? defaultTheme.signalX}%`;
  styles["--signal-y"] = `${theme.signalY ?? defaultTheme.signalY}%`;
  designControls.forEach((control) => {
    const value = clampNumber(theme[control.key], control.min, control.max, defaultTheme[control.key]);
    styles[`--${control.key}`] = control.unit === "px" ? `${value}px` : value;
  });
  styles["--grid-dash-color"] = `rgba(0, 0, 0, ${clampNumber(theme.gridDashOpacity, 0.15, 1, defaultTheme.gridDashOpacity)})`;
  const signalImage = normalizeSignalImage(theme.signalImage);
  if (signalImage) {
    styles["--signal-image"] = `url("${signalImage}")`;
  }

  return styles;
}

window.HabitTrackerThemeUtils = {
  hexToRgb,
  luminance,
  contrastRatio,
  mixHex,
  tankVisibleColor,
  optionTextColor,
  colorOptionStyle,
  colorOptionLabel,
  rgbaFromHex,
  readFileAsDataUrl,
  prepareBackdropImage,
  normalizeSignalImage,
  readableTextForBackground,
  validTextColor,
  validIconColor,
  clampNumber,
  safeTextForBackground,
  buildReadableTheme,
  normalizeTheme,
  themeStyle,
};
})();
