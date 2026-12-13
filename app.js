const DEFAULT_SB_CONFIG = {
  url: "https://uynttuwphdzreavzcgps.supabase.co",
  key: "sb_publishable_VOEVaNNqWNJeGmaLKBIuWg_2MKq38Tw"
};

// ============================================================================
// PURCHASE LEDGER — SUPABASE & BATCH CSV ENGINE (INDONESIAN LOCALE PARSER)
// ============================================================================

const STORAGE_CFG_KEY = "purchase_ledger_sb_cfg_v1";
const STORAGE_LOCAL_DB = "purchase_ledger_local_db_v1";

const state = {
  supabase: null,
  isConnected: false,
  poList: [],
  items: [],
  pembelian: [],
  pembelianItems: [],
  syncLogs: [],
  selectedPoId: null,
  activeMenu: "dashboard",
  batchFiles: [],
  filters: {
    search: "",
    proyek: "",
    bulan: "",
    statusKirim: "",
    statusBayar: ""
  }
};

// DOM Refs
const el = {
  connectionBadge: document.getElementById("connectionBadge"),
  btnOpenConfig: document.getElementById("btnOpenConfig"),
  btnOpenBatchSync: document.getElementById("btnOpenBatchSync"),
  kpiTotalPo: document.getElementById("kpiTotalPo"),
  kpiCountPo: document.getElementById("kpiCountPo"),
  kpiSisaQty: document.getElementById("kpiSisaQty"),
  kpiStatusKirimMeta: document.getElementById("kpiStatusKirimMeta"),
  kpiTotalPembelian: document.getElementById("kpiTotalPembelian"),
  kpiCountPembelian: document.getElementById("kpiCountPembelian"),
  kpiTerbayar: document.getElementById("kpiTerbayar"),
  kpiSisaBayar: document.getElementById("kpiSisaBayar"),
  searchInput: document.getElementById("searchInput"),
  filterProyek: document.getElementById("filterProyek"),
  filterStatusKirim: document.getElementById("filterStatusKirim"),
  filterStatusBayar: document.getElementById("filterStatusBayar"),
  btnResetFilter: document.getElementById("btnResetFilter"),
  poTableBody: document.getElementById("poTableBody"),
  tableSummaryCount: document.getElementById("tableSummaryCount"),
  syncLogBody: document.getElementById("syncLogBody"),
  menuCountPo: document.getElementById("menuCountPo"),
  menuCountPb: document.getElementById("menuCountPb"),
  menuSisaBayarTab: document.getElementById("menuSisaBayarTab"),
  menuSisaQtyTab: document.getElementById("menuSisaQtyTab"),
  menuCountSupplier: document.getElementById("menuCountSupplier"),
  menuCountLog: document.getElementById("menuCountLog"),
  pbTableBody: document.getElementById("pbTableBody"),
  pbSummaryCount: document.getElementById("pbSummaryCount"),
  payTableBody: document.getElementById("payTableBody"),
  paySummaryCount: document.getElementById("paySummaryCount"),
  itemSisaTableBody: document.getElementById("itemSisaTableBody"),
  itemSisaSummaryCount: document.getElementById("itemSisaSummaryCount"),
  supplierTableBody: document.getElementById("supplierTableBody"),
  supplierSummaryCount: document.getElementById("supplierSummaryCount"),
  proyekTableBody: document.getElementById("proyekTableBody"),
  proyekSummaryCount: document.getElementById("proyekSummaryCount"),
  btnQuickBatchFromLog: document.getElementById("btnQuickBatchFromLog"),
  filterBulan: document.getElementById("filterBulan"),
  menuDashQuarter: document.getElementById("menuDashQuarter"),
  menuCountPeriod: document.getElementById("menuCountPeriod"),
  dashActiveFilterLabel: document.getElementById("dashActiveFilterLabel"),
  quarterCardsGrid: document.getElementById("quarterCardsGrid"),
  monthlyChartBox: document.getElementById("monthlyChartBox"),
  dashStatusKirimBars: document.getElementById("dashStatusKirimBars"),
  dashDocsSummary: document.getElementById("dashDocsSummary"),
  quarterReportBody: document.getElementById("quarterReportBody"),
  monthlyReportBody: document.getElementById("monthlyReportBody"),
  poPhotoInput: document.getElementById("poPhotoInput"),
  poPhotoGallery: document.getElementById("poPhotoGallery"),
  pbSjPhotoInput: document.getElementById("pbSjPhotoInput"),
  pbInvPhotoInput: document.getElementById("pbInvPhotoInput"),
  photoPreviewModal: document.getElementById("photoPreviewModal"),
  photoPreviewType: document.getElementById("photoPreviewType"),
  photoPreviewTitle: document.getElementById("photoPreviewTitle"),
  photoPreviewImg: document.getElementById("photoPreviewImg"),
  // PO Modal
  poModal: document.getElementById("poModal"),
  modalPoTitle: document.getElementById("modalPoTitle"),
  poMetaGrid: document.getElementById("poMetaGrid"),
  modalItemProgress: document.getElementById("modalItemProgress"),
  modalItemsBody: document.getElementById("modalItemsBody"),
  modalPembelianBody: document.getElementById("modalPembelianBody"),
  formPoPembelian: document.getElementById("formPoPembelian"),
  pbNoPembelian: document.getElementById("pbNoPembelian"),
  pbTglKirim: document.getElementById("pbTglKirim"),
  pbNoSj: document.getElementById("pbNoSj"),
  pbNoInvoice: document.getElementById("pbNoInvoice"),
  pbAllocationsList: document.getElementById("pbAllocationsList"),
  pbTotal: document.getElementById("pbTotal"),
  pbTerbayar: document.getElementById("pbTerbayar"),
  pbTglBayar: document.getElementById("pbTglBayar"),
  pbStatusBayar: document.getElementById("pbStatusBayar"),
  pbCatatan: document.getElementById("pbCatatan"),
  // Batch Modal
  batchModal: document.getElementById("batchModal"),
  csvFileInput: document.getElementById("csvFileInput"),
  selectedFilesBox: document.getElementById("selectedFilesBox"),
  batchProgressBox: document.getElementById("batchProgressBox"),
  btnRunBatchSync: document.getElementById("btnRunBatchSync"),
  // Config Modal
  configModal: document.getElementById("configModal"),
  formConfig: document.getElementById("formConfig"),
  cfgUrl: document.getElementById("cfgUrl"),
  cfgKey: document.getElementById("cfgKey"),
  btnClearConfig: document.getElementById("btnClearConfig"),
  toast: document.getElementById("toast")
};

function showToast(msg, duration = 3200) {
  el.toast.textContent = msg;
  el.toast.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => {
    el.toast.hidden = true;
  }, duration);
}

function formatRupiah(num) {
  const n = Number(num || 0);
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(n);
}

function formatQty(num) {
  const n = Number(num || 0);
  return new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 3
  }).format(n);
}

function parseIdNumber(raw) {
  if (raw === null || raw === undefined) return 0;
  let s = String(raw).replace(/Rp/gi, "").replace(/\s+/g, "").trim();
  if (!s || s === "-") return 0;

  if (s.includes(",") && s.includes(".")) {
    s = s.replace(/\./g, "").replace(",", ".");
  } else if (s.includes(",")) {
    s = s.replace(",", ".");
  } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
    s = s.replace(/\./g, "");
  }
  const val = parseFloat(s);
  return Number.isFinite(val) ? val : 0;
}

function cleanStr(raw) {
  if (raw === null || raw === undefined) return "";
  const s = String(raw).trim();
  return s === "-" ? "" : s;
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function uuid() {
  if (crypto && crypto.randomUUID) return crypto.randomUUID();
  return "id-" + Math.random().toString(36).slice(2, 11) + "-" + Date.now();
}

// Local DB Helpers (fallback bila belum menghubungkan Supabase)
function loadLocalDb() {
  try {
    const raw = localStorage.getItem(STORAGE_LOCAL_DB);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    state.poList = parsed.poList || [];
    state.items = parsed.items || [];
    state.pembelian = parsed.pembelian || [];
    state.pembelianItems = parsed.pembelianItems || [];
    state.syncLogs = parsed.syncLogs || [];
  } catch (e) {
    console.warn("Local DB load error:", e);
  }
}

function saveLocalDb() {
  try {
    localStorage.setItem(
      STORAGE_LOCAL_DB,
      JSON.stringify({
        poList: state.poList,
        items: state.items,
        pembelian: state.pembelian,
        pembelianItems: state.pembelianItems,
        syncLogs: state.syncLogs
      })
    );
  } catch (e) {
    console.warn("Local DB save error:", e);
  }
}

function recalculateLocalPo(poId) {
  const po = state.poList.find((p) => p.id === poId);
  if (!po) return;

  const poItems = state.items.filter((it) => it.po_penerbit_id === poId);
  let totalQty = 0;
  let totalSisa = 0;
  let totalPoVal = 0;

  for (const it of poItems) {
    const sent = state.pembelianItems
      .filter((pi) => pi.po_penerbit_item_id === it.id)
      .reduce((acc, cur) => acc + Number(cur.qty_kirim || 0), 0);
    const sisa = Math.max(Number(it.quantity || 0) - sent, 0);
    it.sisa_qty = sisa;
    it.status_item = sisa <= 0 ? "DONE" : sent > 0 ? "PARTIAL" : "OPEN";

    totalQty += Number(it.quantity || 0);
    totalSisa += sisa;
    totalPoVal += Number(it.total || 0);
  }

  if (totalPoVal > 0) po.total_po = totalPoVal;

  if (totalQty > 0 && totalSisa <= 0) {
    po.status_kirim = "DONE";
  } else if (totalSisa < totalQty) {
    po.status_kirim = "PARTIAL";
  } else {
    po.status_kirim = "OPEN";
  }

  const totalBayar = state.pembelian
    .filter((pb) => pb.po_penerbit_id === poId)
    .reduce((acc, cur) => acc + Number(cur.yang_sudah_terbayar || 0), 0);

  if (po.total_po > 0 && totalBayar >= po.total_po) {
    po.status_bayar = "LUNAS";
  } else if (totalBayar > 0) {
    po.status_bayar = "PARTIAL PAID";
  } else {
    po.status_bayar = "BELUM LUNAS";
  }
}


const MONTH_NAMES = {
  "01": "Januari",
  "02": "Februari",
  "03": "Maret",
  "04": "April",
  "05": "Mei",
  "06": "Juni",
  "07": "Juli",
  "08": "Agustus",
  "09": "September",
  "10": "Oktober",
  "11": "November",
  "12": "Desember"
};

const ID_MONTH_LOOKUP = {
  jan: "01", januari: "01",
  feb: "02", februari: "02", pebruari: "02",
  mar: "03", maret: "03",
  apr: "04", april: "04",
  mei: "05", may: "05",
  jun: "06", juni: "06",
  jul: "07", juli: "07",
  agu: "08", ags: "08", agustus: "08", aug: "08", august: "08",
  sep: "09", sept: "09", september: "09",
  okt: "10", oktober: "10", oct: "10", october: "10",
  nov: "11", nop: "11", november: "11", nopember: "11",
  des: "12", desember: "12", dec: "12", december: "12"
};

function extractMonthCode(dateStr) {
  if (!dateStr) return "";
  const s = String(dateStr).toLowerCase().trim();
  // Match Indonesian or English month names first
  for (const [k, code] of Object.entries(ID_MONTH_LOOKUP)) {
    const re = new RegExp(`(^|[^a-z0-9])${k}($|[^a-z0-9])`, "i");
    if (re.test(s)) return code;
  }
  // Match YYYY-MM-DD or YYYY/MM/DD
  const isoMatch = s.match(/\b\d{4}[-/](\d{1,2})[-/]\d{1,2}\b/);
  if (isoMatch) {
    const m = isoMatch[1].padStart(2, "0");
    return MONTH_NAMES[m] ? m : "";
  }
  // Match DD/MM/YYYY or DD-MM-YYYY
  const dmyMatch = s.match(/\b\d{1,2}[-/](\d{1,2})[-/]\d{2,4}\b/);
  if (dmyMatch) {
    const m = dmyMatch[1].padStart(2, "0");
    return MONTH_NAMES[m] ? m : "";
  }
  return "";
}

function getQuarterFromMonth(monthCode) {
  if (!monthCode) return "";
  const n = parseInt(monthCode, 10);
  if (n >= 1 && n <= 3) return "Q1";
  if (n >= 4 && n <= 6) return "Q2";
  if (n >= 7 && n <= 9) return "Q3";
  if (n >= 10 && n <= 12) return "Q4";
  return "";
}

function detectPoTag(po) {
  const text = [
    po.no_po || "",
    po.keterangan_po || "",
    po.ket_po || "",
    po.item_summary || ""
  ].join(" ").toUpperCase();

  const isRevisi = /\b(REV|REVISI|REVISED)\b/.test(text);
  const isTambahan = /\b(ADD|TAMBAHAN|TAMBAH|SUSULAN|EXTRA)\b/.test(text);

  if (isRevisi && isTambahan) return { type: "REVISI+TAMBAHAN", label: "REVISI & TAMBAHAN" };
  if (isRevisi) return { type: "REVISI", label: "REVISI" };
  if (isTambahan) return { type: "TAMBAHAN", label: "TAMBAHAN" };
  return { type: "", label: "" };
}

function normalizeAttachments(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }
  return [];
}

