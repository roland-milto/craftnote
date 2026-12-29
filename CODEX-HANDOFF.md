# Craftnote – Kontext für die Integration

**Autor** Roland Milto · **Version** 0.1.0 · [README](README.md#method-reference)

Das lokale npm-Modul `craftnote` liegt neben dieser Datei. Lies vor der Integration die aktuelle `README.md`, `src/index.ts` und `src/types.ts` im selben Verzeichnis. Prüfe im Zielprojekt zuerst dessen eigene Vorgaben, Paketmanager und vorhandene Abhängigkeiten.

## Arbeitsweise

- Mit dem Nutzer auf Deutsch kommunizieren. README und JSDoc des Moduls auf Englisch schreiben. Kommentare sowie vorhandene Autoren- und Versionsangaben erhalten.
- Im Craftnote-Modul jede Funktion in einer eigenen Datei belassen. Die Klasse bindet die Funktionen an die Instanz.
- Das Modul bleibt unabhängig von der aufrufenden Anwendung. Anwendungslogik, Titelvorlagen und Feldzuordnungen gehören ins Zielprojekt.

## Integration

- Node.js ab 22, ESM, TypeScript-Deklarationen, keine Laufzeitabhängigkeiten. Lokales Paket `craftnote-0.1.0.tgz`. Eine Veröffentlichung auf npm ist nicht bestätigt. Bei Änderungen im Modul mit `npm pack` neu bauen und die installierte Version im Zielprojekt prüfen.
- API-Key ausschließlich serverseitig aus der Konfiguration des Zielprojekts beziehen. Diese Datei enthält keine Zugangsdaten.
- `new Craftnote(apiKey)` für allgemeine Abfragen und Neuanlagen. `client.forProject(projectId)` oder `new Craftnote(apiKey, projectId)` für ein bestehendes Projekt. Die Bindung bleibt pro Instanz fest.
- `putProject(data)` und `putProjectFolder(data)` erstellen ohne Bindung per POST und aktualisieren mit Bindung per PUT. Bei Projektordnern deren eigene ID verwenden.
- `project.getProjectLink()` liefert `{ webLink, appDeepLink }`. Allgemeine API-Antworten vom Typ `unknown` vor Verwendung prüfen.
- `createFolderStructure({ Plans: { 'plan.pdf': null } })` ignoriert Datei-Platzhalter und liefert je Ordner `{ id, children }`. Dateien separat mit `uploadFile(path, folderId)` hochladen.
- `uploadDirectory(path, folderId?)` kopiert den Verzeichnisinhalt einschließlich versteckter Dateien und leerer Ordner. Links werden übersprungen. Namensgleiche DOCUMENT- oder IMAGE-Dateien im selben Ordner werden wiederverwendet, auch bei geändertem Inhalt. Keine Löschungen.
- Alle Clients einer geladenen Modulkopie teilen eine Warteschlange mit mindestens 334 ms Abstand. Bei HTTP 429 mit gültigem Retry-After wartet die Warteschlange und die Anfrage wird wiederholt. Firmenlimit über alle Schlüssel gemeinsam, mehrere Prozesse separat koordinieren.

## Letzter geprüfter Stand

14 lokale Tests bestanden. Im Craftnote-Testprojekt „Codex“ wurden der Verzeichnisimport, ein zweiter Import ohne Duplikate und die Projektlinks erfolgreich geprüft. Das ist historischer Kontext und kein Auftrag für weitere Live-Schreibzugriffe.
