/* ===================================================
   CANDY XV — main.js
   Música: "Veo en Ti la Luz" — Chayanne & Danna Paola
   =================================================== */

'use strict';

const CONFIG = {
  quinceañera: 'Candy',
  eventDate: new Date('2027-02-06T20:00:00'),
  partyMaps: 'https://www.google.com/maps/search/?api=1&query=Casino+de+la+Guardia+Civil+Calle+Naturaleza+143+Chiclayo+Peru',
  musicSrc: 'audio/musica.mp3',
};

const ICON_MUSIC_NOTE = `
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M9 18V5l12-2v13"/>
    <circle cx="6" cy="18" r="3"/>
    <circle cx="18" cy="16" r="3"/>
  </svg>
`;

const ICON_MUSIC_PAUSE = `
  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
    <rect x="6" y="5" width="4" height="14" rx="1"/>
    <rect x="14" y="5" width="4" height="14" rx="1"/>
  </svg>
`;

function buildWhatsAppLink() {
  const message = `Hola, confirmo mi asistencia para los 15 años de ${CONFIG.quinceañera}.`;
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2800);
}

function initGiftAccountsAndReceipt() {
  const form           = document.getElementById('gift-receipt-form');
  const fromInput      = document.getElementById('gift-from');
  const dedInput       = document.getElementById('gift-dedication');
  const fileInput      = document.getElementById('gift-screenshot');
  const screenshotGrp  = document.getElementById('screenshot-group');
  const submitBtn      = document.getElementById('btn-submit-receipt');
  const methodInputs   = document.querySelectorAll('input[name="paymentMethod"]');
  const uploadZone     = document.getElementById('upload-zone');
  const placeholder    = document.getElementById('upload-placeholder');
  const previewBox     = document.getElementById('upload-preview');
  const previewImg     = document.getElementById('screenshot-preview-img');
  const fileNameEl     = document.getElementById('screenshot-file-name');

  const successBox     = document.getElementById('receipt-success');
  const summaryFrom    = document.getElementById('summary-from');
  const summaryMethod  = document.getElementById('summary-method');
  const summaryDed     = document.getElementById('summary-dedication');
  const summaryWrap    = document.getElementById('summary-thumb-wrap');
  const summaryImg     = document.getElementById('summary-screenshot-img');
  const shareNote      = document.getElementById('receipt-share-note');
  const shareBtn       = document.getElementById('btn-share-native');
  const waReceiptBtn   = document.getElementById('btn-send-receipt-wa');
  const resetBtn       = document.getElementById('btn-reset-receipt');

  const infoYape       = document.getElementById('info-yape');
  const infoBcp        = document.getElementById('info-bcp');
  const infoCash       = document.getElementById('info-efectivo');

  if (!form || !fileInput) return;

  let selectedFile = null;
  let previewDataUrl = '';

  function getSelectedMethod() {
    const checked = document.querySelector('input[name="paymentMethod"]:checked');
    return checked ? checked.value : 'Yape';
  }

  function updateMethodUI() {
    const method = getSelectedMethod();
    const isCash = method === 'Efectivo';

    if (infoYape) infoYape.classList.toggle('hidden', method !== 'Yape');
    if (infoBcp)  infoBcp.classList.toggle('hidden', method !== 'Transferencia bancaria');
    if (infoCash) infoCash.classList.toggle('hidden', !isCash);

    if (screenshotGrp) screenshotGrp.classList.toggle('hidden', isCash);
    if (submitBtn) {
      submitBtn.textContent = isCash
        ? 'Enviar dedicatoria'
        : 'Enviar comprobante y dedicatoria';
    }
  }

  methodInputs.forEach(input => input.addEventListener('change', updateMethodUI));
  updateMethodUI();

  function handleFile(file) {
    if (!file || !file.type.startsWith('image/')) {
      showToast('Por favor selecciona una imagen válida');
      return;
    }
    selectedFile = file;
    const reader = new FileReader();
    reader.onload = (e) => {
      previewDataUrl = e.target.result;
      if (previewImg) previewImg.src = previewDataUrl;
      if (fileNameEl) fileNameEl.textContent = file.name;
      if (placeholder) placeholder.classList.add('hidden');
      if (previewBox) previewBox.classList.remove('hidden');
    };
    reader.readAsDataURL(file);
  }

  fileInput.addEventListener('change', () => {
    if (fileInput.files && fileInput.files[0]) {
      handleFile(fileInput.files[0]);
    }
  });

  if (uploadZone) {
    uploadZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      uploadZone.classList.add('dragover');
    });
    uploadZone.addEventListener('dragleave', () => {
      uploadZone.classList.remove('dragover');
    });
    uploadZone.addEventListener('drop', (e) => {
      e.preventDefault();
      uploadZone.classList.remove('dragover');
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleFile(e.dataTransfer.files[0]);
      }
    });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const method  = getSelectedMethod();
    const isCash  = method === 'Efectivo';
    const fromVal = (fromInput.value || '').trim();
    const dedVal  = (dedInput.value || '').trim();

    if (!fromVal) {
      showToast('Por favor escribe tu nombre en el campo "De"');
      fromInput.focus();
      return;
    }
    if (!dedVal) {
      showToast('Por favor escribe una dedicatoria para Candy');
      dedInput.focus();
      return;
    }
    if (!isCash && (!selectedFile || !previewDataUrl)) {
      showToast('Por favor sube la captura del depósito o Yape');
      return;
    }

    if (summaryFrom)   summaryFrom.textContent   = fromVal;
    if (summaryMethod) summaryMethod.textContent = method;
    if (summaryDed)    summaryDed.textContent    = `"${dedVal}"`;

    if (summaryWrap && summaryImg) {
      if (isCash || !previewDataUrl) {
        summaryWrap.classList.add('hidden');
        summaryImg.src = '';
      } else {
        summaryWrap.classList.remove('hidden');
        summaryImg.src = previewDataUrl;
      }
    }

    if (shareNote) {
      shareNote.textContent = isCash
        ? 'Presiona el botón para enviar tu dedicatoria por WhatsApp:'
        : 'Presiona el botón para enviar tu dedicatoria y adjuntar la captura por WhatsApp:';
    }

    const waText = isCash
      ? `Hola, envío mi dedicatoria para los 15 años de ${CONFIG.quinceañera}.\nModalidad: Efectivo (en el evento)\nDe: ${fromVal}\nDedicatoria: ${dedVal}`
      : `Hola, envío mi obsequio para los 15 años de ${CONFIG.quinceañera}.\nModalidad: ${method}\nDe: ${fromVal}\nDedicatoria: ${dedVal}\n(Adjunto la captura del comprobante)`;

    if (waReceiptBtn) {
      waReceiptBtn.href = `https://wa.me/?text=${encodeURIComponent(waText)}`;
    }

    if (shareBtn && !isCash && selectedFile && navigator.canShare && navigator.canShare({ files: [selectedFile] })) {
      shareBtn.classList.remove('hidden');
      shareBtn.onclick = async () => {
        try {
          await navigator.share({
            title: `Obsequio para los 15 años de ${CONFIG.quinceañera}`,
            text: `Modalidad: ${method}\nDe: ${fromVal}\nDedicatoria: ${dedVal}`,
            files: [selectedFile],
          });
        } catch (_) {}
      };
    } else if (shareBtn) {
      shareBtn.classList.add('hidden');
    }

    form.classList.add('hidden');
    if (successBox) successBox.classList.remove('hidden');
    showToast(isCash ? 'Dedicatoria lista para enviar' : 'Dedicatoria y captura listas para enviar');
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      form.reset();
      selectedFile = null;
      previewDataUrl = '';
      if (previewImg) previewImg.src = '';
      if (placeholder) placeholder.classList.remove('hidden');
      if (previewBox) previewBox.classList.add('hidden');
      if (successBox) successBox.classList.add('hidden');
      form.classList.remove('hidden');
      updateMethodUI();
    });
  }
}

