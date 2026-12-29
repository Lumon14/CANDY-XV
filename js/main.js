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
  bankName: 'Cuenta BCP',
  accountHolder: 'Julliana del Pilar Samame Altamirano',
  accountNumber: '30598090408007',
  cciNumber: '',
  yapeHolder: 'Julliana del Pilar Samame Altamirano',
  yapeNumber: '978 329 692',
  mamaPin: '2027',
  rsvpEndpoint: '',
};

const STORAGE_KEY_RSVPS = 'candy_xv_rsvps_v1';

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

function getActiveCutoff() {
  const params = new URLSearchParams(window.location.search);
  const raw = (params.get('corte') || params.get('fecha') || params.get('grupo') || '').trim().toLowerCase();
  if (raw === '31' || raw === '2' || raw === '31-ene') {
    return { code: '31-ene', label: '31 de Enero de 2027', shortLabel: '31 de Enero' };
  }
  return { code: '22-ene', label: '22 de Enero de 2027', shortLabel: '22 de Enero' };
}

function loadLocalRsvps() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_RSVPS);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function saveLocalRsvps(list) {
  try {
    localStorage.setItem(STORAGE_KEY_RSVPS, JSON.stringify(list));
  } catch (_) {}
}

function upsertLocalRsvp(entry) {
  const list = loadLocalRsvps();
  const idx = list.findIndex(item => item.id === entry.id);
  if (idx >= 0) {
    list[idx] = entry;
  } else {
    list.unshift(entry);
  }
  saveLocalRsvps(list);
  return list;
}

async function sendRsvpToCloud(entry) {
  if (!CONFIG.rsvpEndpoint) return false;
  try {
    await fetch(CONFIG.rsvpEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'upsert', entry }),
    });
    return true;
  } catch (_) {
    return false;
  }
}

async function fetchRsvpsFromCloud() {
  if (!CONFIG.rsvpEndpoint) return null;
  try {
    const res = await fetch(CONFIG.rsvpEndpoint);
    if (!res.ok) return null;
    const data = await res.json();
    return Array.isArray(data) ? data : (Array.isArray(data.records) ? data.records : null);
  } catch (_) {
    return null;
  }
}

function initRsvpSection() {
  const cutoff = getActiveCutoff();
  const deadlineEl = document.getElementById('rsvp-deadline');
  if (deadlineEl) deadlineEl.textContent = cutoff.label;

  const form       = document.getElementById('rsvp-form');
  const nameInput  = document.getElementById('rsvp-name');
  const seatsInput = document.getElementById('rsvp-seats');
  const successBox = document.getElementById('rsvp-success');
  const doneTitle  = document.getElementById('rsvp-done-title');
  const doneDetail = document.getElementById('rsvp-done-detail');
  const waBtn      = document.getElementById('btn-whatsapp');
  const againBtn   = document.getElementById('btn-rsvp-again');

  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const guestName = (nameInput.value || '').trim();
    const seats = parseInt(seatsInput.value, 10) || 1;
    const attendingEl = document.querySelector('input[name="rsvpAttending"]:checked');
    const attending = !attendingEl || attendingEl.value === 'si';

    if (!guestName) {
      showToast('Por favor escribe tu nombre y apellido');
      nameInput.focus();
      return;
    }

    const status = !attending
      ? 'no-asiste'
      : (cutoff.code === '22-ene' ? 'seguro' : 'tardio');

    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: guestName,
      seats: attending ? seats : 0,
      attending,
      cutoff: cutoff.code,
      status,
      createdAt: new Date().toISOString(),
    };

    upsertLocalRsvp(entry);
    sendRsvpToCloud(entry);

    if (doneTitle) {
      doneTitle.textContent = attending
        ? `Gracias por confirmar, ${guestName}`
        : `Gracias por avisarnos, ${guestName}`;
    }
    if (doneDetail) {
      doneDetail.textContent = attending
        ? `Asistencia registrada para ${seats} ${seats === 1 ? 'persona' : 'personas'} (fecha de corte: ${cutoff.shortLabel}).`
        : 'Agradecemos mucho tu respuesta y cariño para Candy.';
    }

    const waMessage = attending
      ? `Hola, confirmo mi asistencia para los 15 años de ${CONFIG.quinceañera}.\nNombre: ${guestName}\nPersonas: ${seats}\nConfirmación: ${cutoff.shortLabel}`
      : `Hola, agradezco la invitación a los 15 años de ${CONFIG.quinceañera}, pero en esta ocasión no podré asistir.\nNombre: ${guestName}`;

    if (waBtn) {
      waBtn.href = `https://wa.me/?text=${encodeURIComponent(waMessage)}`;
    }

    form.classList.add('hidden');
    if (successBox) successBox.classList.remove('hidden');
    showToast('Respuesta registrada');
  });

  if (againBtn) {
    againBtn.addEventListener('click', () => {
      if (successBox) successBox.classList.add('hidden');
      form.classList.remove('hidden');
    });
  }
}