function readFileAsCompressedDataUrl(file, maxWidth = 1280, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file foto"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(String(reader.result || ""));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  });
}

async function uploadPhotoFiles(files, docType, refCode) {
  const results = [];
  for (const file of Array.from(files || [])) {
    const dataUrl = await readFileAsCompressedDataUrl(file);
    let url = dataUrl;
    if (state.isConnected && state.supabase) {
      try {
        const safeName = `${docType.toLowerCase()}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`;
        const blob = await (await fetch(dataUrl)).blob();
        const { error: upErr } = await state.supabase.storage
          .from("purchase-docs")
          .upload(safeName, blob, { contentType: "image/jpeg", upsert: false });
        if (!upErr) {
          const { data: pub } = state.supabase.storage.from("purchase-docs").getPublicUrl(safeName);
          if (pub && pub.publicUrl) url = pub.publicUrl;
        }
      } catch (e) {
        // Fallback otomatis ke dataUrl jika bucket belum dibuat
      }
    }
    results.push({
      id: uuid(),
      doc_type: docType,
      ref_code: refCode || "",
      name: file.name,
      url,
      uploaded_at: new Date().toISOString()
    });
  }
  return results;
}

function openPhotoPreview(att) {
  if (!att || !att.url || !el.photoPreviewModal) return;
  el.photoPreviewType.textContent = `DOKUMEN ${att.doc_type || "FOTO"}`;
  el.photoPreviewTitle.textContent = att.name || att.ref_code || "Lampiran Foto";
  el.photoPreviewImg.src = att.url;
  el.photoPreviewModal.hidden = false;
}

function buildMonitoringRows() {
  return state.poList.map((po) => {
    const poItems = state.items.filter((i) => i.po_penerbit_id === po.id);
    const poPbs = state.pembelian.filter((p) => p.po_penerbit_id === po.id);

    const totalQtyPo = poItems.reduce((a, b) => a + Number(b.quantity || 0), 0);
    const totalSisaQty = poItems.reduce((a, b) => a + Number(b.sisa_qty ?? b.quantity ?? 0), 0);
    const totalQtyTerkirim = Math.max(totalQtyPo - totalSisaQty, 0);

    const totalPembelian = poPbs.reduce((a, b) => a + Number(b.total_pembelian || 0), 0);
    const totalTerbayar = poPbs.reduce((a, b) => a + Number(b.yang_sudah_terbayar || 0), 0);
    const totalSisaBayar = poPbs.length
      ? poPbs.reduce((a, b) => a + Number(b.sisa_belum_terbayar ?? Math.max(Number(b.total_pembelian || 0) - Number(b.yang_sudah_terbayar || 0), 0)), 0)
      : Math.max(Number(po.total_po || 0) - totalTerbayar, 0);

    const sjList = [...new Set(poPbs.map((p) => p.no_surat_jalan).filter(Boolean))].join(", ");
    const invList = [...new Set(poPbs.map((p) => p.no_invoice).filter(Boolean))].join(", ");
    const allItemNames = poItems.map((i) => i.item_name).filter(Boolean);
    const itemSummary = allItemNames.length > 3
      ? `${allItemNames.slice(0, 3).join(", ")} (+${allItemNames.length - 3} item)`
      : allItemNames.join(", ");

    const monthCode = extractMonthCode(po.tgl_po);
    const quarterCode = getQuarterFromMonth(monthCode);
    const poAtts = normalizeAttachments(po.attachments);
    const pbAtts = poPbs.flatMap((pb) => normalizeAttachments(pb.attachments));

    return {
      ...po,
      bulan_code: monthCode,
      bulan_label: monthCode ? MONTH_NAMES[monthCode] : "Tanpa Tanggal",
      kuartal: quarterCode || "-",
      attachments_list: poAtts,
      pb_attachments_list: pbAtts,
      total_attachments_count: poAtts.length + pbAtts.length,
      item_count: poItems.length,
      item_summary: itemSummary,
      total_qty_po: totalQtyPo,
      total_qty_terkirim: totalQtyTerkirim,
      total_sisa_qty: totalSisaQty,
      pembelian_count: poPbs.length,
      total_pembelian: totalPembelian,
      total_terbayar: totalTerbayar,
      total_sisa_bayar: totalSisaBayar,
      surat_jalan_list: sjList,
      invoice_list: invList
    };
  });
}

// Supabase Connection & Data Fetching
function initSupabaseFromConfig() {
  let cfg = null;
  const raw = localStorage.getItem(STORAGE_CFG_KEY);
  if (raw) {
    try {
      cfg = JSON.parse(raw);
    } catch (e) {
      cfg = null;
    }
  }
  if (!cfg || !cfg.url || !cfg.key) {
    cfg = DEFAULT_SB_CONFIG;
  }
  try {
    if (cfg.url && cfg.key && window.supabase) {
      state.supabase = window.supabase.createClient(cfg.url, cfg.key);
      state.isConnected = true;
      el.cfgUrl.value = cfg.url;
      el.cfgKey.value = cfg.key;
    }
  } catch (err) {
    console.error("Supabase init error:", err);
    state.isConnected = false;
  }
  updateConnectionBadge();
}

function updateConnectionBadge() {
  if (state.isConnected) {
    el.connectionBadge.textContent = "SUPABASE TERHUBUNG";
    el.connectionBadge.className = "badge badge-solid";
  } else {
    el.connectionBadge.textContent = "MODE LOKAL (BELUM TERHUBUNG)";
    el.connectionBadge.className = "badge badge-outline";
  }
}

async function refreshAllData() {
  if (state.isConnected && state.supabase) {
    try {
      const [poRes, itemRes, pbRes, pbItemRes, logRes] = await Promise.all([
        state.supabase.from("po_penerbit").select("*").order("created_at", { ascending: false }),
        state.supabase.from("po_penerbit_items").select("*").order("line_no", { ascending: true }),
        state.supabase.from("po_pembelian").select("*").order("created_at", { ascending: false }),
        state.supabase.from("po_pembelian_items").select("*"),
        state.supabase.from("sync_batches").select("*").order("synced_at", { ascending: false }).limit(25)
      ]);

      if (poRes.error) throw poRes.error;
      if (itemRes.error) throw itemRes.error;
      if (pbRes.error) throw pbRes.error;
      if (pbItemRes.error) throw pbItemRes.error;

      state.poList = poRes.data || [];
      state.items = itemRes.data || [];
      state.pembelian = pbRes.data || [];
      state.pembelianItems = pbItemRes.data || [];
      state.syncLogs = (logRes && !logRes.error && logRes.data) || [];
    } catch (err) {
      console.error("Fetch Supabase error:", err);
      showToast("Gagal ambil data Supabase: " + (err.message || err));
      loadLocalDb();
    }
  } else {
    loadLocalDb();
  }

  populateProyekFilter();
  renderAll();
}

// Rendering
function populateProyekFilter() {
  const current = el.filterProyek.value;
  const projects = [...new Set(state.poList.map((p) => p.proyek).filter(Boolean))].sort();
  el.filterProyek.innerHTML = `<option value="">Semua Proyek</option>` +
    projects.map((pr) => `<option value="${escapeHtml(pr)}">${escapeHtml(pr)}</option>`).join("");
  if (projects.includes(current)) {
    el.filterProyek.value = current;
  }
}

