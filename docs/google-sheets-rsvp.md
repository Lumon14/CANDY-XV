# Sincronización en tiempo real para el Panel de Confirmaciones (Google Sheets)

Para que las confirmaciones que envían tus invitados desde **sus propios celulares** aparezcan automáticamente en el panel privado de la mamá (y además queden guardadas en una hoja de cálculo de Google), sigue estos pasos gratuitos (toma ~3 minutos):

1. Crea una hoja nueva en [Google Sheets](https://sheets.google.com) con el nombre **Confirmaciones Candy XV**.
2. En la fila 1 agrega estas cabeceras:
   `id` | `name` | `seats` | `attending` | `cutoff` | `status` | `createdAt`
3. Entra al menú **Extensiones → Apps Script** y pega este código:

```javascript
function doGet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  const rows = sheet.getDataRange().getValues();
  if (rows.length <= 1) {
    return ContentService.createTextOutput(JSON.stringify([]))
      .setMimeType(ContentService.MimeType.JSON);
  }
  const headers = rows[0];
  const records = rows.slice(1).map((row) => {
    const obj = {};
    headers.forEach((h, i) => { obj[h] = row[i]; });
    return obj;
  }).reverse();

  return ContentService.createTextOutput(JSON.stringify(records))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  const payload = JSON.parse(e.postData.contents);
  const entry = payload.entry || payload;
  const rows = sheet.getDataRange().getValues();

  let targetRow = -1;
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === String(entry.id)) {
      targetRow = i + 1;
      break;
    }
  }

  const values = [
    entry.id,
    entry.name,
    entry.seats,
    entry.attending,
    entry.cutoff,
    entry.status,
    entry.createdAt
  ];

  if (targetRow > 0) {
    sheet.getRange(targetRow, 1, 1, values.length).setValues([values]);
  } else {
    sheet.appendRow(values);
  }

  return ContentService.createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
```

4. Haz clic en **Implementar → Nueva implementación → Aplicación web**:
   - **Ejecutar como:** Yo
   - **Quién tiene acceso:** Cualquier usuario
5. Copia la URL generada (`https://script.google.com/macros/s/.../exec`) y pégala en `CONFIG.rsvpEndpoint` dentro de `js/main.js`.
