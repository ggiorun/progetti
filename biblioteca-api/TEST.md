# Test manuali – Biblioteca API

Test eseguiti con `curl` sul server appena avviato (`node server.js`), nell'ordine indicato:
lo stato dei dati cambia da un test all'altro (es. il libro 3 viene creato al test 5,
il libro 2 viene eliminato al test 17). Per ripeterli tutti: `bash test.sh` con il server avviato.

| #  | Richiesta | Atteso | Ottenuto | Esito |
|----|-----------|--------|----------|-------|
| 1  | `GET /libri` | 200, array di 2 libri | 200, array con i libri 1 e 2 | OK |
| 2  | `GET /libri/1` | 200, libro "Il nome della rosa" | 200, `{"id":1,"titolo":"Il nome della rosa",...}` | OK |
| 3  | `GET /libri/999` | 404, `{"errore":"Libro non trovato"}` | 404, `{"errore":"Libro non trovato"}` | OK |
| 4  | `GET /libri?autore=levi` (bonus) | 200, solo il libro di Primo Levi | 200, array con il solo libro 2 | OK |
| 5  | `POST /libri` con "I promessi sposi", A. Manzoni, 1827 | 201, libro con id 3, header `Location: /libri/3` | 201, `{"id":3,...}`, `Location: /libri/3` | OK |
| 6  | `POST /libri` con `{"titolo":""}` | 400 con messaggio esplicativo | 400, dettagli: titolo non vuoto, autore e anno obbligatori | OK |
| 7  | `POST /libri` con `anno: 3000` | 400 (anno non plausibile) | 400, "anno deve essere un numero intero compreso tra 1000 e 2026" | OK |
| 8  | `POST /libri` con JSON malformato | 400 in JSON | 400, `{"errore":"JSON non valido nel body della richiesta"}` | OK |
| 9  | `PUT /libri/1` con autore "U. Eco", disponibile false | 200, libro sostituito | 200, `{"id":1,...,"autore":"U. Eco",...,"disponibile":false}` | OK |
| 10 | `GET /libri/1` dopo la PUT | 200, dati aggiornati (verifica che la PUT salvi davvero) | 200, autore "U. Eco", disponibile false | OK |
| 11 | `PUT /libri/1` con `anno: "millenovecento"` | 400 | 400, "anno deve essere un numero intero..." | OK |
| 12 | `PUT /libri/999` | 404 | 404, `{"errore":"Libro non trovato"}` | OK |
| 13 | `PATCH /libri/1` con `{"disponibile":true}` | 200, cambia solo `disponibile` | 200, disponibile true, altri campi invariati | OK |
| 14 | `PATCH /libri/1` con `{"disponibile":"si"}` | 400 | 400, "disponibile deve essere true o false" | OK |
| 15 | `PATCH /libri/1` con `{}` | 400 (nessun campo) | 400, "Nessun campo da aggiornare..." | OK |
| 16 | `PATCH /libri/999` | 404 | 404, `{"errore":"Libro non trovato"}` | OK |
| 17 | `DELETE /libri/2` | 204, senza body | 204 No Content, body vuoto | OK |
| 18 | `DELETE /libri/2` (di nuovo) | 404 | 404, `{"errore":"Libro non trovato"}` | OK |
| 19 | `GET /libri` finale | 200, libri 1 e 3 | 200, array con i libri 1 e 3 | OK |
| 20 | `GET /autori` (rotta inesistente) | 404 in JSON | 404, `{"errore":"Endpoint GET /autori non esistente"}` | OK |

**Risultato: 20/20 test superati.**
