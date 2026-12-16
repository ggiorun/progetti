#!/usr/bin/env bash
# Esegue tutti i test di TEST.md. Avviare prima il server (node server.js)
# appena riavviato, perché i test modificano i dati in memoria.
B=http://localhost:3000
J='Content-Type: application/json'

t() {
  echo "=== $1"; shift
  curl -s -i "$@" | grep -iE '^(HTTP|Location)|^\{|^\['
  echo
}

t "1 GET /libri"                 $B/libri
t "2 GET /libri/1"               $B/libri/1
t "3 GET /libri/999"             $B/libri/999
t "4 GET /libri?autore=levi"     "$B/libri?autore=levi"
t "5 POST valido"                -X POST $B/libri -H "$J" -d '{"titolo":"I promessi sposi","autore":"A. Manzoni","anno":1827,"disponibile":true}'
t "6 POST titolo vuoto"          -X POST $B/libri -H "$J" -d '{"titolo":""}'
t "7 POST anno 3000"             -X POST $B/libri -H "$J" -d '{"titolo":"X","autore":"Y","anno":3000}'
t "8 POST JSON malformato"       -X POST $B/libri -H "$J" -d '{"titolo":'
t "9 PUT valido"                 -X PUT $B/libri/1 -H "$J" -d '{"titolo":"Il nome della rosa","autore":"U. Eco","anno":1980,"disponibile":false}'
t "10 GET dopo PUT"              $B/libri/1
t "11 PUT anno non numerico"     -X PUT $B/libri/1 -H "$J" -d '{"titolo":"Il nome della rosa","autore":"U. Eco","anno":"millenovecento"}'
t "12 PUT id inesistente"        -X PUT $B/libri/999 -H "$J" -d '{"titolo":"A","autore":"B","anno":2000}'
t "13 PATCH valido"              -X PATCH $B/libri/1 -H "$J" -d '{"disponibile":true}'
t "14 PATCH campo invalido"      -X PATCH $B/libri/1 -H "$J" -d '{"disponibile":"si"}'
t "15 PATCH body vuoto"          -X PATCH $B/libri/1 -H "$J" -d '{}'
t "16 PATCH id inesistente"      -X PATCH $B/libri/999 -H "$J" -d '{"disponibile":true}'
t "17 DELETE /libri/2"           -X DELETE $B/libri/2
t "18 DELETE /libri/2 di nuovo"  -X DELETE $B/libri/2
t "19 GET /libri finale"         $B/libri
t "20 rotta inesistente"         $B/autori
