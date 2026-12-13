(() => {
  const INITIAL_PO_DATA = [
    { id: 1, poNumber: 'PO-2026-0101', vendor: 'PT Mitra Jaya Logistik', item: 'Pengiriman Gudang Cabang Barat', department: 'Operations', date: '2026-12-01', amount: 48500000, status: 'Approved' },
    { id: 2, poNumber: 'PO-2026-0102', vendor: 'CV Sinar Teknologi', item: 'Perangkat Jaringan & Switch', department: 'IT & Infra', date: '2026-12-02', amount: 31200000, status: 'Pending' },
    { id: 3, poNumber: 'PO-2026-0103', vendor: 'PT Prima Sakti Packaging', item: 'Kartu Box & Kemasan Utama', department: 'Supply Chain', date: '2026-12-03', amount: 64000000, status: 'Approved' },
    { id: 4, poNumber: 'PO-2026-0104', vendor: 'PT Karya Mandiri Office', item: 'Kursi Ergonomis & ATK Bulanan', department: 'General Affairs', date: '2026-12-04', amount: 18750000, status: 'In Progress' },
    { id: 5, poNumber: 'PO-2026-0105', vendor: 'PT Graha Media Kreatif', item: 'Produksi Materi Kampanye Q4', department: 'Marketing', date: '2026-12-05', amount: 27400000, status: 'Rejected' },
    { id: 6, poNumber: 'PO-2026-0106', vendor: 'PT Solusi Finansial Nusantara', item: 'Audit & Rekonsiliasi Pajak', department: 'Finance', date: '2026-12-06', amount: 55000000, status: 'Approved' },
    { id: 7, poNumber: 'PO-2026-0107', vendor: 'CV Berkah Sejahtera', item: 'Suku Cadang Kendaraan Operasional', department: 'Operations', date: '2026-12-08', amount: 14900000, status: 'Pending' },
    { id: 8, poNumber: 'PO-2026-0108', vendor: 'PT Cloudindo Prima', item: 'Kapasitas Storage & Monitoring', department: 'IT & Infra', date: '2026-12-10', amount: 39600000, status: 'In Progress' }
  ];

  const state = {
    items: INITIAL_PO_DATA.slice(),
    search: '',
    status: 'ALL',
    page: 1,
    pageSize: 5
  };

  function byId(id) {
    return document.getElementById(id);
  }

  function formatRupiah(amount) {
    const num = Number(amount) || 0;
    return 'Rp ' + Math.round(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function escapeHtml(value) {
    return String(value === undefined || value === null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showBanner(message, type) {
    const banner = byId('statusBanner');
    const text = byId('statusBannerText');
    if (!banner || !text) return;
    const palette = {
      info: 'bg-indigo-50 border-indigo-200 text-indigo-800',
      success: 'bg-emerald-50 border-emerald-200 text-emerald-800',
      error: 'bg-rose-50 border-rose-200 text-rose-800'
    };
    banner.className = 'rounded-xl border px-4 py-3 text-xs sm:text-sm flex items-center justify-between gap-3 ' + (palette[type] || palette.info);
    text.textContent = message;
    banner.classList.remove('hidden');
  }

  function getStatusBadgeHtml(status) {
    const map = {
      'Approved': 'status-approved',
      'Pending': 'status-pending',
      'In Progress': 'status-progress',
      'Rejected': 'status-rejected'
    };
    const cls = map[status] || 'status-pending';
    return '<span class="status-badge ' + cls + '"><span class="status-badge__dot"></span>' + escapeHtml(status) + '</span>';
  }

  function getFilteredItems() {
    const q = state.search.trim().toLowerCase();
    return state.items.filter(function (row) {
      const okStatus = state.status === 'ALL' || row.status === state.status;
      const okSearch =
        !q ||
        String(row.poNumber).toLowerCase().indexOf(q) !== -1 ||
        String(row.vendor).toLowerCase().indexOf(q) !== -1 ||
        String(row.item).toLowerCase().indexOf(q) !== -1 ||
        String(row.department).toLowerCase().indexOf(q) !== -1;
      return okStatus && okSearch;
    });
  }

  function renderKpis() {
    let totalAmount = 0;
    let approvedAmount = 0;
    let pendingAmount = 0;
    let approvedCount = 0;
    let pendingCount = 0;
    let progressCount = 0;
    let rejectedCount = 0;

    for (let i = 0; i < state.items.length; i += 1) {
      const r = state.items[i];
      const amt = Number(r.amount) || 0;
      totalAmount += amt;
      if (r.status === 'Approved') {
        approvedAmount += amt;
        approvedCount += 1;
      } else if (r.status === 'Pending') {
        pendingAmount += amt;
        pendingCount += 1;
      } else if (r.status === 'In Progress') {
        progressCount += 1;
      } else if (r.status === 'Rejected') {
        rejectedCount += 1;
      }
    }

    if (byId('kpiTotalValue')) byId('kpiTotalValue').textContent = formatRupiah(totalAmount);
    if (byId('kpiTotalCount')) byId('kpiTotalCount').textContent = state.items.length + ' Purchase Order tercatat';
    if (byId('kpiApprovedValue')) byId('kpiApprovedValue').textContent = formatRupiah(approvedAmount);
    if (byId('kpiApprovedCount')) byId('kpiApprovedCount').textContent = approvedCount + ' PO disetujui';
    if (byId('kpiPendingValue')) byId('kpiPendingValue').textContent = formatRupiah(pendingAmount);
    if (byId('kpiPendingCount')) byId('kpiPendingCount').textContent = pendingCount + ' PO berstatus Pending';
    if (byId('kpiActiveCount')) byId('kpiActiveCount').textContent = progressCount + ' In Progress';
    if (byId('kpiRejectedNote')) byId('kpiRejectedNote').textContent = rejectedCount + ' PO ditolak';
  }

  function renderPagination(totalPages) {
    const controls = byId('paginationControls');
    if (!controls) return;

    let html = '<button type="button" class="page-btn" data-page="' + (state.page - 1) + '"' + (state.page <= 1 ? ' disabled' : '') + '>Prev</button>';
    for (let p = 1; p <= totalPages; p += 1) {
      html += '<button type="button" class="page-btn' + (p === state.page ? ' is-current' : '') + '" data-page="' + p + '">' + p + '</button>';
    }
    html += '<button type="button" class="page-btn" data-page="' + (state.page + 1) + '"' + (state.page >= totalPages ? ' disabled' : '') + '>Next</button>';
    controls.innerHTML = html;
  }

  function renderTable() {
    const tbody = byId('poTableBody');
    const info = byId('paginationInfo');
    if (!tbody) return;

    const filtered = getFilteredItems();
    const totalPages = Math.max(1, Math.ceil(filtered.length / state.pageSize));
    if (state.page > totalPages) state.page = totalPages;

    const start = (state.page - 1) * state.pageSize;
    const rows = filtered.slice(start, start + state.pageSize);

    if (rows.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="px-5 py-10 text-center text-slate-500">Tidak ada data Purchase Order yang sesuai dengan filter saat ini.</td></tr>';
    } else {
      tbody.innerHTML = rows.map(function (row) {
        return (
          '<tr class="hover:bg-slate-50/90 transition">' +
            '<td class="px-5 py-3.5 font-mono text-xs font-semibold text-slate-900 whitespace-nowrap">' + escapeHtml(row.poNumber) + '</td>' +
            '<td class="px-5 py-3.5">' +
              '<div class="font-medium text-slate-900">' + escapeHtml(row.vendor) + '</div>' +
              '<div class="text-xs text-slate-500">' + escapeHtml(row.item) + '</div>' +
            '</td>' +
            '<td class="px-5 py-3.5 text-slate-600 whitespace-nowrap">' + escapeHtml(row.department) + '</td>' +
            '<td class="px-5 py-3.5 text-slate-600 tabular-nums whitespace-nowrap">' + escapeHtml(row.date) + '</td>' +
            '<td class="px-5 py-3.5 text-right font-semibold text-slate-900 tabular-nums whitespace-nowrap">' + formatRupiah(row.amount) + '</td>' +
            '<td class="px-5 py-3.5 whitespace-nowrap">' + getStatusBadgeHtml(row.status) + '</td>' +
            '<td class="px-5 py-3.5 text-right whitespace-nowrap">' +
              '<button type="button" data-cycle-id="' + row.id + '" class="px-2.5 py-1 rounded-md text-xs font-medium border border-slate-200 text-slate-700 hover:bg-slate-100 transition">Ubah Status</button>' +
            '</td>' +
          '</tr>'
        );
      }).join('');
    }

    if (info) {
      const from = filtered.length === 0 ? 0 : start + 1;
      const to = Math.min(filtered.length, start + rows.length);
      info.textContent = 'Menampilkan ' + from + '–' + to + ' dari ' + filtered.length + ' data';
    }

    renderPagination(totalPages);
  }

  function renderAll() {
    renderKpis();
    renderTable();
  }

  function cycleStatus(id) {
    const order = ['Pending', 'In Progress', 'Approved', 'Rejected'];
    state.items = state.items.map(function (item) {
      if (item.id !== id) return item;
      const next = order[(order.indexOf(item.status) + 1) % order.length];
      return Object.assign({}, item, { status: next });
    });
    renderAll();
    showBanner('Status Purchase Order berhasil diperbarui.', 'info');
  }

  function parseCsvLine(line) {
    const out = [];
    let cur = '';
    let quoted = false;
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      if (ch === '"') {
        quoted = !quoted;
      } else if (ch === ',' && !quoted) {
        out.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  }

  function handleCsvUpload(event) {
    const input = event.target;
    const file = input && input.files && input.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
      try {
        const raw = String((e.target && e.target.result) || '');
        const lines = raw.split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
        if (lines.length < 2) {
          showBanner('File CSV kosong atau tidak memiliki baris data.', 'error');
          return;
        }
        const imported = lines.slice(1).map(function (line, idx) {
          const c = parseCsvLine(line);
          const cleanAmt = Number(String(c[5] || '0').replace(/[^0-9.-]+/g, '')) || 0;
          return {
            id: Date.now() + idx,
            poNumber: c[0] || ('PO-SYNC-' + (idx + 1)),
            vendor: c[1] || 'Vendor CSV',
            item: c[2] || 'Item Sinkronisasi',
            department: c[3] || 'General',
            date: c[4] || '2026-12-13',
            amount: cleanAmt,
            status: c[6] || 'Pending'
          };
        });
        state.items = imported.concat(state.items);
        state.page = 1;
        renderAll();
        showBanner('Berhasil sinkronisasi ' + imported.length + ' baris dari ' + file.name + '.', 'success');
      } catch (err) {
        showBanner('Gagal memproses file CSV.', 'error');
      } finally {
        input.value = '';
      }
    };
    reader.readAsText(file);
  }

  function exportCsv() {
    const headers = ['poNumber', 'vendor', 'item', 'department', 'date', 'amount', 'status'];
    const rows = getFilteredItems().map(function (r) {
      return headers.map(function (h) {
        return '"' + String(r[h] === undefined || r[h] === null ? '' : r[h]).replace(/"/g, '""') + '"';
      }).join(',');
    });
    const csv = [headers.join(',')].concat(rows).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'procurement-finance-po.csv';
    a.click();
    URL.revokeObjectURL(url);
    showBanner('Data PO berhasil di-export ke CSV.', 'success');
  }

  function toggleModal(show) {
    const modal = byId('createPoModal');
    const form = byId('createPoForm');
    if (!modal) return;
    if (show) {
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    } else {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
      if (form) form.reset();
    }
  }

  function bindEvents() {
    const filterGroup = byId('statusFilterGroup');
    if (filterGroup) {
      filterGroup.addEventListener('click', function (e) {
        const btn = e.target.closest('button[data-status]');
        if (!btn) return;
        state.status = btn.getAttribute('data-status') || 'ALL';
        state.page = 1;
        filterGroup.querySelectorAll('.filter-pill').forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        renderTable();
      });
    }

    const searchInput = byId('searchInput');
    if (searchInput) {
      searchInput.addEventListener('input', function (e) {
        state.search = e.target.value || '';
        state.page = 1;
        renderTable();
      });
    }

    const paginationControls = byId('paginationControls');
    if (paginationControls) {
      paginationControls.addEventListener('click', function (e) {
        const btn = e.target.closest('button[data-page]');
        if (!btn || btn.disabled) return;
        state.page = Number(btn.getAttribute('data-page')) || 1;
        renderTable();
      });
    }

    const tbody = byId('poTableBody');
    if (tbody) {
      tbody.addEventListener('click', function (e) {
        const btn = e.target.closest('button[data-cycle-id]');
        if (!btn) return;
        cycleStatus(Number(btn.getAttribute('data-cycle-id')));
      });
    }

    const csvInput = byId('csvUploadInput');
    if (csvInput) csvInput.addEventListener('change', handleCsvUpload);

    const exportBtn = byId('exportCsvBtn');
    if (exportBtn) exportBtn.addEventListener('click', exportCsv);

    const openBtn = byId('openCreatePoBtn');
    if (openBtn) openBtn.addEventListener('click', function () { toggleModal(true); });

    const closeBtn = byId('closeModalBtn');
    if (closeBtn) closeBtn.addEventListener('click', function () { toggleModal(false); });

    const cancelBtn = byId('cancelModalBtn');
    if (cancelBtn) cancelBtn.addEventListener('click', function () { toggleModal(false); });

    const modal = byId('createPoModal');
    if (modal) {
      modal.addEventListener('click', function (e) {
        if (e.target === modal) toggleModal(false);
      });
    }

    const form = byId('createPoForm');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        const fd = new FormData(form);
        const item = {
          id: Date.now(),
          poNumber: String(fd.get('poNumber') || '').trim(),
          vendor: String(fd.get('vendor') || '').trim(),
          item: String(fd.get('item') || '').trim(),
          department: String(fd.get('department') || '').trim(),
          date: String(fd.get('date') || '').trim(),
          amount: Number(fd.get('amount')) || 0,
          status: String(fd.get('status') || 'Pending')
        };
        state.items = [item].concat(state.items);
        state.page = 1;
        toggleModal(false);
        renderAll();
        showBanner('PO ' + item.poNumber + ' berhasil ditambahkan.', 'success');
      });
    }

    const closeBanner = byId('closeBannerBtn');
    if (closeBanner) {
      closeBanner.addEventListener('click', function () {
        const b = byId('statusBanner');
        if (b) b.classList.add('hidden');
      });
    }
  }

  function start() {
    bindEvents();
    renderAll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
