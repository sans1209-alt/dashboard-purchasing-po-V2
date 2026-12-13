const BULAN_LIST = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember"
];

// Ganti array PO_DATA ini dengan data PO aslimu
const PO_DATA = [
  {
    "id": 1,
    "no_po": "2026/05/MAS/BRSX/066",
    "tgl_po": "29 Mei 2026",
    "proyek": "BRX",
    "supplier": "TOKO TATIANA",
    "catatan": "UNTUK KONSUMEN YANG SUDAH BAST PROYEK LAKE HOME SERP",
    "item_ringkas": "TEMPAT SAMPAH 70L",
    "jumlah_item": 1,
    "qty_po": 7,
    "terkirim": 7,
    "sisa_kirim": 0,
    "total_po": 910000,
    "sj_invoice": "1x PB",
    "foto": "-",
    "status_kirim": "DONE",
    "status_bayar": "BELUM LUNAS",
    "jenis": "NORMAL"
  },
  {
    "id": 2,
    "no_po": "2026/05/MAS/BRB2/065",
    "tgl_po": "26 Mei 2026",
    "proyek": "ARP",
    "supplier": "PT. CONBLOC INTERNUSA",
    "catatan": "UNTUK PEDESTRIAN MAIN ROAD SISI KIRI AREA BLOK C",
    "item_ringkas": "VETA 6 ABU, VETA 6 MERAH, CLASSICO 6D HITAM (+17 item)",
    "jumlah_item": 20,
    "qty_po": 537.6,
    "terkirim": 537.49,
    "sisa_kirim": 0.11,
    "total_po": 45392657.3,
    "sj_invoice": "SJ: 307",
    "foto": "-",
    "status_kirim": "PARTIAL",
    "status_bayar": "BELUM LUNAS",
    "jenis": "REVISI",
    "catatan_jenis": "Revisi volume & item blok C"
  },
  {
    "id": 3,
    "no_po": "2026/05/MAS/BRSX/064",
    "tgl_po": "26 Mei 2026",
    "proyek": "BRX",
    "supplier": "ONLINE",
    "catatan": "KEPERLUAN OPERASIONAL VOUCHER BELANJA",
    "item_ringkas": "VOUCHER HYPERMART",
    "jumlah_item": 1,
    "qty_po": 30,
    "terkirim": 30,
    "sisa_kirim": 0,
    "total_po": 3000000,
    "sj_invoice": "1x PB",
    "foto": "-",
    "status_kirim": "DONE",
    "status_bayar": "BELUM LUNAS",
    "jenis": "TAMBAHAN",
    "catatan_jenis": "PO tambahan operasional"
  },
  {
    "id": 4,
    "no_po": "2026/04/MAS/BRB2/058",
    "tgl_po": "18 April 2026",
    "proyek": "ARP",
    "supplier": "CV. JAYA ABADI TEKNIK",
    "catatan": "PENAMBAHAN MATERIAL PIPA PVC CLUSTER BARAT",
    "item_ringkas": "PIPA PVC AW 4 INCH, KNEE PVC 4 INCH (+4 item)",
    "jumlah_item": 6,
    "qty_po": 120,
    "terkirim": 80,
    "sisa_kirim": 40,
    "total_po": 18750000,
    "sj_invoice": "SJ: 298",
    "foto": "-",
    "status_kirim": "PARTIAL",
    "status_bayar": "LUNAS",
    "jenis": "TAMBAHAN",
    "catatan_jenis": "Tambahan lapangan cluster barat"
  },
  {
    "id": 5,
    "no_po": "2026/04/MAS/BRSX/054",
    "tgl_po": "09 April 2026",
    "proyek": "BRX",
    "supplier": "PT. SUMBER BERKAT LOGAM",
    "catatan": "REVISI HARGA SATUAN & QTY BESI BETON SNI",
    "item_ringkas": "BESI BETON 10MM, BESI BETON 12MM",
    "jumlah_item": 2,
    "qty_po": 450,
    "terkirim": 450,
    "sisa_kirim": 0,
    "total_po": 34200000,
    "sj_invoice": "SJ: 241",
    "foto": "-",
    "status_kirim": "DONE",
    "status_bayar": "LUNAS",
    "jenis": "REVISI",
    "catatan_jenis": "Revisi harga & qty"
  }
];

