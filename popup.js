const $ = (id) => document.getElementById(id)
const store = chrome.storage.local
const DEFAULTS = { enabled: true, deep: true, hideAcceptOnly: true, offSites: [], count: 0 }

chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
  // Only web pages have a site to exclude (not chrome:// or the store).
  const url = tab?.url ? new URL(tab.url) : null
  const site = url && /^https?:$/.test(url.protocol) ? url.hostname : null
  store.get(DEFAULTS, (settings) => {
    const show = () => {
      for (const key of ['enabled', 'deep', 'hideAcceptOnly']) $(key).checked = settings[key]
      $('site').textContent = site ?? 'Non disponibile in questa pagina'
      $('here').disabled = !site || !settings.enabled
      $('here').checked = !!site && settings.enabled && !settings.offSites.includes(site)
      $('count').textContent = settings.count
      $('status').textContent = !settings.enabled ? 'Spenta' : site && settings.offSites.includes(site) ? 'In pausa su questo sito' : 'Attiva: niente banner'
      chrome.action.setBadgeText({ text: settings.enabled ? '' : 'OFF' })
    }
    const save = (change) => {
      Object.assign(settings, change)
      store.set(change)
      show()
      $('reload').hidden = !tab
    }
    for (const key of ['enabled', 'deep', 'hideAcceptOnly']) $(key).onchange = () => save({ [key]: $(key).checked })
    $('here').onchange = () => save({ offSites: $('here').checked ? settings.offSites.filter((s) => s !== site) : [...settings.offSites, site] })
    $('reload').onclick = () => { chrome.tabs.reload(tab.id); window.close() }
    show()
  })
})