function initMamaPanel() {
  const modal      = document.getElementById('mama-modal');
  const closeBtn   = document.getElementById('mama-close');
  const pinView    = document.getElementById('mama-pin-view');
  const pinForm    = document.getElementById('mama-pin-form');
  const pinInput   = document.getElementById('mama-pin-input');
  const dashboard  = document.getElementById('mama-dashboard');
  const trigger    = document.getElementById('footer-secret-trigger');

  if (!modal || !pinForm || !dashboard) return;

  let currentFilter = 'all';
  let searchQuery = '';

  function openModal() {
    modal.classList.remove('hidden');
    const unlocked = sessionStorage.getItem('candy_mama_unlocked') === '1';
    if (unlocked) {
      showDashboard();
    } else {
      pinView.classList.remove('hidden');
      dashboard.classList.add('hidden');
      if (pinInput) {
        pinInput.value = '';
        pinInput.focus();
      }
    }
  }

  function closeModal() {
    modal.classList.add('hidden');
  }

  function getInviteBaseUrl() {
    return `${window.location.origin}${window.location.pathname}`;
  }

  function copyLink(url, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(() => showToast(`${label} copiado`));
    } else {
      const el = document.createElement('textarea');
      el.value = url;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      showToast(`${label} copiado`);
    }
  }

  function renderDashboard() {
    const list = loadLocalRsvps();

    let safeSeats = 0;
    let safeGroups = 0;
    let lateSeats = 0;
    let lateGroups = 0;
    let declinedGroups = 0;

    list.forEach(item => {
      const seats = Number(item.seats) || 0;
      if (item.status === 'seguro') {
        safeSeats += seats;
        safeGroups += 1;
      } else if (item.status === 'tardio') {
        lateSeats += seats;
        lateGroups += 1;
      } else {
        declinedGroups += 1;
      }
    });

    const elSafeSeats = document.getElementById('stat-safe-seats');
    const elSafeGrp   = document.getElementById('stat-safe-groups');
    const elLateSeats = document.getElementById('stat-late-seats');
    const elLateGrp   = document.getElementById('stat-late-groups');
    const elTotal     = document.getElementById('stat-total-seats');
    const elDeclined  = document.getElementById('stat-declined');

    if (elSafeSeats) elSafeSeats.textContent = String(safeSeats);
    if (elSafeGrp)   elSafeGrp.textContent   = `${safeGroups} ${safeGroups === 1 ? 'confirmación' : 'confirmaciones'}`;
    if (elLateSeats) elLateSeats.textContent = String(lateSeats);
    if (elLateGrp)   elLateGrp.textContent   = `${lateGroups} ${lateGroups === 1 ? 'confirmación' : 'confirmaciones'}`;
    if (elTotal)     elTotal.textContent     = String(safeSeats + lateSeats);
    if (elDeclined)  elDeclined.textContent  = `${declinedGroups} no asisten`;

    const listEl = document.getElementById('mama-list');
    if (!listEl) return;

    const filtered = list.filter(item => {
      if (currentFilter !== 'all' && item.status !== currentFilter) return false;
      if (searchQuery && !item.name.toLowerCase().includes(searchQuery)) return false;
      return true;
    });

    if (filtered.length === 0) {
      listEl.innerHTML = '<p class="mama-empty">No hay registros en esta vista todavía.</p>';
      return;
    }

    listEl.innerHTML = '';
    filtered.forEach(item => {
      const row = document.createElement('div');
      row.className = 'mama-row';

      const info = document.createElement('div');
      const title = document.createElement('div');
      title.className = 'mama-row-name';
      title.textContent = item.name;

      const meta = document.createElement('div');
      meta.className = 'mama-row-meta';
      const cutoffText = item.cutoff === '31-ene' ? 'Corte 31 Ene' : 'Corte 22 Ene';
      const seatsText = item.status === 'no-asiste'
        ? '0 sillas'
        : `${item.seats} ${Number(item.seats) === 1 ? 'silla' : 'sillas'}`;
      meta.textContent = `${seatsText} · ${cutoffText}`;

      info.appendChild(title);
      info.appendChild(meta);

      const actions = document.createElement('div');
      actions.className = 'mama-row-actions';

      const badge = document.createElement('span');
      badge.className = `badge-status badge-${item.status}`;
      badge.textContent = item.status === 'seguro'
        ? 'Seguro'
        : (item.status === 'tardio' ? 'Por reconfirmar' : 'No asiste');

      const sel = document.createElement('select');
      sel.className = 'mama-row-select';
      [
        { val: 'seguro', text: 'Seguro' },
        { val: 'tardio', text: 'Por reconfirmar' },
        { val: 'no-asiste', text: 'No asiste' },
      ].forEach(opt => {
        const o = document.createElement('option');
        o.value = opt.val;
        o.textContent = opt.text;
        if (item.status === opt.val) o.selected = true;
        sel.appendChild(o);
      });

      sel.addEventListener('change', () => {
        const updated = {
          ...item,
          status: sel.value,
          attending: sel.value !== 'no-asiste',
          seats: sel.value === 'no-asiste' ? 0 : (Number(item.seats) || 1),
        };
        upsertLocalRsvp(updated);
        sendRsvpToCloud(updated);
        renderDashboard();
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'mama-del-btn';
      delBtn.textContent = 'Quitar';
      delBtn.addEventListener('click', () => {
        const remaining = loadLocalRsvps().filter(r => r.id !== item.id);
        saveLocalRsvps(remaining);
        renderDashboard();
      });

      actions.appendChild(badge);
      actions.appendChild(sel);
      actions.appendChild(delBtn);

      row.appendChild(info);
      row.appendChild(actions);
      listEl.appendChild(row);
    });
  }

  async function showDashboard() {
    pinView.classList.add('hidden');
    dashboard.classList.remove('hidden');

    const baseUrl = getInviteBaseUrl();
    const link22 = `${baseUrl}?corte=22`;
    const link31 = `${baseUrl}?corte=31`;
    const el22 = document.getElementById('link-corte-22');
    const el31 = document.getElementById('link-corte-31');
    if (el22) el22.textContent = link22;
    if (el31) el31.textContent = link31;

    const btn22 = document.getElementById('btn-copy-link-22');
    const btn31 = document.getElementById('btn-copy-link-31');
    if (btn22) btn22.onclick = () => copyLink(link22, 'Enlace 22 de Enero');
    if (btn31) btn31.onclick = () => copyLink(link31, 'Enlace 31 de Enero');

    const cloudNote = document.getElementById('mama-cloud-note');
    const syncBtn = document.getElementById('btn-sync-cloud');
    if (CONFIG.rsvpEndpoint) {
      if (syncBtn) syncBtn.classList.remove('hidden');
      if (cloudNote) cloudNote.textContent = 'Sincronización en la nube activa (Google Sheets).';
      const cloudData = await fetchRsvpsFromCloud();
      if (cloudData) {
        saveLocalRsvps(cloudData);
      }
    } else if (cloudNote) {
      cloudNote.textContent = 'Modo local activo: también puedes conectar Google Sheets (ver docs/google-sheets-rsvp.md) para ver automáticamente las confirmaciones enviadas desde otros celulares.';
    }

    renderDashboard();
  }

  pinForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if ((pinInput.value || '').trim() === CONFIG.mamaPin) {
      sessionStorage.setItem('candy_mama_unlocked', '1');
      showDashboard();
    } else {
      showToast('Clave incorrecta');
      pinInput.focus();
    }
  });

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  const addForm   = document.getElementById('mama-add-form');
  const addName   = document.getElementById('mama-add-name');
  const addSeats  = document.getElementById('mama-add-seats');
  const addCutoff = document.getElementById('mama-add-cutoff');

  if (addForm) {
    addForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (addName.value || '').trim();
      if (!name) return;
      const cutoff = addCutoff.value;
      const entry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name,
        seats: parseInt(addSeats.value, 10) || 1,
        attending: true,
        cutoff,
        status: cutoff === '22-ene' ? 'seguro' : 'tardio',
        createdAt: new Date().toISOString(),
      };
      upsertLocalRsvp(entry);
      sendRsvpToCloud(entry);
      addForm.reset();
      renderDashboard();
      showToast('Invitado agregado');
    });
  }

  document.querySelectorAll('#mama-filter-tabs .filter-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#mama-filter-tabs .filter-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter || 'all';
      renderDashboard();
    });
  });

  const searchInput = document.getElementById('mama-search');
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      searchQuery = (searchInput.value || '').trim().toLowerCase();
      renderDashboard();
    });
  }

  const syncBtn = document.getElementById('btn-sync-cloud');
  if (syncBtn) {
    syncBtn.addEventListener('click', async () => {
      const cloudData = await fetchRsvpsFromCloud();
      if (cloudData) {
        saveLocalRsvps(cloudData);
        renderDashboard();
        showToast('Lista sincronizada');
      } else {
        showToast('No se pudo conectar con la nube');
      }
    });
  }

  const exportBtn = document.getElementById('btn-export-csv');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      const list = loadLocalRsvps();
      const header = 'Nombre,Sillas,Corte,Estado,Fecha\n';
      const rows = list.map(r => {
        const cleanName = `"${String(r.name || '').replace(/"/g, '""')}"`;
        return `${cleanName},${r.seats || 0},${r.cutoff || ''},${r.status || ''},${r.createdAt || ''}`;
      }).join('\n');
      const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'confirmaciones-candy-xv.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  }

  // Acceso sutil: 5 toques en el emblema del pie de página o ?mama=1
  let taps = 0;
  let tapTimer = null;
  if (trigger) {
    trigger.addEventListener('click', () => {
      taps += 1;
      clearTimeout(tapTimer);
      if (taps >= 5) {
        taps = 0;
        openModal();
      } else {
        tapTimer = setTimeout(() => { taps = 0; }, 1600);
      }
    });
  }

  const params = new URLSearchParams(window.location.search);
  if (params.get('mama') === '1') {
    openModal();
  }
}

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2800);
}

