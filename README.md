# Niente Cookie

[![Test](https://github.com/alessiopalomba/niente-cookie/actions/workflows/test.yml/badge.svg)](https://github.com/alessiopalomba/niente-cookie/actions/workflows/test.yml) ![Chrome Manifest V3](https://img.shields.io/badge/Chrome%20Manifest%20V3-4285f4) ![userscript](https://img.shields.io/badge/userscript-555555)

Nasconde i banner dei cookie e rifiuta. Non preme mai «Accetta». Nessuna richiesta di rete. Salva solo, nel browser, le impostazioni, i siti esclusi e il numero di banner sistemati.

## Cosa fa, in ordine
1. Nasconde subito i banner più diffusi.
2. Preme «Rifiuta» o «Solo necessari».
3. Se non c'è: apre le preferenze, spegne le voci e salva.
4. Se si può solo accettare: nasconde il banner, senza dare consenso.

## Pannello
Clic sull'icona: acceso o spento, escludi il sito aperto, apri le preferenze quando manca «Rifiuta», nascondi i banner che fanno solo accettare. Dopo una modifica ricarica la pagina.

## Chrome
`chrome://extensions` → «Modalità sviluppatore» → «Carica estensione non pacchettizzata» → questa cartella. Dopo una modifica: pulsante di ricarica sull'estensione.

## iPhone (Safari)
Installa l'app gratuita «Userscripts», scegli una cartella nell'app, copiaci `niente-cookie.user.js` e attiva l'estensione in Impostazioni → Safari → Estensioni.
Il file si rigenera con `node build-userscript.js`. Non provato su iPhone.

## Limiti
Riquadri in iframe di altri siti senza parole riconoscibili e shadow DOM chiusi restano. I siti «accetta o paga» non vengono aggirati. Non provato sui siti veri.

## Test
`node reject.test.js`
