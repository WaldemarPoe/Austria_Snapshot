# Austria_Snapshot

Österreich als Strategiespiel. Eine Karte mit den öffentlich einsehbaren Zahlen des Landes, gebaut mit KI.

**Zur Karte → [austria.poechhacker.net](https://austria.poechhacker.net)**

![Die Österreich-Karte in der Ansicht Gelände](vorschau.jpg)

## Worum es geht

Österreich hat Zahlen zu fast allem. Einwohner, Pendler, Arbeitslose, Betriebe, Nächtigungen, Wald und Gletscher. Gesehen werden sie kaum. Sie liegen in Tabellen, PDFs und Datenportalen, verteilt auf viele Stellen.

Das Projekt hat zwei Aufgaben. Es macht diese Zahlen sichtbar, auf einer Karte, die aussieht wie ein Strategiespiel. Und es zeigt, was moderne KI heute kann. Daten finden, zusammenführen, prüfen und daraus eine fertige Anwendung bauen. Die Karte ist mit KI entstanden.

## Warum das sinnvoll ist

Eine Zahl in einer Tabelle bleibt abstrakt. Auf der Karte wird sie zu Gelände, Farbe und Nachbarschaft. Man sieht auf einen Blick, wo das Land wächst und wo es schrumpft, wo gependelt wird und wo die Jungen fehlen. Was vorher unsichtbar und ungreifbar war, wird sicht- und greifbar.

## Was die Karte zeigt

- **3.582 Hexfelder**, je 6 km von Ecke zu Ecke, in der Lambert-Projektion. Ein Hexfeld gehört zur Gemeinde unter seinem Mittelpunkt.
- **Gelände** aus Höhendaten (47 Proben je Hexfeld) und Satellitendaten von ESA WorldCover (Wald, Acker, Grünland, Verbaut, Fels, Gletscher, Wasser).
- **2.092 Gemeinden** (Gebietsstand 1.1.2026) als Städte mit Bannern. Die Farbe des Zahlenfelds zeigt das Wachstum seit 2020, grün für wachsend, rot für schrumpfend.
- **30 Linsen** auf vier Ebenen, nämlich Gemeinde, Bezirk, NUTS-3-Region und Hexfeld.
- **Ressourcen** aus Wikidata, etwa Skigebiete, Kraftwerke, Bergbau, Universitäten, Welterbe, Flughäfen, Stifte, Gipfel und Nationalparks.
- Suche, Bundesländer im Vergleich, teilbare Links, Bild-Export und Tastenkürzel.

## Selbst ausprobieren

Die Karte braucht keinen Build und keine Abhängigkeiten. Der Ordner `site/` ist die fertige Website. Am einfachsten öffnest du sie über einen kleinen Webserver.

```bash
cd site
python3 -m http.server 8000
```

Danach im Browser `http://localhost:8000` aufrufen.

## Aufbau

```
site/       die Website, so wie sie am Server liegt (6 Dateien)
pipeline/   Python-Skripte, mit denen data.js gebaut wurde
```

Die Karte ist rein statisch. Kein Server-Code, keine Datenbank, keine Cookies und keine Anfragen an fremde Server. Alle Daten stecken in `site/data.js`. Stylesheet und Skripte sind mit Prüfsummen (Subresource Integrity) eingebunden, ein verändertes Skript lädt der Browser nicht.

## Code ändern

Änderungen an `app.js` oder `style.css` direkt in `site/` machen und danach diesen Befehl ausführen.

```bash
python3 pipeline/bauen.py
```

Er setzt Prüfsumme und Fingerabdruck in `site/index.html` neu. Ohne diesen Schritt lädt der Browser das geänderte Skript nicht.

## Daten neu bauen

Die Skripte in `pipeline/` laufen der Reihe nach, zuerst `s1_grid.py` bis `s7_ogd.py`, danach `s6_assemble.py` und `bauen.py`. Gebraucht werden Python 3, `shapely`, `pyproj`, `rasterio`, `openpyxl`, `numpy` und `Pillow`.

Die Rohdaten liegen nicht im Repository. Sie stammen aus den Quellen unten. Die Pfade stehen oben in den Skripten und müssen an den eigenen Rechner angepasst werden.

## Quellen

| Thema | Ebene | Stand | Quelle |
|---|---|---|---|
| Bevölkerung, Altersgruppen | Gemeinde | 31.10.2025 / 31.10.2020 | Statistik Austria, via BMF „Unterlagen zum Finanzausgleich“ |
| Staatsangehörigkeit, Bildung, Erwerbstätigkeit, Arbeitslosigkeit, Auspendler, Haushalte, Unternehmen, Arbeitsstätten | Gemeinde | 31.10.2024 | Statistik Austria OGD, Gemeindeergebnisse der Abgestimmten Erwerbsstatistik (OGDEXT_AEST_GEMTAB_1) |
| Bevölkerung seit 1869 | Gemeinde | Volkszählungen 1869 bis 2011, heutiger Gebietsstand | Statistik Austria OGD (OGD_f0743_VZ_HIS_GEM_3) |
| Gemeindegrenzen | Gemeinde | 2021 + Fusionen bis 2026 | Statistik Austria (CC BY 4.0), aufbereitet von Flooh Perlot |
| Arbeitslose, Arbeitslosenquote | Bezirk | Jahresdurchschnitt 2025 | AMS, Arbeitsmarktdaten nach politischen Bezirken |
| Einkommen (Ø brutto/netto) | Bezirk | 2024 | Statistik Austria Lohnsteuerstatistik, via WKO |
| Unternehmen, Arbeitsstätten, Beschäftigte | Bezirk | 31.10.2024 | Statistik Austria Arbeitsstättenzählung, via WKO |
| Auspendler | Bezirk | 2024 | Statistik Austria Abgestimmte Erwerbsstatistik, via WKO |
| Neugründungen | Bezirk | 2025 | WKO Gründungsstatistik |
| BIP, Erwerbstätige nach Branchen | NUTS 3 | 2023/2024 | Eurostat nama_10r_3gdp, nama_10r_3empers |
| Nächtigungen | NUTS 3 | 2025 | Eurostat tour_occ_nin3 |
| Medianalter | NUTS 3 | 2025 | Eurostat demo_r_pjanind3 |
| Bodenbedeckung | Hexfeld | 2021 | ESA WorldCover (CC BY 4.0) |
| Höhe | Hexfeld | | AWS Terrain Tiles (SRTM, EU-DEM) |
| Flüsse, Seen, Bahn, Autobahn | | | Natural Earth 1:10 Mio. |
| Ressourcen | Punkt | Abruf 27.11.2026 | Wikidata (CC0) |

Einkommen je Gemeinde bietet das Datenportal von Statistik Austria nicht an, Gemeindefinanzen nur bis 2019. Beides ist deshalb nicht in der Karte. Welche Werte sich nicht direkt vergleichen lassen, steht in der Karte im Info-Fenster unter „Grenzen der Daten“.

## Ohne Gewähr

Die Karte ist eine rein private, nicht kommerzielle Demonstration. Sie erhebt keinen Anspruch auf Vollständigkeit, Richtigkeit oder Aktualität und ersetzt keine amtliche Statistik. Keine der genannten Stellen hat sie beauftragt, erstellt oder geprüft. Wer sich auf eine Zahl verlassen muss, prüft sie in der Originalquelle.

## Mitwirken

Über Feedback freue ich mich. Eine Zahl stimmt nicht, eine Gemeinde fehlt oder du hast eine Idee für eine neue Linse? Dann mach am besten ein [Issue](https://github.com/WaldemarPoe/Austria_Snapshot/issues) auf.

## Hilfe

Hilfe oder Support biete ich nicht an. Karte und Code stehen so zur Verfügung, wie sie sind.

## Wer dahinter steht

Waldemar Pöchhacker. Das Projekt ist rein privat und kostenfrei, ohne Unternehmen und ohne kommerzielle Absicht.

Die Idee stammt von Andrej Karpathys [usaciv](https://karpathy.ai/usaciv/). Daten und Umsetzung für Österreich sind eigenständig.

## Erwähnen und zitieren

Wer die Karte, den Code oder die Daten verwendet, zeigt oder weiterbaut, freut mich. Bitte mit Namen und Link, zum Beispiel so.

> Austria_Snapshot, Waldemar Pöchhacker, https://github.com/WaldemarPoe/Austria_Snapshot

Fertige Angaben für Arbeiten und Literaturlisten gibt es rechts bei „About“ unter „Cite this repository“.

Die Quellenangaben der Datenherausgeber gelten weiter und gehören mit dazu.

## Lizenz

- **Code** (`site/index.html`, `site/app.js`, `site/style.css`, `site/favicon.svg`, `pipeline/`) steht unter der [MIT-Lizenz](LICENSE).
- **Aufbereitete Daten, Texte und Vorschaubild** (`site/data.js`, die Texte der Karte, `vorschau.jpg`) stehen unter [CC BY 4.0](LIZENZ-DATEN.md), soweit die Rechte bei mir liegen. Die Rechte an den Ausgangsdaten bleiben bei den Herausgebern.
