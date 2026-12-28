/* Kelaskampus App — Admin */
(function () {
"use strict";
var KONTEN = (window.KK || {}).KONTEN || "http://localhost:8500/";
var TOEFL_ADMIN = (window.KK || {}).TOEFL_ADMIN || "";
var GABUNG = !!(window.KK || {}).TOEFL_GABUNG;  // true: admin TOEFL dibuka di dalam aplikasi (toefl-admin.html)
var TOEFL_LINK = GABUNG ? "#/a/toefl" : TOEFL_ADMIN;
function boleh(h) { return S.pemilik || (S.hak || []).indexOf(h) >= 0; }
function menu() {
  var m = [{ id: "dash", label: "Dashboard", ikon: "🏠", hp: true, pendek: "Beranda" }];
  if (S.pemilik && TOEFL_LINK) m.push(GABUNG ? { id: "toefl", label: "TOEFL & Sekolah", ikon: "🎯" } : { id: "toefl", label: "TOEFL & Sekolah ↗", ikon: "🎯", href: TOEFL_ADMIN, luar: true });
  if (boleh("pendaftaran")) m.push({ id: "daftar", label: "Pendaftaran", ikon: "📝", hp: true, pendek: "Daftar" });
  if (boleh("siswa")) m.push({ id: "siswa", label: "Siswa", ikon: "🎓" });
  if (boleh("kelas")) m.push({ id: "kelas", label: "Kelas & sesi", ikon: "🏫", hp: true, pendek: "Kelas" });
  if (boleh("program")) m.push({ id: "program", label: "Program & form", ikon: "🛒" });
  if (boleh("pengajar")) m.push({ id: "pengajar", label: "Pengajar", ikon: "👨‍🏫" });
  if (boleh("honor")) m.push({ id: "honor", label: "Honor pengajar", ikon: "💵" });
  if (boleh("keuangan")) m.push({ id: "uang", label: "Keuangan", ikon: "💰", hp: true, pendek: "Uang" });
  if (boleh("event")) m.push({ id: "event", label: "Event", ikon: "📅" });
  if (boleh("crm")) m.push({ id: "crm", label: "Calon siswa", ikon: "📇" });
  m.push({ id: "konten", label: "Konten (Automation)", ikon: "📣", href: KONTEN, luar: true, desktop: true });
  if (S.pemilik) m.push({ judul: "Pemilik" }, { id: "staf", label: "Admin & akses", ikon: "🛡" }, { id: "atur", label: "Pengaturan", ikon: "⚙️" }, { id: "log", label: "Riwayat aktivitas", ikon: "🕘" });
  return m;
}
var VIEW = { toefl: vToefl, dash: vDash, daftar: vDaftar, siswa: vSiswa, kelas: vKelas, program: vProgram, pengajar: vPengajar, honor: vHonor, uang: vUang, event: vEvent, crm: vCrm, staf: vStaf, atur: vAtur, log: vLog, akun: function (el) { halAkun(el); } };
ROUTES.a = function (p) {
  var id = p[0] || "dash"; if (!VIEW[id]) id = "dash";
  var el = kerangka(menu(), id, '<div class="kosong">Memuat…</div>');
  VIEW[id](el, p.slice(1));
};
function kepala(judul, sub, kanan) { return '<div class="kepala"><div><h1>' + esc(judul) + "</h1>" + (sub ? '<p class="muted">' + sub + "</p>" : "") + '</div><div class="row">' + (kanan || "") + "</div></div>"; }
function gagal(el) { return function (e) { el.innerHTML = '<div class="info merah">' + esc(e.message) + "</div>"; }; }
function opsi(list, pilih, kosong) { return (kosong !== undefined ? '<option value="">' + esc(kosong) + "</option>" : "") + list.map(function (o) { var v = typeof o === "object" ? o.v : o, t = typeof o === "object" ? o.t : o; return '<option value="' + esc(v) + '"' + (String(v) === String(pilih) ? " selected" : "") + ">" + esc(t) + "</option>"; }).join(""); }
function pesanAkses(r) {
  return "Halo " + r.nama + ", selamat bergabung di Kelaskampus Academy! 🎉\n\n" + (r.program ? "Program: " + r.program + (r.kelas ? " (" + r.kelas + ")" : "") + "\n\n" : "") +
    "Masuk ke aplikasi Kelaskampus:\n" + urlApp("#/masuk/siswa") + "\n\nKode siswa: " + r.kode + (r.pin ? "\nPIN: " + r.pin : "\n(PIN sama seperti sebelumnya)") +
    "\n\nDi aplikasi kamu bisa melihat jadwal, masuk Google Meet, membuka materi & rekaman kelas, mengirim tugas, dan melihat tagihan. Aplikasi bisa dipasang di HP lewat menu \"Tambahkan ke layar utama\".";
}
function modalAkses(r, judul) {
  var m = modal('<h2 style="font-size:18px">' + esc(judul || "Akses siswa") + '</h2><div class="info"><b>' + esc(r.nama) + "</b><br>Kode: <b>" + esc(r.kode) + "</b>" + (r.pin ? "<br>PIN: <b>" + esc(r.pin) + "</b>" : "") + '</div><p class="muted">PIN hanya tampil sekali ini. Kirim ke siswa lewat WhatsApp.</p><div class="row"><a class="btn ok" target="_blank" rel="noopener" href="' + waLink(r.wa, pesanAkses(r)) + '">Kirim lewat WhatsApp</a><button class="g" data-tutup>Tutup</button></div>');
  return m;
}

// ================= DASHBOARD =================
function vToefl(el) {
  if (!S.pemilik || !GABUNG) { location.hash = "#/a"; return; }
  el.innerHTML = kepala("TOEFL & Sekolah", "TOEFL Prediction, tes penempatan, batch sekolah, ELT, sertifikat, dan Bank Soal.", '<a class="btn g sm" href="toefl-admin.html" target="_blank" rel="noopener">Layar penuh ↗</a>') +
    '<iframe src="toefl-admin.html?v=' + Date.now().toString(36) + '" title="Admin TOEFL & Sekolah" style="display:block;width:100%;height:calc(100vh - 150px);min-height:520px;border:1px solid var(--garis,#D5E1F0);border-radius:16px;background:#F4F8FD"></iframe>';
}
function vDash(el) {
  Promise.all([run("dashboard", S.token), dataToefl()]).then(function (hs) {
    var d = hs[0];
    if (d.uang) itemToefl(hs[1], d.uang.bulan).forEach(function (t) { d.uang.masuk += t.jumlah; d.uang.laba += t.jumlah; });
    var j = new Date().getHours(), salam = j < 11 ? "Selamat pagi" : j < 15 ? "Selamat siang" : j < 18 ? "Selamat sore" : "Selamat malam";
    var kartu = function (label, nilai, href, warna) { return '<a class="stat klik" href="' + href + '" style="text-decoration:none;color:inherit"><span class="muted">' + label + '</span><b style="color:' + (warna || "var(--navy)") + '">' + nilai + "</b></a>"; };
    el.innerHTML = kepala(salam + ", " + d.nama.split(" ")[0] + " 👋", "Ringkasan Kelaskampus hari ini · " + tgl(hariIni(), false)) +
      '<div class="grid g4">' + kartu("Pendaftar baru", d.daftarBaru, "#/a/daftar", d.daftarBaru ? "var(--kuning)" : "") + kartu("Pembayaran menunggu", d.bayarMenunggu, "#/a/uang/bayar", d.bayarMenunggu ? "var(--kuning)" : "") +
      kartu("Tagihan jatuh tempo", d.tagihanTelat, "#/a/uang/tagihan", d.tagihanTelat ? "var(--merah)" : "") + kartu("Laporan sesi belum diisi", d.belumLapor, "#/a/honor", d.belumLapor ? "var(--merah)" : "") +
      kartu("Siswa aktif", d.siswaAktif, "#/a/siswa") + kartu("Kelas aktif", d.kelasAktif, "#/a/kelas") + kartu("Calon siswa perlu follow-up", d.leadsBaru, "#/a/crm") + kartu("Event dibuka", d.eventMendatang, "#/a/event") + "</div>" +
      (S.pemilik && TOEFL_LINK ? '<a class="kartu klik row sp" href="' + esc(TOEFL_LINK) + '"' + (GABUNG ? "" : ' target="_blank" rel="noopener"') + ' style="margin-top:16px;text-decoration:none;color:inherit"><div class="col g6"><h3>🎯 TOEFL Prediction, Tes & Sekolah</h3><span class="muted">Pendaftar TOEFL, cek pembayaran, kirim link tes & sertifikat, batch sekolah, ELT, Bank Soal. ' + (GABUNG ? "Semua langsung dari aplikasi ini, tanpa login lagi." : "Dibuka di Admin Kelaskampus (akun Google kelaskampus.channel + PIN admin).") + '</span></div><span class="btn">Buka' + (GABUNG ? " →" : " ↗") + '</span></a>' : "") +
      (d.uang ? '<div class="kartu" style="margin-top:16px"><div class="row sp"><h3>Keuangan ' + namaBulan(d.uang.bulan) + '</h3><a href="#/a/uang">Lihat detail →</a></div><div class="grid g3" style="margin-top:10px"><div><span class="muted">Pemasukan</span><div class="harga" style="color:var(--hijau)">' + rp(d.uang.masuk) + '</div></div><div><span class="muted">Pengeluaran</span><div class="harga" style="color:var(--merah)">' + rp(d.uang.keluar) + '</div></div><div><span class="muted">Laba</span><div class="harga">' + rp(d.uang.laba) + "</div></div></div></div>" : "") +
      '<div class="kartu" style="margin-top:16px"><div class="row sp"><h3>Kelas hari ini</h3>' + (boleh("kelas") || boleh("siswa") ? '<button class="g sm" id="rmdDash">🔔 Reminder kelas (H-1)</button>' : "") + "</div>" + (d.sesiHari.length ? d.sesiHari.map(function (s) {
        return '<div class="sesi"><div class="no hari">' + s.tanggal.slice(11, 16) + '</div><div style="flex:1"><b>' + esc(s.kelas) + " · P" + s.no + '</b><br><span class="muted">' + esc(s.judul) + " · " + esc(s.pengajar || "-") + "</span></div>" + pill(s.status) + "</div>";
      }).join("") : '<div class="kosong">Tidak ada kelas terjadwal hari ini.</div>') + "</div>";
    if ($("#rmdDash")) $("#rmdDash").onclick = function () { bukaReminder(); };
  }).catch(gagal(el));
}

// ================= PENDAFTARAN =================
function vDaftar(el, p) {
  var st = p[0] || "Menunggu";
  el.innerHTML = kepala("Pendaftaran", "Periksa bukti transfer, lalu setujui untuk membuat akun siswa otomatis.") +
    '<div class="tabs">' + ["Menunggu", "Disetujui", "Ditolak"].map(function (s) { return '<a href="#/a/daftar/' + s + '" class="' + (s === st ? "on" : "") + '">' + s + "</a>"; }).join("") + '</div><div id="isi"><div class="kosong">Memuat…</div></div>';
  Promise.all([run("daftarList", S.token, st), boleh("kelas") || boleh("pendaftaran") ? run("kelasList", S.token).catch(function () { return []; }) : Promise.resolve([])]).then(function (r) {
    var list = r[0], kelas = r[1].filter(function (k) { return k.status === "Aktif"; });
    $("#isi").innerHTML = list.length ? list.map(function (x) {
      var jaw = Object.keys(x.jawaban || {}).filter(function (k) { return x.jawaban[k]; }).map(function (k) { return "<b>" + esc(k) + ":</b> " + esc(x.jawaban[k]); }).join("<br>");
      var cocok = kelas.filter(function (k) { return k.programId === x.programId; }), lain = kelas.filter(function (k) { return k.programId !== x.programId; });
      return '<div class="kartu col" style="margin-bottom:12px"><div class="row sp"><div><h3>' + esc(x.nama) + '</h3><span class="muted">' + esc(x.program) + " · " + esc(x.tipe) + " · " + tgl(x.dibuat) + "</span></div>" + pill(x.status) + "</div>" +
        '<div class="grid g3"><div><span class="muted">WhatsApp</span><div><a target="_blank" rel="noopener" href="' + waLink(x.wa, "Halo " + x.nama + ", ") + '">' + esc(x.wa) + "</a></div></div>" + (x.email ? '<div><span class="muted">Email</span><div>' + esc(x.email) + "</div></div>" : "") +
        '<div><span class="muted">Pembayaran</span><div><b>' + rp(x.awal) + "</b> " + (x.opsi !== "Lunas" ? "(" + esc(x.opsi) + " dari " + rp(x.total) + ")" : "") + (x.diskon ? '<br><span class="muted kecil">Voucher ' + esc(x.voucher) + " −" + rp(x.diskon) + "</span>" : "") + "</div></div>" +
        (x.jadwal ? '<div><span class="muted">Pilihan jadwal</span><div>' + esc(x.jadwal) + "</div></div>" : "") + (x.sumber ? '<div><span class="muted">Sumber</span><div>' + esc(x.sumber) + "</div></div>" : "") + "</div>" +
        (jaw ? '<div class="info" style="font-size:13px">' + jaw + "</div>" : "") +
        (x.status === "Menunggu" ? '<div class="row">' + (x.bukti ? '<button class="g sm" data-bukti="' + x.id + '">Lihat bukti transfer</button>' : '<span class="muted">Tanpa bukti (gratis)</span>') +
          '<select data-kls="' + x.id + '" style="width:auto;min-width:220px"><option value="">— masukkan ke kelas (opsional) —</option>' + (cocok.length ? '<optgroup label="Kelas program ini">' + cocok.map(function (k) { return '<option value="' + k.id + '">' + esc(k.nama) + " (" + k.siswa + "/" + k.kapasitas + ")</option>"; }).join("") + "</optgroup>" : "") +
          (lain.length ? '<optgroup label="Kelas lain">' + lain.map(function (k) { return '<option value="' + k.id + '">' + esc(k.nama) + " (" + k.siswa + "/" + k.kapasitas + ")</option>"; }).join("") + "</optgroup>" : "") + "</select>" +
          (x.tipe !== "Reguler" ? '<input data-kq="' + x.id + '" type="number" min="1" placeholder="Kuota sesi" style="width:120px">' : "") +
          '<button class="ok sm" data-ok="' + x.id + '">Setujui & buat akun</button><button class="no sm" data-no="' + x.id + '">Tolak</button></div>' :
          (x.catatan ? '<p class="muted">Catatan: ' + esc(x.catatan) + "</p>" : "")) + "</div>";
    }).join("") : '<div class="kosong">Tidak ada pendaftaran ' + st.toLowerCase() + ".</div>";
    $$("[data-bukti]", el).forEach(function (b) { b.onclick = function () { lihatBukti("daftar", b.dataset.bukti, b); }; });
    $$("[data-ok]", el).forEach(function (b) { b.onclick = function () {
      var id = b.dataset.ok, kq = $('[data-kq="' + id + '"]', el);
      tombol(b, run("prosesDaftar", S.token, id, "setujui", { kelasId: $('[data-kls="' + id + '"]', el).value, kuota: kq ? kq.value : "" })).then(function (r) {
        var m = modalAkses(r, r.baru ? "Akun siswa dibuat ✓" : "Siswa lama ditambahkan ✓"); $$("[data-tutup]", m).forEach(function (x) { x.addEventListener("click", function () { vDaftar(el, p); }); });
      }).catch(function () {});
    }; });
    $$("[data-no]", el).forEach(function (b) { b.onclick = function () {
      var m = modal('<h2 style="font-size:17px">Tolak pendaftaran</h2><label>Alasan (terlihat saat siswa cek status)<input id="al" placeholder="mis. bukti transfer tidak terbaca"></label><div class="row" style="justify-content:flex-end"><button class="g" data-tutup>Batal</button><button class="no" id="y">Tolak</button></div>');
      $("#y", m).onclick = function () { tombol(this, run("prosesDaftar", S.token, b.dataset.no, "tolak", { catatan: $("#al", m).value })).then(function () { m.remove(); toast("Pendaftaran ditolak."); vDaftar(el, p); }).catch(function () {}); };
    }; });
  }).catch(gagal($("#isi")));
}

// ================= SISWA =================
function vSiswa(el, p) {
  if (p[0]) return vSiswaDetail(el, p[0]);
  el.innerHTML = kepala("Siswa", "Semua siswa terdaftar. Siswa baru otomatis dibuat saat pendaftaran disetujui.", '<button class="g sm" id="csv">Unduh CSV</button><button class="sm" id="baru">+ Tambah siswa</button>') + '<input id="cari" placeholder="Cari nama, kode, atau nomor…" style="margin-bottom:12px"><div class="kartu" style="padding:6px 12px"><div class="tabel" id="isi"><div class="kosong">Memuat…</div></div></div>';
  run("siswaList", S.token).then(function (list) {
    function tampil() {
      var q = $("#cari").value.toLowerCase(), l = list.filter(function (s) { return !q || (s.nama + " " + s.kode + " " + s.wa).toLowerCase().indexOf(q) >= 0; });
      $("#isi").innerHTML = l.length ? "<table><tr><th>Siswa</th><th class='sembunyi-hp'>Kelas</th><th>Tagihan</th><th>Status</th></tr>" + l.map(function (s) {
        return '<tr style="cursor:pointer" data-s="' + s.id + '"><td><b>' + esc(s.nama) + '</b><br><span class="muted">' + esc(s.kode) + " · " + esc(s.wa) + '</span></td><td class="sembunyi-hp">' + (s.kelas.map(esc).join("<br>") || '<span class="muted">-</span>') + "</td><td>" + (s.tagihan ? '<span style="color:var(--merah);font-weight:700">' + rp(s.tagihan) + "</span>" : '<span class="muted">-</span>') + "</td><td>" + pill(s.status) + "</td></tr>";
      }).join("") + "</table>" : '<div class="kosong">Belum ada siswa.</div>';
      $$("[data-s]", el).forEach(function (r) { r.onclick = function () { location.hash = "#/a/siswa/" + r.dataset.s; }; });
    }
    $("#cari").oninput = tampil; tampil();
    $("#csv").onclick = function () { unduhCSV("siswa-kelaskampus.csv", [["Kode", "Nama", "WhatsApp", "Email", "Kelas", "Tagihan", "Status", "Sumber", "Terdaftar"]].concat(list.map(function (s) { return [s.kode, s.nama, s.wa, s.email, s.kelas.join(" | "), s.tagihan, s.status, s.sumber, s.dibuat]; }))); };
  }).catch(gagal($("#isi")));
  $("#baru").onclick = function () {
    var m = modal('<h2 style="font-size:18px">Tambah siswa</h2><p class="muted">Untuk siswa yang mendaftar di luar aplikasi (mis. lewat WA).</p><label>Nama<input id="nm"></label><label>WhatsApp<input id="wa"></label><label>Email<input id="em"></label><div class="row" style="justify-content:flex-end"><button class="g" data-tutup>Batal</button><button id="y">Simpan</button></div>');
    $("#y", m).onclick = function () { tombol(this, run("simpanSiswa", S.token, { nama: $("#nm", m).value, wa: $("#wa", m).value, email: $("#em", m).value })).then(function (r) { m.remove(); modalAkses(r, "Siswa ditambahkan ✓"); vSiswa(el, []); }).catch(function () {}); };
  };
}
function vSiswaDetail(el, id) {
  run("siswaDetail", S.token, id).then(function (s) {
    el.innerHTML = '<a href="#/a/siswa" class="muted">← Semua siswa</a>' + kepala(s.nama, esc(s.kode) + " · " + esc(s.wa) + (s.email ? " · " + esc(s.email) : ""), pill(s.status) + '<button class="g sm" id="ubah">Ubah</button><button class="g sm" id="pin">Reset PIN</button><a class="btn sm ok" target="_blank" rel="noopener" href="' + waLink(s.wa, "Halo " + s.nama + ", ") + '">WhatsApp</a>') +
      '<div class="grid g2"><div class="kartu col"><h3>Kelas & progres</h3>' + (s.progres.length ? s.progres.map(function (p) {
        var pr = p.sesi ? Math.round(p.hadir / p.sesi * 100) : 0;
        return '<div class="col g6" style="padding:8px 0;border-bottom:1px solid var(--garis)"><div class="row sp"><b>' + esc(p.kelas) + "</b>" + pill(p.status) + '</div><div class="bar"><i style="width:' + pr + '%"></i></div><span class="muted">Hadir ' + p.hadir + "/" + p.sesi + " sesi (" + pr + "%)" + (p.nilai ? " · rata-rata nilai tugas " + p.nilai + "/4" : "") + (p.kuota ? " · kuota " + p.kuota + " sesi" : "") + "</span>" +
          (p.catatan.length ? '<div class="info" style="font-size:13px">' + p.catatan.map(function (c) { return "<b>" + esc(c.sesi) + ":</b> " + esc(c.catatan); }).join("<br>") + "</div>" : "") + "</div>";
      }).join("") : '<div class="kosong">Belum masuk kelas.</div>') + (boleh("kelas") ? '<button class="g sm" id="tbk" style="align-self:flex-start">+ Masukkan ke kelas</button>' : "") + "</div>" +
      '<div class="kartu col"><h3>Tagihan</h3>' + (s.tagihan.length ? s.tagihan.map(function (t) { return '<div class="row sp sesi" style="display:flex"><div><b>' + esc(t.keterangan) + '</b><br><span class="muted">Jatuh tempo ' + tgl(t.jatuhTempo, false) + "</span></div><div class='kanan'><b>" + rp(t.jumlah) + "</b><br>" + pill(t.status) + "</div></div>"; }).join("") : '<div class="kosong">Tidak ada tagihan.</div>') +
      "<h3 style='margin-top:8px'>Riwayat pembayaran</h3>" + (s.bayar.length ? s.bayar.map(function (b) { return '<div class="row sp sesi" style="display:flex"><div><b>' + esc(b.keterangan) + '</b><br><span class="muted">' + tgl(b.dikirim) + "</span></div><div class='kanan'><b>" + rp(b.jumlah) + "</b><br>" + pill(b.status) + "</div></div>"; }).join("") : '<div class="kosong">Belum ada pembayaran.</div>') + "</div></div>" +
      (s.sertifikat.length ? '<div class="kartu col" style="margin-top:14px"><h3>Sertifikat</h3>' + s.sertifikat.map(function (c) { return '<div class="row sp"><span>' + esc(c.judul) + " · " + esc(c.kode) + '</span><a href="#/sertifikat/' + esc(c.kode) + '" target="_blank">Lihat</a></div>'; }).join("") + "</div>" : "");
    $("#pin").onclick = function () { tanya("Buat PIN baru untuk " + s.nama + "? PIN lama tidak berlaku.", "Buat PIN baru").then(function () { run("pinSiswa", S.token, s.id).then(function (r) { modalAkses(r, "PIN baru"); }); }); };
    $("#ubah").onclick = function () {
      var m = modal('<h2 style="font-size:18px">Ubah siswa</h2><label>Nama<input id="nm" value="' + esc(s.nama) + '"></label><label>WhatsApp<input id="wa" value="' + esc(s.wa) + '"></label><label>Email<input id="em" value="' + esc(s.email || "") + '"></label><label>Status<select id="st">' + opsi(["Aktif", "Nonaktif"], s.status) + '</select></label><label>Catatan internal<textarea id="ct">' + esc(s.catatan || "") + '</textarea></label><div class="row" style="justify-content:flex-end"><button class="g" data-tutup>Batal</button><button id="y">Simpan</button></div>');
      $("#y", m).onclick = function () { tombol(this, run("simpanSiswa", S.token, { id: s.id, nama: $("#nm", m).value, wa: $("#wa", m).value, email: $("#em", m).value, status: $("#st", m).value, catatan: $("#ct", m).value })).then(function () { m.remove(); vSiswaDetail(el, id); }).catch(function () {}); };
    };
    if ($("#tbk")) $("#tbk").onclick = function () {
      run("kelasList", S.token).then(function (ks) {
        var m = modal('<h2 style="font-size:18px">Masukkan ke kelas</h2><label>Kelas<select id="k">' + opsi(ks.filter(function (k) { return k.status === "Aktif"; }).map(function (k) { return { v: k.id, t: k.nama + " (" + k.siswa + "/" + k.kapasitas + ")" }; })) + '</select></label><label>Kuota sesi <span class="muted">(Private/Semi, opsional)</span><input id="q" type="number"></label><div class="row" style="justify-content:flex-end"><button class="g" data-tutup>Batal</button><button id="y">Simpan</button></div>');
        $("#y", m).onclick = function () { tombol(this, run("tambahAnggota", S.token, $("#k", m).value, s.id, $("#q", m).value)).then(function () { m.remove(); vSiswaDetail(el, id); }).catch(function () {}); };
      });
    };
  }).catch(gagal(el));
}

// ================= KELAS =================
function vKelas(el, p) {
  if (p[0]) return vKelasDetail(el, p[0]);
  el.innerHTML = kepala("Kelas & sesi", "Kelas aktif, jadwal, dan pengajar.", '<div class="row g6"><button class="g sm" id="rmd">🔔 Reminder kelas</button><button class="sm" id="baru">+ Kelas baru</button></div>') + '<div id="isi" class="grid g2"><div class="kosong">Memuat…</div></div>';
  run("kelasList", S.token).then(function (l) {
    $("#isi").innerHTML = l.length ? l.map(function (k) {
      return '<a class="kartu klik col" href="#/a/kelas/' + k.id + '" style="text-decoration:none;color:inherit"><div class="row sp"><span class="pill biru">' + esc(k.tipe) + "</span>" + pill(k.status) + "</div><h3>" + esc(k.nama) + '</h3><span class="muted">' + esc(k.pengajar || "Belum ada pengajar") + (k.jadwal ? " · " + esc(k.jadwal) : "") + '</span><div class="bar"><i style="width:' + (k.pertemuan ? Math.round(k.selesai / k.pertemuan * 100) : 0) + '%"></i></div><div class="row sp"><span class="muted">' + k.selesai + "/" + (k.pertemuan || k.sesi) + " sesi selesai</span><span class='muted'>👥 " + k.siswa + "/" + k.kapasitas + "</span></div></a>";
    }).join("") : '<div class="kosong">Belum ada kelas. Klik "+ Kelas baru".</div>';
  }).catch(gagal($("#isi")));
  $("#baru").onclick = function () { formKelas(null, function (r) { location.hash = "#/a/kelas/" + r.id; }); };
  $("#rmd").onclick = function () { bukaReminder(); };
}
function formKelas(k, selesai) {
  Promise.all([run("pengajarList", S.token).catch(function () { return []; }), run("programList", S.token).catch(function () { return []; })]).then(function (r) {
    k = k || { tipe: "Reguler", status: "Aktif" };
    var m = modal('<h2 style="font-size:18px">' + (k.id ? "Ubah kelas" : "Kelas baru") + '</h2><label>Program<select id="pg">' + opsi(r[1].map(function (p) { return { v: p.id, t: p.nama }; }), k.programId, "— tanpa program —") + '</select></label><label>Nama kelas<input id="nm" value="' + esc(k.nama || "") + '" placeholder="mis. Speaking Teen A1 — Batch 1"></label>' +
      '<div class="grid g3"><label>Tipe<select id="tp">' + opsi(["Reguler", "Semi Private", "Private"], k.tipe) + '</select></label><label>Kapasitas<input id="kp" type="number" value="' + esc(k.kapasitas || "") + '" placeholder="Reguler ≤15"></label><label>Jumlah pertemuan<input id="jp" type="number" value="' + esc(k.pertemuan || "") + '"></label></div>' +
      '<label>Materi / buku<input id="mt" value="' + esc(k.materi || "") + '" placeholder="mis. Speak Up! Teen A1"></label><label>Jadwal (teks)<input id="jd" value="' + esc(k.jadwal || "") + '" placeholder="mis. Sabtu 19.00–20.30"></label><label>Link Google Meet<input id="mk" value="' + esc(k.meet || "") + '"></label>' +
      '<div class="grid g3"><label>Pengajar<select id="gr">' + opsi(r[0].filter(function (g) { return g.aktif; }).map(function (g) { return { v: g.id, t: g.tampil || g.nama }; }), k.pengajarId, "— pilih —") + '</select></label><label>Mulai<input id="ml" type="date" value="' + esc(k.mulai || "") + '"></label>' + (k.id ? '<label>Status<select id="st">' + opsi(["Aktif", "Selesai", "Arsip"], k.status) + "</select></label>" : "") + "</div>" +
      '<div class="row" style="justify-content:flex-end"><button class="g" data-tutup>Batal</button><button id="y">Simpan</button></div>');
    $("#pg", m).onchange = function () { var pr = r[1].filter(function (x) { return x.id === $("#pg", m).value; })[0]; if (pr) { if (!$("#nm", m).value) $("#nm", m).value = pr.nama; $("#tp", m).value = pr.tipe; if (pr.pertemuan) $("#jp", m).value = pr.pertemuan; } };
    $("#y", m).onclick = function () {
      tombol(this, run("simpanKelas", S.token, { id: k.id, programId: $("#pg", m).value, nama: $("#nm", m).value, tipe: $("#tp", m).value, kapasitas: $("#kp", m).value, pertemuan: $("#jp", m).value, materi: $("#mt", m).value, jadwal: $("#jd", m).value, meet: $("#mk", m).value, pengajarId: $("#gr", m).value, mulai: $("#ml", m).value, status: $("#st", m) ? $("#st", m).value : "Aktif" }))
        .then(function (res) { m.remove(); toast("Kelas disimpan ✓"); selesai(res); }).catch(function () {});
    };
  });
}
var sesiBaris = window.sesiBaris = function (s, aksi) {
  var hari = s.tanggal && s.tanggal.slice(0, 10) === hariIni();
  var cls = s.status === "Terlaksana" ? "ok" : s.status === "Dibatalkan" ? "batal" : hari ? "hari" : "";
  return '<div class="sesi"><div class="no ' + cls + '">P' + s.no + '</div><div style="flex:1;min-width:0"><div class="row sp"><b>' + esc(s.judul) + "</b><div class='row g6'>" + pill(s.status) + (s.honor && s.status === "Terlaksana" ? pill(s.honor) : "") + (s.status === "Dijadwalkan" && s.tanggal && s.tanggal.slice(0, 10) < hariIni() ? '<span class="pill merah">Belum dilaporkan</span>' : "") + "</div></div>" +
    '<span class="muted">' + tgl(s.tanggal) + (s.pengajar ? " · " + esc(s.pengajar) : "") + "</span>" +
    (s.catatan ? '<p class="kecil" style="margin-top:4px">📝 ' + esc(s.catatan) + "</p>" : "") +
    '<div class="row g6 kecil" style="margin-top:4px">' + (s.dokumentasi ? tautan(s.dokumentasi, "📷 Dokumentasi") : "") + (s.rekaman ? tautan(s.rekaman, "🎬 Rekaman") : "") + (s.materi ? tautan(s.materi, "📄 Materi") : "") + (s.kehadiran ? '<span class="muted">👥 ' + s.kehadiran.filter(function (h) { return h.status === "Hadir"; }).length + " hadir</span>" : "") + "</div>" +
    (aksi ? '<div class="row g6" style="margin-top:6px">' + aksi + "</div>" : "") + "</div></div>";
};
function vKelasDetail(el, id) {
  run("kelasDetail", S.token, id).then(function (k) {
    el.innerHTML = '<a href="#/a/kelas" class="muted">← Semua kelas</a>' + kepala(k.nama, esc(k.tipe) + " · " + esc(k.pengajar || "belum ada pengajar") + (k.jadwal ? " · " + esc(k.jadwal) : "") + (k.materi ? " · " + esc(k.materi) : ""), pill(k.status) + '<button class="g sm" id="ubah">Ubah</button>' + (k.status === "Aktif" ? '<button class="sm navy" id="selesai">Selesaikan & terbitkan sertifikat</button>' : "")) +
      '<div class="grid" style="grid-template-columns:minmax(0,2fr) minmax(260px,1fr);align-items:start"><div class="kartu col"><div class="row sp"><h3>Sesi (' + k.daftarSesi.length + ")</h3><div class='row g6'><button class='g sm' id='gen'>+ Buat jadwal sesi</button></div></div><div id='sesi'>" +
      (k.daftarSesi.length ? k.daftarSesi.map(function (s) { return sesiBaris(s, '<button class="g xs" data-es="' + s.id + '">Ubah</button><button class="g xs" data-lp="' + s.id + '">Laporan</button>' + (s.status === "Dijadwalkan" && !s.kehadiran.length ? '<button class="g xs" data-hs="' + s.id + '">Hapus</button>' : "") + '<button class="g xs" data-bt="' + s.id + '">' + (s.status === "Dibatalkan" ? "Pulihkan" : "Batalkan") + "</button>"); }).join("") : '<div class="kosong">Belum ada sesi. Klik "+ Buat jadwal sesi".</div>') + "</div></div>" +
      '<div class="col"><div class="kartu col"><div class="row sp"><h3>Siswa (' + k.anggota.length + "/" + k.kapasitas + ')</h3><button class="g sm" id="tambah">+ Tambah</button></div>' + (k.anggota.length ? k.anggota.map(function (a) { return '<div class="row sp" style="padding:6px 0;border-bottom:1px solid var(--garis)"><div><a href="#/a/siswa/' + a.id + '">' + esc(a.nama) + '</a><br><span class="muted">' + esc(a.kode) + (a.kuota ? " · kuota " + a.kuota : "") + '</span></div><button class="g xs" data-kel="' + a.aid + '">Keluarkan</button></div>'; }).join("") : '<div class="kosong">Belum ada siswa.</div>') + "</div>" +
      '<div class="kartu col"><h3>Info kelas</h3><span class="muted">Link Meet</span>' + (tautan(k.meet, k.meet) || '<span class="muted">belum diisi</span>') + '<span class="muted">Program</span><span>' + esc(k.program || "-") + "</span></div>" +
      (k.tugas.length ? '<div class="kartu col"><h3>Tugas speaking terbaru</h3>' + k.tugas.slice(0, 8).map(function (t) { return '<div class="col g6" style="padding:6px 0;border-bottom:1px solid var(--garis)"><b>' + esc(t.siswa) + '</b><span class="muted">' + esc(t.sesi) + " · " + tgl(t.waktu) + (t.nilai ? " · nilai " + t.nilai + "/4" : "") + '</span><button class="g xs" data-dg="' + t.id + '" style="align-self:flex-start">▶ Dengarkan</button></div>'; }).join("") + "</div>" : "") + "</div></div>";
    var ulang = function () { vKelasDetail(el, id); };
    $("#ubah").onclick = function () { formKelas(k, ulang); };
    if ($("#selesai")) $("#selesai").onclick = function () {
      tanya("Tandai kelas selesai dan terbitkan sertifikat untuk siswa dengan kehadiran memenuhi syarat?", "Selesaikan").then(function () {
        run("selesaiKelas", S.token, id).then(function (r) {
          modal('<h2 style="font-size:18px">Kelas selesai ✓</h2><p>' + r.sertifikat.length + " sertifikat diterbitkan (syarat hadir ≥ " + r.min + "%).</p>" + r.sertifikat.map(function (c) { return '<div class="row sp"><span>' + esc(c.nama) + " · " + c.persen + '%</span><a href="#/sertifikat/' + esc(c.kode) + '" target="_blank">' + esc(c.kode) + "</a></div>"; }).join("") + '<button data-tutup>Tutup</button>');
          ulang();
        });
      });
    };
    $("#gen").onclick = function () {
      var m = modal('<h2 style="font-size:18px">Buat jadwal sesi</h2><p class="muted">Sesi baru ditambahkan setelah sesi yang sudah ada (' + k.daftarSesi.length + ').</p><div class="grid g3"><label>Jumlah sesi<input id="j" type="number" value="' + Math.max(1, (k.pertemuan || 1) - k.daftarSesi.length) + '"></label><label>Mulai (tanggal & jam)<input id="ml" type="datetime-local"></label><label>Jarak (hari)<input id="jr" type="number" value="7"></label></div>' +
        '<label>Judul tiap sesi <span class="muted">(satu baris per sesi, boleh dikosongkan)</span><textarea id="jd" placeholder="Getting to know you\nCountries and nationalities\n…"></textarea></label><label>Jenis sesi (untuk tarif honor)<select id="js">' + opsi(["Reguler", "Semi Private", "Private", "Klinik"], k.tipe) + '</select></label><div class="row" style="justify-content:flex-end"><button class="g" data-tutup>Batal</button><button id="y">Buat</button></div>');
      $("#y", m).onclick = function () { tombol(this, run("buatSesi", S.token, id, { jumlah: $("#j", m).value, mulai: ($("#ml", m).value || "").replace("T", " "), jarak: $("#jr", m).value, judul: $("#jd", m).value, jenis: $("#js", m).value, tambah: true })).then(function (r) { m.remove(); toast(r.dibuat + " sesi dibuat ✓"); ulang(); }).catch(function () {}); };
    };
    $("#tambah").onclick = function () {
      run("siswaList", S.token).then(function (ss) {
        var ada = k.anggota.map(function (a) { return a.id; });
        var m = modal('<h2 style="font-size:18px">Tambah siswa ke kelas</h2><label>Siswa<select id="s">' + opsi(ss.filter(function (s) { return s.status === "Aktif" && ada.indexOf(s.id) < 0; }).map(function (s) { return { v: s.id, t: s.nama + " · " + s.kode }; })) + '</select></label><label>Kuota sesi <span class="muted">(opsional)</span><input id="q" type="number"></label><div class="row" style="justify-content:flex-end"><button class="g" data-tutup>Batal</button><button id="y">Tambah</button></div>');
        $("#y", m).onclick = function () { tombol(this, run("tambahAnggota", S.token, id, $("#s", m).value, $("#q", m).value)).then(function () { m.remove(); ulang(); }).catch(function () {}); };
      }).catch(function () {});
    };
    $$("[data-kel]", el).forEach(function (b) { b.onclick = function () { tanya("Keluarkan siswa ini dari kelas? Riwayat kehadiran tetap tersimpan.", "Keluarkan").then(function () { run("ubahAnggota", S.token, b.dataset.kel, { status: "Keluar" }).then(ulang); }); }; });
    $$("[data-hs]", el).forEach(function (b) { b.onclick = function () { tanya("Hapus sesi ini?", "Hapus").then(function () { run("hapusSesi", S.token, b.dataset.hs).then(ulang); }); }; });
    $$("[data-bt]", el).forEach(function (b) { b.onclick = function () {
      var s = k.daftarSesi.filter(function (x) { return x.id === b.dataset.bt; })[0];
      if (s.status === "Dibatalkan") return run("batalSesi", S.token, s.id, "").then(ulang);
      var m = modal('<h2 style="font-size:17px">Batalkan sesi P' + s.no + '</h2><label>Alasan<input id="al"></label><div class="row" style="justify-content:flex-end"><button class="g" data-tutup>Tidak</button><button class="no" id="y">Batalkan sesi</button></div>');
      $("#y", m).onclick = function () { tombol(this, run("batalSesi", S.token, s.id, $("#al", m).value)).then(function () { m.remove(); ulang(); }).catch(function () {}); };
    }; });
    $$("[data-es]", el).forEach(function (b) { b.onclick = function () { formSesiAdmin(k, k.daftarSesi.filter(function (x) { return x.id === b.dataset.es; })[0], ulang); }; });
    $$("[data-lp]", el).forEach(function (b) { b.onclick = function () { formLaporan(k, k.daftarSesi.filter(function (x) { return x.id === b.dataset.lp; })[0], ulang); }; });
    $$("[data-dg]", el).forEach(function (b) { b.onclick = function () { lihatBukti("tugas", b.dataset.dg, b); }; });
  }).catch(gagal(el));
}
function formSesiAdmin(k, s, selesai) {
  run("pengajarList", S.token).catch(function () { return []; }).then(function (gs) {
    var m = modal('<h2 style="font-size:18px">Ubah sesi P' + s.no + '</h2><label>Judul<input id="jd" value="' + esc(s.judul) + '"></label><div class="grid g2"><label>Tanggal & jam<input id="tg" type="datetime-local" value="' + esc((s.tanggal || "").replace(" ", "T")) + '"></label><label>Pengajar (pengganti)<select id="gr">' + opsi(gs.map(function (g) { return { v: g.id, t: g.tampil || g.nama }; }), s.pengajarId, "— pengajar kelas —") + "</select></label></div>" +
      '<label>Jenis sesi (tarif)<select id="js">' + opsi(["Reguler", "Semi Private", "Private", "Klinik"], s.jenis) + '</select></label><label>Link materi<input id="mt" value="' + esc(s.materi || "") + '"></label><label>Tugas untuk siswa<textarea id="tu">' + esc(s.tugas || "") + '</textarea></label><div class="row" style="justify-content:flex-end"><button class="g" data-tutup>Batal</button><button id="y">Simpan</button></div>');
    $("#y", m).onclick = function () { tombol(this, run("simpanSesi", S.token, { id: s.id, judul: $("#jd", m).value, tanggal: ($("#tg", m).value || "").replace("T", " "), pengajarId: $("#gr", m).value, jenis: $("#js", m).value, materi: $("#mt", m).value, tugas: $("#tu", m).value })).then(function () { m.remove(); selesai(); }).catch(function () {}); };
  });
}
// Laporan sesi (dipakai admin & pengajar)
var formLaporan = window.formLaporan = function (k, s, selesai) {
  var hd = {}; (s.kehadiran || []).forEach(function (h) { hd[h.siswaId] = h; });
  var kunci = s.honor === "Dibayar";
  var m = modal('<div class="row sp"><h2 style="font-size:18px">Laporan sesi P' + s.no + "</h2>" + pill(s.status) + '</div><p class="muted">' + esc(k.nama) + " · " + esc(s.judul) + " · " + tgl(s.tanggal) + "</p>" + (kunci ? '<div class="info kuning">Sesi sudah dibayar — laporan dikunci.</div>' : "") +
    '<label>Catatan materi yang diajarkan <span style="color:var(--merah)">*</span><textarea id="ct" placeholder="Materi, kegiatan, hal yang perlu diulang…">' + esc((s.catatan || "").replace(/^Dibatalkan: /, "")) + "</textarea></label>" +
    '<label>Link dokumentasi <span style="color:var(--merah)">*</span> <span class="muted">(foto/screenshot di Google Drive)</span><input id="dk" value="' + esc(s.dokumentasi || "") + '" placeholder="https://drive.google.com/…"></label>' +
    '<label>Link rekaman kelas <span class="muted">(YouTube/Drive, opsional)</span><input id="rk" value="' + esc(s.rekaman || "") + '" placeholder="https://youtu.be/…"></label>' +
    '<label>Link materi <span class="muted">(opsional)</span><input id="mt" value="' + esc(s.materi || "") + '"></label><label>Tugas untuk siswa <span class="muted">(opsional)</span><textarea id="tu" style="min-height:60px">' + esc(s.tugas || "") + "</textarea></label>" +
    '<div class="col g6"><b style="font-size:13px">Kehadiran & catatan perkembangan siswa <span style="color:var(--merah)">*</span></b>' + (k.anggota.length ? k.anggota.map(function (a) {
      var h = hd[a.id] || {};
      return '<div class="kartu datar col g6" style="padding:10px"><div class="row sp"><b>' + esc(a.nama) + '</b><select data-hd="' + a.id + '" style="width:auto">' + opsi(["Hadir", "Izin", "Sakit", "Alpa"], h.status || (h.masuk ? "Hadir" : ""), "— status —") + "</select></div>" + (h.masuk ? '<span class="muted kecil">Masuk lewat aplikasi ' + tgl(h.masuk) + "</span>" : "") + '<input data-cs="' + a.id + '" value="' + esc(h.catatan || "") + '" placeholder="Catatan perkembangan (opsional)"></div>';
    }).join("") : '<div class="kosong">Belum ada siswa di kelas ini.</div>') + "</div>" +
    '<div class="row" style="justify-content:flex-end"><button class="g" data-tutup>Tutup</button>' + (kunci ? "" : '<button class="g" id="simpan">Simpan draf</button>' + (s.status !== "Terlaksana" ? '<button class="ok" id="lapor">Simpan & tandai Terlaksana</button>' : '<button id="lapor2">Simpan perubahan</button>')) + "</div>", true);
  function data(sel) {
    return { id: s.id, catatan: $("#ct", m).value, dokumentasi: $("#dk", m).value, rekaman: $("#rk", m).value, materi: $("#mt", m).value, tugas: $("#tu", m).value, selesai: sel,
      kehadiran: k.anggota.map(function (a) { return { siswaId: a.id, status: $('[data-hd="' + a.id + '"]', m).value, catatan: $('[data-cs="' + a.id + '"]', m).value }; }).filter(function (x) { return x.status; }) };
  }
  if ($("#simpan", m)) $("#simpan", m).onclick = function () { tombol(this, run("simpanLaporan", S.token, data(false))).then(function (r) { m.remove(); toast(r.lengkap ? "Draf disimpan — laporan sudah lengkap." : "Draf disimpan."); selesai(); }).catch(function () {}); };
  if ($("#lapor2", m)) $("#lapor2", m).onclick = function () { tombol(this, run("simpanLaporan", S.token, data(false))).then(function () { m.remove(); toast("Laporan diperbarui ✓"); selesai(); }).catch(function () {}); };
  if ($("#lapor", m)) $("#lapor", m).onclick = function () {
    var d = data(true);
    if (!d.catatan.trim() || !d.dokumentasi.trim()) return toast("Isi catatan materi dan link dokumentasi.", true);
    if (k.anggota.length && d.kehadiran.length < k.anggota.length) return toast("Isi status kehadiran semua siswa.", true);
    tombol(this, run("simpanLaporan", S.token, d)).then(function () { m.remove(); toast("Sesi tercatat Terlaksana ✓"); selesai(); }).catch(function () {});
  };
};

// ================= PROGRAM & FORM =================
function vProgram(el, p) {
  var tab = p[0] || "program";
  el.innerHTML = kepala("Program & form pendaftaran", "Setiap program punya halaman & form pendaftaran sendiri.") + '<div class="tabs"><a href="#/a/program" class="' + (tab === "program" ? "on" : "") + '">Program</a><a href="#/a/program/voucher" class="' + (tab === "voucher" ? "on" : "") + '">Voucher</a></div><div id="isi"><div class="kosong">Memuat…</div></div>';
  if (tab === "voucher") return vVoucher($("#isi"));
  run("programList", S.token).then(function (l) {
    $("#isi").innerHTML = '<div class="row" style="margin-bottom:12px"><button class="sm" id="baru">+ Program baru</button><a class="btn g sm" href="#/" target="_blank">Lihat halaman publik ↗</a></div><div class="grid g2">' + (l.length ? l.map(function (x) {
      var link = urlApp("#/program/" + x.id);
      return '<div class="kartu col"><div class="row sp"><div class="row g6"><span class="pill biru">' + esc(x.kategori || "Program") + "</span><span class='pill'>" + esc(x.tipe) + "</span></div>" + pill(x.status) + "</div><h3>" + esc(x.nama) + '</h3><div class="row sp">' + hargaKartu(x) + '<span class="muted">Terisi ' + x.terisi + (x.kapasitas ? "/" + x.kapasitas : "") + "</span></div>" +
        '<span class="muted kecil">Bayar: ' + x.opsiBayar.join(", ") + " · " + x.pertanyaan.length + " pertanyaan tambahan" + (x.batas ? " · daftar s.d. " + tgl(x.batas, false) : "") + "</span>" +
        '<div class="row g6"><button class="g sm" data-ub="' + x.id + '">Ubah</button><button class="g sm" data-cp="' + esc(link) + '">Salin link form</button><a class="btn g sm" href="' + esc(link) + '" target="_blank">Buka ↗</a></div></div>';
    }).join("") : '<div class="kosong">Belum ada program.</div>') + "</div>";
    $("#baru").onclick = function () { formProgram(null, function () { vProgram(el, p); }); };
    $$("[data-ub]", el).forEach(function (b) { b.onclick = function () { formProgram(l.filter(function (x) { return x.id === b.dataset.ub; })[0], function () { vProgram(el, p); }); }; });
    $$("[data-cp]", el).forEach(function (b) { b.onclick = function () { navigator.clipboard.writeText(b.dataset.cp).then(function () { toast("Link form disalin ✓"); }); }; });
  }).catch(gagal($("#isi")));
}
var editorPertanyaan = window.editorPertanyaan = function (wadah, list) {
  var q = (list || []).map(function (x) { return Object.assign({}, x); });
  function gambar() {
    wadah.innerHTML = q.map(function (x, i) {
      return '<div class="kartu datar col g6" style="padding:10px"><div class="row" style="flex-wrap:nowrap"><input data-l="' + i + '" value="' + esc(x.label) + '" placeholder="Pertanyaan"><select data-t="' + i + '" style="width:150px">' + opsi([{ v: "teks", t: "Jawaban singkat" }, { v: "panjang", t: "Paragraf" }, { v: "pilihan", t: "Pilihan" }, { v: "ceklis", t: "Centang" }], x.tipe) + '</select><button class="g xs" data-h="' + i + '">✕</button></div>' +
        (x.tipe === "pilihan" || x.tipe === "ceklis" ? '<input data-o="' + i + '" value="' + esc((x.opsi || []).join(", ")) + '" placeholder="Opsi, pisahkan dengan koma">' : "") + '<label class="cek"><input type="checkbox" data-w="' + i + '"' + (x.wajib ? " checked" : "") + ">Wajib diisi</label></div>";
    }).join("") + '<button class="g sm" data-tb style="align-self:flex-start">+ Tambah pertanyaan</button>';
    $$("[data-l]", wadah).forEach(function (e) { e.oninput = function () { q[e.dataset.l].label = e.value; }; });
    $$("[data-t]", wadah).forEach(function (e) { e.onchange = function () { q[e.dataset.t].tipe = e.value; gambar(); }; });
    $$("[data-o]", wadah).forEach(function (e) { e.oninput = function () { q[e.dataset.o].opsi = e.value.split(",").map(function (s) { return s.trim(); }).filter(String); }; });
    $$("[data-w]", wadah).forEach(function (e) { e.onchange = function () { q[e.dataset.w].wajib = e.checked; }; });
    $$("[data-h]", wadah).forEach(function (e) { e.onclick = function () { q.splice(+e.dataset.h, 1); gambar(); }; });
    $("[data-tb]", wadah).onclick = function () { q.push({ label: "", tipe: "teks", opsi: [], wajib: false }); gambar(); };
  }
  gambar();
  return function () { return q; };
};
function formProgram(x, selesai) {
  x = x || { tipe: "Reguler", status: "Tutup", opsiBayar: ["Lunas"], pertanyaan: [] };
  var m = modal('<h2 style="font-size:18px">' + (x.id ? "Ubah program" : "Program baru") + '</h2><label>Nama program<input id="nm" value="' + esc(x.nama || "") + '" placeholder="mis. Speaking Teen A1"></label>' +
    '<div class="grid g3"><label>Kategori<input id="kt" value="' + esc(x.kategori || "") + '" placeholder="Speaking / TOEFL / Upwork…"></label><label>Tipe kelas<select id="tp">' + opsi(["Reguler", "Semi Private", "Private"], x.tipe) + '</select></label><label>Status<select id="st">' + opsi([{ v: "Buka", t: "Buka (tampil & bisa daftar)" }, { v: "Tutup", t: "Tutup" }, { v: "Arsip", t: "Arsip" }], x.status) + "</select></label></div>" +
    '<div class="col g6"><b style="font-size:13px">Harga per pertemuan menurut durasi <span class="muted">(untuk Private/Semi Private; kosongkan kalau pakai harga paket biasa)</span></b><div id="dr" class="col g6"></div></div>' +
    '<div class="grid g3"><label><span id="lbhg">Harga (Rp)</span><input id="hg" type="number" value="' + esc(x.durasi && x.durasi.length ? "" : x.harga || "") + '"></label><label>Kuota pendaftar<input id="kp" type="number" value="' + esc(x.kapasitas || "") + '" placeholder="kosong = tanpa batas"></label><label>Jumlah pertemuan<input id="jp" type="number" value="' + esc(x.pertemuan || "") + '"></label></div>' +
    '<label>Deskripsi<textarea id="ds">' + esc(x.deskripsi || "") + '</textarea></label><div class="grid g3"><label>Info jadwal<input id="jd" value="' + esc(x.jadwal || "") + '" placeholder="mis. Sabtu 19.00"></label><label>Batas daftar<input id="bt" type="date" value="' + esc(x.batas || "") + '"></label><label>Urutan tampil<input id="ur" type="number" value="' + esc(x.urutan || "") + '"></label></div>' +
    '<div class="col g6"><b style="font-size:13px">Opsi pembayaran</b><div class="row">' + ["Lunas", "DP", "Cicilan"].map(function (o) { return '<label class="cek"><input type="checkbox" class="ob" value="' + o + '"' + (x.opsiBayar.indexOf(o) >= 0 ? " checked" : "") + ">" + o + "</label>"; }).join("") + '</div><div class="grid g2"><label>Nominal DP (Rp)<input id="dp" type="number" value="' + esc(x.dp || "") + '" placeholder="kosong = 50%"></label><label>Cicilan berapa kali<input id="cc" type="number" value="' + esc(x.cicilan || "") + '" placeholder="mis. 3"></label></div></div>' +
    '<div class="col g6"><b style="font-size:13px">Pertanyaan tambahan di form <span class="muted">(nama, WhatsApp, email sudah otomatis)</span></b><div id="pq" class="col g6"></div></div>' +
    '<div class="row" style="justify-content:flex-end"><button class="g" data-tutup>Batal</button><button id="y">Simpan</button></div>', true);
  var ambil = editorPertanyaan($("#pq", m), x.pertanyaan);
  var dur = (x.durasi || []).map(function (d) { return { menit: d.menit, harga: d.harga }; });
  function gambarDur() {
    $("#dr", m).innerHTML = dur.map(function (d, i) { return '<div class="row" style="flex-wrap:nowrap"><input type="number" data-dm="' + i + '" value="' + esc(d.menit || "") + '" placeholder="Menit, mis. 60" style="width:140px"><input type="number" data-dh="' + i + '" value="' + esc(d.harga || "") + '" placeholder="Harga per pertemuan, mis. 80000"><button class="g xs" data-dx="' + i + '">✕</button></div>'; }).join("") +
      '<button class="g sm" data-dt style="align-self:flex-start">+ Tambah durasi</button>' + (dur.length ? '<span class="muted kecil">Total = harga per pertemuan × "Jumlah pertemuan" (paket). Kartu program menampilkan harga per pertemuan.</span>' : "");
    $$("[data-dm]", m).forEach(function (e) { e.oninput = function () { dur[e.dataset.dm].menit = +e.value; }; });
    $$("[data-dh]", m).forEach(function (e) { e.oninput = function () { dur[e.dataset.dh].harga = +e.value; }; });
    $$("[data-dx]", m).forEach(function (e) { e.onclick = function () { dur.splice(+e.dataset.dx, 1); gambarDur(); }; });
    $("[data-dt]", m).onclick = function () { dur.push({ menit: dur.length ? 90 : 60, harga: 0 }); gambarDur(); };
    $("#hg", m).disabled = dur.length > 0; $("#lbhg", m).textContent = dur.length ? "Harga (otomatis dari durasi)" : "Harga (Rp)";
  }
  gambarDur();
  $("#y", m).onclick = function () {
    tombol(this, run("simpanProgram", S.token, { durasi: dur, id: x.id, nama: $("#nm", m).value, kategori: $("#kt", m).value, tipe: $("#tp", m).value, status: $("#st", m).value, harga: $("#hg", m).value, kapasitas: $("#kp", m).value, pertemuan: $("#jp", m).value, deskripsi: $("#ds", m).value, jadwal: $("#jd", m).value, batas: $("#bt", m).value, urutan: $("#ur", m).value,
      opsiBayar: $$(".ob:checked", m).map(function (c) { return c.value; }), dp: $("#dp", m).value, cicilan: $("#cc", m).value, pertanyaan: ambil() })).then(function () { m.remove(); toast("Program disimpan ✓"); selesai(); }).catch(function () {});
  };
}
function vVoucher(el) {
  Promise.all([run("voucherList", S.token), run("programList", S.token)]).then(function (r) {
    var pn = {}; r[1].forEach(function (p) { pn[p.id] = p.nama; });
    el.innerHTML = '<button class="sm" id="baru" style="margin-bottom:12px">+ Voucher</button><div class="kartu" style="padding:6px 12px"><div class="tabel">' + (r[0].length ? "<table><tr><th>Kode</th><th>Potongan</th><th>Berlaku</th><th>Terpakai</th><th></th></tr>" + r[0].map(function (v) {
      return "<tr><td><b>" + esc(v.kode) + "</b>" + (v.aktif ? "" : ' <span class="pill merah">nonaktif</span>') + '<br><span class="muted">' + (v.program ? v.program.split(",").map(function (i) { return esc(pn[i] || i); }).join(", ") : "Semua program") + "</span></td><td>" + (v.tipe === "Persen" ? v.nilai + "%" : rp(v.nilai)) + "</td><td>" + (v.sampai ? tgl(v.sampai, false) : "-") + "</td><td>" + v.terpakai + (v.kuota ? "/" + v.kuota : "") + '</td><td><button class="g xs" data-v="' + esc(v.kode) + '">Ubah</button></td></tr>';
    }).join("") + "</table>" : '<div class="kosong">Belum ada voucher.</div>') + "</div></div>";
    function form(v) {
      v = v || { tipe: "Persen", aktif: true };
      var m = modal('<h2 style="font-size:18px">Voucher</h2><label>Kode<input id="kd" value="' + esc(v.kode || "") + '"' + (v.kode ? " readonly" : "") + ' style="text-transform:uppercase"></label><div class="grid g2"><label>Tipe<select id="tp">' + opsi([{ v: "Persen", t: "Persen (%)" }, { v: "Nominal", t: "Nominal (Rp)" }], v.tipe) + '</select></label><label>Nilai<input id="nl" type="number" value="' + esc(v.nilai || "") + '"></label></div>' +
        '<div class="grid g2"><label>Berlaku sampai<input id="sm" type="date" value="' + esc(v.sampai || "") + '"></label><label>Kuota pemakaian<input id="kq" type="number" value="' + esc(v.kuota || "") + '"></label></div><div class="col g6"><b style="font-size:13px">Berlaku untuk <span class="muted">(kosong = semua)</span></b>' + r[1].map(function (p) { return '<label class="cek"><input type="checkbox" class="vp" value="' + p.id + '"' + ((v.program || "").split(",").indexOf(p.id) >= 0 ? " checked" : "") + ">" + esc(p.nama) + "</label>"; }).join("") + '</div><label class="cek"><input type="checkbox" id="ak"' + (v.aktif ? " checked" : "") + '>Aktif</label><div class="row" style="justify-content:flex-end"><button class="g" data-tutup>Batal</button><button id="y">Simpan</button></div>');
      $("#y", m).onclick = function () { tombol(this, run("simpanVoucher", S.token, { kode: $("#kd", m).value, tipe: $("#tp", m).value, nilai: $("#nl", m).value, sampai: $("#sm", m).value, kuota: $("#kq", m).value, program: $$(".vp:checked", m).map(function (c) { return c.value; }), aktif: $("#ak", m).checked })).then(function () { m.remove(); vVoucher(el); }).catch(function () {}); };
    }
    $("#baru").onclick = function () { form(); };
    $$("[data-v]", el).forEach(function (b) { b.onclick = function () { form(r[0].filter(function (v) { return v.kode === b.dataset.v; })[0]); }; });
  }).catch(gagal(el));
}

// ================= PENGAJAR =================
function vPengajar(el) {
  el.innerHTML = kepala("Pengajar", "Data pengajar, PIN, dan ketersediaan jadwal.", '<button class="sm" id="baru">+ Pengajar</button>') + '<div id="isi" class="grid g2"><div class="kosong">Memuat…</div></div>';
  run("pengajarList", S.token).then(function (l) {
    $("#isi").innerHTML = l.length ? l.map(function (g) {
      return '<div class="kartu col"><div class="row sp"><div><h3>' + esc(g.tampil || g.nama) + '</h3><span class="muted">' + esc(g.kode) + " · " + esc(g.nama) + "</span></div>" + (g.aktif ? pill("Aktif") : pill("Nonaktif")) + '</div><span class="muted">' + esc(g.bidang || "-") + " · " + esc(g.wa || "-") + "</span>" +
        '<div class="row g6">' + (g.slot.length ? g.slot.map(function (s) { return '<span class="pill">' + esc(s) + "</span>"; }).join("") : '<span class="muted kecil">Ketersediaan belum diisi pengajar</span>') + "</div>" +
        '<div class="row g6"><button class="g sm" data-ub="' + g.id + '">Ubah</button><button class="g sm" data-pin="' + g.id + '">' + (g.punyaPin ? "Reset PIN" : "Buat PIN") + "</button></div></div>";
    }).join("") : '<div class="kosong">Belum ada pengajar.</div>';
    function form(g) {
      g = g || { aktif: true };
      var m = modal('<h2 style="font-size:18px">' + (g.id ? "Ubah pengajar" : "Pengajar baru") + '</h2><label>Nama lengkap<input id="nm" value="' + esc(g.nama || "") + '"></label><label>Nama tampil <span class="muted">(dilihat siswa)</span><input id="tp" value="' + esc(g.tampil || "") + '" placeholder="mis. Ms. Fawa"></label><div class="grid g2"><label>WhatsApp<input id="wa" value="' + esc(g.wa || "") + '"></label><label>Email<input id="em" value="' + esc(g.email || "") + '"></label></div><label>Bidang<input id="bd" value="' + esc(g.bidang || "") + '" placeholder="Speaking, TOEFL…"></label><label class="cek"><input type="checkbox" id="ak"' + (g.aktif ? " checked" : "") + '>Aktif</label><div class="row" style="justify-content:flex-end"><button class="g" data-tutup>Batal</button><button id="y">Simpan</button></div>');
      $("#y", m).onclick = function () { tombol(this, run("simpanPengajar", S.token, { id: g.id, nama: $("#nm", m).value, tampil: $("#tp", m).value, wa: $("#wa", m).value, email: $("#em", m).value, bidang: $("#bd", m).value, aktif: $("#ak", m).checked })).then(function () { m.remove(); vPengajar(el); }).catch(function () {}); };
    }
    $("#baru").onclick = function () { form(); };
    $$("[data-ub]", el).forEach(function (b) { b.onclick = function () { form(l.filter(function (g) { return g.id === b.dataset.ub; })[0]); }; });
    $$("[data-pin]", el).forEach(function (b) { b.onclick = function () {
      tanya("Buat PIN baru? PIN lama (jika ada) tidak berlaku.", "Buat PIN").then(function () {
        run("pinPengajar", S.token, b.dataset.pin).then(function (r) {
          var psn = "Halo " + r.nama + ", ini akses Kelaskampus App untuk pengajar:\n" + urlApp("#/masuk/guru") + "\n\nKode: " + r.kode + " (atau nomor WhatsApp Anda)\nPIN: " + r.pin + "\n\nSetelah masuk, isi ketersediaan jadwal di menu Jadwal saya. Setiap selesai mengajar, isi laporan sesi (catatan, link dokumentasi, kehadiran) agar honor terhitung.";
          var m = modal('<h2 style="font-size:18px">PIN pengajar</h2><div class="info">Kode: <b>' + esc(r.kode) + "</b><br>PIN: <b>" + esc(r.pin) + '</b></div><p class="muted">PIN hanya tampil sekali.</p><div class="row">' + (r.wa ? '<a class="btn ok" target="_blank" rel="noopener" href="' + waLink(r.wa, psn) + '">Kirim lewat WhatsApp</a>' : "") + '<button class="g" data-tutup>Tutup</button></div>');
          $$("[data-tutup]", m).forEach(function (x) { x.addEventListener("click", function () { vPengajar(el); }); });
        });
      });
    }; });
  }).catch(gagal($("#isi")));
}

// ================= HONOR =================
function vHonor(el, p) {
  var b = /^\d{4}-\d{2}$/.test(p[0] || "") ? p[0] : bulanIni();
  el.innerHTML = kepala("Honor pengajar", "Dihitung per bulan kalender dari sesi berstatus Terlaksana (laporan lengkap). Alur: Draf payroll → pengajar cek → Payroll final (otomatis tercatat di Keuangan).", '<a class="btn g sm" href="#/a/honor/' + geserBulan(b, -1) + '">‹</a><b style="min-width:130px;text-align:center">' + namaBulan(b) + '</b><a class="btn g sm" href="#/a/honor/' + geserBulan(b, 1) + '">›</a>') + '<div id="isi"><div class="kosong">Memuat…</div></div>';
  run("honor", S.token, b).then(function (h) {
    $("#isi").innerHTML = '<div class="grid g2">' + (h.rekap.length ? h.rekap.map(function (r) {
      return '<div class="kartu col"><div class="row sp"><h3>' + esc(r.nama) + "</h3>" + (r.belum ? '<span class="pill kuning">Belum dibayar ' + rp(r.belum) + "</span>" : r.sesi ? '<span class="pill hijau">Lunas</span>' : "") + '</div><div class="grid g3"><div><span class="muted">Sesi terlaksana</span><div class="tebal">' + r.sesi + '</div></div><div><span class="muted">Total honor</span><div class="tebal">' + rp(r.total) + '</div></div><div><span class="muted">Belum lapor</span><div class="tebal" style="color:' + (r.belumLapor ? "var(--merah)" : "inherit") + '">' + r.belumLapor + "</div></div></div>" +
        (r.payroll ? '<div class="kecil muted">' + (r.payroll.draf ? "📄 Draf dikirim " + tglPendek(r.payroll.draf) + (r.payroll.gajian && !r.payroll.final ? " · gajian " + tglPendek(r.payroll.gajian) : "") : "") + (r.payroll.final ? (r.payroll.draf ? " · " : "") + "✅ Final dikirim " + tglPendek(r.payroll.final) : "") + "</div>" : "") +
        '<div class="row g6">' + (r.sesi ? '<button class="g sm" data-pdraf="' + esc(r.pengajarId) + '">📄 Draf payroll</button><button class="ok sm" data-pfinal="' + esc(r.pengajarId) + '">✅ Payroll final</button>' : "") + '<button class="g sm" data-slip="' + esc(r.pengajarId) + '">Slip cetak</button></div></div>';
    }).join("") : '<div class="kosong">Belum ada sesi bulan ini.</div>') + "</div>" +
      '<div class="kartu" style="margin-top:14px;padding:6px 12px"><div class="row sp" style="padding:8px 4px"><h3>Rincian sesi</h3><button class="g sm" id="csv">Unduh CSV</button></div><div class="tabel"><table><tr><th>Tanggal</th><th>Kelas</th><th>Pengajar</th><th>Jenis</th><th>Status</th><th class="kanan">Tarif</th></tr>' +
      h.sesi.map(function (s) { return "<tr><td>" + tgl(s.tanggal) + "</td><td><b>" + esc(s.kelas) + '</b><br><span class="muted">P' + s.no + " · " + esc(s.judul) + "</span></td><td>" + esc(s.pengajar) + "</td><td>" + esc(s.jenis) + "</td><td>" + pill(s.status) + (s.status === "Terlaksana" ? " " + pill(s.honor) : "") + '</td><td class="kanan">' + (s.status === "Terlaksana" ? rp(s.tarif) : "-") + "</td></tr>"; }).join("") + "</table></div></div>";
    $$("[data-bayar]", el).forEach(function (x) { x.onclick = function () { tanya("Tandai semua honor sesi terlaksana bulan ini sebagai dibayar? Pengeluaran otomatis tercatat di Keuangan.", "Tandai dibayar").then(function () { run("tandaiDibayar", S.token, b, x.dataset.bayar).then(function (r) { toast(r.n + " sesi ditandai dibayar ✓"); vHonor(el, p); }); }); }; });
    $$("[data-slip]", el).forEach(function (x) { x.onclick = function () { slipHonor(h, x.dataset.slip); }; });
    var cari = function (g) { return h.rekap.filter(function (r) { return String(r.pengajarId) === String(g); })[0]; }, ulang = function () { vHonor(el, p); };
    $$("[data-pdraf]", el).forEach(function (x) { x.onclick = function () { payrollDraf(h, cari(x.dataset.pdraf), ulang); }; });
    $$("[data-pfinal]", el).forEach(function (x) { x.onclick = function () { payrollFinal(h, cari(x.dataset.pfinal), ulang); }; });
    $("#csv").onclick = function () { unduhCSV("honor-" + b + ".csv", [["Tanggal", "Kelas", "Sesi", "Judul", "Pengajar", "Jenis", "Status", "Honor", "Tarif"]].concat(h.sesi.map(function (s) { return [s.tanggal, s.kelas, s.no, s.judul, s.pengajar, s.jenis, s.status, s.honor, s.status === "Terlaksana" ? s.tarif : 0]; }))); };
  }).catch(gagal($("#isi")));
}
var slipHonor = window.slipHonor = function (h, gid) {
  var r = h.rekap.filter(function (x) { return String(x.pengajarId) === String(gid); })[0] || {}, ss = h.sesi.filter(function (s) { return String(s.pengajarId) === String(gid) && s.status === "Terlaksana"; });
  var w = window.open("", "_blank");
  if (!w) return toast("Izinkan pop-up untuk membuka slip.", true);
  w.document.write('<html><head><title>Slip honor ' + esc(r.nama) + " " + h.bulan + '</title><style>body{font-family:Arial,sans-serif;max-width:720px;margin:30px auto;color:#0B1F3A}table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #ddd;padding:7px;text-align:left;font-size:13px}.k{text-align:right}h1{font-size:20px}</style></head><body>' +
    '<img src="' + urlApp("img/full.png").replace(/#.*$/, "") + '" style="height:36px"><h1>Slip Honor Pengajar</h1><p><b>' + esc(r.nama) + "</b><br>Periode: " + namaBulan(h.bulan) + "</p><table><tr><th>Tanggal</th><th>Kelas</th><th>Sesi</th><th>Jenis</th><th class='k'>Tarif</th></tr>" +
    ss.map(function (s) { return "<tr><td>" + esc(s.tanggal) + "</td><td>" + esc(s.kelas) + "</td><td>P" + s.no + " " + esc(s.judul) + "</td><td>" + esc(s.jenis) + "</td><td class='k'>" + rp(s.tarif) + "</td></tr>"; }).join("") +
    "<tr><th colspan='4'>Total (" + ss.length + " sesi)</th><th class='k'>" + rp(r.total) + "</th></tr><tr><td colspan='4'>Sudah dibayar</td><td class='k'>" + rp(r.dibayar) + "</td></tr><tr><td colspan='4'>Belum dibayar</td><td class='k'>" + rp(r.belum) + "</td></tr></table><p style='margin-top:30px'>Kelaskampus Academy · dicetak " + new Date().toLocaleDateString("id-ID") + "</p><script>setTimeout(function(){print()},400)<\/script></body></html>");
  w.document.close();
};

// ================= PAYROLL (draf → cek pengajar → final) =================
var PDF_LIB = ["https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js", "https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js"];
var PENANDA = { nama: "Muhammad Taufik, S.S., M.Pd., Gr.", jabatan: "Founder Kelaskampus Academy" };
var _pdfSiap = null;
function muatPdf() {
  if (_pdfSiap) return _pdfSiap;
  function skrip(u) { return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = u; s.onload = ok; s.onerror = function () { no(new Error("Gagal memuat pembuat PDF. Cek koneksi internet.")); }; document.head.appendChild(s); }); }
  _pdfSiap = skrip(PDF_LIB[0]).then(function () { return skrip(PDF_LIB[1]); }).catch(function (e) { _pdfSiap = null; throw e; });
  return _pdfSiap;
}
function gambarData(src) {
  return fetch(src).then(function (r) { if (!r.ok) throw new Error("x"); return r.blob(); }).then(function (b) {
    return new Promise(function (ok) { var f = new FileReader(); f.onload = function () { var i = new Image(); i.onload = function () { ok({ d: f.result, w: i.width, h: i.height }); }; i.onerror = function () { ok(null); }; i.src = f.result; }; f.readAsDataURL(b); });
  }).catch(function () { return null; });
}
function tglPanjang(s) { if (!s) return "-"; var d = new Date(String(s).slice(0, 10) + "T00:00:00"); return isNaN(d) ? s : d.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" }); }
function tglPendek(s) { if (!s) return "-"; var d = new Date(String(s).slice(0, 10) + "T00:00:00"); return isNaN(d) ? s : d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }); }
function tambahHari(s, n) { var d = new Date(s + "T00:00:00"); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }

// o = { tahap: "draf"|"final", r: rekap pengajar, sesi: [sesi terlaksana], bulan, gajian, batas, catatan, bayar }
function buatPayrollPdf(o) {
  return Promise.all([muatPdf(), gambarData("img/full-white.png"), gambarData("img/ttd.png")]).then(function (x) {
    var logo = x[1], ttd = x[2], J = window.jspdf.jsPDF, doc = new J({ unit: "mm", format: "a4" }), W = 210, final = o.tahap === "final";
    var NAVY = [11, 31, 58], BIRU = [21, 90, 176], ABU = [92, 107, 128], aksen = final ? [22, 128, 61] : [217, 119, 6];
    var total = o.sesi.reduce(function (n, s) { return n + s.tarif; }, 0);
    // kepala
    doc.setFillColor.apply(doc, NAVY); doc.rect(0, 0, W, 34, "F");
    if (logo) { var lh = 12, lw = logo.w / logo.h * lh; doc.addImage(logo.d, "PNG", 14, 11, lw, lh); } else { doc.setTextColor(255); doc.setFont("helvetica", "bold"); doc.setFontSize(14); doc.text("Kelaskampus Academy", 14, 19); }
    doc.setTextColor(255); doc.setFont("helvetica", "bold"); doc.setFontSize(16); doc.text("PAYROLL PENGAJAR", W - 14, 16, { align: "right" });
    doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.text("Periode " + namaBulan(o.bulan), W - 14, 23, { align: "right" });
    // label status
    var lab = final ? "FINAL  -  SUDAH DIBAYAR" : "DRAF  -  MOHON DICEK";
    doc.setFont("helvetica", "bold"); doc.setFontSize(9); doc.setTextColor(255);
    doc.setFillColor.apply(doc, aksen); doc.roundedRect(14, 40, doc.getTextWidth(lab) + 10, 8, 2, 2, "F"); doc.text(lab, 19, 45.3);
    // identitas
    var y = 57; doc.setTextColor.apply(doc, NAVY);
    function baris(k, v) { doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.setTextColor.apply(doc, ABU); doc.text(k, 14, y); doc.setTextColor.apply(doc, NAVY); doc.setFont("helvetica", "bold"); doc.text(String(v), 60, y); y += 6.5; }
    baris("Nama pengajar", o.r.nama);
    baris("Periode mengajar", namaBulan(o.bulan));
    baris("Tanggal dokumen", tglPendek(hariIni()));
    if (final) baris("Tanggal pembayaran", tglPendek(o.bayar || hariIni())); else { baris("Rencana gajian", tglPendek(o.gajian)); baris("Batas konfirmasi", tglPendek(o.batas)); }
    // ringkasan
    y += 2; var kw = (W - 28 - 8) / 3, kartu = [["Sesi terlaksana", String(o.sesi.length)], ["Kelas diajar", String(Object.keys(o.sesi.reduce(function (m, s) { m[s.kelas] = 1; return m; }, {})).length)], [final ? "Total dibayarkan" : "Total honor", rp(total)]];
    kartu.forEach(function (k, i) {
      var kx = 14 + i * (kw + 4); doc.setFillColor(i === 2 ? 235 : 244, i === 2 ? 243 : 246, i === 2 ? 255 : 250); doc.roundedRect(kx, y, kw, 20, 2, 2, "F");
      doc.setFont("helvetica", "normal"); doc.setFontSize(8.5); doc.setTextColor.apply(doc, ABU); doc.text(k[0], kx + 5, y + 7);
      doc.setFont("helvetica", "bold"); doc.setFontSize(i === 2 ? 14 : 13); doc.setTextColor.apply(doc, i === 2 ? BIRU : NAVY); doc.text(k[1], kx + 5, y + 15.5);
    });
    y += 28;
    // per kelas
    var pk = {}; o.sesi.forEach(function (s) { var k = pk[s.kelas] = pk[s.kelas] || { kelas: s.kelas, jenis: s.jenis, n: 0, tarif: {}, sub: 0 }; k.n++; k.sub += s.tarif; k.tarif[s.tarif] = 1; });
    var gaya = { font: "helvetica", fontSize: 9, textColor: NAVY, cellPadding: 2.4, lineColor: [226, 232, 240], lineWidth: 0.2 }, kepalaT = { fillColor: NAVY, textColor: 255, fontStyle: "bold" };
    doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.setTextColor.apply(doc, NAVY); doc.text("Rincian per kelas", 14, y); y += 2;
    doc.autoTable({ startY: y, margin: { left: 14, right: 14 }, styles: gaya, headStyles: kepalaT,
      head: [["Kelas", "Jenis", "Sesi", "Tarif per sesi", "Subtotal"]],
      body: Object.keys(pk).map(function (k) { var v = pk[k]; return [v.kelas, v.jenis || "-", String(v.n), Object.keys(v.tarif).map(rp).join(" / "), rp(v.sub)]; }),
      foot: [[{ content: "Total", colSpan: 4, styles: { halign: "right" } }, rp(total)]], footStyles: { fillColor: [235, 243, 255], textColor: NAVY, fontStyle: "bold" },
      columnStyles: { 2: { halign: "center" }, 3: { halign: "right" }, 4: { halign: "right" } },
      didParseCell: function (c) { if (c.section === "head" && c.column.index >= 3) c.cell.styles.halign = "right"; if (c.section === "head" && c.column.index === 2) c.cell.styles.halign = "center"; } });
    y = doc.lastAutoTable.finalY + 9;
    doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.text("Rincian per sesi", 14, y); y += 2;
    doc.autoTable({ startY: y, margin: { left: 14, right: 14 }, styles: gaya, headStyles: kepalaT,
      head: [["No", "Tanggal", "Kelas", "Pertemuan", "Honor"]],
      body: o.sesi.map(function (s, i) { return [String(i + 1), tglPendek(s.tanggal) + (s.tanggal.length > 10 ? ", " + s.tanggal.slice(11, 16) : ""), s.kelas, "P" + s.no + (s.judul ? " - " + s.judul : ""), rp(s.tarif)]; }),
      columnStyles: { 0: { halign: "center", cellWidth: 10 }, 4: { halign: "right" } },
      didParseCell: function (c) { if (c.section === "head" && c.column.index === 4) c.cell.styles.halign = "right"; } });
    y = doc.lastAutoTable.finalY + 9;
    if (y > 240) { doc.addPage(); y = 20; }
    // catatan
    var cat = final
      ? ["Honor di atas sudah dibayarkan pada " + tglPendek(o.bayar || hariIni()) + "."].concat(o.catatan ? ["Catatan: " + o.catatan] : []).concat(["Terima kasih atas dedikasinya mengajar di Kelaskampus Academy."])
      : ["Mohon dicek kesesuaian jumlah sesi dan honor di atas.", "Jika ada sesi yang belum tercatat atau ada perbedaan, mohon kabari admin paling lambat " + tglPendek(o.batas) + ".", "Jika tidak ada perubahan, payroll final dan pembayaran dikirim pada " + tglPendek(o.gajian) + "."]
        .concat(o.r.belumLapor ? ["Ada " + o.r.belumLapor + " sesi yang laporannya belum diisi, sehingga belum dihitung. Mohon lengkapi laporannya di aplikasi."] : []).concat(o.catatan ? ["Catatan: " + o.catatan] : []);
    doc.setFont("helvetica", "bold"); doc.setFontSize(10); doc.setTextColor.apply(doc, NAVY); doc.text("Catatan", 14, y); y += 5.5;
    doc.setFont("helvetica", "normal"); doc.setFontSize(9.5);
    cat.forEach(function (c) { var l = doc.splitTextToSize("- " + c, W - 28); doc.text(l, 14, y); y += l.length * 4.8; });
    // tanda tangan (final)
    if (final) {
      if (y > 235) { doc.addPage(); y = 20; }
      y += 6; var tx = W - 14 - 60;
      doc.setTextColor.apply(doc, ABU); doc.text("Cikarang, " + tglPendek(o.bayar || hariIni()), tx, y);
      if (ttd) { var th = 18, tw = ttd.w / ttd.h * th; doc.addImage(ttd.d, "PNG", tx, y + 2, Math.min(tw, 55), th); }
      doc.setTextColor.apply(doc, NAVY); doc.setFont("helvetica", "bold"); doc.text(PENANDA.nama, tx, y + 26); doc.setFont("helvetica", "normal"); doc.setTextColor.apply(doc, ABU); doc.text(PENANDA.jabatan, tx, y + 31);
    }
    // tanda air DRAF + kaki halaman
    var hal = doc.getNumberOfPages();
    for (var i = 1; i <= hal; i++) {
      doc.setPage(i);
      if (!final) { doc.saveGraphicsState(); doc.setGState(new doc.GState({ opacity: 0.07 })); doc.setFont("helvetica", "bold"); doc.setFontSize(110); doc.setTextColor.apply(doc, aksen); doc.text("DRAF", 105, 190, { align: "center", angle: 35 }); doc.restoreGraphicsState(); }
      doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor.apply(doc, ABU);
      doc.text("Kelaskampus Academy  |  Dokumen dibuat otomatis dari aplikasi Kelaskampus", 14, 289); doc.text("Hal " + i + "/" + hal, W - 14, 289, { align: "right" });
    }
    var nama = "Payroll " + (final ? "FINAL" : "DRAF") + " - " + o.r.nama.replace(/[\\/:*?"<>|]/g, "") + " - " + namaBulan(o.bulan) + ".pdf";
    return { blob: doc.output("blob"), nama: nama, total: total };
  });
}
function pesanPayroll(o, total) {
  var sapa = (/^(Ms|Mr|Mrs|Miss|Bu|Pak)\.?\s/i.test(o.r.nama) ? "Halo " + o.r.nama : "Halo Kak " + o.r.nama.split(" ")[0]) + " 👋\n\n";
  if (o.tahap === "final") return sapa + "Honor mengajar Kakak di Kelaskampus untuk periode *" + namaBulan(o.bulan) + "* sebesar *" + rp(total) + "* (" + o.sesi.length + " sesi) sudah kami bayarkan pada " + tglPendek(o.bayar || hariIni()) + ".\n\nTerlampir payroll final sebagai bukti" + (o.catatan ? " (" + o.catatan + ")" : "") + ".\n\nTerima kasih banyak atas dedikasinya mengajar di Kelaskampus 🙏\n\nSalam,\nKelaskampus Academy";
  return sapa + "Berikut *draf payroll* honor mengajar Kakak di Kelaskampus untuk periode *" + namaBulan(o.bulan) + "*:\n• " + o.sesi.length + " sesi terlaksana\n• Total honor: *" + rp(total) + "*\n\nRincian per kelas dan per sesi ada di PDF terlampir. Mohon dicek ya, Kak. Jika ada sesi yang belum tercatat atau ada perbedaan, mohon kabari paling lambat *" + tglPendek(o.batas) + "*.\n\nJika tidak ada perubahan, payroll final dan pembayaran akan dikirim pada " + tglPendek(o.gajian) + ".\n\nTerima kasih 🙏\nKelaskampus Academy";
}
// jendela kirim: bagikan file (HP), unduh, WhatsApp, email, salin pesan
function kirimDokumen(judul, f, pesan, wa, email, subjek) {
  var url = URL.createObjectURL(f.blob), file = null;
  try { file = new File([f.blob], f.nama, { type: "application/pdf" }); } catch (e) {}
  var bisaShare = !!(file && navigator.canShare && navigator.canShare({ files: [file] }));
  var m = modal('<div class="row sp"><h2 style="font-size:18px">' + esc(judul) + '</h2><button class="g sm" data-tutup>Tutup</button></div>' +
    '<div class="kartu row sp" style="padding:10px 12px"><span class="kecil">📄 <b>' + esc(f.nama) + '</b></span><a class="btn g xs" style="min-height:28px" href="' + url + '" download="' + esc(f.nama) + '" id="dl">Unduh PDF</a></div>' +
    '<label>Pesan <span class="muted">(bisa diedit)</span><textarea id="psn" rows="11">' + esc(pesan) + "</textarea></label>" +
    '<div class="col g6">' + (bisaShare ? '<button id="share">📤 Bagikan PDF + pesan (WhatsApp / email / lainnya)</button>' : "") +
    '<div class="row g6"><a class="btn ok" id="wa" target="_blank" rel="noopener" href="#">💬 Buka WhatsApp</a><a class="btn g" id="em" href="#">✉️ Email</a><button class="g" id="salin">Salin pesan</button></div>' +
    '<p class="muted kecil">WhatsApp Web dan email tidak bisa melampirkan file otomatis: unduh PDF dulu, lalu lampirkan di chat/email.' + (wa ? "" : " Nomor WhatsApp pengajar belum diisi di menu Pengajar.") + "</p></div>");
  function teks() { return $("#psn", m).value; }
  $("#wa", m).onclick = function () { this.href = wa ? waLink(wa, teks()) : "https://wa.me/?text=" + encodeURIComponent(teks()); $("#dl", m).click(); };
  $("#em", m).onclick = function () { this.href = "mailto:" + encodeURIComponent(email || "") + "?subject=" + encodeURIComponent(subjek) + "&body=" + encodeURIComponent(teks().replace(/\*/g, "")); $("#dl", m).click(); };
  $("#salin", m).onclick = function () { (navigator.clipboard ? navigator.clipboard.writeText(teks()) : Promise.reject()).then(function () { toast("Pesan disalin ✓"); }, function () { $("#psn", m).select(); document.execCommand("copy"); toast("Pesan disalin ✓"); }); };
  if ($("#share", m)) $("#share", m).onclick = function () { navigator.share({ files: [file], title: f.nama, text: teks() }).catch(function () {}); };
  return m;
}
function sesiPayroll(h, gid) { return h.sesi.filter(function (s) { return String(s.pengajarId) === String(gid) && s.status === "Terlaksana"; }); }
function payrollDraf(h, r, ulang) {
  var py = r.payroll || {}, gaj = py.gajian && !py.final ? py.gajian : tambahHari(hariIni(), 7);
  var m = modal('<h2 style="font-size:18px">Draf payroll · ' + esc(r.nama) + '</h2><p class="muted kecil">Dikirim ke pengajar untuk dicek dulu (biasanya 1 minggu sebelum gajian). Honor dihitung otomatis dari ' + r.sesi + " sesi terlaksana " + namaBulan(h.bulan) + ": <b>" + rp(r.total) + "</b>." + (r.belumLapor ? ' <span style="color:var(--merah)">' + r.belumLapor + " sesi belum dilaporkan (belum dihitung).</span>" : "") + '</p>' +
    '<div class="grid g2"><label>Rencana gajian<input id="gj" type="date" value="' + gaj + '"></label><label>Batas konfirmasi<input id="bt" type="date" value="' + tambahHari(gaj, -1) + '"></label></div>' +
    '<label>Catatan di PDF <span class="muted">(opsional)</span><input id="ct" placeholder="mis. termasuk 1 sesi pengganti"></label><div class="row sp"><span></span><div class="row"><button class="g" data-tutup>Batal</button><button id="y">Buat PDF & pesan</button></div></div>');
  $("#gj", m).onchange = function () { $("#bt", m).value = tambahHari(this.value, -1); };
  $("#y", m).onclick = function () {
    if (!r.sesi) return toast("Belum ada sesi terlaksana bulan ini.", true);
    var o = { tahap: "draf", r: r, sesi: sesiPayroll(h, r.pengajarId), bulan: h.bulan, gajian: $("#gj", m).value, batas: $("#bt", m).value, catatan: $("#ct", m).value.trim() };
    tombol(this, buatPayrollPdf(o).then(function (f) {
      return run("payrollCatat", S.token, h.bulan, r.pengajarId, "draf", { total: f.total, sesi: o.sesi.length, gajian: o.gajian }).then(function () { return f; });
    })).then(function (f) { m.remove(); kirimDokumen("Kirim draf payroll", f, pesanPayroll(o, f.total), r.wa, r.email, "Draf Payroll Kelaskampus - " + namaBulan(h.bulan)); if (ulang) ulang(); }).catch(function (e) { if (e && /PDF/.test(e.message)) toast(e.message, true); });
  };
}
function payrollFinal(h, r, ulang) {
  var m = modal('<h2 style="font-size:18px">Payroll final · ' + esc(r.nama) + '</h2><p class="muted kecil">Dikirim setelah pengajar mengecek draf dan honor dibayarkan.' + (r.payroll && r.payroll.draf ? " Draf dikirim " + tglPendek(r.payroll.draf) + "." : ' <span style="color:var(--kuning)">Draf belum pernah dikirim.</span>') + "</p>" +
    '<div class="grid g2"><div class="stat"><span class="muted">Total honor (' + r.sesi + ' sesi)</span><b>' + rp(r.total) + '</b></div><div class="stat"><span class="muted">Belum dibayar</span><b style="color:' + (r.belum ? "var(--kuning)" : "var(--hijau)") + '">' + rp(r.belum) + "</b></div></div>" +
    '<label>Tanggal pembayaran<input id="tb" type="date" value="' + hariIni() + '"></label>' +
    (r.belum ? '<label class="row" style="gap:8px;align-items:flex-start"><input type="checkbox" id="cat" checked style="width:auto;margin-top:3px"><span>Tandai ' + r.belumSesi + " sesi sebagai dibayar & catat <b>" + rp(r.belum) + "</b> di Keuangan (pengeluaran: Honor pengajar)</span></label>" +
      '<label>Bukti transfer <span class="muted">(opsional · foto atau PDF)</span><input id="bkf" type="file" accept="image/*,application/pdf"></label>' : '<p class="kecil" style="color:var(--hijau)">✓ Semua sesi bulan ini sudah tercatat dibayar.</p>') +
    '<label>Catatan <span class="muted">(opsional, ikut di PDF & Keuangan)</span><input id="ct" placeholder="mis. ditransfer ke BCA a.n. ' + esc(r.nama) + '"></label><div class="row sp"><span></span><div class="row"><button class="g" data-tutup>Batal</button><button id="y">Buat payroll final</button></div></div>');
  $("#y", m).onclick = function () {
    if (!r.sesi) return toast("Belum ada sesi terlaksana bulan ini.", true);
    var b = this, catat = $("#cat", m) && $("#cat", m).checked, f0 = $("#bkf", m) && $("#bkf", m).files[0], cttn = $("#ct", m).value.trim(), opsi = { catatan: cttn };
    tombol(b, (catat && f0 ? bacaFile(f0).then(function (u) { opsi.file = u; opsi.namaFile = f0.name; }, function (e) { toast(e.message, true); throw e; }) : Promise.resolve())
      .then(function () { return catat ? run("tandaiDibayar", S.token, h.bulan, r.pengajarId, opsi) : null; })
      .then(function () { return run("honor", S.token, h.bulan); })
      .then(function (h2) {
        var r2 = h2.rekap.filter(function (x) { return String(x.pengajarId) === String(r.pengajarId); })[0] || r;
        var o = { tahap: "final", r: r2, sesi: sesiPayroll(h2, r.pengajarId), bulan: h.bulan, bayar: $("#tb", m).value, catatan: cttn };
        return buatPayrollPdf(o).then(function (f) { return run("payrollCatat", S.token, h.bulan, r.pengajarId, "final", { total: f.total, sesi: o.sesi.length, gajian: o.bayar, catatan: cttn }).then(function () { return [o, f]; }); });
      })).then(function (x) { m.remove(); if (catat) toast("Honor dicatat di Keuangan ✓"); kirimDokumen("Kirim payroll final", x[1], pesanPayroll(x[0], x[1].total), r.wa, r.email, "Payroll Kelaskampus - " + namaBulan(h.bulan)); if (ulang) ulang(); }).catch(function (e) { if (e && /PDF/.test(e.message)) toast(e.message, true); });
  };
}

// ================= REMINDER KELAS (H-1 / hari ini) =================
function jamTambah(hm, menit) { var p = hm.split(":"), t = (+p[0]) * 60 + (+p[1]) + menit; return String(Math.floor(t / 60) % 24).padStart(2, "0") + "." + String(t % 60).padStart(2, "0"); }
function pesanReminder(s, sw) {
  var hari = s.tanggal.slice(0, 10), kapan = hari === hariIni() ? "hari ini" : hari === tambahHari(hariIni(), 1) ? "besok" : "pada";
  var jm = s.tanggal.slice(11, 16), jam = jm ? jm.replace(":", ".") + "–" + jamTambah(jm, s.durasi) + " WIB" : "(jam menyusul)";
  return "Halo " + (sw.nama || "Kak") + " 👋\n\nPengingat: " + kapan + " ada kelas Kelaskampus ya.\n\n📚 " + s.kelas + "\n📝 Pertemuan " + s.no + (s.judul ? ": " + s.judul : "") + "\n🗓 " + tglPanjang(hari) + "\n⏰ " + jam + (s.pengajar ? "\n👩‍🏫 Pengajar: " + s.pengajar : "") +
    "\n🔗 Link kelas (Google Meet): " + (s.meet ? (/^https?:\/\//i.test(s.meet) ? s.meet : "https://" + s.meet) : "akan dikirim menyusul") + "\n\nMohon masuk 5 menit sebelum kelas dimulai dan siapkan alat tulis ya. Kalau berhalangan hadir, kabari kami sebelum kelas. Sampai jumpa di kelas! 🙌\n\nKelaskampus Academy";
}
var bukaReminder = window.bukaReminder = function (tanggal) {
  tanggal = tanggal || tambahHari(hariIni(), 1);
  var m = modal('<div class="row sp"><h2 style="font-size:18px">🔔 Reminder kelas</h2><button class="g sm" data-tutup>Tutup</button></div>' +
    '<div class="row g6"><button class="g sm" data-hr="0">Hari ini</button><button class="g sm" data-hr="1">Besok (H-1)</button><input id="tgr" type="date" value="' + tanggal + '" style="max-width:170px"></div><div id="rl" class="col g6"><div class="kosong">Memuat…</div></div>', 720);
  function muat(t) {
    $("#tgr", m).value = t; $$("[data-hr]", m).forEach(function (b) { b.className = (tambahHari(hariIni(), +b.dataset.hr) === t ? "" : "g ") + "sm"; });
    $("#rl", m).innerHTML = '<div class="kosong">Memuat…</div>';
    run("reminderSesi", S.token, t).then(function (l) {
      $("#rl", m).innerHTML = l.length ? l.map(function (s, i) {
        var jm = s.tanggal.slice(11, 16);
        return '<div class="kartu col g6"><div class="row sp"><div><b>' + esc(s.kelas) + '</b><br><span class="muted kecil">P' + s.no + " · " + esc(s.judul || "") + " · " + (jm ? jm.replace(":", ".") + "–" + jamTambah(jm, s.durasi) + " WIB" : "jam belum diatur") + " · " + esc(s.pengajar || "-") + "</span></div>" + (s.meet ? '<span class="pill hijau">Link Meet ada</span>' : '<span class="pill merah">Link Meet kosong</span>') + "</div>" +
          (s.siswa.length ? s.siswa.map(function (sw, j) {
            return '<div class="row sp" style="border-top:1px solid var(--garis,#e2e8f0);padding-top:8px"><span>' + esc(sw.nama || "-") + ' <span class="muted kecil">' + esc(sw.wa || "tanpa WA") + '</span></span><div class="row g6"><button class="g xs" data-lihat="' + i + "-" + j + '">Lihat pesan</button>' + (sw.wa ? '<a class="btn ok xs" style="min-height:28px" target="_blank" rel="noopener" data-kirim="' + i + "-" + j + '" href="' + waLink(sw.wa, pesanReminder(s, sw)) + '">Kirim WA</a>' : "") + "</div></div>";
          }).join("") : '<span class="muted kecil">Belum ada siswa di kelas ini.</span>') + "</div>";
      }).join("") : '<div class="kosong">Tidak ada kelas pada ' + tglPanjang(t) + ".</div>";
      $$("[data-lihat]", m).forEach(function (b) { b.onclick = function () {
        var ij = b.dataset.lihat.split("-"), s = l[+ij[0]], sw = s.siswa[+ij[1]];
        var m2 = modal('<h2 style="font-size:17px">Pesan untuk ' + esc(sw.nama) + '</h2><textarea id="pr" rows="14">' + esc(pesanReminder(s, sw)) + '</textarea><div class="row sp"><button class="g" id="sl">Salin</button><div class="row"><button class="g" data-tutup>Tutup</button>' + (sw.wa ? '<a class="btn ok" target="_blank" rel="noopener" id="kw" href="#">Kirim WA</a>' : "") + "</div></div>");
        $("#sl", m2).onclick = function () { $("#pr", m2).select(); document.execCommand("copy"); toast("Pesan disalin ✓"); };
        if ($("#kw", m2)) $("#kw", m2).onclick = function () { this.href = waLink(sw.wa, $("#pr", m2).value); };
      }; });
      $$("[data-kirim]", m).forEach(function (a) { a.addEventListener("click", function () { a.textContent = "Terkirim ✓"; a.className = "btn g xs"; }); });
    }).catch(gagal($("#rl", m)));
  }
  $$("[data-hr]", m).forEach(function (b) { b.onclick = function () { muat(tambahHari(hariIni(), +b.dataset.hr)); }; });
  $("#tgr", m).onchange = function () { if (this.value) muat(this.value); };
  muat(tanggal);
};

// --- Pemasukan TOEFL perorangan & Sekolah (dibaca dari server TOEFL, HANYA BACA; khusus pemilik) ---
var _uangToefl = null;
function dataToefl() {
  if (!S.pemilik || !GABUNG) return Promise.resolve(null);
  if (_uangToefl && Date.now() - _uangToefl.t < 120000) return Promise.resolve(_uangToefl.d);
  return api("tiketToefl", S.token).then(function (t) {
    return fetch(t.api, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ action: "app_admin", tiket: t.tiket, fn: "keuangan" }) }).then(function (r) { return r.json(); });
  }).then(function (j) { if (!j || !j.ok) throw new Error((j && j.error) || "gagal"); _uangToefl = { t: Date.now(), d: j.r }; return j.r; })
    .catch(function () { return { gagal: true, perorangan: [], sekolah: [] }; });
}
var KAT_TOEFL = "TOEFL Prediction (perorangan)";
var TOEFL_HARGA_LAMA = { sebelum: "2026-12-28", harga: 20000 };  // disetujui sebelum 28 Des 2026 masih bayar Rp20.000
function itemToefl(x, awalan) {  // -> transaksi "Masuk" untuk tampilan Keuangan; awalan "yyyy-mm" atau "yyyy"
  var o = [];
  (x && x.perorangan || []).forEach(function (t) { if (t.tanggal.indexOf(awalan) === 0) o.push({ id: "T-" + t.kode, tanggal: t.tanggal, jenis: "Masuk", kategori: KAT_TOEFL, keterangan: "TOEFL Prediction · " + t.kode + " · " + t.nama, jumlah: t.tanggal < TOEFL_HARGA_LAMA.sebelum ? TOEFL_HARGA_LAMA.harga : t.jumlah, luar: true, sumber: "TOEFL Prediction perorangan", oleh: "Sistem TOEFL" }); });
  (x && x.sekolah || []).forEach(function (b) { if (b.tanggal.indexOf(awalan) === 0) o.push({ id: "S-" + b.kode, tanggal: b.tanggal, jenis: "Masuk", kategori: "Sekolah · " + b.tes, keterangan: b.sekolah + " · " + b.kode + " · " + b.peserta + " peserta × " + rp(b.harga) + " = kotor " + rp(b.kotor) + " (mitra " + rp(b.mitra) + ", kas sekolah " + rp(b.kas) + ")", jumlah: b.bersih, kotor: b.kotor, mitra: b.mitra, kas: b.kas, luar: true, sumber: "Sekolah (bagian Kelaskampus)", oleh: "Sistem TOEFL" }); });
  return o;
}
function gabungKeuangan(k, x) {  // k = hasil run("keuangan"); x = dataToefl()
  var luar = itemToefl(x, k.bulan), sumber = { kelas: k.masuk, toefl: 0, sekolah: 0, kotor: 0, mitra: 0, kas: 0 };
  luar.forEach(function (t) {
    k.masuk += t.jumlah; k.laba += t.jumlah;
    if (t.kotor !== undefined) { sumber.sekolah += t.jumlah; sumber.kotor += t.kotor; sumber.mitra += t.mitra; sumber.kas += t.kas; } else sumber.toefl += t.jumlah;
    var c = k.kategori.filter(function (z) { return z.jenis === "Masuk" && z.kategori === t.kategori; })[0];
    if (c) c.jumlah += t.jumlah; else k.kategori.push({ jenis: "Masuk", kategori: t.kategori, jumlah: t.jumlah });
  });
  k.kategori.sort(function (a, b) { return b.jumlah - a.jumlah; });
  k.list = k.list.concat(luar).sort(function (a, b) { return a.tanggal < b.tanggal ? 1 : -1; });
  k.sumber = sumber; k.toeflGagal = !!(x && x.gagal); k.adaToefl = !!x;
  return k;
}

// ================= KEUANGAN =================
function vUang(el, p) {
  var tab = p[0] || "transaksi";
  el.innerHTML = kepala("Keuangan", "Pemasukan pendaftaran & event tercatat otomatis. Honor tercatat saat ditandai dibayar." + (S.pemilik && GABUNG ? " TOEFL Prediction & sekolah ikut dihitung otomatis dari sistem TOEFL." : "")) +
    '<div class="tabs">' + [["transaksi", "Transaksi"], ["bayar", "Pembayaran masuk"], ["tagihan", "Tagihan & piutang"], ["laporan", "Laporan"]].map(function (t) { return '<a href="#/a/uang/' + t[0] + '" class="' + (t[0] === tab ? "on" : "") + '">' + t[1] + "</a>"; }).join("") + '</div><div id="isi"><div class="kosong">Memuat…</div></div>';
  ({ transaksi: uTransaksi, bayar: uBayar, tagihan: uTagihan, laporan: uLaporan }[tab] || uTransaksi)($("#isi"), p.slice(1), el, p);
}
function uTransaksi(el, p) {
  var b = /^\d{4}-\d{2}$/.test(p[0] || "") ? p[0] : bulanIni();
  Promise.all([run("keuangan", S.token, b), dataToefl()]).then(function (hs) {
    var k = gabungKeuangan(hs[0], hs[1]);
    el.innerHTML = '<div class="row sp" style="margin-bottom:12px"><div class="row"><a class="btn g sm" href="#/a/uang/transaksi/' + geserBulan(b, -1) + '">‹</a><b style="min-width:130px;text-align:center">' + namaBulan(b) + '</b><a class="btn g sm" href="#/a/uang/transaksi/' + geserBulan(b, 1) + '">›</a></div><div class="row"><button class="g sm" id="csv">Unduh CSV</button><button class="sm ok" id="masuk">+ Pemasukan</button><button class="sm no" id="keluar">+ Pengeluaran</button></div></div>' +
      '<div class="grid g4"><div class="stat"><span class="muted">Pemasukan</span><b style="color:var(--hijau)">' + rp(k.masuk) + '</b></div><div class="stat"><span class="muted">Pengeluaran</span><b style="color:var(--merah)">' + rp(k.keluar) + '</b></div><div class="stat"><span class="muted">Laba</span><b>' + rp(k.laba) + '</b></div><a class="stat klik" href="#/a/uang/tagihan" style="text-decoration:none;color:inherit"><span class="muted">Piutang (semua)</span><b style="color:var(--kuning)">' + rp(k.piutang) + "</b></a></div>" +
      (k.toeflGagal ? '<div class="kartu" style="margin-top:14px;border-color:var(--kuning)"><span class="kecil">⚠️ Data TOEFL & sekolah belum termuat, angka di atas baru dari aplikasi kelas. Muat ulang halaman.</span></div>' : "") +
      (k.adaToefl && !k.toeflGagal ? '<div class="kartu" style="margin-top:14px"><h3>Pemasukan per sumber</h3><div class="grid g3" style="margin-top:10px"><div><span class="muted">Kelas & lainnya</span><div class="harga">' + rp(k.sumber.kelas) + '</div></div><div><span class="muted">TOEFL Prediction perorangan</span><div class="harga">' + rp(k.sumber.toefl) + '</div></div><div><span class="muted">Sekolah (bagian Kelaskampus)</span><div class="harga">' + rp(k.sumber.sekolah) + "</div></div></div>" + (k.sumber.kotor ? '<p class="muted kecil" style="margin-top:8px">Sekolah: total kotor ' + rp(k.sumber.kotor) + " · bagian mitra " + rp(k.sumber.mitra) + " · kas sekolah " + rp(k.sumber.kas) + ". Yang dihitung sebagai pemasukan hanya bagian Kelaskampus.</p>" : "") + "</div>" : "") +
      (k.kategori.length ? '<div class="kartu" style="margin-top:14px"><h3>Per kategori</h3><div class="col g6" style="margin-top:8px">' + k.kategori.map(function (c) { var mx = Math.max.apply(null, k.kategori.map(function (x) { return x.jumlah; })); return '<div class="row" style="flex-wrap:nowrap"><span style="width:170px" class="kecil">' + (c.jenis === "Masuk" ? "⬆ " : "⬇ ") + esc(c.kategori) + '</span><div class="bar" style="flex:1"><i style="width:' + Math.round(c.jumlah / mx * 100) + "%;background:" + (c.jenis === "Masuk" ? "var(--hijau)" : "var(--merah)") + '"></i></div><b class="kecil" style="width:110px;text-align:right">' + rp(c.jumlah) + "</b></div>"; }).join("") + "</div></div>" : "") +
      '<div class="kartu" style="margin-top:14px;padding:6px 12px"><div class="tabel">' + (k.list.length ? "<table><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class='kanan'>Jumlah</th><th></th></tr>" + k.list.map(function (t) {
        return "<tr><td>" + tgl(t.tanggal, false) + "</td><td>" + esc(t.keterangan) + (t.luar ? ' <span class="pill kuning">dari sistem TOEFL</span>' : t.otomatis ? ' <span class="pill biru">otomatis</span>' : "") + (t.buktiFile ? ' <button class="g xs" data-ubk="' + t.id + '">📎 Bukti</button>' : t.bukti && !t.otomatis ? " " + tautan(t.bukti, "nota") : "") + (t.catatan ? '<br><span class="muted kecil">' + esc(t.catatan) + "</span>" : "") + "</td><td>" + esc(t.kategori) + '</td><td class="kanan" style="font-weight:700;color:' + (t.jenis === "Masuk" ? "var(--hijau)" : "var(--merah)") + '">' + (t.jenis === "Masuk" ? "+" : "−") + rp(t.jumlah) + "</td><td>" + (t.otomatis || t.luar ? "" : '<button class="g xs" data-ub="' + t.id + '">Ubah</button>') + "</td></tr>";
      }).join("") + "</table>" : '<div class="kosong">Belum ada transaksi bulan ini.</div>') + "</div></div>";
    var KAT = { Masuk: ["Pendaftaran", "Event", "Penjualan buku/e-book", "Lainnya"], Keluar: ["Honor pengajar", "Iklan & promosi", "Langganan tools", "Operasional", "Gaji staf", "Peralatan", "Lainnya"] };
    function form(t) {
      var m = modal('<h2 style="font-size:18px">' + (t.id ? "Ubah" : "Catat") + " " + (t.jenis === "Masuk" ? "pemasukan" : "pengeluaran") + '</h2><div class="grid g2"><label>Tanggal<input id="tg" type="date" value="' + esc(t.tanggal || hariIni()) + '"></label><label>Jumlah (Rp)<input id="jm" type="number" value="' + esc(t.jumlah || "") + '"></label></div><label>Kategori<input id="kt" list="dk" value="' + esc(t.kategori || "") + '"><datalist id="dk">' + KAT[t.jenis].map(function (c) { return "<option>" + esc(c) + "</option>"; }).join("") + '</datalist></label><label>Keterangan<input id="ket" value="' + esc(t.keterangan || "") + '"></label><label>Bukti transfer / nota <span class="muted">(opsional · foto atau PDF)</span><input id="bkf" type="file" accept="image/*,application/pdf"></label>' + (t.bukti ? '<div class="row kecil" id="bklama"><span class="muted">Bukti tersimpan:</span>' + (t.buktiFile ? '<button class="g xs" id="bklihat">Lihat</button>' : tautan(t.bukti, "Buka ↗")) + '<button class="g xs" id="bkhapus">Hapus bukti</button></div>' : "") + '<label>Catatan <span class="muted">(opsional)</span><textarea id="ctt" rows="2" placeholder="mis. transfer ke rekening BCA a.n. …, untuk iklan minggu 1">' + esc(t.catatan || "") + '</textarea></label><div class="row sp">' + (t.id ? '<button class="no sm" id="hapus">Hapus</button>' : "<span></span>") + '<div class="row"><button class="g" data-tutup>Batal</button><button id="y">Simpan</button></div></div>');
      var hapusBk = false;
      if ($("#bklihat", m)) $("#bklihat", m).onclick = function () { lihatBukti("uang", t.id, this); };
      if ($("#bkhapus", m)) $("#bkhapus", m).onclick = function () { hapusBk = true; $("#bklama", m).innerHTML = '<span class="muted">Bukti akan dihapus saat disimpan.</span>'; };
      $("#y", m).onclick = function () {
        var f = $("#bkf", m).files[0], b = this;
        var d = { id: t.id, jenis: t.jenis, tanggal: $("#tg", m).value, jumlah: $("#jm", m).value, kategori: $("#kt", m).value, keterangan: $("#ket", m).value, catatan: $("#ctt", m).value, hapusBukti: hapusBk };
        tombol(b, (f ? bacaFile(f).then(function (u) { d.file = u; d.namaFile = f.name; }, function (e) { toast(e.message, true); throw e; }) : Promise.resolve()).then(function () { return run("simpanTransaksi", S.token, d); })).then(function () { m.remove(); uTransaksi(el, p); }).catch(function () {});
      };
      if ($("#hapus", m)) $("#hapus", m).onclick = function () { tanya("Hapus transaksi ini?", "Hapus").then(function () { run("hapusTransaksi", S.token, t.id).then(function () { m.remove(); uTransaksi(el, p); }); }); };
    }
    $("#masuk").onclick = function () { form({ jenis: "Masuk" }); };
    $("#keluar").onclick = function () { form({ jenis: "Keluar" }); };
    $$("[data-ub]", el).forEach(function (x) { x.onclick = function () { form(k.list.filter(function (t) { return t.id === x.dataset.ub; })[0]); }; });
    $$("[data-ubk]", el).forEach(function (x) { x.onclick = function () { lihatBukti("uang", x.dataset.ubk, x); }; });
    $("#csv").onclick = function () { unduhCSV("keuangan-" + b + ".csv", [["Tanggal", "Jenis", "Sumber", "Kategori", "Keterangan", "Catatan", "Jumlah", "Ada bukti", "Dicatat oleh"]].concat(k.list.map(function (t) { return [t.tanggal, t.jenis, t.sumber || "Aplikasi kelas", t.kategori, t.keterangan, t.catatan || "", t.jumlah, t.bukti ? "Ya" : "", t.oleh]; }))); };
  }).catch(gagal(el));
}
function uBayar(el) {
  run("bayarList", S.token).then(function (l) {
    var mn = l.filter(function (b) { return b.status === "Menunggu"; }), lain = l.filter(function (b) { return b.status !== "Menunggu"; }).slice(0, 40);
    el.innerHTML = "<h3 style='margin-bottom:10px'>Menunggu dicek (" + mn.length + ")</h3>" + (mn.length ? mn.map(function (b) {
      return '<div class="kartu row sp" style="margin-bottom:10px"><div><b>' + esc(b.siswa) + '</b><br><span class="muted">' + esc(b.keterangan) + " · " + tgl(b.dikirim) + '</span></div><div class="row"><b>' + rp(b.jumlah) + '</b><button class="g sm" data-bk="' + b.id + '">Lihat bukti</button><button class="ok sm" data-ok="' + b.id + '">Terima</button><button class="no sm" data-no="' + b.id + '">Tolak</button></div></div>';
    }).join("") : '<div class="kosong">Tidak ada pembayaran menunggu.</div>') +
      "<h3 style='margin:16px 0 10px'>Riwayat</h3><div class='kartu' style='padding:6px 12px'><div class='tabel'>" + (lain.length ? "<table><tr><th>Siswa</th><th>Keterangan</th><th>Status</th><th class='kanan'>Jumlah</th></tr>" + lain.map(function (b) { return "<tr><td>" + esc(b.siswa) + '<br><span class="muted">' + tgl(b.dikirim) + "</span></td><td>" + esc(b.keterangan) + "</td><td>" + pill(b.status) + '</td><td class="kanan">' + rp(b.jumlah) + "</td></tr>"; }).join("") + "</table>" : '<div class="kosong">Belum ada.</div>') + "</div></div>";
    $$("[data-bk]", el).forEach(function (x) { x.onclick = function () { lihatBukti("bayar", x.dataset.bk, x); }; });
    $$("[data-ok]", el).forEach(function (x) { x.onclick = function () { tombol(x, run("prosesBayar", S.token, x.dataset.ok, "terima")).then(function () { toast("Pembayaran diterima & dicatat ✓"); uBayar(el); }).catch(function () {}); }; });
    $$("[data-no]", el).forEach(function (x) { x.onclick = function () { tanya("Tolak pembayaran ini? Siswa bisa mengirim ulang bukti.", "Tolak").then(function () { run("prosesBayar", S.token, x.dataset.no, "tolak", "").then(function () { uBayar(el); }); }); }; });
  }).catch(gagal(el));
}
function uTagihan(el) {
  run("tagihanList", S.token).then(function (l) {
    var belum = l.filter(function (t) { return t.status === "Belum"; }), hari = hariIni();
    el.innerHTML = '<div class="row sp" style="margin-bottom:12px"><span class="muted">' + belum.length + " tagihan belum lunas · total " + rp(belum.reduce(function (n, t) { return n + t.jumlah; }, 0)) + '</span><button class="sm" id="baru">+ Tagihan manual</button></div><div class="kartu" style="padding:6px 12px"><div class="tabel">' + (l.length ? "<table><tr><th>Siswa</th><th>Keterangan</th><th>Jatuh tempo</th><th class='kanan'>Jumlah</th><th>Status</th><th></th></tr>" + l.map(function (t) {
      var telat = t.status === "Belum" && t.jatuhTempo <= hari;
      var psn = "Halo " + t.siswa + ", pengingat dari Kelaskampus 🙏\n\n" + t.keterangan + "\nJumlah: " + rp(t.jumlah) + "\nJatuh tempo: " + tgl(t.jatuhTempo, false) + "\n\nPembayaran & unggah bukti bisa langsung di aplikasi (menu Tagihan): " + urlApp("#/masuk/siswa") + "\nTerima kasih!";
      return "<tr><td><b>" + esc(t.siswa) + "</b></td><td>" + esc(t.keterangan) + (t.menunggu ? ' <span class="pill kuning">bukti dikirim</span>' : "") + '</td><td style="color:' + (telat ? "var(--merah);font-weight:700" : "inherit") + '">' + tgl(t.jatuhTempo, false) + '</td><td class="kanan">' + rp(t.jumlah) + "</td><td>" + pill(t.status) + '</td><td><div class="row g6" style="flex-wrap:nowrap">' + (t.status === "Belum" ? '<a class="btn ok xs" style="min-height:28px;font-size:12px" target="_blank" rel="noopener" href="' + waLink(t.wa, psn) + '">Ingatkan</a><button class="g xs" data-ls="' + t.id + '">Lunas</button>' : "") + "</div></td></tr>";
    }).join("") + "</table>" : '<div class="kosong">Belum ada tagihan.</div>') + "</div></div>";
    $$("[data-ls]", el).forEach(function (x) { x.onclick = function () { tanya("Tandai lunas tanpa bukti di aplikasi (mis. bayar tunai)? Catat pemasukannya manual di tab Transaksi.", "Tandai lunas").then(function () { run("simpanTagihan", S.token, { id: x.dataset.ls, status: "Lunas" }).then(function () { uTagihan(el); }); }); }; });
    $("#baru").onclick = function () {
      run("siswaList", S.token).then(function (ss) {
        var m = modal('<h2 style="font-size:18px">Tagihan manual</h2><label>Siswa<select id="s">' + opsi(ss.map(function (s) { return { v: s.id, t: s.nama + " · " + s.kode }; })) + '</select></label><label>Keterangan<input id="k" placeholder="mis. Perpanjangan kelas Januari"></label><div class="grid g2"><label>Jumlah (Rp)<input id="j" type="number"></label><label>Jatuh tempo<input id="t" type="date" value="' + hariIni() + '"></label></div><div class="row" style="justify-content:flex-end"><button class="g" data-tutup>Batal</button><button id="y">Simpan</button></div>');
        $("#y", m).onclick = function () { tombol(this, run("simpanTagihan", S.token, { siswaId: $("#s", m).value, keterangan: $("#k", m).value, jumlah: $("#j", m).value, jatuhTempo: $("#t", m).value })).then(function () { m.remove(); uTagihan(el); }).catch(function () {}); };
      });
    };
  }).catch(gagal(el));
}
function uLaporan(el, p) {
  var th = /^\d{4}$/.test(p[0] || "") ? p[0] : hariIni().slice(0, 4);
  Promise.all([run("laporan", S.token, th), dataToefl()]).then(function (hs) {
    var l = hs[0];
    itemToefl(hs[1], th).forEach(function (t) { var b = l.bulan[Number(t.tanggal.slice(5, 7)) - 1]; if (b) b.masuk += t.jumlah; });
    var mx = Math.max(1, Math.max.apply(null, l.bulan.map(function (b) { return Math.max(b.masuk, b.keluar); })));
    var tm = l.bulan.reduce(function (n, b) { return n + b.masuk; }, 0), tk = l.bulan.reduce(function (n, b) { return n + b.keluar; }, 0);
    el.innerHTML = '<div class="row sp" style="margin-bottom:12px"><div class="row"><a class="btn g sm" href="#/a/uang/laporan/' + (+th - 1) + '">‹</a><b>' + th + '</b><a class="btn g sm" href="#/a/uang/laporan/' + (+th + 1) + '">›</a></div><button class="g sm" id="csv">Unduh CSV</button></div>' +
      '<div class="grid g3"><div class="stat"><span class="muted">Pemasukan ' + th + '</span><b style="color:var(--hijau)">' + rp(tm) + '</b></div><div class="stat"><span class="muted">Pengeluaran ' + th + '</span><b style="color:var(--merah)">' + rp(tk) + '</b></div><div class="stat"><span class="muted">Laba ' + th + "</span><b>" + rp(tm - tk) + "</b></div></div>" +
      '<div class="kartu" style="margin-top:14px"><div class="row sp"><h3>Per bulan</h3><span class="muted kecil"><span class="pill biru">Masuk</span> <span class="pill merah">Keluar</span></span></div><div class="chart">' + l.bulan.map(function (b, i) { return '<div class="k" title="' + namaBulan(b.bulan) + ": +" + rp(b.masuk) + " / −" + rp(b.keluar) + '"><div class="bb"><i class="m" style="height:' + (b.masuk / mx * 100) + '%"></i><i class="x" style="height:' + (b.keluar / mx * 100) + '%"></i></div><span>' + BULAN_S[i] + "</span></div>"; }).join("") + "</div></div>" +
      '<div class="grid g2" style="margin-top:14px"><div class="kartu col"><h3>Pendaftar per program</h3>' + (l.program.length ? l.program.map(function (x) { return '<div class="row sp"><span>' + esc(x.program) + '</span><span><b>' + x.siswa + '</b> siswa · ' + rp(x.nilai) + "</span></div>"; }).join("") : '<div class="kosong">Belum ada.</div>') + "</div>" +
      '<div class="kartu col"><h3>Sumber pendaftar</h3><p class="muted kecil">Dari pertanyaan "Tahu Kelaskampus dari mana?"</p>' + (l.sumber.length ? l.sumber.map(function (x) { var t = l.sumber.reduce(function (n, y) { return n + y.jumlah; }, 0); return '<div class="row" style="flex-wrap:nowrap"><span style="width:130px" class="kecil">' + esc(x.sumber) + '</span><div class="bar" style="flex:1"><i style="width:' + Math.round(x.jumlah / t * 100) + '%"></i></div><b class="kecil" style="width:40px;text-align:right">' + x.jumlah + "</b></div>"; }).join("") : '<div class="kosong">Belum ada.</div>') + "</div></div>";
    $("#csv").onclick = function () { unduhCSV("laporan-" + th + ".csv", [["Bulan", "Pemasukan", "Pengeluaran", "Laba"]].concat(l.bulan.map(function (b) { return [b.bulan, b.masuk, b.keluar, b.masuk - b.keluar]; }))); };
  }).catch(gagal(el));
}
var BULAN_S = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

// ================= EVENT =================
function vEvent(el, p) {
  if (p[0]) return vEventDetail(el, p[0]);
  el.innerHTML = kepala("Event", "Webinar, workshop, try out, Tes TOEFL, kelas gratis.", '<button class="sm" id="baru">+ Event baru</button>') + '<div id="isi" class="grid g2"><div class="kosong">Memuat…</div></div>';
  run("eventList", S.token).then(function (l) {
    $("#isi").innerHTML = l.length ? l.map(function (e) {
      return '<a class="kartu klik col" href="#/a/event/' + e.id + '" style="text-decoration:none;color:inherit"><div class="row sp"><span class="pill kuning">' + esc(e.jenis || "Event") + "</span>" + pill(e.status) + "</div><h3>" + esc(e.judul) + '</h3><span class="muted">' + tgl(e.tanggal) + " · " + esc(e.tempat || "-") + '</span><div class="row sp"><span class="tebal">' + (e.harga ? rp(e.harga) : "Gratis") + '</span><span class="muted">👥 ' + e.terisi + (e.kuota ? "/" + e.kuota : "") + "</span></div></a>";
    }).join("") : '<div class="kosong">Belum ada event.</div>';
  }).catch(gagal($("#isi")));
  $("#baru").onclick = function () { formEvent(null, function (r) { location.hash = "#/a/event/" + r.id; }); };
}
function formEvent(e, selesai) {
  e = e || { status: "Tutup", pertanyaan: [] };
  var m = modal('<h2 style="font-size:18px">' + (e.id ? "Ubah event" : "Event baru") + '</h2><label>Judul<input id="jd" value="' + esc(e.judul || "") + '"></label><div class="grid g3"><label>Jenis<input id="js" list="dj" value="' + esc(e.jenis || "") + '"><datalist id="dj"><option>Webinar</option><option>Workshop</option><option>Try out</option><option>Tes TOEFL</option><option>Kelas gratis</option><option>Seminar</option></datalist></label><label>Tanggal & jam<input id="tg" type="datetime-local" value="' + esc((e.tanggal || "").replace(" ", "T")) + '"></label><label>Status<select id="st">' + opsi([{ v: "Buka", t: "Buka pendaftaran" }, { v: "Tutup", t: "Tutup" }, { v: "Selesai", t: "Selesai" }, { v: "Arsip", t: "Arsip" }], e.status) + "</select></label></div>" +
    '<div class="grid g3"><label>Tempat / link<input id="tp" value="' + esc(e.tempat || "") + '" placeholder="Zoom / alamat"></label><label>Kuota<input id="kq" type="number" value="' + esc(e.kuota || "") + '"></label><label>Harga (Rp, 0 = gratis)<input id="hg" type="number" value="' + esc(e.harga || 0) + '"></label></div><label>Link poster <span class="muted">(gambar, opsional)</span><input id="ps" value="' + esc(e.poster || "") + '"></label><label>Deskripsi<textarea id="ds">' + esc(e.deskripsi || "") + '</textarea></label><div class="col g6"><b style="font-size:13px">Pertanyaan tambahan</b><div id="pq" class="col g6"></div></div><div class="row" style="justify-content:flex-end"><button class="g" data-tutup>Batal</button><button id="y">Simpan</button></div>', true);
  var ambil = editorPertanyaan($("#pq", m), e.pertanyaan);
  $("#y", m).onclick = function () { tombol(this, run("simpanEvent", S.token, { id: e.id, judul: $("#jd", m).value, jenis: $("#js", m).value, tanggal: ($("#tg", m).value || "").replace("T", " "), status: $("#st", m).value, tempat: $("#tp", m).value, kuota: $("#kq", m).value, harga: $("#hg", m).value, poster: $("#ps", m).value, deskripsi: $("#ds", m).value, pertanyaan: ambil() })).then(function (r) { m.remove(); toast("Event disimpan ✓"); selesai(r); }).catch(function () {}); };
}
function vEventDetail(el, id) {
  Promise.all([run("eventList", S.token), run("pesertaList", S.token, id)]).then(function (r) {
    var e = r[0].filter(function (x) { return x.id === id; })[0]; if (!e) throw new Error("Event tidak ditemukan.");
    var ps = r[1], link = urlApp("#/event/" + e.id), hadir = ps.filter(function (x) { return x.hadir; }).length;
    el.innerHTML = '<a href="#/a/event" class="muted">← Semua event</a>' + kepala(e.judul, esc(e.jenis || "Event") + " · " + tgl(e.tanggal) + " · " + esc(e.tempat || "-"), pill(e.status) + '<button class="g sm" id="ubah">Ubah</button><button class="g sm" id="salin">Salin link daftar</button><button class="sm" id="ci">📷 Check-in</button>') +
      '<div class="grid g4"><div class="stat"><span class="muted">Terdaftar</span><b>' + ps.filter(function (x) { return x.status === "Terdaftar"; }).length + '</b></div><div class="stat"><span class="muted">Menunggu bayar</span><b>' + ps.filter(function (x) { return x.status === "Menunggu"; }).length + '</b></div><div class="stat"><span class="muted">Hadir</span><b>' + hadir + '</b></div><div class="stat"><span class="muted">Pemasukan</span><b>' + rp(ps.filter(function (x) { return x.status === "Terdaftar"; }).reduce(function (n, x) { return n + x.total; }, 0)) + "</b></div></div>" +
      '<div class="kartu" style="margin-top:14px;padding:6px 12px"><div class="row sp" style="padding:8px 4px"><h3>Peserta</h3><div class="row g6"><button class="g sm" id="csv">Unduh CSV</button>' + (hadir ? '<button class="sm navy" id="sert">Terbitkan sertifikat (' + hadir + " hadir)</button>" : "") + '</div></div><div class="tabel">' + (ps.length ? "<table><tr><th>Peserta</th><th>Kode</th><th>Status</th><th>Hadir</th><th></th></tr>" + ps.map(function (x) {
        return "<tr><td><b>" + esc(x.nama) + '</b><br><span class="muted">' + esc(x.wa) + "</span></td><td>" + esc(x.kode) + "</td><td>" + pill(x.status) + "</td><td>" + (x.hadir ? "✓ " + esc(x.hadir.slice(11)) : "-") + '</td><td><div class="row g6" style="flex-wrap:nowrap">' + (x.status === "Menunggu" ? (x.bukti ? '<button class="g xs" data-bk="' + x.id + '">Bukti</button>' : "") + '<button class="ok xs" data-ok="' + x.id + '">Terima</button><button class="no xs" data-no="' + x.id + '">Tolak</button>' : "") + (x.status === "Terdaftar" && !x.hadir ? '<button class="g xs" data-hd="' + esc(x.kode) + '">Hadir</button>' : "") + "</div></td></tr>";
      }).join("") + "</table>" : '<div class="kosong">Belum ada peserta. Bagikan link: ' + esc(link) + "</div>") + "</div></div>";
    var ulang = function () { vEventDetail(el, id); };
    $("#ubah").onclick = function () { formEvent(e, ulang); };
    $("#salin").onclick = function () { navigator.clipboard.writeText(link).then(function () { toast("Link pendaftaran disalin ✓"); }); };
    $$("[data-bk]", el).forEach(function (x) { x.onclick = function () { lihatBukti("peserta", x.dataset.bk, x); }; });
    $$("[data-ok]", el).forEach(function (x) { x.onclick = function () { tombol(x, run("prosesPeserta", S.token, x.dataset.ok, "terima")).then(function (r) {
      var m = modal('<h2 style="font-size:17px">Peserta diterima ✓</h2><p>' + esc(r.nama) + " · kode <b>" + esc(r.kode) + '</b></p><div class="row"><a class="btn ok" target="_blank" rel="noopener" href="' + waLink(r.wa, "Halo " + r.nama + ", pembayaran untuk " + r.event + " sudah kami terima ✓\nKode peserta: " + r.kode + "\nTunjukkan kode ini saat check-in. Sampai jumpa!") + '">Kabari via WhatsApp</a><button class="g" data-tutup>Tutup</button></div>');
      $$("[data-tutup]", m).forEach(function (b) { b.addEventListener("click", ulang); });
    }).catch(function () {}); }; });
    $$("[data-no]", el).forEach(function (x) { x.onclick = function () { tanya("Tolak peserta ini?", "Tolak").then(function () { run("prosesPeserta", S.token, x.dataset.no, "tolak").then(ulang); }); }; });
    $$("[data-hd]", el).forEach(function (x) { x.onclick = function () { run("checkin", S.token, x.dataset.hd, id).then(function (r) { toast(r.nama + " hadir ✓"); ulang(); }); }; });
    $("#csv").onclick = function () { unduhCSV("peserta-" + e.judul + ".csv", [["Kode", "Nama", "WhatsApp", "Email", "Status", "Hadir"].concat(e.pertanyaan.map(function (q) { return q.label; }))].concat(ps.map(function (x) { return [x.kode, x.nama, x.wa, x.email, x.status, x.hadir].concat(e.pertanyaan.map(function (q) { return x.jawaban[q.label] || ""; })); }))); };
    if ($("#sert")) $("#sert").onclick = function () { tanya("Terbitkan sertifikat untuk semua peserta yang hadir?", "Terbitkan").then(function () { run("sertifikatEvent", S.token, id).then(function (l) {
      modal('<h2 style="font-size:18px">' + l.length + ' sertifikat baru</h2><p class="muted">Kirim link sertifikat ke peserta.</p>' + l.map(function (c) { return '<div class="row sp"><span>' + esc(c.nama) + '</span><div class="row g6"><a href="#/sertifikat/' + esc(c.kode) + '" target="_blank">' + esc(c.kode) + '</a><a class="btn ok xs" style="min-height:28px;font-size:12px" target="_blank" rel="noopener" href="' + waLink(c.wa, "Halo " + c.nama + ", terima kasih sudah hadir di " + e.judul + "! Ini sertifikat kamu: " + urlApp("#/sertifikat/" + c.kode)) + '">WA</a></div></div>'; }).join("") + '<button data-tutup>Tutup</button>');
    }); }); };
    $("#ci").onclick = function () { checkinModal(id, ulang); };
  }).catch(gagal(el));
}
function checkinModal(eventId, selesai) {
  var m = modal('<div class="row sp"><h2 style="font-size:18px">Check-in peserta</h2><button class="g sm" data-tutup>Selesai</button></div><div id="cam" style="width:100%;border-radius:12px;overflow:hidden;background:#000;min-height:40px"></div><div class="row" style="flex-wrap:nowrap"><input id="kd" placeholder="Ketik kode, mis. EV-1234" style="text-transform:uppercase"><button id="ok">Check-in</button></div><div id="hs" class="col g6"></div>');
  var scan = null, terakhir = "";
  function cek(kode) {
    kode = String(kode || "").trim().toUpperCase(); if (!kode || kode === terakhir) return; terakhir = kode; setTimeout(function () { terakhir = ""; }, 3000);
    api("checkin", S.token, kode, eventId).then(function (r) { $("#hs", m).insertAdjacentHTML("afterbegin", '<div class="info ' + (r.sudah ? "kuning" : "hijau") + '">' + (r.sudah ? "Sudah check-in: " : "✓ Hadir: ") + "<b>" + esc(r.nama) + "</b> (" + esc(r.kode) + ")</div>"); })
      .catch(function (e) { $("#hs", m).insertAdjacentHTML("afterbegin", '<div class="info merah">' + esc(kode) + ": " + esc(e.message) + "</div>"); });
  }
  $("#ok", m).onclick = function () { cek($("#kd", m).value); $("#kd", m).value = ""; };
  $("#kd", m).onkeydown = function (e) { if (e.key === "Enter") $("#ok", m).click(); };
  muatScript("https://cdn.jsdelivr.net/npm/html5-qrcode@2.3.8/html5-qrcode.min.js").then(function () {
    scan = new window.Html5Qrcode("cam");
    return scan.start({ facingMode: "environment" }, { fps: 8, qrbox: 220 }, function (t) { cek(t); });
  }).catch(function () { $("#cam", m).outerHTML = '<p class="muted">Kamera tidak tersedia — ketik kode peserta.</p>'; });
  var tutup = function () { if (scan) scan.stop().catch(function () {}); selesai(); };
  $$("[data-tutup]", m).forEach(function (b) { b.addEventListener("click", tutup); });
}

// ================= CALON SISWA (CRM) =================
function vCrm(el) {
  var ST = ["Baru", "Follow up", "Tertarik", "Daftar", "Batal"];
  el.innerHTML = kepala("Calon siswa", "Catat yang bertanya tapi belum mendaftar. Otomatis jadi \"Daftar\" saat mereka mendaftar dengan nomor yang sama.", '<button class="sm" id="baru">+ Calon siswa</button>') + '<div id="isi"><div class="kosong">Memuat…</div></div>';
  run("leadsList", S.token).then(function (l) {
    var hari = hariIni();
    $("#isi").innerHTML = '<div class="grid g4" style="margin-bottom:14px">' + ST.map(function (s) { return '<div class="stat"><span class="muted">' + s + "</span><b>" + l.filter(function (x) { return x.status === s; }).length + "</b></div>"; }).join("") + '</div><div class="kartu" style="padding:6px 12px"><div class="tabel">' + (l.length ? "<table><tr><th>Nama</th><th>Minat</th><th>Sumber</th><th>Follow up</th><th>Status</th><th></th></tr>" + l.map(function (x) {
      return "<tr><td><b>" + esc(x.nama || "-") + '</b><br><a target="_blank" rel="noopener" href="' + waLink(x.wa, "Halo " + (x.nama || "") + ", ") + '">' + esc(x.wa) + "</a>" + (x.catatan ? '<br><span class="muted kecil">' + esc(x.catatan) + "</span>" : "") + "</td><td>" + esc(x.minat || "-") + "</td><td>" + esc(x.sumber || "-") + '</td><td style="' + (x.followUp && x.followUp <= hari && ["Baru", "Follow up", "Tertarik"].indexOf(x.status) >= 0 ? "color:var(--merah);font-weight:700" : "") + '">' + (x.followUp ? tgl(x.followUp, false) : "-") + "</td><td>" + pill(x.status) + '</td><td><button class="g xs" data-ub="' + x.id + '">Ubah</button></td></tr>';
    }).join("") + "</table>" : '<div class="kosong">Belum ada data calon siswa.</div>') + "</div></div>";
    function form(x) {
      x = x || { status: "Baru" };
      var m = modal('<h2 style="font-size:18px">Calon siswa</h2><div class="grid g2"><label>Nama<input id="nm" value="' + esc(x.nama || "") + '"></label><label>WhatsApp<input id="wa" value="' + esc(x.wa || "") + '"></label></div><div class="grid g2"><label>Minat program<input id="mn" value="' + esc(x.minat || "") + '"></label><label>Sumber<input id="sb" list="ds" value="' + esc(x.sumber || "") + '"><datalist id="ds"><option>Instagram</option><option>TikTok</option><option>YouTube</option><option>WhatsApp</option><option>Teman</option><option>Sekolah</option></datalist></label></div><div class="grid g2"><label>Status<select id="st">' + opsi(ST, x.status) + '</select></label><label>Follow up berikutnya<input id="fu" type="date" value="' + esc(x.followUp || "") + '"></label></div><label>Catatan<textarea id="ct">' + esc(x.catatan || "") + '</textarea></label><div class="row sp">' + (x.id ? '<button class="no sm" id="hapus">Hapus</button>' : "<span></span>") + '<div class="row"><button class="g" data-tutup>Batal</button><button id="y">Simpan</button></div></div>');
      $("#y", m).onclick = function () { tombol(this, run("simpanLead", S.token, { id: x.id, nama: $("#nm", m).value, wa: $("#wa", m).value, minat: $("#mn", m).value, sumber: $("#sb", m).value, status: $("#st", m).value, followUp: $("#fu", m).value, catatan: $("#ct", m).value })).then(function () { m.remove(); vCrm(el); }).catch(function () {}); };
      if ($("#hapus", m)) $("#hapus", m).onclick = function () { tanya("Hapus data ini?", "Hapus").then(function () { run("hapusLead", S.token, x.id).then(function () { m.remove(); vCrm(el); }); }); };
    }
    $("#baru").onclick = function () { form(); };
    $$("[data-ub]", el).forEach(function (b) { b.onclick = function () { form(l.filter(function (x) { return x.id === b.dataset.ub; })[0]); }; });
  }).catch(gagal($("#isi")));
}

// ================= PEMILIK: ADMIN, PENGATURAN, LOG =================
var NAMA_HAK = { pendaftaran: "Pendaftaran", siswa: "Siswa", kelas: "Kelas & sesi", program: "Program & form", pengajar: "Pengajar", honor: "Honor", keuangan: "Keuangan", event: "Event", crm: "Calon siswa" };
function vStaf(el) {
  el.innerHTML = kepala("Admin & akses", "Tambahkan admin pembantu dengan akses terbatas.", '<button class="sm" id="baru">+ Admin pembantu</button>') + '<div id="isi" class="grid g2"><div class="kosong">Memuat…</div></div>';
  run("adminList", S.token).then(function (l) {
    $("#isi").innerHTML = l.map(function (a) {
      return '<div class="kartu col"><div class="row sp"><div><h3>' + esc(a.nama) + '</h3><span class="muted">@' + esc(a.username) + "</span></div>" + (a.peran === "Pemilik" ? '<span class="pill biru">Pemilik</span>' : a.aktif ? pill("Aktif") : pill("Nonaktif")) + "</div>" +
        '<div class="row g6">' + (a.peran === "Pemilik" ? '<span class="muted kecil">Semua akses</span>' : a.hak.map(function (h) { return '<span class="pill">' + esc(NAMA_HAK[h] || h) + "</span>"; }).join("") || '<span class="muted kecil">Belum ada akses</span>') + "</div>" +
        (a.peran === "Pemilik" ? "" : '<div class="row g6"><button class="g sm" data-ub="' + a.id + '">Ubah akses</button><button class="g sm" data-pin="' + a.id + '">Reset PIN</button></div>') + "</div>";
    }).join("");
    function form(a) {
      a = a || { hak: ["pendaftaran"], aktif: true };
      var m = modal('<h2 style="font-size:18px">' + (a.id ? "Ubah admin" : "Admin pembantu baru") + '</h2><div class="grid g2"><label>Nama<input id="nm" value="' + esc(a.nama || "") + '"></label><label>Username<input id="un" value="' + esc(a.username || "") + '"></label></div><div class="col g6"><b style="font-size:13px">Akses menu</b><div class="grid g3" style="gap:6px">' + Object.keys(NAMA_HAK).map(function (h) { return '<label class="cek"><input type="checkbox" class="hk" value="' + h + '"' + (a.hak.indexOf(h) >= 0 ? " checked" : "") + ">" + NAMA_HAK[h] + "</label>"; }).join("") + '</div><span class="muted kecil">Menu Admin & akses, Pengaturan, dan Riwayat hanya untuk pemilik.</span></div>' + (a.id ? '<label class="cek"><input type="checkbox" id="ak"' + (a.aktif ? " checked" : "") + ">Aktif</label>" : "") + '<div class="row" style="justify-content:flex-end"><button class="g" data-tutup>Batal</button><button id="y">Simpan</button></div>');
      $("#y", m).onclick = function () { tombol(this, run("simpanAdmin", S.token, { id: a.id, nama: $("#nm", m).value, username: $("#un", m).value, hak: $$(".hk:checked", m).map(function (c) { return c.value; }), aktif: $("#ak", m) ? $("#ak", m).checked : true })).then(function (r) { m.remove(); if (r.pin) tampilPinAdmin(r); vStaf(el); }).catch(function () {}); };
    }
    function tampilPinAdmin(r) { modal('<h2 style="font-size:18px">Akses admin</h2><div class="info">Link: ' + esc(urlApp("#/masuk/admin")) + "<br>Username: <b>" + esc(r.username) + "</b><br>PIN: <b>" + esc(r.pin) + '</b></div><p class="muted">PIN hanya tampil sekali. Sampaikan secara pribadi.</p><button data-tutup>Tutup</button>'); }
    $("#baru").onclick = function () { form(); };
    $$("[data-ub]", el).forEach(function (b) { b.onclick = function () { form(l.filter(function (a) { return a.id === b.dataset.ub; })[0]); }; });
    $$("[data-pin]", el).forEach(function (b) { b.onclick = function () { tanya("Buat PIN baru untuk admin ini?", "Buat PIN").then(function () { run("pinAdmin", S.token, b.dataset.pin).then(tampilPinAdmin); }); }; });
  }).catch(gagal($("#isi")));
}
function vAtur(el) {
  run("pengaturan", S.token).then(function (c) {
    var wajib = (c.LAPORAN_WAJIB || "catatan,dokumentasi,kehadiran").split(",");
    el.innerHTML = kepala("Pengaturan", "Berlaku untuk seluruh aplikasi.") + '<div class="grid g2" style="align-items:start"><div class="kartu col"><h3>Umum</h3><label>Nama lembaga<input id="NAMA" value="' + esc(c.NAMA || "Kelaskampus Academy") + '"></label><label>WhatsApp admin <span class="muted">(tombol "Kabari admin")</span><input id="WA_ADMIN" value="' + esc(c.WA_ADMIN) + '" placeholder="62812…"></label><label>Info pembayaran <span class="muted">(tampil di form daftar)</span><textarea id="INFO_BAYAR" placeholder="Transfer BCA 123… a.n. …">' + esc(c.INFO_BAYAR) + '</textarea></label><label>Alamat aplikasi<input id="APP_URL" value="' + esc(c.APP_URL || urlApp("")) + '"></label></div>' +
      '<div class="col"><div class="kartu col"><h3>Tarif honor per sesi</h3>' + c.tarif.map(function (t) { return '<label>' + esc(t.jenis) + ' (Rp)<input type="number" data-tarif="' + esc(t.jenis) + '" value="' + t.tarif + '"></label>'; }).join("") + '<p class="muted kecil">Tarif dikunci per sesi saat sesi dilaporkan. Perubahan tarif tidak mengubah sesi lama.</p></div>' +
      '<div class="kartu col"><h3>Laporan sesi & sertifikat</h3><div class="col g6"><b style="font-size:13px">Wajib diisi sebelum sesi Terlaksana</b>' + [["catatan", "Catatan materi"], ["dokumentasi", "Link dokumentasi"], ["kehadiran", "Kehadiran siswa"]].map(function (x) { return '<label class="cek"><input type="checkbox" class="lw" value="' + x[0] + '"' + (wajib.indexOf(x[0]) >= 0 ? " checked" : "") + ">" + x[1] + "</label>"; }).join("") + '</div><label>Minimal kehadiran untuk sertifikat (%)<input id="MIN_HADIR" type="number" value="' + esc(c.MIN_HADIR || 75) + '"></label><label>Nama penanda tangan<input id="TTD_NAMA" value="' + esc(c.TTD_NAMA || "Muhammad Taufik, S.S., M.Pd., Gr.") + '"></label><label>Jabatan<input id="TTD_JABATAN" value="' + esc(c.TTD_JABATAN || "Founder Kelaskampus Academy") + '"></label></div></div></div><button id="simpan" style="margin-top:14px">Simpan pengaturan</button>';
    $("#simpan").onclick = function () {
      var d = { tarif: $$("[data-tarif]").map(function (i) { return { jenis: i.dataset.tarif, tarif: i.value }; }), LAPORAN_WAJIB: $$(".lw:checked").map(function (c) { return c.value; }).join(",") };
      ["NAMA", "WA_ADMIN", "INFO_BAYAR", "APP_URL", "MIN_HADIR", "TTD_NAMA", "TTD_JABATAN"].forEach(function (k) { d[k] = $("#" + k).value; });
      tombol(this, run("simpanPengaturan", S.token, d)).then(function () { S.info = null; toast("Pengaturan disimpan ✓"); }).catch(function () {});
    };
  }).catch(gagal(el));
}
function vLog(el) {
  run("logList", S.token).then(function (l) {
    el.innerHTML = kepala("Riwayat aktivitas", "300 aktivitas terakhir (siapa melakukan apa).") + '<div class="kartu" style="padding:6px 12px"><div class="tabel">' + (l.length ? "<table><tr><th>Waktu</th><th>Oleh</th><th>Aktivitas</th></tr>" + l.map(function (x) { return "<tr><td class='kecil'>" + esc(x.waktu) + "</td><td>" + esc(x.oleh) + "</td><td><b>" + esc(x.aksi) + '</b><br><span class="muted">' + esc(x.detail) + "</span></td></tr>"; }).join("") + "</table>" : '<div class="kosong">Belum ada.</div>') + "</div></div>";
  }).catch(gagal(el));
}
})();