function getFilteredPoRows(rows) {
  const q = state.filters.search.toLowerCase().trim();
  return rows.filter((r) => {
    if (state.filters.bulan && r.bulan_code !== state.filters.bulan) return false;
    if (state.filters.proyek && r.proyek !== state.filters.proyek) return false;
    if (state.filters.statusKirim && r.status_kirim !== state.filters.statusKirim) return false;
    if (state.filters.statusBayar && r.status_bayar !== state.filters.statusBayar) return false;
    if (!q) return true;
    const hay = [
      r.no_po,
      r.supplier,
      r.proyek,
      r.item_summary,
      r.surat_jalan_list,
      r.invoice_list,
      r.keterangan_po
    ]
      .join(" ")
      .toLowerCase();
    return hay.includes(q);
  });
}

function updateMenuBadges(rows) {
  const uniqueSuppliers = new Set(rows.map((r) => r.supplier).filter(Boolean));
  const totalSisaQty = rows.reduce((a, r) => a + Number(r.total_sisa_qty || 0), 0);
  const totalSisaBayar = rows.reduce((a, r) => a + Number(r.total_sisa_bayar || 0), 0);

  if (el.menuCountPo) el.menuCountPo.textContent = String(rows.length);
  if (el.menuCountPb) el.menuCountPb.textContent = String(state.pembelian.length);
  if (el.menuSisaBayarTab) el.menuSisaBayarTab.textContent = formatRupiah(totalSisaBayar);
  if (el.menuSisaQtyTab) el.menuSisaQtyTab.textContent = formatQty(totalSisaQty);
  if (el.menuCountSupplier) el.menuCountSupplier.textContent = String(uniqueSuppliers.size);
  if (el.menuCountLog) el.menuCountLog.textContent = String(state.syncLogs.length);
}

function renderPengirimanMenu(filteredPoRows) {
  if (!el.pbTableBody) return;
  const allowedPoIds = new Set(filteredPoRows.map((p) => p.id));
  const poMap = new Map(filteredPoRows.map((p) => [p.id, p]));
  const q = state.filters.search.toLowerCase().trim();

  const pbs = state.pembelian.filter((pb) => {
    if (!allowedPoIds.has(pb.po_penerbit_id)) return false;
    if (state.filters.statusBayar && pb.status_bayar !== state.filters.statusBayar) return false;
    if (!q) return true;
    const po = poMap.get(pb.po_penerbit_id);
    const hay = [
      pb.no_pembelian,
      pb.no_surat_jalan,
      pb.no_invoice,
      pb.tgl_kirim,
      po?.no_po,
      po?.supplier,
      po?.proyek
    ]
      .join(" ")
      .toLowerCase();
    return hay.includes(q);
  });

  if (el.pbSummaryCount) el.pbSummaryCount.textContent = `${pbs.length} transaksi`;

  if (!pbs.length) {
    el.pbTableBody.innerHTML = `<tr><td colspan="13" class="empty-cell">Belum ada data PO Pembelian / Surat Jalan yang sesuai filter.</td></tr>`;
    return;
  }

  el.pbTableBody.innerHTML = pbs
    .map((pb) => {
      const po = poMap.get(pb.po_penerbit_id);
      const sisaBayar = Math.max(Number(pb.total_pembelian || 0) - Number(pb.yang_sudah_terbayar || 0), 0);
      return `
        <tr class="po-row" data-po-id="${escapeHtml(pb.po_penerbit_id)}">
          <td class="mono cell-strong">${escapeHtml(pb.no_pembelian || "-")}</td>
          <td class="mono">${escapeHtml(po?.no_po || "-")}</td>
          <td><span class="badge badge-outline">${escapeHtml(po?.proyek || "-")}</span></td>
          <td>${escapeHtml(po?.supplier || "-")}</td>
          <td>${escapeHtml(pb.tgl_kirim || "-")}</td>
          <td class="mono">${escapeHtml(pb.no_surat_jalan || "-")}</td>
          <td class="mono">${escapeHtml(pb.no_invoice || "-")}</td>
          <td class="mono">${normalizeAttachments(pb.attachments).length ? `${normalizeAttachments(pb.attachments).length} foto` : `<span class="text-muted">-</span>`}</td>
          <td class="num">${formatRupiah(pb.total_pembelian)}</td>
          <td class="num">${formatRupiah(pb.yang_sudah_terbayar)}</td>
          <td class="num cell-strong">${formatRupiah(sisaBayar)}</td>
          <td>${statusBadge(pb.status_bayar || "BELUM LUNAS")}</td>
          <td>
            <button type="button" class="btn btn-ghost btn-sm btn-open-detail" data-po-id="${escapeHtml(pb.po_penerbit_id)}">
              Buka PO
            </button>
          </td>
        </tr>`;
    })
    .join("");
}

function renderPembayaranMenu(filteredPoRows) {
  if (!el.payTableBody) return;
  if (el.paySummaryCount) el.paySummaryCount.textContent = `${filteredPoRows.length} PO`;

  if (!filteredPoRows.length) {
    el.payTableBody.innerHTML = `<tr><td colspan="10" class="empty-cell">Belum ada data pembayaran PO.</td></tr>`;
    return;
  }

  el.payTableBody.innerHTML = filteredPoRows
    .map((r) => {
      const sjInv = [
        r.surat_jalan_list ? `SJ: ${r.surat_jalan_list}` : "",
        r.invoice_list ? `INV: ${r.invoice_list}` : ""
      ]
        .filter(Boolean)
        .join(" | ");

      const poTag = detectPoTag(r);
      const rowExtraClass = poTag.type.includes("REVISI")
        ? " po-row-revisi"
        : poTag.type.includes("TAMBAHAN")
          ? " po-row-tambahan"
          : "";
      const tagBadgeHtml = poTag.type
        ? `<span class="po-tag ${poTag.type.includes("REVISI") ? "po-tag-revisi" : "po-tag-tambahan"}">${escapeHtml(poTag.label)}</span>`
        : "";

      return `
        <tr class="po-row${rowExtraClass}" data-po-id="${escapeHtml(r.id)}">
          <td class="mono cell-strong">
            <div>${escapeHtml(r.no_po || "-")}</div>
            ${tagBadgeHtml ? `<div class="po-tag-wrap">${tagBadgeHtml}</div>` : ""}
          </td>
          <td><span class="badge badge-outline">${escapeHtml(r.proyek || "-")}</span></td>
          <td>${escapeHtml(r.supplier || "-")}</td>
          <td class="mono">${sjInv ? escapeHtml(sjInv) : `<span class="text-muted">-</span>`}</td>
          <td class="num">${formatRupiah(r.total_po)}</td>
          <td class="num">${formatRupiah(r.total_pembelian)}</td>
          <td class="num">${formatRupiah(r.total_terbayar)}</td>
          <td class="num cell-strong">${formatRupiah(r.total_sisa_bayar)}</td>
          <td>${statusBadge(r.status_bayar)}</td>
          <td>
            <button type="button" class="btn btn-ghost btn-sm btn-open-detail" data-po-id="${escapeHtml(r.id)}">
              Catat Bayar
            </button>
          </td>
        </tr>`;
    })
    .join("");
}

function renderItemSisaMenu(filteredPoRows) {
  if (!el.itemSisaTableBody) return;
  const poMap = new Map(filteredPoRows.map((p) => [p.id, p]));
  const q = state.filters.search.toLowerCase().trim();

  const rows = [];
  for (const it of state.items) {
    const po = poMap.get(it.po_penerbit_id);
    if (!po) continue;
    if (q) {
      const hay = [it.item_name, po.no_po, po.supplier, po.proyek].join(" ").toLowerCase();
      if (!hay.includes(q)) continue;
    }
    const sisaQty = Number(it.sisa_qty ?? it.quantity ?? 0);
    const terkirim = Math.max(Number(it.quantity || 0) - sisaQty, 0);
    rows.push({ it, po, terkirim, sisaQty });
  }

  if (el.itemSisaSummaryCount) el.itemSisaSummaryCount.textContent = `${rows.length} item`;

  if (!rows.length) {
    el.itemSisaTableBody.innerHTML = `<tr><td colspan="12" class="empty-cell">Belum ada data item PO.</td></tr>`;
    return;
  }

  el.itemSisaTableBody.innerHTML = rows
    .map(({ it, po, terkirim, sisaQty }) => `
      <tr class="po-row" data-po-id="${escapeHtml(po.id)}">
        <td class="mono cell-strong">${escapeHtml(po.no_po || "-")}</td>
        <td><span class="badge badge-outline">${escapeHtml(po.proyek || "-")}</span></td>
        <td>${escapeHtml(po.supplier || "-")}</td>
        <td class="cell-strong">${escapeHtml(it.item_name || "-")}</td>
        <td class="num">${formatQty(it.quantity)}</td>
        <td class="num">${formatQty(terkirim)}</td>
        <td class="num cell-strong">${formatQty(sisaQty)}</td>
        <td>${escapeHtml(it.satuan || "-")}</td>
        <td class="num">${formatRupiah(it.harga_satuan)}</td>
        <td class="num">${formatRupiah(it.total)}</td>
        <td>${statusBadge(it.status_item || "OPEN")}</td>
        <td>
          <button type="button" class="btn btn-ghost btn-sm btn-open-detail" data-po-id="${escapeHtml(po.id)}">
            Alokasi Kirim
          </button>
        </td>
      </tr>`)
    .join("");
}

function renderSupplierProyekMenu(filteredPoRows) {
  if (!el.supplierTableBody || !el.proyekTableBody) return;

  const aggByKey = (keyFn) => {
    const map = new Map();
    for (const r of filteredPoRows) {
      const k = keyFn(r) || "-";
      if (!map.has(k)) {
        map.set(k, {
          name: k,
          poCount: 0,
          sisaQty: 0,
          totalPo: 0,
          terbayar: 0,
          sisaBayar: 0
        });
      }
      const cur = map.get(k);
      cur.poCount += 1;
      cur.sisaQty += Number(r.total_sisa_qty || 0);
      cur.totalPo += Number(r.total_po || 0);
      cur.terbayar += Number(r.total_terbayar || 0);
      cur.sisaBayar += Number(r.total_sisa_bayar || 0);
    }
    return [...map.values()].sort((a, b) => b.totalPo - a.totalPo);
  };

  const supList = aggByKey((r) => r.supplier);
  const prjList = aggByKey((r) => r.proyek);

  if (el.supplierSummaryCount) el.supplierSummaryCount.textContent = `${supList.length} supplier`;
  if (el.proyekSummaryCount) el.proyekSummaryCount.textContent = `${prjList.length} proyek`;

  el.supplierTableBody.innerHTML = supList.length
    ? supList
        .map(
          (s) => `
          <tr>
            <td class="cell-strong">${escapeHtml(s.name)}</td>
            <td class="num">${s.poCount}</td>
            <td class="num">${formatQty(s.sisaQty)}</td>
            <td class="num cell-strong">${formatRupiah(s.totalPo)}</td>
            <td class="num">${formatRupiah(s.terbayar)}</td>
            <td class="num">${formatRupiah(s.sisaBayar)}</td>
          </tr>`
        )
        .join("")
    : `<tr><td colspan="6" class="empty-cell">Belum ada data supplier.</td></tr>`;

  el.proyekTableBody.innerHTML = prjList.length
    ? prjList
        .map(
          (p) => `
          <tr>
            <td><span class="badge badge-outline">${escapeHtml(p.name)}</span></td>
            <td class="num">${p.poCount}</td>
            <td class="num">${formatQty(p.sisaQty)}</td>
            <td class="num cell-strong">${formatRupiah(p.totalPo)}</td>
            <td class="num">${formatRupiah(p.terbayar)}</td>
            <td class="num">${formatRupiah(p.sisaBayar)}</td>
          </tr>`
        )
        .join("")
    : `<tr><td colspan="6" class="empty-cell">Belum ada data proyek.</td></tr>`;
}