// Ambil bulan (YYYY-MM) dan label bulan Indonesia langsung dari kolom TGL PO
function ekstrakBulanDariTglPO(tglPO) {
  if (!tglPO) return { key: "", label: "-", tampil: "-" };

  const raw = String(tglPO).trim();

  // Support format YYYY-MM-DD
  const iso = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) {
    const thn = iso[1];
    const blnIdx = parseInt(iso[2], 10) - 1;
    const tgl = parseInt(iso[3], 10);
    const namaBln = BULAN_LIST[blnIdx] || iso[2];
    return {
      key: `${thn}-${iso[2]}`,
      label: `${namaBln} ${thn}`,
      tampil: `${tgl} ${namaBln} ${thn}`
    };
  }

  // Support format "29 Mei 2026"
  const parts = raw.split(/\s+/);
  if (parts.length >= 3) {
    const tgl = parts[0];
    const blnText = parts[1].toLowerCase();
    const thn = parts[2];
    const idx = BULAN_LIST.findIndex((b) => b.toLowerCase() === blnText);
    if (idx !== -1) {
      const mm = String(idx + 1).padStart(2, "0");
      return {
        key: `${thn}-${mm}`,
        label: `${BULAN_LIST[idx]} ${thn}`,
        tampil: `${tgl} ${BULAN_LIST[idx]} ${thn}`
      };
    }
  }

  return { key: "", label: raw, tampil: raw };
}

function fmtNum(val) {
  return Number(val || 0).toLocaleString("id-ID", { maximumFractionDigits: 2 });
}

function fmtRp(val) {
  return "Rp " + Number(val || 0).toLocaleString("id-ID", { maximumFractionDigits: 2 });
}

function getJenis(row) {
  return (row.jenis || row.jenis_po || "NORMAL").toUpperCase();
}

function renderBadgeJenis(jenis) {
  if (jenis === "TAMBAHAN") {
    return `<span class="badge badge-tambahan">+ TAMBAHAN</span>`;
  }
  if (jenis === "REVISI") {
    return `<span class="badge badge-revisi">REVISI</span>`;
  }
  return `<span class="badge badge-normal">NORMAL</span>`;
}

function renderStatusKirim(status) {
  const s = (status || "").toUpperCase();
  if (s === "DONE") return `<span class="status-done">DONE</span>`;
  if (s === "PARTIAL") return `<span class="status-partial">PARTIAL</span>`;
  return `<span class="status-belum">${s || "-"}</span>`;
}

function renderStatusBayar(status) {
  const s = (status || "").toUpperCase();
  if (s === "LUNAS") return `<span class="status-done">LUNAS</span>`;
  return `<span class="status-belum">${s || "BELUM LUNAS"}</span>`;
}

function isiFilterOtomatis() {
  const selectBulan = document.getElementById("filterBulan");
  const selectProyek = document.getElementById("filterProyek");

  const mapBulan = new Map();
  const setProyek = new Set();

  PO_DATA.forEach((row) => {
    const info = ekstrakBulanDariTglPO(row.tgl_po);
    if (info.key) {
      mapBulan.set(info.key, info.label);
    }
    if (row.proyek) {
      setProyek.add(row.proyek);
    }
  });

  Array.from(mapBulan.entries())
    .sort((a, b) => b[0].localeCompare(a[0]))
    .forEach(([key, label]) => {
      const opt = document.createElement("option");
      opt.value = key;
      opt.textContent = label;
      selectBulan.appendChild(opt);
    });

  Array.from(setProyek)
    .sort()
    .forEach((p) => {
      const opt = document.createElement("option");
      opt.value = p;
      opt.textContent = p;
      selectProyek.appendChild(opt);
    });
}

function saringData() {
  const cari = document.getElementById("searchInput").value.trim().toLowerCase();
  const bulan = document.getElementById("filterBulan").value;
  const jenis = document.getElementById("filterJenis").value;
  const proyek = document.getElementById("filterProyek").value;
  const kirim = document.getElementById("filterKirim").value;
  const bayar = document.getElementById("filterBayar").value;

  return PO_DATA.filter((row) => {
    const infoBulan = ekstrakBulanDariTglPO(row.tgl_po);
    const rowJenis = getJenis(row);

    if (bulan !== "ALL" && infoBulan.key !== bulan) return false;
    if (jenis !== "ALL" && rowJenis !== jenis) return false;
    if (proyek !== "ALL" && row.proyek !== proyek) return false;
    if (kirim !== "ALL" && (row.status_kirim || "").toUpperCase() !== kirim) return false;
    if (bayar !== "ALL" && (row.status_bayar || "").toUpperCase() !== bayar) return false;

    if (cari) {
      const gabung = [
        row.no_po,
        row.supplier,
        row.catatan,
        row.item_ringkas,
        row.sj_invoice,
        row.catatan_jenis,
        rowJenis,
        infoBulan.tampil
      ].join(" ").toLowerCase();

      if (!gabung.includes(cari)) return false;
    }

    return true;
  });
}

