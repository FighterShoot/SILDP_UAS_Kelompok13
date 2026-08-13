// State Management - Dimulai Kosong Total
let requests = []; 
let pendingVerifications = [];
let ticketCounter = 1;

// Navigation Switcher
function switchPage(pageId) {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('data-page') === pageId) {
            item.classList.add('active');
        }
    });

    document.querySelectorAll('.page-view').forEach(view => {
        view.classList.remove('active');
    });

    const targetPage = document.getElementById(`page-${pageId}`);
    if (targetPage) {
        targetPage.classList.add('active');
    }

    renderAllViews();
}

// Event Listeners Navigasi Sidebar
document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        const pageId = item.getAttribute('data-page');
        switchPage(pageId);
    });
});

// Render Semua Halaman
function renderAllViews() {
    updateCounters();
    renderDashboardTable();
    renderVerifikasiTable();
    renderPemenuhanView();
    renderPublikasiView();
    renderLaporanTable();
}

// 1. Update Jumlah Statistik
function updateCounters() {
    const total = requests.length + pendingVerifications.length;
    const waitingVerif = pendingVerifications.length;
    const dalamPemenuhan = requests.filter(r => r.status === "Dalam Pemenuhan").length;
    const siapPublikasi = requests.filter(r => r.status === "Siap Diverifikasi").length;
    const dipublikasikan = requests.filter(r => r.status === "Dipublikasikan").length;

    // Total dalam pemenuhan mencakup yang siap dipublikasikan
    const totalPemenuhan = dalamPemenuhan + siapPublikasi;

    // Dashboard
    document.getElementById('dash-stat-total').textContent = total;
    document.getElementById('dash-stat-verifikasi').textContent = waitingVerif;
    document.getElementById('dash-stat-pemenuhan').textContent = totalPemenuhan;
    document.getElementById('dash-stat-publikasi').textContent = dipublikasikan;

    // Laporan
    document.getElementById('lap-stat-total').textContent = total;
    document.getElementById('lap-stat-verifikasi').textContent = waitingVerif;
    document.getElementById('lap-stat-pemenuhan').textContent = totalPemenuhan;
    document.getElementById('lap-stat-publikasi').textContent = dipublikasikan;
}

// 2. Render Tabel Dashboard
function renderDashboardTable() {
    const tbody = document.getElementById('dash-table-body');
    tbody.innerHTML = '';

    const allData = [...pendingVerifications.map(p => ({...p, status: "Menunggu Verifikasi"})), ...requests];

    if (allData.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="empty-state">Belum ada data permohonan. Klik menu "Permohonan Data" untuk membuat baru.</td></tr>`;
        return;
    }

    allData.forEach(req => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${req.kode}</td>
            <td>${req.pemohon}</td>
            <td>${req.dataset}</td>
            <td class="text-bold">${req.status}</td>
        `;
        tbody.appendChild(tr);
    });
}

// 3. Form Permohonan Data (Submit)
document.getElementById('form-permohonan').addEventListener('submit', function(e) {
    e.preventDefault();
    const nama = document.getElementById('namaPemohon').value;
    const dataset = document.getElementById('datasetDiminta').value;
    const tujuan = document.getElementById('tujuanPermohonan').value;

    const kode = `REQ-2026-${String(ticketCounter).padStart(3, '0')}`;
    ticketCounter++;

    pendingVerifications.push({
        kode: kode,
        pemohon: nama,
        dataset: dataset,
        tujuan: tujuan
    });

    this.reset();
    alert(`Permohonan (${kode}) berhasil diajukan! Selanjutnya, silakan cek menu "Verifikasi".`);
    switchPage('verifikasi');
});