function setActiveMenu(menuKey) {
  state.activeMenu = menuKey;
  document.querySelectorAll(".menu-tab").forEach((tab) => {
    const isMatch = tab.getAttribute("data-menu") === menuKey;
    tab.classList.toggle("active", isMatch);
  });
  document.querySelectorAll(".menu-view").forEach((view) => {
    const isMatch = view.id === `view-${menuKey}`;
    view.hidden = !isMatch;
    view.classList.toggle("active", isMatch);
  });
}


function renderDashboardAndReports(allRows, filteredRows) {
  const activeRows = (state.filters.bulan || state.filters.proyek || state.filters.statusKirim || state.filters.statusBayar || state.filters.search)
    ? filteredRows
    : allRows;

  if (el.dashActiveFilterLabel) {
    const parts = [];
    if (state.filters.bulan) parts.push(`Bulan: ${MONTH_NAMES[state.filters.bulan] || state.filters.bulan}`);
    if (state.filters.proyek) parts.push(`Proyek: ${state.filters.proyek}`);
    if (state.filters.statusKirim) parts.push(`Kirim: ${state.filters.statusKirim}`);
    if (state.filters.statusBayar) parts.push(`Bayar: ${state.filters.statusBayar}`);
    el.dashActiveFilterLabel.textContent = parts.length ? parts.join(" · ") : "Semua Periode";
  }

  if (el.menuDashQuarter) {
    el.menuDashQuarter.textContent = state.filters.bulan
      ? `${getQuarterFromMonth(state.filters.bulan) || "BLN"} · ${MONTH_NAMES[state.filters.bulan].slice(0, 3).toUpperCase()}`
      : "ALL";
  }

  // Quarter stats across allRows so Q1-Q4 remain readable as full-year comparison
  const quartersDef = [
    { q: "Q1", label: "Kuartal I", months: "Jan – Mar", codes: ["01", "02", "03"] },
    { q: "Q2", label: "Kuartal II", months: "Apr – Jun", codes: ["04", "05", "06"] },
    { q: "Q3", label: "Kuartal III", months: "Jul – Sep", codes: ["07", "08", "09"] },
    { q: "Q4", label: "Kuartal IV", months: "Okt – Des", codes: ["10", "11", "12"] }
  ];

  const qStats = quartersDef.map((qd) => {
    const list = allRows.filter((r) => qd.codes.includes(r.bulan_code));
    return {
      ...qd,
      poCount: list.length,
      sisaQty: list.reduce((a, b) => a + Number(b.total_sisa_qty || 0), 0),
      totalPo: list.reduce((a, b) => a + Number(b.total_po || 0), 0),
      totalPb: list.reduce((a, b) => a + Number(b.total_pembelian || 0), 0),
      terbayar: list.reduce((a, b) => a + Number(b.total_terbayar || 0), 0),
      sisaBayar: list.reduce((a, b) => a + Number(b.total_sisa_bayar || 0), 0)
    };
  });

  if (el.quarterCardsGrid) {
    el.quarterCardsGrid.innerHTML = qStats
      .map(
        (qs) => `
        <div class="quarter-card" data-jump-month="${qs.codes[0]}" title="Klik untuk melihat data awal ${qs.q}">
          <div class="quarter-card-head">
            <span class="quarter-title">${qs.q}</span>
            <span class="quarter-months">${qs.months}</span>
          </div>
          <div class="quarter-val">${formatRupiah(qs.totalPo)}</div>
          <div class="quarter-meta">${qs.poCount} PO · Sisa Bayar: ${formatRupiah(qs.sisaBayar)}</div>
        </div>`
      )
      .join("");
  }

  // Monthly stats (01..12)
  const monthCodes = Object.keys(MONTH_NAMES);
  const mStats = monthCodes.map((code) => {
    const list = allRows.filter((r) => r.bulan_code === code);
    return {
      code,
      name: MONTH_NAMES[code],
      quarter: getQuarterFromMonth(code),
      poCount: list.length,
      sisaQty: list.reduce((a, b) => a + Number(b.total_sisa_qty || 0), 0),
      totalPo: list.reduce((a, b) => a + Number(b.total_po || 0), 0),
      totalPb: list.reduce((a, b) => a + Number(b.total_pembelian || 0), 0),
      terbayar: list.reduce((a, b) => a + Number(b.total_terbayar || 0), 0),
      sisaBayar: list.reduce((a, b) => a + Number(b.total_sisa_bayar || 0), 0)
    };
  });

  if (el.monthlyChartBox) {
    const maxVal = Math.max(...mStats.map((m) => m.totalPo), 1);
    el.monthlyChartBox.innerHTML = mStats
      .map((m) => {
        const pct = Math.min(100, Math.round((m.totalPo / maxVal) * 100));
        return `
          <div class="bar-row">
            <span class="mono" style="font-weight:600;">${m.name.slice(0, 3)}</span>
            <div class="bar-track" title="${m.name}: ${formatRupiah(m.totalPo)} (${m.poCount} PO)">
              <div class="bar-fill" style="width:${pct}%;"></div>
            </div>
            <span class="mono" style="text-align:right;font-size:11px;">${formatRupiah(m.totalPo)}</span>
          </div>`;
      })
      .join("");
  }

  // Status kirim bars on dashboard using activeRows
  if (el.dashStatusKirimBars) {
    const totalAct = Math.max(activeRows.length, 1);
    const statuses = [
      { key: "DONE", label: "DONE (Selesai Kirim)" },
      { key: "PARTIAL", label: "PARTIAL (Kirim Sebagian)" },
      { key: "OPEN", label: "OPEN (Belum Kirim)" }
    ];
    el.dashStatusKirimBars.innerHTML = statuses
      .map((st) => {
        const cnt = activeRows.filter((r) => r.status_kirim === st.key).length;
        const pct = Math.round((cnt / totalAct) * 100);
        return `
          <div class="meter-item">
            <div class="meter-top">
              <span>${st.label}</span>
              <span class="mono">${cnt} PO (${pct}%)</span>
            </div>
            <div class="bar-track">
              <div class="bar-fill" style="width:${pct}%;"></div>
            </div>
          </div>`;
      })
      .join("");
  }

  // Photo document summary
  if (el.dashDocsSummary) {
    const poPhotos = allRows.reduce((a, r) => a + (r.attachments_list ? r.attachments_list.length : 0), 0);
    const sjPhotos = state.pembelian.reduce((a, pb) => {
      const atts = normalizeAttachments(pb.attachments);
      return a + atts.filter((x) => x.doc_type === "SJ").length;
    }, 0);
    const invPhotos = state.pembelian.reduce((a, pb) => {
      const atts = normalizeAttachments(pb.attachments);
      return a + atts.filter((x) => x.doc_type === "INVOICE").length;
    }, 0);

    el.dashDocsSummary.innerHTML = `
      <div class="doc-stat-box"><span>FOTO PO PENERBIT</span><strong>${poPhotos}</strong></div>
      <div class="doc-stat-box"><span>FOTO SURAT JALAN</span><strong>${sjPhotos}</strong></div>
      <div class="doc-stat-box"><span>FOTO INVOICE</span><strong>${invPhotos}</strong></div>
    `;
  }

  // Render Quarter Report Table
  if (el.quarterReportBody) {
    el.quarterReportBody.innerHTML = qStats
      .map(
        (qs) => `
        <tr class="po-row" data-filter-month="${qs.codes[0]}">
          <td class="mono cell-strong">${qs.q} (${qs.label})</td>
          <td>${qs.months}</td>
          <td class="num">${qs.poCount}</td>
          <td class="num">${formatQty(qs.sisaQty)}</td>
          <td class="num cell-strong">${formatRupiah(qs.totalPo)}</td>
          <td class="num">${formatRupiah(qs.totalPb)}</td>
          <td class="num">${formatRupiah(qs.terbayar)}</td>
          <td class="num cell-strong">${formatRupiah(qs.sisaBayar)}</td>
        </tr>`
      )
      .join("");
  }

  // Render Monthly Report Table
  if (el.monthlyReportBody) {
    el.monthlyReportBody.innerHTML = mStats
      .map(
        (m) => `
        <tr class="po-row" data-filter-month="${m.code}">
          <td class="cell-strong">${m.name}</td>
          <td class="mono">${m.quarter}</td>
          <td class="num">${m.poCount}</td>
          <td class="num">${formatQty(m.sisaQty)}</td>
          <td class="num cell-strong">${formatRupiah(m.totalPo)}</td>
          <td class="num">${formatRupiah(m.totalPb)}</td>
          <td class="num">${formatRupiah(m.terbayar)}</td>
          <td class="num cell-strong">${formatRupiah(m.sisaBayar)}</td>
        </tr>`
      )
      .join("");
  }
}

function renderAll() {
  const rows = buildMonitoringRows();
  const filteredRows = getFilteredPoRows(rows);
  renderKpis(rows);
  updateMenuBadges(rows);
  renderPoTable(filteredRows);
  renderPengirimanMenu(filteredRows);
  renderPembayaranMenu(filteredRows);
  renderItemSisaMenu(filteredRows);
  renderSupplierProyekMenu(filteredRows);
  renderDashboardAndReports(rows, filteredRows);
  renderSyncLogs();
}

