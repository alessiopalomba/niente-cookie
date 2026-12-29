// ==UserScript==
// @name Niente Cookie
// @match *://*/*
// @run-at document-start
// @grant none
// ==/UserScript==
;(() => {
const style = document.createElement('style')
style.textContent = "/* Known consent banners, hidden before they are painted. Hiding gives no consent. */\nhtml:not([data-niente-cookie-off]) :is(#onetrust-consent-sdk, #CybotCookiebotDialog, #CybotCookiebotDialogBodyUnderlay, #didomi-host, .qc-cmp2-container, #iubenda-cs-banner, #usercentrics-root, .cmplz-cookiebanner, .cky-consent-container, .cky-overlay, #axeptio_overlay, #BorlabsCookieBox, [id^=\"sp_message_container\"], #cookie-law-info-bar, .cc-window.cc-banner, .osano-cm-window) {\n  display: none !important;\n}\n/* Some banners lock the page scroll while they are open. */\nhtml:not([data-niente-cookie-off]) body.didomi-popup-open, html.sp-message-open:not([data-niente-cookie-off]), html.sp-message-open:not([data-niente-cookie-off]) body { overflow: auto !important; position: static !important; }\n"
document.documentElement.append(style)
// Turns consent banners down. Never presses "accept".
const BUTTONS = '#onetrust-reject-all-handler, #CybotCookiebotDialogBodyButtonDecline, #didomi-notice-disagree-button, ' +
  '.didomi-continue-without-agreeing, .iubenda-cs-reject-btn, .cmplz-deny, .cky-btn-reject, #cookie_action_close_header_reject, ' +
  '.osano-cm-denyAll, [data-testid="uc-deny-all-button"]'
const BOXES = '[id*="cookie" i], [class*="cookie" i], [id*="consent" i], [class*="consent" i], [id*="gdpr" i], [class*="gdpr" i], ' +
  '[class*="qc-cmp" i], [role="dialog"], [role="alertdialog"], [aria-modal="true"], ytd-consent-bump-v2-lightbox'
const SHADOW_HOSTS = '#usercentrics-root, #usercentrics-cmp-ui, [id*="cookie" i], [id*="consent" i], [class*="consent" i]'
const CLICKABLE = 'button, [role="button"], a, input[type="button"], input[type="submit"]'

const REJECT = /^(rifiuta( tutto| tutti)?( i cookie)?|rifiuta e chiudi|continua senza accettare|(accetta |usa )?solo (i )?(cookie )?(necessari|essenziali|tecnici)|reject( all)?( cookies)?|decline( all)?|deny( all)?|continue without accepting|((accept|use) )?only (necessary|essential)( cookies)?|necessary cookies only|tout refuser|alle ablehnen|rechazar todo)$/i
const SETTINGS = /^(gestisci|personalizza|impostazioni|preferenze|configura|maggiori opzioni|altre opzioni|more options|manage|customi[sz]e|cookie settings|settings|preferences)( (i |le )?(cookie|preferenze|opzioni|scelte|cookies|preferences|choices|settings))?( (dei )?cookie)?$/i
const SAVE = /^(salva( (le )?(mie )?(preferenze|scelte|impostazioni))?|conferma( (le )?(mie )?(preferenze|scelte|selezione))?|save( (my )?(preferences|choices|settings))?|confirm( (my )?(choices|selection))?)( e chiudi| and close| and exit)?$/i
const ACCEPT = /^(accetta|accetto|acconsento|consenti|ok|va bene|ho capito|chiudi e accetta|accept|allow|agree|i agree|got it)\b/i

const clean = (text) => (text || '').replace(/[→›>×✕!]/g, '').replace(/\s+/g, ' ').trim()
const isReject = (text) => REJECT.test(clean(text))
const isSettings = (text) => SETTINGS.test(clean(text))
const isSave = (text) => SAVE.test(clean(text))
// "Accept only necessary" starts like an accept but is a rejection.
const isAccept = (text) => ACCEPT.test(clean(text)) && !isReject(text)

/** The document and the open shadow roots where consent tools usually hide. */
const roots = (doc) => [doc, ...[...doc.querySelectorAll(SHADOW_HOSTS)].map((e) => e.shadowRoot).filter(Boolean)]

/** Elements that are a consent box: never the page itself, and they must talk about cookies or consent. */
function boxes(doc) {
  return roots(doc).flatMap((root) => [...root.querySelectorAll(BOXES)])
    .filter((e) => e.tagName !== 'HTML' && e.tagName !== 'BODY' && /cookie|consens|consent/i.test(e.textContent))
}

const buttons = (box, test) => [...box.querySelectorAll(CLICKABLE)].filter((b) => test(b.textContent || b.value))
// A real link would leave the page.
const staysHere = (b) => b.tagName !== 'A' || ['', '#', null].includes(b.getAttribute('href'))

/** One step: rejects if it can; otherwise opens the preferences, then saves them with everything off. */
function step(doc, state) {
  for (const root of roots(doc)) {
    const known = root.querySelector(BUTTONS)
    if (known) { known.click(); return 'done' }
  }
  const found = boxes(doc)
  for (const box of found) {
    const [reject] = buttons(box, isReject)
    if (reject) { reject.click(); return 'done' }
  }
  if (state.opened) {
    for (const box of found) {
      const [save] = buttons(box, isSave)
      if (!save) continue
      box.querySelectorAll('input[type="checkbox"]:checked:not(:disabled), [role="switch"][aria-checked="true"]:not([aria-disabled="true"])')
        .forEach((toggle) => toggle.click())
      save.click()
      return 'done'
    }
    return 'wait'
  }
  if (state.deep === false) return 'wait'
  for (const box of found) {
    // Only a banner (it offers to accept) may be opened: a "cookie settings" button in a footer must be left alone.
    const settings = buttons(box, isSettings).find(staysHere)
    if (settings && buttons(box, isAccept).length) { state.opened = true; settings.click(); return 'wait' }
  }
  return 'wait'
}

/** Last resort for a banner that only lets you accept: hide it, which gives no consent. */
function hide(doc) {
  const view = doc.defaultView
  for (const box of boxes(doc)) {
    const floating = ['fixed', 'sticky'].includes(view.getComputedStyle(box).position) || box.getAttribute('aria-modal') === 'true'
    if (!floating || box.textContent.length > 5000 || !buttons(box, isAccept).length) continue
    box.style.setProperty('display', 'none', 'important')
    for (const e of [doc.documentElement, doc.body]) e.style.setProperty('overflow', 'auto', 'important')
  }
}

const DEFAULTS = { enabled: true, deep: true, hideAcceptOnly: true, offSites: [], count: 0 }

/** The site in the address bar, also from inside a frame. */
const siteOf = (where) => where.ancestorOrigins?.length ? new URL(where.ancestorOrigins[where.ancestorOrigins.length - 1]).hostname : where.hostname

function run(settings, store) {
  if (!settings.enabled || settings.offSites.includes(siteOf(location))) {
    document.documentElement.setAttribute('data-niente-cookie-off', '')
    return
  }
  const state = { opened: false, deep: settings.deep }
  const started = Date.now()
  let timer = null
  let tries = 0
  const look = () => {
    timer = null
    if (step(document, state) === 'done') {
      store?.get({ count: 0 }, ({ count }) => store.set({ count: count + 1 }))
      return observer.disconnect()
    }
    // Give the banner a few rounds to show a way to say no before hiding it.
    if (++tries >= 4 && settings.hideAcceptOnly) hide(document)
    if (tries < 4) timer = setTimeout(look, 700)
  }
  // shortcut: keeps looking while the page changes, every 0.7 s at first and every 3 s after 30 s; measure if a page feels slow.
  const observer = new MutationObserver(() => { timer ??= setTimeout(look, Date.now() - started < 30000 ? 700 : 3000) })
  observer.observe(document, { childList: true, subtree: true })
  // The settings arrive late: a page already loaded and still would never be looked at.
  timer = setTimeout(look, 700)
}

if (typeof module !== 'undefined') {
  module.exports = { isReject, isSettings, isSave, isAccept, step, hide, siteOf, DEFAULTS }
} else {
  // The userscript (iPhone) has no extension storage: it runs with the defaults.
  const store = typeof chrome !== 'undefined' ? chrome.storage?.local : undefined
  if (store) store.get(DEFAULTS, (settings) => run(settings, store))
  else run(DEFAULTS)
}

})()
