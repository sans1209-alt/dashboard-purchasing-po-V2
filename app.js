window.addEventListener('error', (event) => {
  const banner = document.getElementById('statusBanner');
  const text = document.getElementById('statusBannerText');
  if (banner && text) {
    banner.className = 'rounded-xl border px-4 py-3 text-xs sm:text-sm flex items-center justify-between gap-3 bg-rose-50 border-rose-200 text-rose-800';
    text.textContent = 'Terjadi kendala skrip: ' + (event.message || 'Periksa konsol browser.');
    banner.classList.remove('hidden');
  }
});

function initProcurementDashboard() {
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
      items: [...INITIAL_PO_DATA],
      search: '',
      status: 'ALL',
      page: 1,
      pageSize: 5
    };

    const el = {
      kpiTotalValue: document.getElementById('kpiTotalValue'),
      kpiTotalCount: document.getElementById('kpiTotalCount'),
      kpiApprovedValue: document.getElementById('kpiApprovedValue'),
      kpiApprovedCount: document.getElementById('kpiApprovedCount'),
      kpiPendingValue: document.getElementById('kpiPendingValue'),
      kpiPendingCount: document.getElementById('kpiPendingCount'),
      kpiActiveCount: document.getElementById('kpiActiveCount'),
      kpiRejectedNote: document.getElementById('kpiRejectedNote'),
      statusFilterGroup: document.getElementById('statusFilterGroup'),
      searchInput: document.getElementById('searchInput'),
      poTableBody: document.getElementById('poTableBody'),
      paginationInfo: document.getElementById('paginationInfo'),
      paginationControls: document.getElementById('paginationControls'),
      csvUploadInput: document.getElementById('csvUploadInput'),
      exportCsvBtn: document.getElementById('exportCsvBtn'),
      openCreatePoBtn: document.getElementById('openCreatePoBtn'),
      closeModalBtn: document.getElementById('closeModalBtn'),
      cancelModalBtn: document.getElementById('cancelModalBtn'),
      createPoModal: document.getElementById('createPoModal'),
      createPoForm: document.getElementById('createPoForm'),
      statusBanner: document.getElementById('statusBanner'),
      statusBannerText: document.getElementById('statusBannerText'),
      closeBannerBtn: document.getElementById('closeBannerBtn')
    };

    function formatRupiah(amount) {
      return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0
      }).format(Number(amount) || 0);
    }

    function showBanner(message, type = 'info') {
      const styles = {
        info: 'bg-indigo-50 border-indigo-200 text-indigo-800',
        success: 'bg-emerald-50 border-emerald-200 text-emerald-800',
        error: 'bg-rose-50 border-rose-200 text-rose-800'
      };
      el.statusBanner.className = `rounded-xl border px-4 py-3 text-xs sm:text-sm flex items-center justify-between gap-3 ${styles[type] || styles.info}`;
      el.statusBannerText.textContent = message;
      el.statusBanner.classList.remove('hidden');
    }

    function getStatusBadgeHtml(status) {
      const map = {
        Approved: 'status-approved',
        Pending: 'status-pending',
        'In Progress': 'status-progress',
        Rejected: 'status-rejected'
      };
      const cls = map[status] || 'status-pending';
      return `<span class="status-badge ${cls}"><span class="status-badge__dot"></span>${escapeHtml(status)}</span>`;
    }

    function escapeHtml(value) {
      return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function getFilteredItems() {
      const query = state.search.trim().toLowerCase();
      return state.items.filter((row) => {
        const matchesStatus = state.status === 'ALL' || row.status === state.status;
        const matchesQuery =
          !query ||
          row.poNumber.toLowerCase().includes(query) ||
          row.vendor.toLowerCase().includes(query) ||
          row.item.toLowerCase().includes(query) ||
          row.department.toLowerCase().includes(query);
        return matchesStatus && matchesQuery;
      });
    }

    function renderKpis() {
      const totalAmount = state.items.reduce((acc, r) => acc + Number(r.amount || 0), 0);
      const approvedRows = state.items.filter((r) => r.status === 'Approved');
      const pendingRows = state.items.filter((r) => r.status === 'Pending');
      const progressRows = state.items.filter((r) => r.status === 'In Progress');
      const rejectedRows = state.items.filter((r) => r.status === 'Rejected');

      const approvedAmount = approvedRows.reduce((acc, r) => acc + Number(r.amount || 0), 0);
      const pendingAmount = pendingRows.reduce((acc, r) => acc + Number(r.amount || 0), 0);

      el.kpiTotalValue.textContent = formatRupiah(totalAmount);
      el.kpiTotalCount.textContent = `${state.items.length} Purchase Order tercatat`;

      el.kpiApprovedValue.textContent = formatRupiah(approvedAmount);
      el.kpiApprovedCount.textContent = `${approvedRows.length} PO disetujui`;

      el.kpiPendingValue.textContent = formatRupiah(pendingAmount);
      el.kpiPendingCount.textContent = `${pendingRows.length} PO berstatus Pending`;

      el.kpiActiveCount.textContent = `${progressRows.length} In Progress`;
      el.kpiRejectedNote.textContent = `${rejectedRows.length} PO ditolak`;
    }

    function renderTable() {
      const filtered = getFilteredItems();
      const totalPages = Math.max(1, Math.ceil(filtered.length / state.pageSize));
      if (state.page > totalPages) state.page = totalPages;

      const startIndex = (state.page - 1) * state.pageSize;
      const pageItems = filtered.slice(startIndex, startIndex + state.pageSize);

      if (pageItems.length === 0) {
        el.poTableBody.innerHTML = `
          <tr>
            <td colspan="7" class="px-5 py-10 text-center text-slate-500">
              Tidak ada data Purchase Order yang sesuai dengan filter saat ini.
            </td>
          </tr>
        `;
      } else {
        el.poTableBody.innerHTML = pageItems
          .map(
            (row) => `
          <tr class="hover:bg-slate-50/90 transition">
            <td class="px-5 py-3.5 font-mono text-xs font-semibold text-slate-900 whitespace-nowrap">
              ${escapeHtml(row.poNumber)}
            </td>
            <td class="px-5 py-3.5">
              <div class="font-medium text-slate-900">${escapeHtml(row.vendor)}</div>
              <div class="text-xs text-slate-500">${escapeHtml(row.item)}</div>
            </td>
            <td class="px-5 py-3.5 text-slate-600 whitespace-nowrap">
              ${escapeHtml(row.department)}
            </td>
            <td class="px-5 py-3.5 text-slate-600 tabular-nums whitespace-nowrap">
              ${escapeHtml(row.date)}
            </td>
            <td class="px-5 py-3.5 text-right font-semibold text-slate-900 tabular-nums whitespace-nowrap">
              ${formatRupiah(row.amount)}
            </td>
            <td class="px-5 py-3.5 whitespace-nowrap">
              ${getStatusBadgeHtml(row.status)}
            </td>
            <td class="px-5 py-3.5 text-right whitespace-nowrap">
              <button
                type="button"
                data-cycle-id="${row.id}"
                class="px-2.5 py-1 rounded-md text-xs font-medium border border-slate-200 text-slate-700 hover:bg-slate-100 transition"
                title="Ganti status PO"
              >
                Ubah Status
              </button>
            </td>
          </tr>
        `
          )
          .join('');
      }

      const showingFrom = filtered.length === 0 ? 0 : startIndex + 1;
      const showingTo = Math.min(filtered.length, startIndex + pageItems.length);
      el.paginationInfo.textContent = `Menampilkan ${showingFrom}–${showingTo} dari ${filtered.length} data`;

      renderPagination(totalPages);
    }

    function renderPagination(totalPages) {
      let buttons = `
        <button type="button" class="page-btn" data-page="${state.page - 1}" ${state.page <= 1 ? 'disabled' : ''}>
          Prev
        </button>
      `;

      for (let p = 1; p <= totalPages; p += 1) {
        buttons += `
          <button type="button" class="page-btn ${p === state.page ? 'is-current' : ''}" data-page="${p}">
            ${p}
          </button>
        `;
      }

      buttons += `
        <button type="button" class="page-btn" data-page="${state.page + 1}" ${state.page >= totalPages ? 'disabled' : ''}>
          Next
        </button>
      `;

      el.paginationControls.innerHTML = buttons;
    }

    function cycleStatus(id) {
      const order = ['Pending', 'In Progress', 'Approved', 'Rejected'];
      state.items = state.items.map((item) => {
        if (item.id !== id) return item;
        const nextIdx = (order.indexOf(item.status) + 1) % order.length;
        return { ...item, status: order[nextIdx] };
      });
      renderAll();
      showBanner('Status Purchase Order berhasil diperbarui.', 'info');
    }

    function parseCsvLine(line) {
      const result = [];
      let current = '';
      let inQuotes = false;
      for (let i = 0; i < line.length; i += 1) {
        const ch = line[i];
        if (ch === '"') {
          inQuotes = !inQuotes;
        } else if (ch === ',' && !inQuotes) {
          result.push(current.trim());
          current = '';
        } else {
          current += ch;
        }
      }
      result.push(current.trim());
      return result;
    }

    function handleCsvUpload(event) {
      const file = event.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const text = String(e.target?.result || '');
          const lines = text
            .split(/
    ?
    /)
            .map((l) => l.trim())
            .filter(Boolean);

          if (lines.length < 2) {
            showBanner('File CSV kosong atau tidak memiliki baris data.', 'error');
            return;
          }

          // Expected columns: poNumber,vendor,item,department,date,amount,status
          const imported = lines.slice(1).map((line, idx) => {
            const cols = parseCsvLine(line);
            const cleanAmount = Number(String(cols[5] || '0').replace(/[^0-9.-]+/g, '')) || 0;
            return {
              id: Date.now() + idx,
              poNumber: cols[0] || `PO-SYNC-${idx + 1}`,
              vendor: cols[1] || 'Vendor CSV',
              item: cols[2] || 'Item Sinkronisasi',
              department: cols[3] || 'General',
              date: cols[4] || '2026-12-13',
              amount: cleanAmount,
              status: cols[6] || 'Pending'
            };
          });

          state.items = [...imported, ...state.items];
          state.page = 1;
          renderAll();
          showBanner(`Berhasil sinkronisasi ${imported.length} baris dari ${file.name}.`, 'success');
        } catch (err) {
          showBanner('Gagal memproses file CSV. Periksa format kolomnya.', 'error');
        } finally {
          event.target.value = '';
        }
      };
      reader.readAsText(file);
    }

    function exportCsv() {
      const headers = ['poNumber', 'vendor', 'item', 'department', 'date', 'amount', 'status'];
      const rows = getFilteredItems().map((r) =>
        headers.map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(',')
      );
      const csvContent = [headers.join(','), ...rows].join('
    ');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'procurement-finance-po.csv';
      link.click();
      URL.revokeObjectURL(url);
      showBanner('Data PO berhasil di-export ke CSV.', 'success');
    }

    function toggleModal(show) {
      if (show) {
        el.createPoModal.classList.remove('hidden');
        el.createPoModal.classList.add('flex');
      } else {
        el.createPoModal.classList.add('hidden');
        el.createPoModal.classList.remove('flex');
        el.createPoForm.reset();
      }
    }

    function renderAll() {
      renderKpis();
      renderTable();
    }

    // Event Listeners
    el.statusFilterGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-status]');
      if (!btn) return;
      state.status = btn.dataset.status;
      state.page = 1;
      el.statusFilterGroup.querySelectorAll('.filter-pill').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      renderTable();
    });

    el.searchInput.addEventListener('input', (e) => {
      state.search = e.target.value;
      state.page = 1;
      renderTable();
    });

    el.paginationControls.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-page]');
      if (!btn || btn.disabled) return;
      state.page = Number(btn.dataset.page);
      renderTable();
    });

    el.poTableBody.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-cycle-id]');
      if (!btn) return;
      cycleStatus(Number(btn.dataset.cycleId));
    });

    el.csvUploadInput.addEventListener('change', handleCsvUpload);
    el.exportCsvBtn.addEventListener('click', exportCsv);

    el.openCreatePoBtn.addEventListener('click', () => toggleModal(true));
    el.closeModalBtn.addEventListener('click', () => toggleModal(false));
    el.cancelModalBtn.addEventListener('click', () => toggleModal(false));
    el.createPoModal.addEventListener('click', (e) => {
      if (e.target === el.createPoModal) toggleModal(false);
    });

    el.createPoForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(el.createPoForm);
      const newPo = {
        id: Date.now(),
        poNumber: String(formData.get('poNumber')).trim(),
        vendor: String(formData.get('vendor')).trim(),
        item: String(formData.get('item')).trim(),
        department: String(formData.get('department')).trim(),
        date: String(formData.get('date')).trim(),
        amount: Number(formData.get('amount')) || 0,
        status: String(formData.get('status'))
      };

      state.items = [newPo, ...state.items];
      state.page = 1;
      toggleModal(false);
      renderAll();
      showBanner(`PO ${newPo.poNumber} berhasil ditambahkan.`, 'success');
    });

    el.closeBannerBtn.addEventListener('click', () => {
      el.statusBanner.classList.add('hidden');
    });

    renderAll();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initProcurementDashboard, { once: true });
} else {
  initProcurementDashboard();
}