function renderKpis(rows) {
  const totalPo = rows.reduce((a, r) => a + Number(r.total_po || 0), 0);
  const totalSisaQty = rows.reduce((a, r) => a + Number(r.total_sisa_qty || 0), 0);
  const totalPembelian = rows.reduce((a, r) => a + Number(r.total_pembelian || 0), 0);
  const countPembelian = rows.reduce((a, r) => a + Number(r.pembelian_count || 0), 0);
  const totalTerbayar = rows.reduce((a, r) => a + Number(r.total_terbayar || 0), 0);
  const totalSisaBayar = rows.reduce((a, r) => a + Number(r.total_sisa_bayar || 0), 0);

  const doneCnt = rows.filter((r) => r.status_kirim === "DONE").length;
  const partialCnt = rows.filter((r) => r.status_kirim === "PARTIAL").length;
  const openCnt = rows.filter((r) => r.status_kirim === "OPEN").length;

  el.kpiTotalPo.textContent = formatRupiah(totalPo);
  el.kpiCountPo.textContent = `${rows.length} PO Penerbit`;
  el.kpiSisaQty.textContent = formatQty(totalSisaQty);
  el.kpiStatusKirimMeta.textContent = `${doneCnt} DONE · ${partialCnt} PARTIAL · ${openCnt} OPEN`;
  el.kpiTotalPembelian.textContent = formatRupiah(totalPembelian);
  el.kpiCountPembelian.textContent = `${countPembelian} PO Pembelian`;
  el.kpiTerbayar.textContent = formatRupiah(totalTerbayar);
  el.kpiSisaBayar.textContent = `Sisa: ${formatRupiah(totalSisaBayar)}`;
}

function statusBadge(status) {
  const s = (status || "").toUpperCase().trim();
  if (s === "DONE" || s === "LUNAS" || s === "SUCCESS") {
    return `<span class="badge badge-status-done">${escapeHtml(s)}</span>`;
  }
  if (s === "PARTIAL" || s === "PARTIAL PAID" || s === "SEBAGIAN") {
    return `<span class="badge badge-status-partial">${escapeHtml(s)}</span>`;
  }
  if (s === "BELUM LUNAS" || s === "OPEN" || s === "FAILED" || s === "ERROR") {
    return `<span class="badge badge-status-open">${escapeHtml(s || "OPEN")}</span>`;
  }
  return `<span class="badge badge-status-neutral">${escapeHtml(s || "-")}</span>`;
}

function renderPoTable(filtered) {
  const totalAll = state.poList.length;
  el.tableSummaryCount.textContent = `${filtered.length} dari ${totalAll} PO`;

  if (!filtered.length) {
    el.poTableBody.innerHTML = `
      <tr>
        <td colspan="14" class="empty-cell">
          Belum ada data PO. Klik <strong>+ Batch Sinkron CSV</strong> untuk mengimpor file CSV lama Anda.
        </td>
      </tr>`;
    return;
  }

  el.poTableBody.innerHTML = filtered
    .map((r) => {
      const sjInv = [
        r.surat_jalan_list ? `SJ: ${r.surat_jalan_list}` : "",
        r.invoice_list ? `INV: ${r.invoice_list}` : ""
      ]
        .filter(Boolean)
        .join(" | ");

      return `
        <tr class="po-row" data-po-id="${escapeHtml(r.id)}">
          <td class="mono cell-strong">${escapeHtml(r.no_po || "-")}</td>
          <td>${escapeHtml(r.tgl_po || "-")}</td>
          <td><span class="badge badge-outline">${escapeHtml(r.proyek || "-")}</span></td>
          <td class="supplier-cell">
            <span class="cell-strong">${escapeHtml(r.supplier || "-")}</span>
            ${r.keterangan_po ? `<span class="cell-sub">${escapeHtml(r.keterangan_po.slice(0, 52))}</span>` : ""}
          </td>
          <td class="item-summary-cell">${escapeHtml(r.item_summary || "-")} <span class="cell-sub">${r.item_count} item</span></td>
          <td class="num">${formatQty(r.total_qty_po)}</td>
          <td class="num">${formatQty(r.total_qty_terkirim)}</td>
          <td class="num cell-strong">${formatQty(r.total_sisa_qty)}</td>
          <td class="num cell-strong">${formatRupiah(r.total_po)}</td>
          <td class="mono">${sjInv ? escapeHtml(sjInv) : `<span class="text-muted">${r.pembelian_count}x PB</span>`}</td>
          <td class="mono">${r.total_attachments_count ? `${r.total_attachments_count} foto` : `<span class="text-muted">-</span>`}</td>
          <td>${statusBadge(r.status_kirim)}</td>
          <td>${statusBadge(r.status_bayar)}</td>
          <td>
            <button type="button" class="btn btn-ghost btn-sm btn-open-detail" data-po-id="${escapeHtml(r.id)}">
              Detail / Kirim
            </button>
          </td>
        </tr>`;
    })
    .join("");
}

function renderSyncLogs() {
  if (!state.syncLogs.length) {
    el.syncLogBody.innerHTML = `<tr><td colspan="7" class="empty-cell">Belum ada riwayat sinkronisasi.</td></tr>`;
    return;
  }
  el.syncLogBody.innerHTML = state.syncLogs
    .map(
      (l) => `
      <tr>
        <td class="mono">${escapeHtml(new Date(l.synced_at || Date.now()).toLocaleString("id-ID"))}</td>
        <td class="mono cell-strong">${escapeHtml(l.file_name)}</td>
        <td class="num">${l.rows_processed ?? 0}</td>
        <td class="num">${l.po_upserted ?? 0}</td>
        <td class="num">${l.pembelian_upserted ?? 0}</td>
        <td>${statusBadge(l.status || "SUCCESS")}</td>
        <td>${escapeHtml(l.notes || "-")}</td>
      </tr>`
    )
    .join("");
}

// PO Detail & Multi PO Pembelian Modal

function renderPoPhotoGallery(po) {
  if (!el.poPhotoGallery) return;
  const atts = normalizeAttachments(po.attachments);
  if (!atts.length) {
    el.poPhotoGallery.innerHTML = `<span class="text-muted small-note">Belum ada foto PO Penerbit diunggah.</span>`;
    return;
  }
  el.poPhotoGallery.innerHTML = atts
    .map(
      (att, idx) => `
      <div class="photo-thumb-card">
        <img src="${escapeHtml(att.url)}" alt="${escapeHtml(att.name || "Foto PO")}" data-po-photo-idx="${idx}" />
        <span class="photo-thumb-label">${escapeHtml(att.name || "Foto PO")}</span>
        <div class="photo-thumb-actions">
          <button type="button" class="btn btn-ghost btn-sm btn-view-po-photo" data-po-photo-idx="${idx}" style="height:22px;padding:0 6px;font-size:10px;">Lihat</button>
          <button type="button" class="btn btn-ghost btn-sm btn-del-po-photo" data-po-photo-idx="${idx}" style="height:22px;padding:0 6px;font-size:10px;">Hapus</button>
        </div>
      </div>`
    )
    .join("");
}

async function handlePoPhotoUpload(e) {
  const poId = state.selectedPoId;
  if (!poId) return;
  const po = state.poList.find((p) => p.id === poId);
  if (!po) return;

  const files = e.target.files;
  if (!files || !files.length) return;

  const uploaded = await uploadPhotoFiles(files, "PO", po.no_po);
  const nextAtts = [...normalizeAttachments(po.attachments), ...uploaded];
  po.attachments = nextAtts;

  if (state.isConnected && state.supabase) {
    try {
      await state.supabase.from("po_penerbit").update({ attachments: nextAtts }).eq("id", poId);
    } catch (err) {
      console.warn("Update PO attachments warning:", err);
    }
  } else {
    saveLocalDb();
  }

  e.target.value = "";
  renderPoPhotoGallery(po);
  renderAll();
  showToast(`${uploaded.length} foto PO berhasil diunggah.`);
}

function openPoModal(poId) {
  const po = state.poList.find((p) => p.id === poId);
  if (!po) return;
  state.selectedPoId = poId;

  const poItems = state.items.filter((i) => i.po_penerbit_id === poId);
  const poPbs = state.pembelian.filter((p) => p.po_penerbit_id === poId);

  el.modalPoTitle.textContent = `${po.no_po} — ${po.supplier}`;
  renderPoPhotoGallery(po);
  el.poMetaGrid.innerHTML = `
    <div class="meta-item"><span>Proyek / Bagian</span><strong>${escapeHtml(po.proyek)} · ${escapeHtml(po.bagian || "-")}</strong></div>
    <div class="meta-item"><span>No. PR / SPK</span><strong class="mono">${escapeHtml(po.no_pr || "-")} / ${escapeHtml(po.no_spk || "-")}</strong></div>
    <div class="meta-item"><span>Tanggal PO</span><strong>${escapeHtml(po.tgl_po || "-")}</strong></div>
    <div class="meta-item"><span>Total PO Penerbit</span><strong class="mono">${formatRupiah(po.total_po)}</strong></div>
  `;

  const totalQty = poItems.reduce((a, b) => a + Number(b.quantity || 0), 0);
  const totalSisa = poItems.reduce((a, b) => a + Number(b.sisa_qty ?? b.quantity ?? 0), 0);
  el.modalItemProgress.textContent = `Terkirim: ${formatQty(totalQty - totalSisa)} / ${formatQty(totalQty)} · Sisa: ${formatQty(totalSisa)}`;

  el.modalItemsBody.innerHTML = poItems.length
    ? poItems
        .map((it) => {
          const terkirim = Math.max(Number(it.quantity || 0) - Number(it.sisa_qty ?? it.quantity ?? 0), 0);
          return `
            <tr>
              <td class="cell-strong">${escapeHtml(it.item_name)}</td>
              <td class="num">${formatQty(it.quantity)}</td>
              <td class="num">${formatQty(terkirim)}</td>
              <td class="num cell-strong">${formatQty(it.sisa_qty ?? it.quantity)}</td>
              <td>${escapeHtml(it.satuan || "-")}</td>
              <td class="num">${formatRupiah(it.total)}</td>
              <td>${statusBadge(it.status_item || "OPEN")}</td>
            </tr>`;
        })
        .join("")
    : `<tr><td colspan="7" class="empty-cell">Tidak ada detail item.</td></tr>`;

  el.modalPembelianBody.innerHTML = poPbs.length
    ? poPbs
        .map((pb) => {
          const sisaBayar = Math.max(Number(pb.total_pembelian || 0) - Number(pb.yang_sudah_terbayar || 0), 0);
          return `
            <tr>
              <td class="mono cell-strong">${escapeHtml(pb.no_pembelian || "-")}</td>
              <td>${escapeHtml(pb.tgl_kirim || "-")}</td>
              <td class="mono">${escapeHtml(pb.no_surat_jalan || "-")}</td>
              <td class="mono">${escapeHtml(pb.no_invoice || "-")}</td>
              <td class="num">${formatRupiah(pb.total_pembelian)}</td>
              <td class="num">${formatRupiah(pb.yang_sudah_terbayar)}</td>
              <td class="num">${formatRupiah(sisaBayar)}</td>
              <td>${statusBadge(pb.status_bayar || "BELUM LUNAS")}</td>
              <td>
                <button type="button" class="btn btn-ghost btn-sm btn-del-pb" data-pb-id="${escapeHtml(pb.id)}">
                  Hapus
                </button>
              </td>
            </tr>`;
        })
        .join("")
    : `<tr><td colspan="9" class="empty-cell">Belum ada PO Pembelian / pengiriman tercatat untuk PO ini.</td></tr>`;

  // Render alokasi qty per item untuk PO Pembelian baru
  el.pbAllocationsList.innerHTML = poItems.length
    ? poItems
        .map((it) => {
          const sisa = Number(it.sisa_qty ?? it.quantity ?? 0);
          return `
            <div class="alloc-row">
              <div>
                <strong class="cell-strong">${escapeHtml(it.item_name)}</strong>
                <span class="cell-sub mono">Sisa belum kirim: ${formatQty(sisa)} ${escapeHtml(it.satuan || "")} · Harga: ${formatRupiah(it.harga_satuan)}</span>
              </div>
              <label class="field">
                <span>Qty Kirim</span>
                <input
                  type="number"
                  step="0.001"
                  min="0"
                  max="${sisa}"
                  value="0"
                  data-alloc-item-id="${escapeHtml(it.id)}"
                  data-unit-price="${Number(it.harga_satuan || 0)}"
                  class="input mono pb-alloc-qty"
                />
              </label>
              <div class="mono" style="text-align:right">
                <span class="cell-sub">Estimasi Nilai</span>
                <strong class="pb-alloc-est">Rp 0</strong>
              </div>
            </div>`;
        })
        .join("")
    : `<div class="text-muted">Tidak ada item pada PO ini.</div>`;

  // Auto-calculate estimasi total saat qty kirim diisi
  el.pbAllocationsList.querySelectorAll(".pb-alloc-qty").forEach((inp) => {
    inp.addEventListener("input", () => {
      let sumEst = 0;
      el.pbAllocationsList.querySelectorAll(".alloc-row").forEach((row) => {
        const qInp = row.querySelector(".pb-alloc-qty");
        const estEl = row.querySelector(".pb-alloc-est");
        const qVal = Math.max(0, Number(qInp.value || 0));
        const price = Number(qInp.dataset.unitPrice || 0);
        const lineTotal = qVal * price;
        sumEst += lineTotal;
        estEl.textContent = formatRupiah(lineTotal);
      });
      if (sumEst > 0) {
        el.pbTotal.value = sumEst.toFixed(2);
      }
    });
  });

  el.formPoPembelian.reset();
  el.poModal.hidden = false;
}

