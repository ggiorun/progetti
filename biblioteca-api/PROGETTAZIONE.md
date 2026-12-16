# Progettazione – Biblioteca API

## Risorsa

La risorsa gestita è il **libro**:

```json
{
  "id": 1,
  "titolo": "Il nome della rosa",
  "autore": "Umberto Eco",
  "anno": 1980,
  "disponibile": true
}
```

| Campo         | Tipo    | Vincoli                                          |
|---------------|---------|--------------------------------------------------|
| `id`          | intero  | assegnato dal server (`nextId++`), non modificabile |
| `titolo`      | stringa | obbligatoria, non vuota                          |
| `autore`      | stringa | obbligatoria, non vuota                          |
| `anno`        | intero  | obbligatorio, tra 1000 e l'anno corrente         |
| `disponibile` | booleano| facoltativo (default `true`)                     |

## Tabella degli endpoint

| Metodo | Endpoint     | Descrizione                    | Codici di stato previsti |
|--------|--------------|--------------------------------|--------------------------|
| GET    | /libri       | Elenco di tutti i libri (filtro opzionale `?autore=`) | 200 |
| GET    | /libri/:id   | Dettaglio di un libro          | 200, 404                 |
| POST   | /libri       | Crea un nuovo libro            | 201, 400                 |
| PUT    | /libri/:id   | Sostituisce un libro esistente | 200, 400, 404            |
| PATCH  | /libri/:id   | Aggiorna parzialmente un libro | 200, 400, 404            |
| DELETE | /libri/:id   | Elimina un libro               | 204, 404                 |

Tutte le risposte con corpo sono in JSON. Gli errori hanno la forma `{ "errore": "messaggio" }`
(per gli errori di validazione è presente anche l'array `dettagli`).

## Domande guida

**Perché gli endpoint usano sostantivi al plurale e non verbi?**
In REST l'URL identifica una *risorsa* (una "cosa"), non un'azione. L'azione è già espressa dal
metodo HTTP (GET legge, POST crea, PUT/PATCH modificano, DELETE elimina). Per questo si scrive
`DELETE /libri/3` e non `/eliminaLibro?id=3`. Il plurale indica la *collezione* (`/libri`) e
l'id aggiunto individua un elemento della collezione (`/libri/3`): la struttura resta uniforme e
prevedibile.

**Perché la richiesta è stateless? Cosa implica?**
Stateless significa che il server non conserva informazioni sul client tra una richiesta e
l'altra (nessuna sessione): ogni richiesta deve contenere tutto ciò che serve per essere
elaborata (URL, metodo, header, body, eventuali credenziali). Implicazioni:
- ogni richiesta è indipendente e si può ripetere o gestire da un server qualsiasi
  → maggiore scalabilità (bilanciamento del carico, più istanze);
- il server è più semplice e affidabile (niente stato di sessione da sincronizzare o perdere);
- il client deve inviare ogni volta i dati necessari (es. un'API key o un token a ogni chiamata).
Nota: i *dati* (il catalogo) sono comunque memorizzati sul server; ciò che non viene conservato
è lo *stato della conversazione* con il singolo client.

**Qual è la differenza tra PUT e PATCH?**
- **PUT** sostituisce *integralmente* la risorsa: il client invia la rappresentazione completa
  (tutti i campi obbligatori). Se manca un campo obbligatorio la richiesta è invalida (400).
  È idempotente: ripetere la stessa PUT produce sempre lo stesso risultato.
- **PATCH** aggiorna *solo i campi presenti* nel body, lasciando invariati gli altri
  (es. `{"disponibile": false}` cambia solo la disponibilità). I campi inviati vengono comunque
  validati.
