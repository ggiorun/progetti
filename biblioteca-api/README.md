# 📚 Biblioteca API

API RESTful per gestire il catalogo dei libri della biblioteca dell'istituto.
Permette di creare, leggere, aggiornare ed eliminare libri (CRUD) tramite richieste HTTP
con dati in formato JSON. I dati sono tenuti in memoria (array JavaScript), quindi
tornano allo stato iniziale a ogni riavvio del server.

Ogni libro ha questa struttura:

```json
{
  "id": 1,
  "titolo": "Il nome della rosa",
  "autore": "Umberto Eco",
  "anno": 1980,
  "disponibile": true
}
```

## Tecnologie usate

- [Node.js](https://nodejs.org/) (v18 o superiore)
- [Express](https://expressjs.com/) 5
- `curl` / Thunder Client per i test manuali

## Installazione e avvio

```bash
git clone https://github.com/<utente>/biblioteca-api.git
cd biblioteca-api
npm install
node server.js        # oppure: npm start
```

Il server risponde su `http://localhost:3000`.
Aprendo `http://localhost:3000/` nel browser si apre l'**interfaccia web** (`public/index.html`).

## Interfaccia web e pubblicazione online

La cartella `public/` contiene `index.html`, una pagina che usa l'API con `fetch`:
- elenco dei libri e filtro per autore (`GET`);
- form per aggiungere (`POST`) e modificare (`PUT`) un libro, con gli errori 400 mostrati sotto;
- clic sul badge "Sì/No" per cambiare la disponibilità (`PATCH`);
- pulsante Elimina (`DELETE`).

GitHub Pages ospita solo file statici e **non può eseguire Node.js**. Per avere l'API online:

1. Su [render.com](https://render.com) → *New* → *Web Service* → collegare questa repository.
2. Build command: `npm install` · Start command: `node server.js` · piano *Free*.
3. Render assegna un indirizzo tipo `https://biblioteca-api-xxxx.onrender.com`: aprendolo si vede
   l'interfaccia web, e `/libri` risponde con l'API.

Nota: nel piano gratuito il server si sospende dopo un po' di inattività (la prima richiesta
impiega circa un minuto) e, essendo i dati in memoria, il catalogo torna allo stato iniziale
a ogni riavvio.

In alternativa si può pubblicare solo la pagina su GitHub Pages (*Settings → Pages*, cartella
`/public` copiata nella root o in `/docs`) e inserire l'indirizzo di Render nella costante
`API_ONLINE` di `index.html`: il server accetta richieste da altri domini (CORS).

## Endpoint

| Metodo | Endpoint     | Descrizione                    | Codici di stato previsti |
|--------|--------------|--------------------------------|--------------------------|
| GET    | /libri       | Elenco di tutti i libri (filtro opzionale `?autore=`) | 200 |
| GET    | /libri/:id   | Dettaglio di un libro          | 200, 404                 |
| POST   | /libri       | Crea un nuovo libro            | 201, 400                 |
| PUT    | /libri/:id   | Sostituisce un libro esistente | 200, 400, 404            |
| PATCH  | /libri/:id   | Aggiorna parzialmente un libro | 200, 400, 404            |
| DELETE | /libri/:id   | Elimina un libro               | 204, 404                 |

### Regole di validazione

- `titolo` e `autore`: stringhe non vuote (obbligatori in POST e PUT)
- `anno`: numero intero tra 1000 e l'anno corrente (obbligatorio in POST e PUT)
- `disponibile`: booleano, facoltativo (se assente in POST/PUT vale `true`)
- `id`: assegnato dal server, non può essere modificato
- In PATCH i campi sono tutti facoltativi, ma ne serve almeno uno e quelli presenti vengono validati

Gli errori hanno sempre la forma `{ "errore": "..." }`; quelli di validazione (400) includono
anche l'array `dettagli` con l'elenco dei problemi trovati.

## Esempi di richiesta e risposta

### Creare un libro – `POST /libri`

```bash
curl -i -X POST http://localhost:3000/libri \
  -H "Content-Type: application/json" \
  -d '{"titolo":"I promessi sposi","autore":"A. Manzoni","anno":1827,"disponibile":true}'
```

```http
HTTP/1.1 201 Created
Location: /libri/3
Content-Type: application/json; charset=utf-8

{"id":3,"titolo":"I promessi sposi","autore":"A. Manzoni","anno":1827,"disponibile":true}
```

Con dati non validi (`{"titolo":""}`):

```http
HTTP/1.1 400 Bad Request

{
  "errore": "Dati non validi",
  "dettagli": [
    "Il campo 'titolo' deve essere una stringa non vuota",
    "Il campo 'autore' è obbligatorio",
    "Il campo 'anno' è obbligatorio"
  ]
}
```

### Leggere un libro – `GET /libri/:id`

```bash
curl -i http://localhost:3000/libri/1
```

```http
HTTP/1.1 200 OK

{"id":1,"titolo":"Il nome della rosa","autore":"Umberto Eco","anno":1980,"disponibile":true}
```

Con un id inesistente (`GET /libri/999`):

```http
HTTP/1.1 404 Not Found

{"errore":"Libro non trovato"}
```

### Aggiornare parzialmente – `PATCH /libri/:id`

```bash
curl -i -X PATCH http://localhost:3000/libri/1 \
  -H "Content-Type: application/json" \
  -d '{"disponibile":false}'
```

```http
HTTP/1.1 200 OK

{"id":1,"titolo":"Il nome della rosa","autore":"Umberto Eco","anno":1980,"disponibile":false}
```

### Eliminare – `DELETE /libri/:id`

```bash
curl -i -X DELETE http://localhost:3000/libri/2
```

```http
HTTP/1.1 204 No Content
```

## Estensioni e bonus realizzati

- **Filtro per autore**: `GET /libri?autore=eco` restituisce i libri il cui autore contiene il
  testo indicato (senza distinzione tra maiuscole e minuscole).
- **Header `Location`** nella risposta 201 della POST, con l'URL della nuova risorsa.
- **Funzione `validaLibro(body, parziale)`** riutilizzata da POST, PUT e PATCH; restituisce
  tutti gli errori in una volta sola.
- **PUT corretta**: sostituisce davvero l'elemento nell'array (correzione del bug dell'esempio
  del materiale didattico, in cui la PUT non aggiornava la risorsa).
- **JSON malformato** → 400 in JSON invece della pagina di errore HTML di Express.
- **Rotte inesistenti** → 404 in JSON.
- **Interfaccia web** (`public/index.html`) che usa tutti gli endpoint.
- **CORS** abilitato e porta letta da `process.env.PORT`, per la pubblicazione su Render.
- **Script `test.sh`** che ripete automaticamente tutti i test descritti in [TEST.md](TEST.md).

## Documentazione del progetto

- [PROGETTAZIONE.md](PROGETTAZIONE.md) – tabella degli endpoint e risposte alle domande guida
- [TEST.md](TEST.md) – tabella dei test manuali con esiti

## Struttura

```
biblioteca-api/
├── server.js          # server Express con tutti gli endpoint
├── public/
│   └── index.html     # interfaccia web
├── package.json
├── PROGETTAZIONE.md
├── TEST.md
├── test.sh
├── README.md
└── .gitignore         # esclude node_modules/
```