async function handleCreatePoPembelian(e) {
  e.preventDefault();
  const poId = state.selectedPoId;
  if (!poId) return;

  const noPembelian = el.pbNoPembelian.value.trim();
  if (!noPembelian) return;

  const totalPembelian = Number(el.pbTotal.value || 0);
  const terbayar = Number(el.pbTerbayar.value || 0);
  const sisaBayar = Math.max(totalPembelian - terbayar, 0);
  const statusBayar = terbayar >= totalPembelian && totalPembelian > 0 ? "LUNAS" : el.pbStatusBayar.value;

  const allocs = [];
  el.pbAllocationsList.querySelectorAll(".pb-alloc-qty").forEach((inp) => {
    const qtyKirim = Number(inp.value || 0);
    if (qtyKirim > 0) {
      const unitPrice = Number(inp.dataset.unitPrice || 0);
      allocs.push({
        po_penerbit_item_id: inp.dataset.allocItemId,
        qty_kirim: qtyKirim,
        jumlah_harga: qtyKirim * unitPrice,
        discount: 0,
        ppn: 0,
        total: qtyKirim * unitPrice
      });
    }
  });

  const sjUploaded = await uploadPhotoFiles(el.pbSjPhotoInput?.files, "SJ", noPembelian);
  const invUploaded = await uploadPhotoFiles(el.pbInvPhotoInput?.files, "INVOICE", noPembelian);
  const combinedPbAtts = [...sjUploaded, ...invUploaded];

  const pbRecord = {
    id: uuid(),
    po_penerbit_id: poId,
    attachments: combinedPbAtts,
    no_pembelian: noPembelian,
    tgl_kirim: cleanStr(el.pbTglKirim.value),
    no_surat_jalan: cleanStr(el.pbNoSj.value),
    no_invoice: cleanStr(el.pbNoInvoice.value),
    tgl_invoice: "",
    total_pembelian: totalPembelian,
    yang_sudah_terbayar: terbayar,
    tanggal_bayar: cleanStr(el.pbTglBayar.value),
    sisa_belum_terbayar: sisaBayar,
    status_bayar: statusBayar,
    catatan: cleanStr(el.pbCatatan.value),
    source_file: "MANUAL_WEB"
  };

  if (state.isConnected && state.supabase) {
    try {
      const { data: insertedPb, error: pbErr } = await state.supabase
        .from("po_pembelian")
        .insert([{
          po_penerbit_id: pbRecord.po_penerbit_id,
          no_pembelian: pbRecord.no_pembelian,
          tgl_kirim: pbRecord.tgl_kirim,
          no_surat_jalan: pbRecord.no_surat_jalan,
          no_invoice: pbRecord.no_invoice,
          total_pembelian: pbRecord.total_pembelian,
          yang_sudah_terbayar: pbRecord.yang_sudah_terbayar,
          tanggal_bayar: pbRecord.tanggal_bayar,
          sisa_belum_terbayar: pbRecord.sisa_belum_terbayar,
          status_bayar: pbRecord.status_bayar,
          catatan: pbRecord.catatan,
          attachments: pbRecord.attachments,
          source_file: pbRecord.source_file
        }])
        .select()
        .single();

      if (pbErr) throw pbErr;

      if (allocs.length) {
        const rowsToInsert = allocs.map((a) => ({
          ...a,
          po_pembelian_id: insertedPb.id
        }));
        const { error: itemErr } = await state.supabase.from("po_pembelian_items").insert(rowsToInsert);
        if (itemErr) throw itemErr;
      }

      showToast("PO Pembelian tersimpan & sisa barang diperbarui.");
      await refreshAllData();
      openPoModal(poId);
    } catch (err) {
      console.error(err);
      showToast("Gagal simpan PO Pembelian: " + (err.message || err));
    }
  } else {
    state.pembelian.unshift(pbRecord);
    for (const a of allocs) {
      state.pembelianItems.push({
        id: uuid(),
        po_pembelian_id: pbRecord.id,
        ...a
      });
    }
    recalculateLocalPo(poId);
    saveLocalDb();
    renderAll();
    openPoModal(poId);
    showToast("PO Pembelian tersimpan (Mode Lokal).");
  }
}

async function handleDeletePembelian(pbId) {
  const pb = state.pembelian.find((p) => p.id === pbId);
  if (!pb) return;
  const poId = pb.po_penerbit_id;

  if (state.isConnected && state.supabase) {
    try {
      const { error } = await state.supabase.from("po_pembelian").delete().eq("id", pbId);
      if (error) throw error;
      showToast("PO Pembelian dihapus.");
      await refreshAllData();
      openPoModal(poId);
    } catch (err) {
      showToast("Gagal hapus: " + (err.message || err));
    }
  } else {
    state.pembelian = state.pembelian.filter((p) => p.id !== pbId);
    state.pembelianItems = state.pembelianItems.filter((pi) => pi.po_pembelian_id !== pbId);
    recalculateLocalPo(poId);
    saveLocalDb();
    renderAll();
    openPoModal(poId);
    showToast("PO Pembelian dihapus (Mode Lokal).");
  }
}

// ============================================================================
// BATCH CSV PARSER & SYNC (> 1 FILE)
// Mendukung format Tester PO - DESEMBER.csv (baris 0 = sub-header, baris 1+ = data)
// ============================================================================
function parseCsvText(csvText) {
  const parsed = Papa.parse(csvText, {
    header: false,
    skipEmptyLines: true
  });
  const matrix = parsed.data || [];
  if (matrix.length < 2) return [];

  // Deteksi apakah baris pertama adalah group header ("PR", "PENERBITAN PO", dst)
  const row0Joined = matrix[0].join(" ").toUpperCase();
  const hasGroupRow = row0Joined.includes("PENERBITAN PO") || row0Joined.includes("PEMBELIAN PO");
  const dataRows = hasGroupRow ? matrix.slice(1) : matrix;

  // Mapping posisi kolom sesuai struktur Tester PO - DESEMBER.csv:
  // 0: PROYEK, 1: NO. PR, 2: NO SPK, 3: KONTRAKTOR, 4: BAGIAN, 5: GIMMICK,
  // 6: TGL PR, 7: TGL TERIMA PR, 8: TGL DIBUTUHKAN, 9: KET,
  // 10: TGL PO, 11: NO PO, 12: ITEM, 13: QUANTITY, 14: SATUAN,
  // 15: HARGA SATUAN, 16: JUMLAH HARGA, 17: DISCOUNT, 18: PPN, 19: TOTAL,
  // 20: BEBAN, 21: KET,
  // 22: TGL KIRIM, 23: NO. SURAT JALAN, 24: NO. PEMBELIAN, 25: QTY,
  // 26: JUMLAH HARGA, 27: DISCOUNT, 28: PPN, 29: TOTAL, 30: SISA, 31: STATUS (Kirim),
  // 32: STATUS (Bayar), 33: YANG SUDAH TERBAYAR, 34: TANGGAL BAYAR, 35: SISA BELUM TERBAYAR,
  // 36: SUPPLIER, 37: KETERANGAN PO
  let lastSupplier = "";
  let lastKetPo = "";

  const records = [];
  for (const r of dataRows) {
    const proyek = cleanStr(r[0]);
    const noPo = cleanStr(r[11]);
    const itemName = cleanStr(r[12]);
    const supplierRaw = cleanStr(r[36]);
    const ketPoRaw = cleanStr(r[37]);

    if (supplierRaw) lastSupplier = supplierRaw;
    if (ketPoRaw) lastKetPo = ketPoRaw;

    if (!proyek && !noPo && !itemName) continue;

    records.push({
      proyek: proyek || "GENERAL",
      no_pr: cleanStr(r[1]),
      no_spk: cleanStr(r[2]),
      kontraktor: cleanStr(r[3]),
      bagian: cleanStr(r[4]),
      gimmick: cleanStr(r[5]),
      tgl_pr: cleanStr(r[6]),
      tgl_terima_pr: cleanStr(r[7]),
      tgl_dibutuhkan: cleanStr(r[8]),
      ket_pr: cleanStr(r[9]),
      tgl_po: cleanStr(r[10]),
      no_po: noPo || `NO-PO-${uuid().slice(0, 6).toUpperCase()}`,
      item_name: itemName || "ITEM TANPA NAMA",
      quantity: parseIdNumber(r[13]),
      satuan: cleanStr(r[14]) || "PCS",
      harga_satuan: parseIdNumber(r[15]),
      jumlah_harga: parseIdNumber(r[16]),
      discount: parseIdNumber(r[17]),
      ppn: parseIdNumber(r[18]),
      total: parseIdNumber(r[19]),
      beban: cleanStr(r[20]),
      ket_po: cleanStr(r[21]),
      tgl_kirim: cleanStr(r[22]),
      no_surat_jalan: cleanStr(r[23]),
      no_pembelian: cleanStr(r[24]),
      pb_qty: parseIdNumber(r[25]),
      pb_jumlah_harga: parseIdNumber(r[26]),
      pb_discount: parseIdNumber(r[27]),
      pb_ppn: parseIdNumber(r[28]),
      pb_total: parseIdNumber(r[29]),
      sisa_csv: r[30] !== undefined && cleanStr(r[30]) !== "" ? parseIdNumber(r[30]) : null,
      status_kirim_csv: cleanStr(r[31]),
      status_bayar_csv: cleanStr(r[32]),
      yang_sudah_terbayar: parseIdNumber(r[33]),
      tanggal_bayar: cleanStr(r[34]),
      sisa_belum_terbayar: parseIdNumber(r[35]),
      supplier: supplierRaw || lastSupplier || "SUPPLIER TIDAK DIKETAHUI",
      keterangan_po: ketPoRaw || lastKetPo
    });
  }

  return records;
}

