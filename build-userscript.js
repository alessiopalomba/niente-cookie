// node build-userscript.js: the same rules as one userscript, for Safari on iPhone (app "Userscripts").
const fs = require('node:fs')
const header = ['// ==UserScript==', '// @name Niente Cookie', '// @match *://*/*', '// @run-at document-start', '// @grant none', '// ==/UserScript==']
const css = fs.readFileSync('hide.css', 'utf8')
const js = fs.readFileSync('reject.js', 'utf8')
fs.writeFileSync('niente-cookie.user.js',
  `${header.join('\n')}\n;(() => {\nconst style = document.createElement('style')\nstyle.textContent = ${JSON.stringify(css)}\ndocument.documentElement.append(style)\n${js}\n})()\n`)