function initEnvelope() {
  const screen   = document.getElementById('envelope-screen');
  const wrapper  = document.querySelector('.envelope-wrapper');
  const seal     = document.querySelector('.envelope-seal');
  const main     = document.getElementById('main-invitation');
  const musicBtn = document.getElementById('music-btn');
  const audio    = document.getElementById('bgMusic');
  let opened = false;

  function openEnvelope() {
    if (opened) return;
    opened = true;

    wrapper.classList.add('opening');
    if (seal) seal.classList.add('opened');

    if (audio) {
      audio.volume = 0.45;
      audio.play().catch(() => {});
    }

    setTimeout(() => {
      screen.classList.add('hide');
      main.classList.add('show');
      if (musicBtn) musicBtn.classList.add('visible');
    }, 1500);
  }

  if (seal)    seal.addEventListener('click', openEnvelope);
  if (wrapper) wrapper.addEventListener('click', openEnvelope);
}

function initCountdown() {
  const els = {
    days:    document.getElementById('cd-days'),
    hours:   document.getElementById('cd-hours'),
    minutes: document.getElementById('cd-minutes'),
    seconds: document.getElementById('cd-seconds'),
  };

  function update() {
    const now  = new Date();
    const diff = CONFIG.eventDate - now;

    if (diff <= 0) {
      if (els.days)    els.days.textContent    = '00';
      if (els.hours)   els.hours.textContent   = '00';
      if (els.minutes) els.minutes.textContent = '00';
      if (els.seconds) els.seconds.textContent = '00';
      return;
    }

    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const s = Math.floor((diff % (1000 * 60)) / 1000);

    if (els.days)    els.days.textContent    = String(d).padStart(2, '0');
    if (els.hours)   els.hours.textContent   = String(h).padStart(2, '0');
    if (els.minutes) els.minutes.textContent = String(m).padStart(2, '0');
    if (els.seconds) els.seconds.textContent = String(s).padStart(2, '0');
  }

  update();
  setInterval(update, 1000);
}