async function syncSingleFileRecords(fileName, rows) {
  // Kelompokkan baris per no_po (karena 1 PO bisa punya > 1 baris item)
  const groupedByPo = new Map();
  for (const row of rows) {
    if (!groupedByPo.has(row.no_po)) {
      groupedByPo.set(row.no_po, []);
    }
    groupedByPo.get(row.no_po).push(row);
  }

  let poCount = 0;
  let pbCount = 0;

  for (const [noPo, poRows] of groupedByPo.entries()) {
    const first = poRows[0];
    const sumItemTotal = poRows.reduce((a, b) => a + Number(b.total || 0), 0);
    const sumBayar = poRows.reduce((a, b) => a + Number(b.yang_sudah_terbayar || 0), 0);
    const totalQty = poRows.reduce((a, b) => a + Number(b.quantity || 0), 0);
    const totalSisaCsv = poRows.reduce((a, b) => a + (b.sisa_csv !== null ? Number(b.sisa_csv) : Number(b.quantity || 0)), 0);

    let statusKirim = "OPEN";
    if (first.status_kirim_csv) {
      statusKirim = first.status_kirim_csv.toUpperCase();
    } else if (totalQty > 0 && totalSisaCsv <= 0) {
      statusKirim = "DONE";
    } else if (totalSisaCsv < totalQty) {
      statusKirim = "PARTIAL";
    }

    let statusBayar = "BELUM LUNAS";
    if (first.status_bayar_csv) {
      statusBayar = first.status_bayar_csv.toUpperCase();
    } else if (sumItemTotal > 0 && sumBayar >= sumItemTotal) {
      statusBayar = "LUNAS";
    } else if (sumBayar > 0) {
      statusBayar = "PARTIAL PAID";
    }

    if (state.isConnected && state.supabase) {
      // Upsert PO Penerbit berdasarkan no_po
      const { data: upsertedPo, error: poErr } = await state.supabase
        .from("po_penerbit")
        .upsert(
          [
            {
              proyek: first.proyek,
              no_pr: first.no_pr,
              no_spk: first.no_spk,
              kontraktor: first.kontraktor,
              bagian: first.bagian,
              gimmick: first.gimmick,
              tgl_pr: first.tgl_pr,
              tgl_terima_pr: first.tgl_terima_pr,
              tgl_dibutuhkan: first.tgl_dibutuhkan,
              ket_pr: first.ket_pr,
              tgl_po: first.tgl_po,
              no_po: noPo,
              beban: first.beban,
              ket_po: first.ket_po,
              supplier: first.supplier,
              keterangan_po: first.keterangan_po,
              total_po: sumItemTotal,
              status_kirim: statusKirim,
              status_bayar: statusBayar,
              source_file: fileName
            }
          ],
          { onConflict: "no_po" }
        )
        .select()
        .single();

      if (poErr) throw poErr;
      poCount++;

      // Ganti item PO Penerbit untuk sinkronisasi bersih
      await state.supabase.from("po_penerbit_items").delete().eq("po_penerbit_id", upsertedPo.id);

      const itemsPayload = poRows.map((r, idx) => {
        const sisaVal = r.sisa_csv !== null ? r.sisa_csv : r.quantity;
        return {
          po_penerbit_id: upsertedPo.id,
          line_no: idx + 1,
          item_name: r.item_name,
          quantity: r.quantity,
          satuan: r.satuan,
          harga_satuan: r.harga_satuan,
          jumlah_harga: r.jumlah_harga || r.quantity * r.harga_satuan,
          discount: r.discount,
          ppn: r.ppn,
          total: r.total || r.jumlah_harga || r.quantity * r.harga_satuan,
          sisa_qty: sisaVal,
          status_item: sisaVal <= 0 ? "DONE" : sisaVal < r.quantity ? "PARTIAL" : "OPEN"
        };
      });

      const { data: insertedItems, error: itemsErr } = await state.supabase
        .from("po_penerbit_items")
        .insert(itemsPayload)
        .select();

      if (itemsErr) throw itemsErr;

      // Jika baris CSV memiliki data PO Pembelian / SJ / Pembayaran, catat ke po_pembelian
      for (let i = 0; i < poRows.length; i++) {
        const r = poRows[i];
        const hasPbData = Boolean(
          r.no_pembelian || r.no_surat_jalan || r.tgl_kirim || r.pb_total > 0 || r.yang_sudah_terbayar > 0
        );
        if (hasPbData) {
          const pbTotal = r.pb_total || (r.pb_qty > 0 ? r.pb_qty * r.harga_satuan : 0);
          const sisaBayar = r.sisa_belum_terbayar || Math.max(pbTotal - r.yang_sudah_terbayar, 0);
          const { data: insPb, error: pbInsErr } = await state.supabase
            .from("po_pembelian")
            .insert([
              {
                po_penerbit_id: upsertedPo.id,
                no_pembelian: r.no_pembelian || `PB-${noPo}-${i + 1}`,
                tgl_kirim: r.tgl_kirim,
                no_surat_jalan: r.no_surat_jalan,
                total_pembelian: pbTotal,
                yang_sudah_terbayar: r.yang_sudah_terbayar,
                tanggal_bayar: r.tanggal_bayar,
                sisa_belum_terbayar: sisaBayar,
                status_bayar: r.status_bayar_csv || (r.yang_sudah_terbayar >= pbTotal && pbTotal > 0 ? "LUNAS" : "BELUM LUNAS"),
                source_file: fileName
              }
            ])
            .select()
            .single();

          if (pbInsErr) throw pbInsErr;
          pbCount++;

          const matchedItem = insertedItems && insertedItems[i];
          const qtySent = r.pb_qty > 0 ? r.pb_qty : Math.max(r.quantity - (r.sisa_csv ?? r.quantity), 0);
          if (matchedItem && qtySent > 0) {
            await state.supabase.from("po_pembelian_items").insert([
              {
                po_pembelian_id: insPb.id,
                po_penerbit_item_id: matchedItem.id,
                qty_kirim: qtySent,
                jumlah_harga: r.pb_jumlah_harga || qtySent * r.harga_satuan,
                discount: r.pb_discount,
                ppn: r.pb_ppn,
                total: pbTotal
              }
            ]);
          }
        }
      }
    } else {
      // Mode Lokal
      let existingPo = state.poList.find((p) => p.no_po === noPo);
      const poId = existingPo ? existingPo.id : uuid();

      const poObj = {
        id: poId,
        proyek: first.proyek,
        no_pr: first.no_pr,
        no_spk: first.no_spk,
        bagian: first.bagian,
        tgl_po: first.tgl_po,
        no_po: noPo,
        beban: first.beban,
        supplier: first.supplier,
        keterangan_po: first.keterangan_po,
        total_po: sumItemTotal,
        status_kirim: statusKirim,
        status_bayar: statusBayar,
        source_file: fileName,
        created_at: existingPo ? existingPo.created_at : new Date().toISOString()
      };

      if (existingPo) {
        Object.assign(existingPo, poObj);
      } else {
        state.poList.unshift(poObj);
      }
      poCount++;

      // Hapus item lama milik PO ini lalu masukkan ulang
      const oldItemIds = state.items.filter((it) => it.po_penerbit_id === poId).map((it) => it.id);
      state.items = state.items.filter((it) => it.po_penerbit_id !== poId);
      state.pembelianItems = state.pembelianItems.filter((pi) => !oldItemIds.includes(pi.po_penerbit_item_id));
      state.pembelian = state.pembelian.filter((pb) => pb.po_penerbit_id !== poId);

      const newItems = poRows.map((r, idx) => {
        const sisaVal = r.sisa_csv !== null ? r.sisa_csv : r.quantity;
        return {
          id: uuid(),
          po_penerbit_id: poId,
          line_no: idx + 1,
          item_name: r.item_name,
          quantity: r.quantity,
          satuan: r.satuan,
          harga_satuan: r.harga_satuan,
          jumlah_harga: r.jumlah_harga || r.quantity * r.harga_satuan,
          discount: r.discount,
          ppn: r.ppn,
          total: r.total || r.jumlah_harga || r.quantity * r.harga_satuan,
          sisa_qty: sisaVal,
          status_item: sisaVal <= 0 ? "DONE" : sisaVal < r.quantity ? "PARTIAL" : "OPEN"
        };
      });
      state.items.push(...newItems);

      for (let i = 0; i < poRows.length; i++) {
        const r = poRows[i];
        const hasPbData = Boolean(
          r.no_pembelian || r.no_surat_jalan || r.tgl_kirim || r.pb_total > 0 || r.yang_sudah_terbayar > 0
        );
        if (hasPbData) {
          const pbId = uuid();
          const pbTotal = r.pb_total || (r.pb_qty > 0 ? r.pb_qty * r.harga_satuan : 0);
          const sisaBayar = r.sisa_belum_terbayar || Math.max(pbTotal - r.yang_sudah_terbayar, 0);
          state.pembelian.push({
            id: pbId,
            po_penerbit_id: poId,
            no_pembelian: r.no_pembelian || `PB-${noPo}-${i + 1}`,
            tgl_kirim: r.tgl_kirim,
            no_surat_jalan: r.no_surat_jalan,
            no_invoice: "",
            total_pembelian: pbTotal,
            yang_sudah_terbayar: r.yang_sudah_terbayar,
            tanggal_bayar: r.tanggal_bayar,
            sisa_belum_terbayar: sisaBayar,
            status_bayar: r.status_bayar_csv || (r.yang_sudah_terbayar >= pbTotal && pbTotal > 0 ? "LUNAS" : "BELUM LUNAS"),
            source_file: fileName,
            created_at: new Date().toISOString()
          });
          pbCount++;

          const matchedItem = newItems[i];
          const qtySent = r.pb_qty > 0 ? r.pb_qty : Math.max(r.quantity - (r.sisa_csv ?? r.quantity), 0);
          if (matchedItem && qtySent > 0) {
            state.pembelianItems.push({
              id: uuid(),
              po_pembelian_id: pbId,
              po_penerbit_item_id: matchedItem.id,
              qty_kirim: qtySent,
              jumlah_harga: r.pb_jumlah_harga || qtySent * r.harga_satuan,
              discount: r.pb_discount,
              ppn: r.pb_ppn,
              total: pbTotal
            });
          }
        }
      }
    }
  }

  return {
    rowsProcessed: rows.length,
    poUpserted: poCount,
    pembelianUpserted: pbCount
  };
}

