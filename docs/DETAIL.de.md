# Lazygit

Starte **Lazygit** über eine Karte im Start-Guide der rechten Sidebar und lass
es im vorhandenen Terminal-Tab von DeepSeek Harness laufen. Die Karte zeigt den
`?`-Hilfehinweis; die untere Zeile von Lazygit und seine eigene `?`-Keymap
zeigen die aktuellen Tasten.

## Was du bekommst

- Eine **Lazygit**-Karte im Start-Guide der rechten Sidebar. Die Auswahl öffnet
  einen normalen Terminal-Tab in der aktuellen Session, startet lazygit im
  Workspace der Session und benennt den Tab in Lazygit um.
- Das `ⓘ` auf der eigenständigen Karte öffnet **Lazygit-Info**, einen Tab der
  rechten Sidebar mit gelieferter Plugin- und lazygit-Version, Projektlinks,
  Nicht-Zugehörigkeitshinweis und Lizenzlinks. Er enthält keine Einstellungen
  und keine Agent-Tools.
- Das echte Terminal-Plugin übernimmt den Rest: xterm-Darstellung, Größe,
  Window-Holds, Reconnect, Wiederherstellung und Prozess-Cleanup. Der Agent
  steuert dieses Benutzerterminal nicht.
- Eingebettete **Lazygit-0.69.0-Binaries** für Linux x64 und arm64. Der Host
  prüft SHA-256 und Ausführbarkeit; der Launcher bevorzugt dieses Binary und
  fällt auf `lazygit` aus `PATH` zurück. Zur Laufzeit wird nichts heruntergeladen.
- Für das gebündelte Binary deaktiviert eine Override-Konfiguration die
  Update-Prüfungen und die Update-Taste von lazygit, damit die TUI die geprüfte
  Datei nicht ersetzen kann. Die lazygit-Konfiguration des Nutzers wird vorher
  geladen.
- Fehlt ein Binary, gibt das Terminal einen Installationshinweis für die
  erkannte Linux-Distribution aus und beendet sich mit einem klaren Fehler,
  statt eine leere Shell zu hinterlassen.

Schließen des Terminal-Tabs beendet den Prozess. Sidebar einklappen, Tab- oder
Session-Wechsel und Reload erhalten ihn, weil der Terminal-Tab-Typ ihn besitzt.
Lazygit mit `q` zu beenden lässt den normalen Terminal-Tab mit seinem Exit-Status
stehen.

## Voraussetzungen und Grenzen

- DSH 0.2.2 oder 0.3.0; Node 24.9 oder neuer zum Bauen.
- Linux x64/arm64 für die eingebetteten Binaries. Andere POSIX-Hosts können ein
  `lazygit` aus `PATH` nutzen. Windows wird noch nicht unterstützt; die README
  beschreibt den Fork-Weg für einen Windows-Port.
- Das Arbeitsverzeichnis der Session muss ein Git-Repository sein.
- Das Plugin registriert kein Agent-Tool, keinen Prompt-Abschnitt, keine
  Einstellungen und keine Schreibroute. Die einzige Host-Route ist der
  authentifizierte, schreibgeschützte Status-Endpunkt für das Binary.
