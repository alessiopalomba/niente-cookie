// node reject.test.js
const assert = require('node:assert')
const { isReject, isSettings, isSave, isAccept } = require('./reject.js')

for (const t of ['Rifiuta', 'Rifiuta tutto', ' Continua senza accettare → ', 'Accetta solo i necessari', 'Solo cookie tecnici', 'Reject all', 'Only necessary']) assert.ok(isReject(t) && !isAccept(t), t)
for (const t of ['Accetta', 'Accetta tutto', 'Accept all', 'Rifiuta invito', 'Gestisci preferenze', 'OK']) assert.ok(!isReject(t), t)
for (const t of ['Gestisci preferenze', 'Personalizza', 'Manage cookies', 'Impostazioni cookie']) assert.ok(isSettings(t), t)
for (const t of ['Salva preferenze', 'Conferma le mie scelte', 'Save and close']) assert.ok(isSave(t), t)
for (const t of ['Accetta', 'Accetta tutto', 'Ho capito', 'Accept all']) assert.ok(isAccept(t) && !isSave(t) && !isSettings(t), t)
console.log('ok')