async function runBatchSync() {
  if (!state.batchFiles.length) return;
  el.btnRunBatchSync.disabled = true;
  el.batchProgressBox.classList.add("active");
  el.batchProgressBox.innerHTML = "";

  const logLine = (txt) => {
    const div = document.createElement("div");
    div.textContent = txt;
    el.batchProgressBox.appendChild(div);
    el.batchProgressBox.scrollTop = el.batchProgressBox.scrollHeight;
  };

  for (const file of state.batchFiles) {
    logLine(`Memproses ${file.name}...`);
    try {
      const text = await file.text();
      const rows = parseCsvText(text);
      const res = await syncSingleFileRecords(file.name, rows);

      const logEntry = {
        file_name: file.name,
        rows_processed: res.rowsProcessed,
        po_upserted: res.poUpserted,
        pembelian_upserted: res.pembelianUpserted,
        status: "SUCCESS",
        notes: `${res.poUpserted} PO, ${res.pembelianUpserted} PO Pembelian`,
        synced_at: new Date().toISOString()
      };

      if (state.isConnected && state.supabase) {
        await state.supabase.from("sync_batches").insert([logEntry]);
      } else {
        state.syncLogs.unshift({ id: uuid(), ...logEntry });
      }

      logLine(`✓ ${file.name}: ${res.rowsProcessed} baris → ${res.poUpserted} PO, ${res.pembelianUpserted} PO Pembelian.`);
    } catch (err) {
      console.error(err);
      logLine(`✗ ${file.name} gagal: ${err.message || err}`);
    }
  }

  if (!state.isConnected) {
    saveLocalDb();
  }
  await refreshAllData();
  el.btnRunBatchSync.disabled = false;
  showToast("Sinkronisasi batch CSV selesai.");
}

// Event Listeners
function bindEvents() {
  el.btnOpenConfig.addEventListener("click", () => {
    el.configModal.hidden = false;
  });

  el.btnOpenBatchSync.addEventListener("click", () => {
    state.batchFiles = [];
    el.csvFileInput.value = "";
    el.selectedFilesBox.innerHTML = "";
    el.batchProgressBox.innerHTML = "";
    el.batchProgressBox.classList.remove("active");
    el.btnRunBatchSync.disabled = true;
    el.batchModal.hidden = false;
  });

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-close-modal");
      const modal = document.getElementById(targetId);
      if (modal) modal.hidden = true;
    });
  });

  [el.poModal, el.batchModal, el.configModal].forEach((backdrop) => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) backdrop.hidden = true;
    });
  });

  // Filters
  el.searchInput.addEventListener("input", (e) => {
    state.filters.search = e.target.value;
    renderAll();
  });
  el.filterProyek.addEventListener("change", (e) => {
    state.filters.proyek = e.target.value;
    renderAll();
  });
  el.filterStatusKirim.addEventListener("change", (e) => {
    state.filters.statusKirim = e.target.value;
    renderAll();
  });
  el.filterStatusBayar.addEventListener("change", (e) => {
    state.filters.statusBayar = e.target.value;
    renderAll();
  });
  el.btnResetFilter.addEventListener("click", () => {
    state.filters = { search: "", bulan: "", proyek: "", statusKirim: "", statusBayar: "" };
    el.searchInput.value = "";
    if (el.filterBulan) el.filterBulan.value = "";
    el.filterProyek.value = "";
    el.filterStatusKirim.value = "";
    el.filterStatusBayar.value = "";
    renderAll();
  });

  // Table row click -> open PO detail modal
  el.poTableBody.addEventListener("click", (e) => {
    const btn = e.target.closest(".btn-open-detail");
    const row = e.target.closest("tr.po-row");
    const poId = (btn && btn.dataset.poId) || (row && row.dataset.poId);
    if (poId) openPoModal(poId);
  });

  // Delete PO Pembelian inside modal
  el.modalPembelianBody.addEventListener("click", (e) => {
    const delBtn = e.target.closest(".btn-del-pb");
    if (delBtn && delBtn.dataset.pbId) {
      handleDeletePembelian(delBtn.dataset.pbId);
    }
  });

  el.formPoPembelian.addEventListener("submit", handleCreatePoPembelian);

  // Batch CSV multi-file selection
  el.csvFileInput.addEventListener("change", (e) => {
    state.batchFiles = Array.from(e.target.files || []);
    if (!state.batchFiles.length) {
      el.selectedFilesBox.innerHTML = "";
      el.btnRunBatchSync.disabled = true;
      return;
    }
    el.selectedFilesBox.innerHTML = state.batchFiles
      .map((f) => `<div>• ${escapeHtml(f.name)} (${(f.size / 1024).toFixed(1)} KB)</div>`)
      .join("");
    el.btnRunBatchSync.disabled = false;
  });

  el.btnRunBatchSync.addEventListener("click", runBatchSync);

  // Config Supabase
  el.formConfig.addEventListener("submit", async (e) => {
    e.preventDefault();
    const url = el.cfgUrl.value.trim();
    const key = el.cfgKey.value.trim();
    localStorage.setItem(STORAGE_CFG_KEY, JSON.stringify({ url, key }));
    initSupabaseFromConfig();
    el.configModal.hidden = true;
    await refreshAllData();
    showToast("Konfigurasi Supabase disimpan.");
  });

  // Multi-menu tab switching
  document.querySelectorAll(".menu-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const menuKey = tab.getAttribute("data-menu");
      if (menuKey) setActiveMenu(menuKey);
    });
  });

  if (el.btnQuickBatchFromLog) {
    el.btnQuickBatchFromLog.addEventListener("click", () => {
      el.btnOpenBatchSync.click();
    });
  }

  // Row click delegation across all PO sub-tables
  [el.pbTableBody, el.payTableBody, el.itemSisaTableBody].forEach((tbody) => {
    if (!tbody) return;
    tbody.addEventListener("click", (e) => {
      const btn = e.target.closest(".btn-open-detail");
      const row = e.target.closest("tr.po-row");
      const poId = (btn && btn.dataset.poId) || (row && row.dataset.poId);
      if (poId) openPoModal(poId);
    });
  });

  if (el.filterBulan) {
    el.filterBulan.addEventListener("change", (e) => {
      state.filters.bulan = e.target.value;
      renderAll();
    });
  }

  if (el.poPhotoInput) {
    el.poPhotoInput.addEventListener("change", handlePoPhotoUpload);
  }

  if (el.poPhotoGallery) {
    el.poPhotoGallery.addEventListener("click", async (e) => {
      const po = state.poList.find((p) => p.id === state.selectedPoId);
      if (!po) return;
      const atts = normalizeAttachments(po.attachments);
      const viewBtn = e.target.closest("[data-po-photo-idx]");
      if (!viewBtn) return;
      const idx = Number(viewBtn.dataset.poPhotoIdx);
      const att = atts[idx];
      if (!att) return;

      if (e.target.closest(".btn-del-po-photo")) {
        const filteredAtts = atts.filter((_, i) => i !== idx);
        po.attachments = filteredAtts;
        if (state.isConnected && state.supabase) {
          await state.supabase.from("po_penerbit").update({ attachments: filteredAtts }).eq("id", po.id);
        } else {
          saveLocalDb();
        }
        renderPoPhotoGallery(po);
        renderAll();
        showToast("Foto PO dihapus.");
      } else {
        openPhotoPreview(att);
      }
    });
  }

  // Jump from Quarter card or Month/Quarter report table to PO list filtered by month
  document.addEventListener("click", (e) => {
    const qCard = e.target.closest("[data-jump-month]");
    const mRow = e.target.closest("[data-filter-month]");
    const monthCode = (qCard && qCard.dataset.jumpMonth) || (mRow && mRow.dataset.filterMonth);
    if (monthCode && el.filterBulan) {
      state.filters.bulan = monthCode;
      el.filterBulan.value = monthCode;
      setActiveMenu("overview");
      renderAll();
      showToast(`Menampilkan PO bulan ${MONTH_NAMES[monthCode] || monthCode}`);
    }
  });

  el.btnClearConfig.addEventListener("click", async () => {
    localStorage.setItem(STORAGE_CFG_KEY, JSON.stringify({ url: "", key: "" }));
    state.supabase = null;
    state.isConnected = false;
    el.cfgUrl.value = "";
    el.cfgKey.value = "";
    updateConnectionBadge();
    el.configModal.hidden = true;
    await refreshAllData();
    showToast("Beralih ke Mode Lokal.");
  });
}

// Boot
document.addEventListener("DOMContentLoaded", async () => {
  bindEvents();
  initSupabaseFromConfig();
  await refreshAllData();
});
