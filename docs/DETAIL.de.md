# Lazygit

**Lazygit** läuft als Tab in der rechten Sidebar von DeepSeek Harness, neben
Workspace-Dateien, Neuem Terminal und Session-Log. Das Panel startet lazygit im
Workspace der aktuellen Session und gibt ihm ein normales Benutzerterminal; der
Agent steuert es nicht.

## Was du bekommst

- Eine **Lazygit**-Karte im Start-Guide der rechten Sidebar und einen Tab mit
  dem laufenden TUI. Mehrere Tabs werden unterstützt; das Panel folgt der
  Fenstergröße und verbindet den Bildschirm nach Tab-Wechsel oder Reload neu.
- Eingebettete **Lazygit-0.68.0-Binaries** für Linux x64 und arm64. Der Host
  prüft SHA-256 und Ausführbarkeit; der Client bevorzugt dieses Binary und
  fällt auf `lazygit` aus `PATH` zurück. Zur Laufzeit wird nichts heruntergeladen.
- Ein kompakter Streifen mit zehn Standardtasten. Der `?`-Knopf öffnet eine
  lokalisierte Erklärung der Tasten und der wichtigsten Aktionen und kann
  Lazygits eigene vollständige, kontextabhängige Keymap im laufenden Terminal
  öffnen.
- Klare Zustände für fehlendes Binary, Terminal-Limit, verlorenes Terminal nach
  einem Host-Neustart, schreibgeschütztes Fenster und beendeten Prozess. Bei
  fehlendem Binary wird, wenn die Linux-Distribution erkannt wird, ein passender
  Installationsbefehl gezeigt.

Schließen des Tabs beendet den Prozess. Sidebar einklappen, Tab- oder
Session-Wechsel und Reload erhalten ihn; DSH verbindet den Bildschirm wieder.
Lazygit mit `q` zu beenden lässt den Tab mit einem Knopf für einen neuen Lauf
stehen.

## Voraussetzungen und Grenzen

- DSH 0.2.2 oder 0.3.0; Node 24.9 oder neuer zum Bauen.
- Linux x64/arm64 für die eingebetteten Binaries. Andere POSIX-Hosts können ein
  `lazygit` aus `PATH` nutzen. Windows wird noch nicht unterstützt.
- Das Arbeitsverzeichnis der Session muss ein Git-Repository sein. Das Plugin
  wrappt keine Git-Kommandos und ergänzt keine Aktionsknöpfe.
- Die zehn gezeigten Tasten sind Lazygit-0.68-Defaults. Eine umbelegte
  Lazygit-Konfiguration kann sie ändern; Lazygits eigene Hilfe ist maßgeblich.
- Das Plugin registriert kein Agent-Tool, keinen Prompt-Abschnitt, keine
  Einstellungen und keine Schreibroute. Die einzige Host-Route ist der
  authentifizierte, schreibgeschützte Status-Endpunkt für das Binary.