function initMusicButton() {
  const btn   = document.getElementById('music-btn');
  const audio = document.getElementById('bgMusic');
  if (!btn || !audio) return;

  btn.innerHTML = ICON_MUSIC_NOTE;

  btn.addEventListener('click', () => {
    if (audio.paused) {
      audio.play().catch(() => {});
      btn.innerHTML = ICON_MUSIC_NOTE;
    } else {
      audio.pause();
      btn.innerHTML = ICON_MUSIC_PAUSE;
    }
  });
}

function initGallery() {
  const lightbox = document.getElementById('lightbox');
  const lbImg    = document.getElementById('lightbox-img');
  const lbClose  = document.getElementById('lightbox-close');
  const zoomItems = document.querySelectorAll('.gallery-item, .gift-thumb');

  if (!lightbox || !lbImg) return;

  zoomItems.forEach(item => {
    item.addEventListener('click', () => {
      const img = item.querySelector('img');
      if (!img) return;
      lbImg.src = img.src;
      lbImg.alt = img.alt || 'Imagen ampliada';
      lightbox.classList.add('active');
    });
  });

  function closeLightbox() {
    lightbox.classList.remove('active');
  }

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-quinceañera]').forEach(el => {
    el.textContent = CONFIG.quinceañera;
  });

  const waBtn = document.getElementById('btn-whatsapp');
  if (waBtn) waBtn.href = buildWhatsAppLink();

  const partyBtn = document.getElementById('btn-party-maps');
  if (partyBtn) partyBtn.href = CONFIG.partyMaps;

  const audio = document.getElementById('bgMusic');
  if (audio) {
    audio.src  = CONFIG.musicSrc;
    audio.loop = true;
  }

  initEnvelope();
  initCountdown();
  initMusicButton();
  initGallery();
  initGiftAccountsAndReceipt();
});