// 4. Render Tabel Verifikasi
function renderVerifikasiTable() {
    const tbody = document.getElementById('verifikasi-table-body');
    tbody.innerHTML = '';

    if (pendingVerifications.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="empty-state">Tidak ada permohonan yang perlu diverifikasi saat ini.</td></tr>`;
        return;
    }

    pendingVerifications.forEach((ver, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${ver.kode}</td>
            <td>${ver.pemohon}</td>
            <td>${ver.dataset}</td>
            <td>
                <button class="btn btn-primary btn-sm" onclick="terimaVerifikasi(${index})">Terima</button>
                <button class="btn btn-outline-danger btn-sm" onclick="tolakVerifikasi(${index})">Tolak</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function terimaVerifikasi(index) {
    const item = pendingVerifications.splice(index, 1)[0];
    requests.push({
        kode: item.kode,
        pemohon: item.pemohon,
        dataset: item.dataset,
        tujuan: item.tujuan,
        status: "Dalam Pemenuhan",
        deskripsi: "",
        variabel: "",
        tahun: "2026",
        metadata: ""
    });
    alert(`Permohonan ${item.kode} diterima. Silakan lanjutkan pengisian data di menu "Pemenuhan Dataset".`);
    switchPage('pemenuhan');
}

function tolakVerifikasi(index) {
    const item = pendingVerifications.splice(index, 1)[0];
    alert(`Permohonan ${item.kode} ditolak.`);
    renderAllViews();
}

// 5. Render Halaman Pemenuhan Dataset
function renderPemenuhanView() {
    const container = document.getElementById('pemenuhan-container');
    const availableReqs = requests.filter(r => r.status === "Dalam Pemenuhan");

    if (availableReqs.length === 0) {
        container.innerHTML = `<div class="empty-state">Tidak ada permohonan yang membutuhkan pemenuhan dataset saat ini.</div>`;
        return;
    }

    let selectOptions = availableReqs.map(r => `<option value="${r.kode}">${r.kode} — ${r.dataset} (${r.pemohon})</option>`).join('');

    container.innerHTML = `
        <div class="form-group">
            <label>Pilih Tiket Permohonan</label>
            <select id="select-pemenuhan-ticket">
                ${selectOptions}
            </select>
        </div>
        <form id="form-pemenuhan-active">
            <div class="form-group">
                <label for="deskripsiDataset">Deskripsi Dataset</label>
                <textarea id="deskripsiDataset" rows="3" placeholder="Deskripsi singkat dataset" required></textarea>
            </div>
            <div class="form-group">
                <label for="variabelDataset">Variabel</label>
                <input type="text" id="variabelDataset" placeholder="wilayah, jumlah, tahun" required>
            </div>
            <div class="form-group">
                <label for="tahunDataset">Tahun Data</label>
                <input type="text" id="tahunDataset" value="2026" required>
            </div>
            <div class="form-group">
                <label for="metadataDataset">Metadata</label>
                <input type="text" id="metadataDataset" placeholder="Metadata dataset" required>
            </div>
            <div class="button-group">
                <button type="submit" class="btn btn-primary">Kirim ke Admin</button>
            </div>
        </form>
    `;

    document.getElementById('form-pemenuhan-active').addEventListener('submit', function(e) {
        e.preventDefault();
        const selectedCode = document.getElementById('select-pemenuhan-ticket').value;
        const req = requests.find(r => r.kode === selectedCode);

        if (req) {
            req.deskripsi = document.getElementById('deskripsiDataset').value;
            req.variabel = document.getElementById('variabelDataset').value;
            req.tahun = document.getElementById('tahunDataset').value;
            req.metadata = document.getElementById('metadataDataset').value;
            req.status = "Siap Diverifikasi";

            alert(`Dataset ${req.kode} telah diisi dan dikirim ke Admin untuk dipublikasikan.`);
            switchPage('publikasi');
        }
    });
}

// 6. Render Halaman Publikasi
function renderPublikasiView() {
    const container = document.getElementById('publikasi-container');
    const readyReqs = requests.filter(r => r.status === "Siap Diverifikasi");

    if (readyReqs.length === 0) {
        container.innerHTML = `<div class="empty-state">Belum ada dataset yang siap dipublikasikan.</div>`;
        return;
    }

    const currentReq = readyReqs[0];

    container.innerHTML = `
        <p class="card-subtitle-bold">${currentReq.kode} &mdash; ${currentReq.dataset}</p>
        <p class="card-description">Admin memeriksa dataset dan metadata sebelum publikasi.</p>

        <div class="button-group" style="margin-bottom: 24px;">
            <button class="btn btn-primary" onclick="publishDataset('${currentReq.kode}')">Publikasikan</button>
            <button class="btn btn-outline-danger" onclick="rejectDataset('${currentReq.kode}')">Kembalikan</button>
        </div>

        <div class="sub-card">
            <p class="status-label-green">Status: Siap Diverifikasi</p>
            <div class="details-list">
                <p><strong>Deskripsi:</strong> <span>${currentReq.deskripsi}</span></p>
                <p><strong>Variabel:</strong> <span>${currentReq.variabel}</span></p>
                <p><strong>Tahun:</strong> <span>${currentReq.tahun}</span></p>
                <p><strong>Metadata:</strong> <span>${currentReq.metadata}</span></p>
            </div>
        </div>
    `;
}

function publishDataset(code) {
    const req = requests.find(r => r.kode === code);
    if (req) {
        req.status = "Dipublikasikan";
        alert(`Dataset ${req.kode} telah dipublikasikan!`);
        switchPage('dashboard');
    }
}

function rejectDataset(code) {
    const req = requests.find(r => r.kode === code);
    if (req) {
        req.status = "Dalam Pemenuhan";
        alert(`Dataset ${req.kode} dikembalikan ke Operator untuk perbaikan.`);
        switchPage('pemenuhan');
    }
}

// 7. Tracking Status
document.getElementById('btn-search-tracking').addEventListener('click', performTracking);

function performTracking() {
    const code = document.getElementById('tracking-input').value.trim();
    const resultDiv = document.getElementById('tracking-result');

    if (!code) {
        resultDiv.innerHTML = `<p style="margin-top: 20px; color: var(--danger-red);">Silakan masukkan Kode Tiket terlebih dahulu.</p>`;
        return;
    }

    const reqVerif = pendingVerifications.find(r => r.kode.toUpperCase() === code.toUpperCase());
    const req = requests.find(r => r.kode.toUpperCase() === code.toUpperCase());

    if (reqVerif) {
        resultDiv.innerHTML = `
            <div class="timeline-card">
                <div class="timeline-header">
                    <h3>${reqVerif.kode}</h3>
                    <p>${reqVerif.dataset} &mdash; ${reqVerif.pemohon}</p>
                </div>
                <div class="timeline">
                    <div class="timeline-item done">
                        <div class="timeline-title">Permohonan diterima</div>
                        <div class="timeline-status">Selesai</div>
                    </div>
                    <div class="timeline-item">
                        <div class="timeline-title">Verifikasi</div>
                        <div class="timeline-status">Menunggu Verifikasi Admin</div>
                    </div>
                    <div class="timeline-item">
                        <div class="timeline-title">Dalam Pemenuhan</div>
                        <div class="timeline-status">Belum Diproses</div>
                    </div>
                    <div class="timeline-item">
                        <div class="timeline-title">Dipublikasikan</div>
                        <div class="timeline-status">Belum Diproses</div>
                    </div>
                </div>
            </div>
        `;
        return;
    }

    if (req) {
        const isVerifDone = true;
        const isPemenuhanDone = req.status === "Siap Diverifikasi" || req.status === "Dipublikasikan";
        const isPublikasiDone = req.status === "Dipublikasikan";

        resultDiv.innerHTML = `
            <div class="timeline-card">
                <div class="timeline-header">
                    <h3>${req.kode}</h3>
                    <p>${req.dataset} &mdash; ${req.pemohon}</p>
                </div>
                <div class="timeline">
                    <div class="timeline-item done">
                        <div class="timeline-title">Permohonan diterima</div>
                        <div class="timeline-status">Selesai</div>
                    </div>
                    <div class="timeline-item ${isVerifDone ? 'done' : ''}">
                        <div class="timeline-title">Verifikasi</div>
                        <div class="timeline-status">Selesai</div>
                    </div>
                    <div class="timeline-item ${isPemenuhanDone ? 'done' : ''}">
                        <div class="timeline-title">Dalam Pemenuhan</div>
                        <div class="timeline-status">${isPemenuhanDone ? 'Selesai' : 'Dalam Proses Operator'}</div>
                    </div>
                    <div class="timeline-item ${isPublikasiDone ? 'done' : ''}">
                        <div class="timeline-title">Dipublikasikan</div>
                        <div class="timeline-status">${isPublikasiDone ? 'Selesai' : 'Menunggu Publikasi Admin'}</div>
                    </div>
                </div>
            </div>
        `;
        return;
    }

    resultDiv.innerHTML = `<p style="margin-top: 20px; color: var(--danger-red);">Data tidak ditemukan untuk kode tiket: <strong>${code}</strong></p>`;
}

// 8. Render Tabel Laporan
function renderLaporanTable() {
    const tbody = document.getElementById('laporan-table-body');
    tbody.innerHTML = '';

    const allData = [...pendingVerifications.map(p => ({...p, status: "Menunggu Verifikasi"})), ...requests];

    if (allData.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="empty-state">Belum ada data untuk ditampilkan dalam laporan.</td></tr>`;
        return;
    }

    allData.forEach(req => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${req.kode}</td>
            <td>${req.pemohon}</td>
            <td>${req.dataset}</td>
            <td class="text-bold">${req.status}</td>
        `;
        tbody.appendChild(tr);
    });
}

// Inisialisasi awal saat pertama kali dimuat
document.addEventListener('DOMContentLoaded', () => {
    renderAllViews();
});