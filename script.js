// HTML Elemente holen
const imageUpload = document.getElementById("imageUpload");
const dropZone = document.getElementById("dropZone");
const fileName = document.getElementById("fileName");
const previewImage = document.getElementById("previewImage");
const placeholderText = document.getElementById("placeholderText");

const imageCanvas = document.getElementById("imageCanvas");
const ctx = imageCanvas.getContext("2d");

const paletteContainer = document.getElementById("paletteContainer");

const foregroundColor = document.getElementById("foregroundColor");
const backgroundColor = document.getElementById("backgroundColor");
const foregroundHex = document.getElementById("foregroundHex");
const backgroundHex = document.getElementById("backgroundHex");

const contrastPreview = document.getElementById("contrastPreview");
const contrastRatio = document.getElementById("contrastRatio");
const aaSmall = document.getElementById("aaSmall");
const aaLarge = document.getElementById("aaLarge");
const aaa = document.getElementById("aaa");

// Upload starten
imageUpload.addEventListener("change", handleImageUpload);

// Drag over Effekt
dropZone.addEventListener("dragover", function (e) {
    e.preventDefault();
    dropZone.classList.add("dragover");
});

// Effekt entfernen
dropZone.addEventListener("dragleave", function () {
    dropZone.classList.remove("dragover");
});

// Datei droppen
dropZone.addEventListener("drop", function (e) {
    e.preventDefault();
    dropZone.classList.remove("dragover");

    const file = e.dataTransfer.files[0];

    if (!file) return; // keine Datei
    if (!file.type.startsWith("image/")) return; // nur Bilder

    processImageFile(file);
});

// Klicks in Palette
paletteContainer.addEventListener("click", function (e) {
    const colorBox = e.target.closest(".color-box");
    if (!colorBox) return;

    const hexValue = colorBox.querySelector(".hex-value").textContent;

    if (e.target.classList.contains("copy-btn")) {
        navigator.clipboard.writeText(hexValue)
            .then(() => showCopySuccess(e.target));
    }

    else if (e.target.classList.contains("use-btn")) {
        const role = e.target.dataset.role;

        if (role === "text") {
            foregroundColor.value = hexValue;
            foregroundHex.value = hexValue;
        }

        if (role === "bg") {
            backgroundColor.value = hexValue;
            backgroundHex.value = hexValue;
        }

        updateContrastChecker();
    }

    else if (e.target.classList.contains("color")) {
        navigator.clipboard.writeText(hexValue)
            .then(() => showCopySuccess(colorBox.querySelector(".copy-btn")));
    }
});

// Picker → Hex
foregroundColor.addEventListener("input", function () {
    foregroundHex.value = foregroundColor.value;
    updateContrastChecker();
});

backgroundColor.addEventListener("input", function () {
    backgroundHex.value = backgroundColor.value;
    updateContrastChecker();
});

// Hex → Picker
foregroundHex.addEventListener("input", function () {
    syncHexToPicker(foregroundHex, foregroundColor);
});

backgroundHex.addEventListener("input", function () {
    syncHexToPicker(backgroundHex, backgroundColor);
});

// Bild aus Input
function handleImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    processImageFile(file);
}

// Bild laden
function processImageFile(file) {
    fileName.textContent = file.name;

    const reader = new FileReader();

    reader.onload = function (e) {
        const img = new Image();

        img.onload = function () {
            previewImage.src = img.src;
            previewImage.style.display = "block";
            placeholderText.style.display = "none";

            extractPalette(img); // Farben holen
        };

        img.src = e.target.result;
    };

    reader.readAsDataURL(file);
}

// Farben aus Bild
function extractPalette(img) {
    const maxSize = 300;
    let width = img.width;
    let height = img.height;

    // Bild verkleinern
    if (width > height && width > maxSize) {
        height = Math.round((height * maxSize) / width);
        width = maxSize;
    } else if (height > maxSize) {
        width = Math.round((width * maxSize) / height);
        height = maxSize;
    }

    imageCanvas.width = width;
    imageCanvas.height = height;

    ctx.drawImage(img, 0, 0, width, height);

    const imageData = ctx.getImageData(0, 0, width, height).data;
    const colorMap = {};

    // Pixel durchgehen
    for (let i = 0; i < imageData.length; i += 12) {
        const r = quantize(imageData[i]);
        const g = quantize(imageData[i + 1]);
        const b = quantize(imageData[i + 2]);
        const alpha = imageData[i + 3];

        if (alpha < 200) continue;

        const key = `${r},${g},${b}`;
        colorMap[key] = (colorMap[key] || 0) + 1;
    }

    // häufigste Farben
    const allColors = Object.entries(colorMap)
        .sort((a, b) => b[1] - a[1])
        .map((entry) => entry[0]);

    const selectedColors = [];

    // unterschiedliche Farben wählen
    for (let i = 0; i < allColors.length; i++) {
        const color = allColors[i];

        if (isColorDistinct(color, selectedColors)) {
            selectedColors.push(color);
        }

        if (selectedColors.length >= 5) break;
    }

    // auffüllen
    if (selectedColors.length < 5) {
        for (let i = 0; i < allColors.length; i++) {
            const color = allColors[i];

            if (!selectedColors.includes(color)) {
                selectedColors.push(color);
            }

            if (selectedColors.length >= 5) break;
        }
    }

    const hexColors = [];

    for (let i = 0; i < selectedColors.length; i++) {
        const [r, g, b] = selectedColors[i].split(",").map(Number);
        hexColors.push(rgbToHex(r, g, b));
    }

    updatePaletteDisplay(hexColors);

    // Farben setzen
    if (hexColors[0]) {
        backgroundColor.value = hexColors[0];
        backgroundHex.value = hexColors[0];
    }

    if (hexColors[1]) {
        foregroundColor.value = hexColors[1];
        foregroundHex.value = hexColors[1];
    }

    updateContrastChecker();
}

