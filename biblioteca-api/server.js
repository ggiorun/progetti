const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000; // su Render/Railway la porta la decide il servizio

app.use(express.json());

// CORS: permette a una pagina ospitata altrove (es. GitHub Pages) di chiamare l'API
app.use((req, res, next) => {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// Interfaccia web: index.html e gli altri file della cartella public/
app.use(express.static(require('path').join(__dirname, 'public')));

// Dati tenuti in memoria (si perdono al riavvio del server)
let libri = [
  { id: 1, titolo: "Il nome della rosa", autore: "Umberto Eco",
    anno: 1980, disponibile: true },
  { id: 2, titolo: "Se questo è un uomo", autore: "Primo Levi",
    anno: 1947, disponibile: false }
];
let nextId = 3;

const CAMPI = ['titolo', 'autore', 'anno', 'disponibile'];

/**
 * Valida il body di una richiesta.
 * @param {object} body     - il body JSON ricevuto
 * @param {boolean} parziale - true per PATCH (i campi sono tutti facoltativi,
 *                             ma quelli presenti devono essere validi)
 * @returns {string[]} elenco degli errori (vuoto se il body è valido)
 */
function validaLibro(body, parziale = false) {
  const errori = [];

  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return ['Il body deve essere un oggetto JSON'];
  }

  if (parziale && !CAMPI.some(c => c in body)) {
    errori.push(`Nessun campo da aggiornare: indicare almeno uno tra ${CAMPI.join(', ')}`);
    return errori;
  }

  // titolo e autore: stringhe non vuote
  for (const campo of ['titolo', 'autore']) {
    if (campo in body) {
      if (typeof body[campo] !== 'string' || body[campo].trim() === '') {
        errori.push(`Il campo '${campo}' deve essere una stringa non vuota`);
      }
    } else if (!parziale) {
      errori.push(`Il campo '${campo}' è obbligatorio`);
    }
  }

  // anno: intero tra 1000 e l'anno corrente
  const annoCorrente = new Date().getFullYear();
  if ('anno' in body) {
    if (!Number.isInteger(body.anno) || body.anno < 1000 || body.anno > annoCorrente) {
      errori.push(`Il campo 'anno' deve essere un numero intero compreso tra 1000 e ${annoCorrente}`);
    }
  } else if (!parziale) {
    errori.push(`Il campo 'anno' è obbligatorio`);
  }

  // disponibile: facoltativo, ma se presente deve essere booleano
  if ('disponibile' in body && typeof body.disponibile !== 'boolean') {
    errori.push(`Il campo 'disponibile' deve essere true o false`);
  }

  return errori;
}

// Cerca un libro per id (restituisce undefined se non esiste)
function trovaLibro(idParam) {
  const id = Number(idParam);
  return libri.find(l => l.id === id);
}

// Risposta 400 uniforme per gli errori di validazione
function erroreValidazione(res, errori) {
  return res.status(400).json({ errore: 'Dati non validi', dettagli: errori });
}

// 3.1 GET /libri  (bonus: filtro ?autore=...)
app.get('/libri', (req, res) => {
  const { autore } = req.query;
  if (autore) {
    const cerca = autore.toLowerCase();
    return res.status(200).json(libri.filter(l => l.autore.toLowerCase().includes(cerca)));
  }
  res.status(200).json(libri);
});

// 3.2 GET /libri/:id
app.get('/libri/:id', (req, res) => {
  const libro = trovaLibro(req.params.id);
  if (!libro) return res.status(404).json({ errore: 'Libro non trovato' });
  res.status(200).json(libro);
});

// 3.3 POST /libri
app.post('/libri', (req, res) => {
  const errori = validaLibro(req.body);
  if (errori.length > 0) return erroreValidazione(res, errori);

  const nuovo = {
    id: nextId++,
    titolo: req.body.titolo.trim(),
    autore: req.body.autore.trim(),
    anno: req.body.anno,
    disponibile: req.body.disponibile ?? true
  };
  libri.push(nuovo);

  // bonus: header Location con l'URL della nuova risorsa
  res.location(`/libri/${nuovo.id}`).status(201).json(nuovo);
});

// 3.4 PUT /libri/:id  (sostituzione integrale, stesso id)
app.put('/libri/:id', (req, res) => {
  const libro = trovaLibro(req.params.id);
  if (!libro) return res.status(404).json({ errore: 'Libro non trovato' });

  const errori = validaLibro(req.body);
  if (errori.length > 0) return erroreValidazione(res, errori);

  const aggiornato = {
    id: libro.id,
    titolo: req.body.titolo.trim(),
    autore: req.body.autore.trim(),
    anno: req.body.anno,
    disponibile: req.body.disponibile ?? true
  };
  // Sostituisce davvero l'elemento nell'array (correzione del "bug didattico"
  // dell'esempio, in cui la PUT non aggiornava realmente la risorsa)
  const indice = libri.findIndex(l => l.id === libro.id);
  libri[indice] = aggiornato;

  res.status(200).json(aggiornato);
});

// 3.5 PATCH /libri/:id  (aggiorna solo i campi presenti)
app.patch('/libri/:id', (req, res) => {
  const libro = trovaLibro(req.params.id);
  if (!libro) return res.status(404).json({ errore: 'Libro non trovato' });

  const errori = validaLibro(req.body, true);
  if (errori.length > 0) return erroreValidazione(res, errori);

  for (const campo of CAMPI) {
    if (campo in req.body) {
      const valore = req.body[campo];
      libro[campo] = typeof valore === 'string' ? valore.trim() : valore;
    }
  }
  res.status(200).json(libro);
});

// 3.6 DELETE /libri/:id
app.delete('/libri/:id', (req, res) => {
  const indice = libri.findIndex(l => l.id === Number(req.params.id));
  if (indice === -1) return res.status(404).json({ errore: 'Libro non trovato' });

  libri.splice(indice, 1);
  res.status(204).end(); // 204 No Content: nessun body
});

// Rotte inesistenti -> 404 in JSON
app.use((req, res) => {
  res.status(404).json({ errore: `Endpoint ${req.method} ${req.originalUrl} non esistente` });
});

// JSON malformato nel body -> 400 in JSON (invece della pagina HTML di default)
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ errore: 'JSON non valido nel body della richiesta' });
  }
  console.error(err);
  res.status(500).json({ errore: 'Errore interno del server' });
});

app.listen(PORT, () => {
  console.log(`Server in ascolto su http://localhost:${PORT}`);
});