function updateRingkasan(rows) {
  const jmlTambahan = rows.filter((r) => getJenis(r) === "TAMBAHAN").length;
  const jmlRevisi = rows.filter((r) => getJenis(r) === "REVISI").length;
  const totalSisa = rows.reduce((sum, r) => sum + Number(r.sisa_kirim || 0), 0);

  document.getElementById("sumTotal").textContent = `${rows.length} PO`;
  document.getElementById("sumTambahan").textContent = `${jmlTambahan} PO`;
  document.getElementById("sumRevisi").textContent = `${jmlRevisi} PO`;
  document.getElementById("sumSisa").textContent = fmtNum(totalSisa);
  document.getElementById("counterText").textContent = `${rows.length} dari ${PO_DATA.length} PO`;
}

function renderTabel() {
  const rows = saringData();
  const tbody = document.getElementById("tableBody");
  updateRingkasan(rows);

  if (rows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="14" class="empty-row">Data PO tidak ditemukan.</td></tr>`;
    return;
  }

  tbody.innerHTML = rows.map((row) => {
    const infoBulan = ekstrakBulanDariTglPO(row.tgl_po);
    const jenis = getJenis(row);
    const clsRow =
      jenis === "TAMBAHAN" ? "row-tambahan" :
      jenis === "REVISI" ? "row-revisi" :
      "row-normal";

    return `
      <tr class="${clsRow}">
        <td class="nowrap">
          <div class="supplier-name">${row.no_po}</div>
          <div style="margin-top:4px;">
            ${renderBadgeJenis(jenis)}
            ${row.catatan_jenis ? `<span class="sub-text" style="margin-left:4px;">${row.catatan_jenis}</span>` : ""}
          </div>
        </td>
        <td class="nowrap">${infoBulan.tampil}</td>
        <td class="nowrap"><span class="proyek-tag">${row.proyek}</span></td>
        <td>
          <div class="supplier-name">${row.supplier}</div>
          <div class="sub-text">${row.catatan || ""}</div>
        </td>
        <td>
          <div class="item-name">${row.item_ringkas}</div>
          <div class="sub-text">${row.jumlah_item || 1} item</div>
        </td>
        <td class="num">${fmtNum(row.qty_po)}</td>
        <td class="num">${fmtNum(row.terkirim)}</td>
        <td class="num">${fmtNum(row.sisa_kirim)}</td>
        <td class="num"><strong>${fmtRp(row.total_po)}</strong></td>
        <td class="nowrap">${row.sj_invoice || "-"}</td>
        <td class="center">${row.foto || "-"}</td>
        <td class="center">${renderStatusKirim(row.status_kirim)}</td>
        <td class="center">${renderStatusBayar(row.status_bayar)}</td>
        <td class="num">
          <button class="btn-detail" type="button" onclick="alert('PO: ${row.no_po}\nJenis: ${jenis}\nCatatan: ${row.catatan_jenis || "-"}')">
            Detail / Kirim
          </button>
        </td>
      </tr>
    `;
  }).join("");
}

document.addEventListener("DOMContentLoaded", () => {
  isiFilterOtomatis();
  renderTabel();

  ["searchInput", "filterBulan", "filterJenis", "filterProyek", "filterKirim", "filterBayar"].forEach((id) => {
    const el = document.getElementById(id);
    el.addEventListener("input", renderTabel);
    el.addEventListener("change", renderTabel);
  });

  document.getElementById("btnReset").addEventListener("click", () => {
    document.getElementById("searchInput").value = "";
    document.getElementById("filterBulan").value = "ALL";
    document.getElementById("filterJenis").value = "ALL";
    document.getElementById("filterProyek").value = "ALL";
    document.getElementById("filterKirim").value = "ALL";
    document.getElementById("filterBayar").value = "ALL";
    renderTabel();
  });
});
