# Upload Color Generator & Contrast Checker

Dieses Projekt ist eine Webanwendung, mit der man ein Bild hochladen kann, um automatisch eine Farbpalette zu generieren. Zusätzlich enthält es einen Contrast Checker, um die Barrierefreiheit von Farbkombinationen zu prüfen.

## Projektkontext
- Entwickelt als Webprojekt mit HTML, CSS und JavaScript  
- Fokus auf Bildanalyse und Farbverarbeitung  
- Anwendung von WCAG 2.2 zur Kontrastbewertung  

## Features
- Bild-Upload (Drag & Drop oder Datei auswählen)  
- Automatische Generierung von 5 dominanten Farben  
- Anzeige von HEX- und RGB-Werten  
- Farben kopieren  
- Farben als Vordergrund oder Hintergrund setzen  
- Live-Kontrastprüfung (AA und AAA)  
- Vorschau der Farbkombination  

## Funktionsweise
- Bild wird auf ein Canvas geladen  
- Pixel werden analysiert und Farben zusammengefasst  
- Häufigste Farben werden als Palette angezeigt  
- Kontrast wird nach WCAG-Formel berechnet  

## Installation
Repository klonen:
```bash
git clone https://github.com/xMercey/upload-color-generator.git
```
Danach die `index.html` im Browser öffnen.