// Palette anzeigen
function updatePaletteDisplay(colors) {
    const colorBoxes = document.querySelectorAll(".color-box");

    colorBoxes.forEach((box, index) => {
        const color = colors[index] || "#000000";

        box.querySelector(".color").style.backgroundColor = color;
        box.querySelector(".hex-value").textContent = color;

        const rgb = hexToRgb(color);
        box.querySelector(".rgb-value").textContent =
            `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
    });
}

// Copy Feedback
function showCopySuccess(element) {
    const originalText = element.textContent;

    element.textContent = "Copied!";
    element.style.backgroundColor = "#16a34a";

    setTimeout(function () {
        element.textContent = originalText;
        element.style.backgroundColor = "";
    }, 1000);
}

// Hex validieren
function isValidHex(hex) {
    return /^#([A-Fa-f0-9]{6})$/.test(hex);
}

// Hex zu Picker
function syncHexToPicker(textInput, colorInput) {
    const value = textInput.value.trim();

    if (isValidHex(value)) {
        colorInput.value = value;
        updateContrastChecker();
    }
}

// Farbe vereinfachen
function quantize(value) {
    return Math.round(value / 16) * 16;
}

// Farben vergleichen
function isColorDistinct(color, chosenColors) {
    const [r1, g1, b1] = color.split(",").map(Number);

    for (let i = 0; i < chosenColors.length; i++) {
        const [r2, g2, b2] = chosenColors[i].split(",").map(Number);

        const distance = Math.sqrt(
            (r1 - r2) ** 2 +
            (g1 - g2) ** 2 +
            (b1 - b2) ** 2
        );

        if (distance < 35) return false;
    }

    return true;
}

// RGB zu HEX
function rgbToHex(r, g, b) {
    return "#" + [r, g, b]
        .map(v => Math.max(0, Math.min(255, v)))
        .map(v => v.toString(16).padStart(2, "0"))
        .join("")
        .toUpperCase();
}

// HEX zu RGB
function hexToRgb(hex) {
    const bigint = parseInt(hex.replace("#", ""), 16);

    return {
        r: (bigint >> 16) & 255,
        g: (bigint >> 8) & 255,
        b: bigint & 255
    };
}

// Helligkeit berechnen
function getLuminance(rgb) {
    const values = [rgb.r, rgb.g, rgb.b].map(function (v) {
        const c = v / 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });

    return 0.2126 * values[0] + 0.7152 * values[1] + 0.0722 * values[2];
}

// Kontrast berechnen
function getContrastRatio(color1, color2) {
    const lum1 = getLuminance(hexToRgb(color1));
    const lum2 = getLuminance(hexToRgb(color2));

    const lighter = Math.max(lum1, lum2);
    const darker = Math.min(lum1, lum2);

    return (lighter + 0.05) / (darker + 0.05);
}

// Kontrast anzeigen
function updateContrastChecker() {
    const fg = foregroundColor.value;
    const bg = backgroundColor.value;
    const ratio = getContrastRatio(fg, bg);

    contrastPreview.style.color = fg;
    contrastPreview.style.backgroundColor = bg;
    contrastRatio.textContent = ratio.toFixed(2) + ":1";

    setResult(aaSmall, ratio >= 4.5);
    setResult(aaLarge, ratio >= 3);
    setResult(aaa, ratio >= 7);
}

// Pass / Fail anzeigen
function setResult(element, passed) {
    element.textContent = passed ? "Pass" : "Fail";
    element.className = passed ? "good" : "bad";
}

// Startwerte
updatePaletteDisplay([
    "#1E293B",
    "#3B82F6",
    "#8B5CF6",
    "#F8FAFC",
    "#22C55E"
]);

updateContrastChecker();