function copyText(value, label) {
  const clean = value.trim();
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(clean)
      .then(() => showToast(`${label} copiado al portapapeles`))
      .catch(() => fallbackCopy(clean, label));
  } else {
    fallbackCopy(clean, label);
  }
}

function fallbackCopy(value, label) {
  const el = document.createElement('textarea');
  el.value = value;
  document.body.appendChild(el);
  el.select();
  document.execCommand('copy');
  document.body.removeChild(el);
  showToast(`${label} copiado`);
}

function initGiftAccountsAndReceipt() {
  const fieldMap = {
    'bank-name': CONFIG.bankName,
    'account-holder': CONFIG.accountHolder,
    'bank-account-number': CONFIG.accountNumber,
    'bank-cci-number': CONFIG.cciNumber,
    'yape-holder': CONFIG.yapeHolder,
    'yape-number': CONFIG.yapeNumber,
  };

  Object.entries(fieldMap).forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  });

  const cciBox = document.getElementById('cci-box');
  if (cciBox) {
    cciBox.classList.toggle('hidden', !CONFIG.cciNumber);
  }

  document.querySelectorAll('[data-copy-target]').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetEl = document.getElementById(btn.dataset.copyTarget);
      if (!targetEl) return;
      copyText(targetEl.textContent, btn.dataset.copyLabel || 'Dato');
    });
  });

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
    if (infoBcp)  infoBcp.classList.toggle('hidden', method !== 'Cuenta BCP');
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
  initRsvpSection();
  initMamaPanel();
});
