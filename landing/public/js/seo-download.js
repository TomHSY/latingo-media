;(function () {
  var PLAY = 'https://play.google.com/store/apps/details?id=fr.latingo.app'
  var IOS = 'https://apps.apple.com/fr/app/latingo/id6783507682'

  function detectStore() {
    var ua = navigator.userAgent
    if (/iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
      return 'ios'
    }
    if (/Android/i.test(ua)) return 'android'
    return 'unknown'
  }

  function openStore(platform) {
    window.location.href = platform === 'ios' ? IOS : PLAY
  }

  var modalEl = null

  function ensureModal() {
    if (modalEl) return modalEl
    modalEl = document.createElement('div')
    modalEl.id = 'latingo-download-modal'
    modalEl.className = 'fixed inset-0 z-[100] hidden items-center justify-center p-4'
    modalEl.innerHTML =
      '<div class="absolute inset-0 bg-background/85 backdrop-blur-sm" data-close></div>' +
      '<div class="relative z-10 w-full max-w-md bg-surface rounded-2xl border border-border p-6 shadow-2xl">' +
      '<button type="button" class="absolute top-4 right-4 text-secondary-text hover:text-primary-text" data-close aria-label="Fermer">×</button>' +
      '<h2 class="text-xl font-bold mb-2 text-center">Télécharger LatinGo</h2>' +
      '<p class="text-secondary-text text-center text-sm mb-5">Tu es sur iPhone ou Android ?</p>' +
      '<div class="grid grid-cols-2 gap-3">' +
      '<button type="button" data-pick="ios" class="bg-background border border-border rounded-xl px-4 py-4 hover:border-hot text-left font-bold">iPhone</button>' +
      '<button type="button" data-pick="android" class="bg-background border border-border rounded-xl px-4 py-4 hover:border-hot text-left font-bold">Android</button>' +
      '</div></div>'
    document.body.appendChild(modalEl)

    modalEl.querySelectorAll('[data-close]').forEach(function (node) {
      node.addEventListener('click', closeModal)
    })
    modalEl.querySelector('[data-pick="ios"]').addEventListener('click', function () {
      openStore('ios')
      closeModal()
    })
    modalEl.querySelector('[data-pick="android"]').addEventListener('click', function () {
      openStore('android')
      closeModal()
    })

    return modalEl
  }

  function openModal() {
    var m = ensureModal()
    m.classList.remove('hidden')
    m.classList.add('flex')
    document.body.style.overflow = 'hidden'
  }

  function closeModal() {
    if (!modalEl) return
    modalEl.classList.add('hidden')
    modalEl.classList.remove('flex')
    document.body.style.overflow = ''
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeModal()
  })

  document.querySelectorAll('[data-download]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault()
      var platform = detectStore()
      if (platform === 'ios' || platform === 'android') {
        openStore(platform)
        return
      }
      openModal()
    })
  })
})()