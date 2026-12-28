/* Kelaskampus App — inti: data, tampilan dasar, halaman publik, masuk */
(function () {
"use strict";
var K = window.KK || {};
var S = window.S = { token: "", peran: "", nama: "", hak: [], pemilik: false, info: null };
try { Object.assign(S, JSON.parse(localStorage.getItem("kk_sesi") || "{}")); } catch (e) {}

// ---------- alat ----------
var $ = window.$ = function (q, el) { return (el || document).querySelector(q); };
var $$ = window.$$ = function (q, el) { return Array.prototype.slice.call((el || document).querySelectorAll(q)); };
var esc = window.esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
var rp = window.rp = function (n) { return "Rp" + Math.round(Number(n) || 0).toLocaleString("id-ID"); };
var BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
var HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
var tgl = window.tgl = function (s, jam) {
  if (!s) return "-"; var d = String(s), m = d.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}:\d{2}))?/); if (!m) return d;
  var dt = new Date(+m[1], +m[2] - 1, +m[3]);
  return HARI[dt.getDay()].slice(0, 3) + ", " + (+m[3]) + " " + BULAN[+m[2] - 1] + " " + m[1] + (jam !== false && m[4] ? " · " + m[4] : "");
};
var namaBulan = window.namaBulan = function (b) { var m = String(b).split("-"); return ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"][+m[1] - 1] + " " + m[0]; };
var hariIni = window.hariIni = function () { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
var bulanIni = window.bulanIni = function () { return hariIni().slice(0, 7); };
var geserBulan = window.geserBulan = function (b, n) { var p = b.split("-"), d = new Date(+p[0], +p[1] - 1 + n, 1); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); };
var app = window.appEl = function () { return $("#app"); };
var toast = window.toast = function (m, err) { var d = document.createElement("div"); d.textContent = m; if (err) d.className = "err"; $("#toast").appendChild(d); setTimeout(function () { d.remove(); }, err ? 5000 : 3000); };
var waLink = window.waLink = function (no, teks) { no = String(no || "").replace(/[^0-9]/g, "").replace(/^0/, "62"); return "https://wa.me/" + no + "?text=" + encodeURIComponent(teks || ""); };
var urlApp = window.urlApp = function (h) { return location.origin + location.pathname + (h || ""); };
var pill = window.pill = function (s) {
  var w = { Menunggu: "kuning", Disetujui: "hijau", Ditolak: "merah", Aktif: "hijau", Nonaktif: "merah", Terlaksana: "hijau", Dibatalkan: "merah", Dijadwalkan: "biru", Dibayar: "hijau", Layak: "kuning",
    "Tidak dibayar": "merah", Belum: "kuning", Lunas: "hijau", Diterima: "hijau", Buka: "hijau", Tutup: "", Selesai: "biru", Arsip: "", Terdaftar: "hijau", Hadir: "hijau", Izin: "kuning", Sakit: "kuning", Alpa: "merah",
    Baru: "biru", "Follow up": "kuning", Tertarik: "hijau", Daftar: "hijau", Batal: "merah", Masuk: "hijau", Keluar: "merah" }[s];
  return '<span class="pill ' + (w || "") + '">' + esc(s || "-") + "</span>";
};
function simpanSesi() { try { localStorage.setItem("kk_sesi", JSON.stringify({ token: S.token, peran: S.peran, nama: S.nama, hak: S.hak, pemilik: S.pemilik })); } catch (e) {} }
var keluarLokal = window.keluarLokal = function () { S.token = ""; S.peran = ""; S.nama = ""; S.hak = []; S.pemilik = false; simpanSesi(); };

var api = window.api = function (fn) {
  var args = [].slice.call(arguments, 1);
  return fetch(K.API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ fn: fn, args: args }), redirect: "follow" })
    .then(function (r) { if (!r.ok) throw new Error("Server sedang sibuk (" + r.status + "). Coba lagi."); return r.json(); }, function () { throw new Error("Tidak ada koneksi internet / server tidak terjangkau."); })
    .then(function (j) {
      if (!j.ok) {
        if (/SESI_HABIS/.test(j.e)) { keluarLokal(); location.hash = "#/masuk"; throw new Error("Sesi berakhir, silakan masuk lagi."); }
        throw new Error(j.e);
      }
      return j.r;
    });
};
// panggil api + tampilkan error otomatis
var run = window.run = function () { return api.apply(null, arguments).catch(function (e) { toast(e.message, true); throw e; }); };
var tombol = window.tombol = function (b, p) { var t = b.innerHTML; b.disabled = true; b.innerHTML = b.dataset.label || "Memproses…"; return p.then(function (r) { b.disabled = false; b.innerHTML = t; return r; }, function (e) { b.disabled = false; b.innerHTML = t; throw e; }); };

var modal = window.modal = function (h, lebar) {
  var d = document.createElement("div"); d.className = "modal";
  d.innerHTML = '<div class="kartu' + (lebar ? " lebar" : "") + '">' + h + "</div>";
  d.addEventListener("mousedown", function (e) { if (e.target === d) d.remove(); });
  document.body.appendChild(d);
  $$("[data-tutup]", d).forEach(function (b) { b.onclick = function () { d.remove(); }; });
  return d;
};
var tanya = window.tanya = function (pesan, ya) {
  return new Promise(function (ok) {
    var m = modal('<h2 style="font-size:17px">Konfirmasi</h2><p>' + esc(pesan) + '</p><div class="row" style="justify-content:flex-end"><button class="g" data-tutup>Batal</button><button class="' + (ya && /hapus|tolak|batal/i.test(ya) ? "no" : "") + '" id="ya">' + esc(ya || "Ya, lanjut") + "</button></div>");
    $("#ya", m).onclick = function () { m.remove(); ok(true); };
  });
};
var unduhCSV = window.unduhCSV = function (nama, baris) {
  var csv = baris.map(function (r) { return r.map(function (c) { c = String(c == null ? "" : c); return /[",\n;]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(","); }).join("\n");
  var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv" })); a.download = nama; a.click();
};
var muatScript = window.muatScript = function (src) {
  return new Promise(function (ok, no) { if ($('script[src="' + src + '"]')) return ok(); var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = function () { no(new Error("Gagal memuat komponen.")); }; document.head.appendChild(s); });
};
var buatQR = window.buatQR = function (el, teks, ukuran) {
  return muatScript("https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js").then(function () { el.innerHTML = ""; new window.QRCode(el, { text: teks, width: ukuran || 160, height: ukuran || 160, correctLevel: window.QRCode.CorrectLevel.M }); }).catch(function () { el.textContent = teks; });
};
// File → dataURL. Gambar diperkecil (maks 1600px, JPEG) supaya cepat diunggah.
var bacaFile = window.bacaFile = function (f) {
  return new Promise(function (ok, no) {
    if (!f) return no(new Error("Pilih file dulu."));
    if (f.size > 15 * 1024 * 1024) return no(new Error("File terlalu besar (maks. 15 MB)."));
    var r = new FileReader();
    r.onerror = function () { no(new Error("File tidak terbaca.")); };
    r.onload = function () {
      if (!/^image\/(jpeg|png|webp)/.test(f.type)) return ok(r.result);
      var img = new Image();
      img.onload = function () {
        var sk = Math.min(1, 1600 / Math.max(img.width, img.height)); if (sk === 1 && f.size < 900000) return ok(r.result);
        var c = document.createElement("canvas"); c.width = Math.round(img.width * sk); c.height = Math.round(img.height * sk);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); ok(c.toDataURL("image/jpeg", 0.85));
      };
      img.onerror = function () { ok(r.result); };
      img.src = r.result;
    };
    r.readAsDataURL(f);
  });
};
var bukaFile = window.bukaFile = function (jenis, id) {
  return run("lihatFile", S.token, jenis, id).then(function (r) {
    var bin = atob(r.data), a = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
    return { url: URL.createObjectURL(new Blob([a], { type: r.mime })), mime: r.mime, nama: r.nama };
  });
};
var lihatBukti = window.lihatBukti = function (jenis, id, b) {
  var t = b ? b.innerHTML : ""; if (b) { b.disabled = true; b.innerHTML = "Memuat…"; }
  bukaFile(jenis, id).then(function (f) {
    var isi = /^image\//.test(f.mime) ? '<img src="' + f.url + '" style="max-width:100%;max-height:70vh;border-radius:10px;align-self:center">' : /^audio\//.test(f.mime) ? '<audio controls autoplay src="' + f.url + '" style="width:100%"></audio>' : /^video\//.test(f.mime) ? '<video controls autoplay playsinline src="' + f.url + '" style="width:100%;max-height:50vh;border-radius:10px;background:#000"></video>' : '<p class="muted">File: ' + esc(f.nama) + "</p>";
    modal('<div class="row sp"><h2 style="font-size:17px">Lampiran</h2><button class="g sm" data-tutup>Tutup</button></div>' + isi + '<a href="' + f.url + '" download="' + esc(f.nama) + '">Unduh file</a>');
  }).catch(function () {}).then(function () { if (b) { b.disabled = false; b.innerHTML = t; } });
};
var linkAman = window.linkAman = function (u) { u = String(u || "").trim(); if (!u) return ""; if (!/^https?:\/\//i.test(u)) u = "https://" + u; return /^https?:\/\/[^\s"'<>]+$/i.test(u) ? u : ""; };
var tautan = window.tautan = function (u, teks) { var x = linkAman(u); return x ? '<a href="' + esc(x) + '" target="_blank" rel="noopener">' + esc(teks || "Buka ↗") + "</a>" : ""; };

// ---------- pertanyaan form (dipakai pendaftaran program & event) ----------
var formPertanyaan = window.formPertanyaan = function (list) {
  return (list || []).map(function (q, i) {
    var lab = esc(q.label) + (q.wajib ? ' <span style="color:var(--merah)">*</span>' : "");
    if (q.tipe === "panjang") return "<label>" + lab + '<textarea data-q="' + i + '"></textarea></label>';
    if (q.tipe === "pilihan") return "<label>" + lab + '<select data-q="' + i + '"><option value="">— pilih —</option>' + q.opsi.map(function (o) { return "<option>" + esc(o) + "</option>"; }).join("") + "</select></label>";
    if (q.tipe === "ceklis") return '<div class="col g6"><span style="font-weight:600;font-size:13px">' + lab + "</span>" + q.opsi.map(function (o) { return '<label class="cek"><input type="checkbox" data-qc="' + i + '" value="' + esc(o) + '">' + esc(o) + "</label>"; }).join("") + "</div>";
    return "<label>" + lab + '<input data-q="' + i + '"></label>';
  }).join("");
};
var ambilJawaban = window.ambilJawaban = function (list, root) {
  var o = {};
  (list || []).forEach(function (q, i) {
    if (q.tipe === "ceklis") o[q.label] = $$('[data-qc="' + i + '"]:checked', root).map(function (x) { return x.value; }).join(", ");
    else { var el = $('[data-q="' + i + '"]', root); o[q.label] = el ? el.value.trim() : ""; }
    if (q.wajib && !o[q.label]) throw new Error("Lengkapi: " + q.label);
  });
  return o;
};

// ---------- router ----------
var ROUTES = window.ROUTES = {};
function render() {
  var h = location.hash.replace(/^#\/?/, ""), p = h.split("/").map(decodeURIComponent);
  window.scrollTo(0, 0);
  $$(".modal,.menu-hp").forEach(function (m) { m.remove(); });
  var bag = p[0] || "";
  if (bag === "a" || bag === "g" || bag === "s") {
    var butuh = { a: "admin", g: "guru", s: "siswa" }[bag];
    if (!S.token || S.peran !== butuh) { location.hash = "#/masuk"; return; }
    var fnR = ROUTES[bag]; if (fnR) return fnR(p.slice(1));
  }
  var f = { "": pubBeranda, program: pubProgram, event: pubEvent, status: pubStatus, sertifikat: pubSertifikat, kuitansi: pubKuitansi, masuk: halMasuk }[bag] || pubBeranda;
  f(p.slice(1));
}
window.render = render;
window.addEventListener("hashchange", render);

// ---------- tata letak publik ----------
function pubTop() {
  return '<div class="pub-top"><div class="isi"><a href="#/"><img src="img/full-white.png" alt="Kelaskampus"></a><div class="row">' +
    (S.token ? '<a class="btn sm" href="#/' + { admin: "a", guru: "g", siswa: "s" }[S.peran] + '">Buka aplikasi</a>' : '<a class="btn sm" href="#/masuk">Masuk</a>') + "</div></div></div>";
}
function info() { return S.info ? Promise.resolve(S.info) : api("info").then(function (i) { S.info = i; return i; }).catch(function () { return {}; }); }
window.infoApp = info;

function pubBeranda() {
  app().innerHTML = pubTop() + '<div class="pub-hero"><div class="isi"><h1>Belajar bahasa Inggris<br>bareng Kelaskampus</h1><p>Kelas online lewat Google Meet, kelas Speaking, TOEFL, dan program karier digital. Pilih program, daftar, dan mulai belajar.</p>' +
    '<div class="row" style="margin-top:18px"><a class="btn" href="#programs" id="ke-program">Lihat program</a><a class="btn g" href="#/status">Cek status pendaftaran</a></div></div></div>' +
    '<div class="wrap col g16"><div class="row sp"><h2>Program yang dibuka</h2></div><div id="programs" class="grid g3"><div class="kosong">Memuat…</div></div>' +
    '<div id="ev-wrap" class="col g16" style="margin-top:14px"></div>' +
    '<div class="grid g2" style="margin-top:14px"><div class="kartu col"><h3>Sudah jadi siswa atau pengajar?</h3><p class="muted">Masuk untuk melihat jadwal, materi, rekaman kelas, dan tugas.</p><a class="btn" href="#/masuk" style="align-self:flex-start">Masuk ke aplikasi</a></div>' +
    '<div class="kartu col"><h3>Cek keaslian sertifikat</h3><div class="row" style="flex-wrap:nowrap"><input id="kd-sert" placeholder="Contoh: KKC-1234"><button id="cek-sert" class="g">Cek</button></div></div></div></div>';
  $("#ke-program").onclick = function (e) { e.preventDefault(); $("#programs").scrollIntoView({ behavior: "smooth" }); };
  $("#cek-sert").onclick = function () { var k = $("#kd-sert").value.trim(); if (k) location.hash = "#/sertifikat/" + encodeURIComponent(k.toUpperCase()); };
  api("katalog").then(function (l) {
    $("#programs").innerHTML = l.length ? l.map(function (p) {
      return '<a class="kartu klik col" href="#/program/' + p.id + '" style="text-decoration:none;color:inherit"><div class="row sp"><span class="pill biru">' + esc(p.kategori || p.tipe) + "</span>" + (p.buka ? "" : '<span class="pill merah">Penuh/ditutup</span>') + "</div>" +
        "<h3>" + esc(p.nama) + '</h3><p class="muted">' + esc((p.deskripsi || "").slice(0, 110)) + ((p.deskripsi || "").length > 110 ? "…" : "") + '</p><div class="row sp" style="margin-top:auto">' + hargaKartu(p) + '<span class="muted">' + infoKartu(p) + "</span></div></a>";
    }).join("") : '<div class="kosong">Belum ada program yang dibuka.</div>';
  }).catch(function (e) { $("#programs").innerHTML = '<div class="kosong">' + esc(e.message) + "</div>"; });
  api("events").then(function (l) {
    if (!l.length) return;
    $("#ev-wrap").innerHTML = "<h2>Event mendatang</h2><div class='grid g3'>" + l.map(function (e) {
      return '<a class="kartu klik col" href="#/event/' + e.id + '" style="text-decoration:none;color:inherit"><span class="pill kuning" style="align-self:flex-start">' + esc(e.jenis || "Event") + "</span><h3>" + esc(e.judul) + '</h3><p class="muted">' + tgl(e.tanggal) + "</p><span class='harga' style='font-size:16px'>" + (e.harga ? rp(e.harga) : "Gratis") + "</span></a>";
    }).join("") + "</div>";
  }).catch(function () {});
}

// harga per pertemuan: tampilkan angka kecil dulu, total belakangan
var hargaKartu = window.hargaKartu = function (p) {
  if (p.durasi && p.durasi.length) return '<span class="harga">' + (p.durasi.length > 1 ? '<span class="kecil muted" style="font-weight:500">mulai </span>' : "") + rp(p.hargaMulai) + '<span class="kecil muted" style="font-weight:500">/pertemuan' + (p.tipe === "Semi Private" ? " per orang" : "") + "</span></span>";
  return '<span class="harga">' + (p.harga ? rp(p.harga) : "Gratis") + "</span>";
};
var infoKartu = window.infoKartu = function (p) {
  if (p.durasi && p.durasi.length) return esc(p.tipe) + " · " + p.durasi.map(function (d) { return d.menit; }).join("/") + " menit";
  return esc(p.tipe) + (p.pertemuan ? " · " + p.pertemuan + " pertemuan" : "");
};
function blokBayar(info, total) {
  return total > 0 ? '<div class="info"><b>Cara bayar</b><br>' + esc(info || "Transfer ke rekening Kelaskampus (info dari admin).").replace(/\n/g, "<br>") + "</div>" : "";
}
function pubProgram(p) {
  app().innerHTML = pubTop() + '<div class="wrap sempit col g16"><div class="kosong">Memuat…</div></div>';
  Promise.all([api("program", p[0]), info()]).then(function (r) {
    var pr = r[0], inf = r[1], w = $(".wrap");
    var opsiLabel = { Lunas: "Bayar lunas", DP: "DP " + rp(pr.dp || Math.round(pr.harga / 2)) + ", sisanya 30 hari", Cicilan: "Cicilan " + (pr.cicilan || 2) + "× per bulan" };
    w.innerHTML = '<a href="#/" class="muted">← Semua program</a><div class="kartu col"><div class="row"><span class="pill biru">' + esc(pr.kategori || pr.tipe) + "</span><span class='pill'>" + esc(pr.tipe) + "</span></div><h1>" + esc(pr.nama) + "</h1>" +
      (pr.deskripsi ? '<p style="white-space:pre-line">' + esc(pr.deskripsi) + "</p>" : "") +
      '<div class="grid g3"><div><span class="muted">Biaya</span><div>' + hargaKartu(pr) + "</div></div>" + (pr.pertemuan ? '<div><span class="muted">' + (pr.durasi.length ? "Paket" : "Pertemuan") + '</span><div class="tebal">' + pr.pertemuan + (pr.durasi.length ? " pertemuan, diperpanjang tiap bulan" : "×") + "</div></div>" : "") + (pr.jadwal ? '<div><span class="muted">Jadwal</span><div class="tebal">' + esc(pr.jadwal) + "</div></div>" : "") + "</div>" +
      (pr.kapasitas ? '<p class="muted">Kuota ' + pr.kapasitas + " · terisi " + pr.terisi + (pr.batas ? " · daftar sampai " + tgl(pr.batas, false) : "") + "</p>" : "") + "</div>" +
      (!pr.buka ? '<div class="info merah">Pendaftaran program ini sedang ditutup atau kuota sudah penuh. Hubungi admin untuk info batch berikutnya.</div>' :
      '<div class="kartu col" id="fd"><h2>Formulir pendaftaran</h2><label>Nama lengkap<input id="nm" autocomplete="name"></label><label>Nomor WhatsApp<input id="wa" inputmode="tel" placeholder="08xxxxxxxxxx"></label><label>Email <span class="muted">(opsional)</span><input id="em" type="email"></label>' +
      (pr.durasi.length ? '<div class="col g6"><span style="font-weight:600;font-size:13px">Durasi per pertemuan</span><div class="grid g2" style="gap:6px">' + pr.durasi.map(function (d, i) { return '<label class="cek"><input type="radio" name="dur" class="dur" value="' + d.menit + '"' + (i === 0 ? " checked" : "") + "><span>" + d.menit + " menit · <b>" + rp(d.harga) + "</b>" + (pr.tipe === "Semi Private" ? "/orang" : "") + "</span></label>"; }).join("") + "</div></div>" : "") +
      formPertanyaan(pr.pertanyaan) +
      (pr.slot.length ? '<div class="col g6"><span style="font-weight:600;font-size:13px">Pilihan jadwal <span class="muted">(boleh lebih dari satu)</span></span><div class="grid g3" style="gap:6px">' + pr.slot.map(function (s) { return '<label class="cek"><input type="checkbox" class="sl" value="' + esc(s) + '">' + esc(s) + "</label>"; }).join("") + "</div></div>" : "") +
      '<label>Tahu Kelaskampus dari mana?<select id="sb"><option value="">— pilih —</option><option>Instagram</option><option>TikTok</option><option>YouTube</option><option>Teman/keluarga</option><option>Sekolah/guru</option><option>Google</option><option>Lainnya</option></select></label>' +
      (pr.harga ? (pr.opsiBayar.length > 1 ? '<label>Cara pembayaran<select id="ob">' + pr.opsiBayar.map(function (o) { return '<option value="' + o + '">' + esc(opsiLabel[o] || o) + "</option>"; }).join("") + "</select></label>" : "") +
        '<label>Kode voucher <span class="muted">(jika ada)</span><input id="vc" style="text-transform:uppercase"></label><div class="info hijau" id="ringkas"></div>' + blokBayar(pr.bayarInfo, pr.harga) +
        '<label>Bukti transfer<input id="bk" type="file" accept="image/*,application/pdf"></label>' : "") +
      '<button id="kirim" class="blok">Kirim pendaftaran</button><p class="muted kecil">Admin memeriksa pendaftaran (biasanya kurang dari 1×24 jam). Kode siswa & PIN dikirim lewat WhatsApp.</p></div>');
    if (!pr.buka) return;
    function durDipilih() { var r = $(".dur:checked"); return r ? pr.durasi.filter(function (d) { return d.menit === +r.value; })[0] : null; }
    function hitung() {
      if (!pr.harga) return; var o = $("#ob") ? $("#ob").value : pr.opsiBayar[0], h = pr.harga, awal, dur = durDipilih(), rinci = "";
      if (dur) { h = dur.harga * pr.pertemuan; rinci = pr.pertemuan + " pertemuan × " + rp(dur.harga) + " = "; }
      awal = h;
      if (o === "DP") awal = Math.min(pr.dp || Math.round(h / 2), h); else if (o === "Cicilan") awal = Math.ceil(h / (pr.cicilan || 2) / 1000) * 1000;
      $("#ringkas").innerHTML = (dur ? "<b>" + rinci + rp(h) + "</b>" + (pr.tipe === "Semi Private" ? " per orang" : "") + '<br><span class="kecil">Dibayar per paket ' + pr.pertemuan + " pertemuan, diperpanjang tiap bulan.</span>" : "Total " + rp(h)) +
        (o !== "Lunas" ? "<br><b>Bayar sekarang " + rp(awal) + "</b>" : dur ? "" : " · <b>Bayar sekarang " + rp(h) + "</b>") + '<br><span class="kecil">Potongan voucher dihitung otomatis setelah dikirim.</span>';
    }
    if ($("#ob")) $("#ob").onchange = hitung; $$(".dur").forEach(function (r) { r.onchange = hitung; }); hitung();
    $("#kirim").onclick = function () {
      var b = this, d;
      try {
        d = { programId: pr.id, nama: $("#nm").value.trim(), wa: $("#wa").value.trim(), email: $("#em").value.trim(), sumber: $("#sb").value, jawaban: ambilJawaban(pr.pertanyaan, $("#fd")),
          jadwal: $$(".sl:checked").map(function (x) { return x.value; }), opsiBayar: $("#ob") ? $("#ob").value : pr.opsiBayar[0], voucher: $("#vc") ? $("#vc").value.trim() : "", durasi: durDipilih() ? durDipilih().menit : "" };
        if (!d.nama || d.wa.replace(/\D/g, "").length < 9) throw new Error("Isi nama dan nomor WhatsApp yang benar.");
        if (pr.slot.length && !d.jadwal.length) throw new Error("Pilih minimal satu jadwal.");
      } catch (e) { return toast(e.message, true); }
      var f = $("#bk") && $("#bk").files[0];
      if (pr.harga && !f) return toast("Unggah bukti transfer.", true);
      tombol(b, (f ? bacaFile(f) : Promise.resolve("")).then(function (data) { d.bukti = data; return run("daftar", d); })).then(function (r) {
        $("#fd").innerHTML = '<h2>Pendaftaran terkirim ✓</h2><p>Terima kasih, <b>' + esc(d.nama) + "</b>! Admin akan memeriksa pendaftaranmu" + (r.total ? " dan bukti transfer " + rp(r.awal) : "") + ". Kode siswa & PIN dikirim lewat WhatsApp ke " + esc(d.wa) + ".</p>" +
          '<div class="row">' + (inf.wa ? '<a class="btn ok" target="_blank" rel="noopener" href="' + waLink(inf.wa, "Halo admin Kelaskampus, saya baru mendaftar " + pr.nama + " atas nama " + d.nama + ".") + '">Kabari admin via WhatsApp</a>' : "") + '<a class="btn g" href="#/status">Cek status</a></div>';
      }).catch(function () {});
    };
  }).catch(function (e) { $(".wrap").innerHTML = '<div class="kosong">' + esc(e.message) + '</div><a href="#/">← Kembali</a>'; });
}

function pubEvent(p) {
  app().innerHTML = pubTop() + '<div class="wrap sempit col g16"><div class="kosong">Memuat…</div></div>';
  Promise.all([api("eventInfo", p[0]), info()]).then(function (r) {
    var ev = r[0], inf = r[1], w = $(".wrap");
    w.innerHTML = '<a href="#/" class="muted">← Beranda</a>' + (linkAman(ev.poster) ? '<img src="' + esc(linkAman(ev.poster)) + '" alt="" style="width:100%;border-radius:14px" onerror="this.remove()">' : "") +
      '<div class="kartu col"><span class="pill kuning" style="align-self:flex-start">' + esc(ev.jenis || "Event") + "</span><h1>" + esc(ev.judul) + '</h1><div class="grid g3"><div><span class="muted">Waktu</span><div class="tebal">' + tgl(ev.tanggal) + '</div></div><div><span class="muted">Tempat</span><div class="tebal">' + esc(ev.tempat || "-") + '</div></div><div><span class="muted">Biaya</span><div class="harga">' + (ev.harga ? rp(ev.harga) : "Gratis") + "</div></div></div>" +
      (ev.deskripsi ? '<p style="white-space:pre-line">' + esc(ev.deskripsi) + "</p>" : "") + (ev.kuota ? '<p class="muted">Kuota ' + ev.kuota + " · terdaftar " + ev.terisi + "</p>" : "") + "</div>" +
      (!ev.buka ? '<div class="info merah">Pendaftaran event ditutup atau kuota penuh.</div>' :
      '<div class="kartu col" id="fe"><h2>Daftar event</h2><label>Nama lengkap<input id="nm"></label><label>Nomor WhatsApp<input id="wa" inputmode="tel"></label><label>Email <span class="muted">(opsional)</span><input id="em" type="email"></label>' + formPertanyaan(ev.pertanyaan) +
      (ev.harga ? blokBayar(ev.bayarInfo, ev.harga) + '<label>Bukti transfer<input id="bk" type="file" accept="image/*,application/pdf"></label>' : "") + '<button id="kirim" class="blok">Daftar sekarang</button></div>');
    if (!ev.buka) return;
    $("#kirim").onclick = function () {
      var b = this, d;
      try { d = { eventId: ev.id, nama: $("#nm").value.trim(), wa: $("#wa").value.trim(), email: $("#em").value.trim(), jawaban: ambilJawaban(ev.pertanyaan, $("#fe")) }; } catch (e) { return toast(e.message, true); }
      var f = $("#bk") && $("#bk").files[0]; if (ev.harga && !f) return toast("Unggah bukti transfer.", true);
      tombol(b, (f ? bacaFile(f) : Promise.resolve("")).then(function (data) { d.bukti = data; return run("daftarEvent", d); })).then(function (r) {
        $("#fe").innerHTML = '<h2>Terdaftar ✓</h2><p>Kode peserta kamu:</p><div class="row" style="align-items:flex-start;gap:16px"><div class="qr" id="qr"></div><div class="col g6"><b style="font-size:24px">' + esc(r.kode) + "</b><span class='muted'>" + (r.status === "Menunggu" ? "Status: menunggu pengecekan pembayaran." : "Tunjukkan QR ini saat check-in.") + "</span></div></div>" +
          '<p class="muted">Simpan/screenshot halaman ini. Kode juga bisa dikirim ke WhatsApp admin.</p>' + (inf.wa ? '<a class="btn ok" target="_blank" rel="noopener" href="' + waLink(inf.wa, "Halo admin, saya terdaftar di event " + ev.judul + " atas nama " + d.nama + " (kode " + r.kode + ").") + '">Kirim ke admin</a>' : "");
        buatQR($("#qr"), r.kode, 150);
      }).catch(function () {});
    };
  }).catch(function (e) { $(".wrap").innerHTML = '<div class="kosong">' + esc(e.message) + '</div><a href="#/">← Kembali</a>'; });
}

function pubStatus() {
  app().innerHTML = pubTop() + '<div class="wrap sempit col g16"><a href="#/" class="muted">← Beranda</a><div class="kartu col"><h2>Cek status pendaftaran</h2><label>Nomor WhatsApp saat mendaftar<input id="wa" inputmode="tel"></label><button id="cek">Cek</button><div id="hasil"></div></div></div>';
  $("#cek").onclick = function () {
    tombol(this, run("cekStatus", $("#wa").value)).then(function (l) {
      $("#hasil").innerHTML = l.length ? l.map(function (x) { return '<div class="row sp sesi" style="display:flex"><div><b>' + esc(x.program) + '</b><br><span class="muted">' + tgl(x.tanggal) + (x.catatan ? " · " + esc(x.catatan) : "") + "</span></div>" + pill(x.status) + "</div>"; }).join("") : '<div class="kosong">Belum ada pendaftaran dengan nomor ini.</div>';
    }).catch(function () {});
  };
}

var halSertifikat = window.halSertifikat = function (c) {
  var url = urlApp("#/sertifikat/" + c.kode);
  return '<div class="sert"><img class="lg" src="img/full.png" alt="Kelaskampus"><div class="t1">SERTIFIKAT</div><h1>' + (c.jenis === "Event" ? "PARTISIPASI" : "PENYELESAIAN KELAS") + '</h1><p class="ket">Diberikan kepada</p><div class="nama">' + esc(c.nama) + '</div>' +
    '<p class="ket">' + (c.jenis === "Event" ? "atas partisipasinya sebagai peserta" : "yang telah menyelesaikan program") + " <b>" + esc(c.judul) + "</b>" + (c.keterangan ? " (" + esc(c.keterangan) + ")" : "") + " di Kelaskampus Academy pada " + tgl(c.tanggal, false).replace(/^\w+, /, "") + ".</p>" +
    '<div class="kaki"><div class="col g6" style="align-items:flex-start;text-align:left"><div class="qr" data-qr="' + esc(url) + '"></div><span class="muted kecil">No. ' + esc(c.kode) + "<br>Cek keaslian: pindai QR</span></div>" +
    '<div class="ttd"><img src="img/ttd.png" alt=""><b>' + esc(c.ttd) + '</b><span class="muted">' + esc(c.jabatan) + "</span></div></div></div>";
};
function pubSertifikat(p) {
  app().innerHTML = pubTop() + '<div class="wrap col g16"><div class="kosong">Memeriksa sertifikat…</div></div>';
  api("cekSertifikat", p[0]).then(function (c) {
    $(".wrap").innerHTML = '<div class="info hijau noprint">✓ Sertifikat <b>' + esc(c.kode) + "</b> asli, diterbitkan Kelaskampus Academy untuk <b>" + esc(c.nama) + '</b>.</div><div class="row noprint"><button id="cetak">Cetak / simpan PDF</button></div><div id="sw" style="overflow:hidden">' + halSertifikat(c) + "</div>";
    $$("[data-qr]").forEach(function (el) { buatQR(el, el.dataset.qr, 84); });
    var sw = $("#sw"), sr = $(".sert", sw), pas = function () { var k = Math.min(1, sw.clientWidth / 1123); sr.style.transform = "scale(" + k + ")"; sr.style.transformOrigin = "top left"; sw.style.height = Math.ceil(794 * k) + "px"; };
    pas(); window.addEventListener("resize", pas);
    window.onbeforeprint = function () { sr.style.transform = ""; sw.style.height = ""; }; window.onafterprint = pas;
    $("#cetak").onclick = function () { window.print(); };
  }).catch(function (e) { $(".wrap").innerHTML = '<div class="info merah">' + esc(e.message) + ' Pastikan kode ditulis lengkap, contoh KKC-1234.</div><a href="#/">← Beranda</a>'; });
}

function pubKuitansi(p) {
  app().innerHTML = pubTop() + '<div class="wrap col g16"><div class="kosong">Memeriksa kuitansi…</div></div>';
  api("cekKuitansi", p[0]).then(function (q) {
    var batal = q.status === "Batal";
    $(".wrap").innerHTML = '<div class="info ' + (batal ? "merah" : "hijau") + ' noprint">' + (batal ? "Kuitansi ini sudah DIBATALKAN." : "✓ Kuitansi asli dari Kelaskampus Academy.") + '</div><div class="row noprint"><button id="cetak">Cetak / simpan PDF</button></div>' +
      '<div class="kartu kuitansi" style="max-width:720px;padding:0;overflow:hidden' + (batal ? ";opacity:.6" : "") + '"><div style="background:var(--navy);color:#fff;padding:18px 22px" class="row sp"><img src="img/full-white.png" alt="Kelaskampus" style="height:34px"><div style="text-align:right"><b style="font-size:18px">KUITANSI</b><br><span class="kecil">' + esc(q.nomor) + "</span></div></div>" +
      '<div style="padding:20px 22px" class="col g6"><table style="width:100%;font-size:15px">' + [["Tanggal", tgl(q.tanggal, false)], ["Telah terima dari", q.nama], ["Untuk pembayaran", q.keterangan], ["Diterima ke", q.akun]].map(function (r) { return '<tr><td class="muted" style="width:170px;padding:5px 0">' + r[0] + '</td><td style="padding:5px 0"><b>' + esc(r[1]) + "</b></td></tr>"; }).join("") + "</table>" +
      '<div style="background:#EEF4FD;border-radius:12px;padding:14px 16px;margin:8px 0"><div style="font-size:26px;font-weight:800;color:var(--biru)">' + rp(q.jumlah) + '</div><i class="muted">' + esc(q.terbilang) + "</i></div>" +
      '<div class="row sp" style="align-items:flex-end;margin-top:10px"><div class="col g6"><div class="qr" data-qr="' + esc(urlApp("#/kuitansi/" + q.kode)) + '"></div><span class="muted kecil">Pindai untuk cek keaslian</span></div><div style="text-align:center"><img src="img/ttd.png" alt="" style="height:60px"><br><b>' + esc(q.ttd) + '</b><br><span class="muted kecil">' + esc(q.jabatan) + "</span></div></div></div></div>";
    $$("[data-qr]").forEach(function (el) { buatQR(el, el.dataset.qr, 84); });
    $("#cetak").onclick = function () { window.print(); };
  }).catch(function (e) { $(".wrap").innerHTML = '<div class="info merah">' + esc(e.message) + '</div><a href="#/">← Beranda</a>'; });
}

// ---------- masuk ----------
function halMasuk(p) {
  var peran = { admin: 1, guru: 1, siswa: 1 }[p[0]] ? p[0] : (localStorage.getItem("kk_peran") || "siswa");
  app().innerHTML = '<div class="masuk"><div class="kiri"><a href="#/"><img src="img/full-white.png" alt="Kelaskampus"></a><div><h1>Satu aplikasi untuk<br>belajar & mengelola kelas</h1><p class="tambah">Siswa melihat jadwal, materi, dan rekaman. Pengajar mengisi laporan sesi. Admin mengelola pendaftaran, kelas, keuangan, dan event.</p></div><p class="muted tambah" style="color:#7F95B5">© Kelaskampus Academy</p></div>' +
    '<div class="kanan"><div class="kotak" id="kotak"><div class="kosong">Memuat…</div></div></div></div>';
  var jejak = location.hash;
  var lambat = setTimeout(function () { var k = $("#kotak .kosong"); if (k) k.textContent = "Menghubungkan ke server… (pertama kali bisa sampai 10 detik)"; }, 2500);
  api("setup").then(function (st) {
    clearTimeout(lambat);
    if (location.hash !== jejak || !$("#kotak")) return;
    if (!st.siap) return formPemilik();
    $("#kotak").innerHTML = "<h2>Masuk</h2><div class='peran'>" + [["siswa", "Siswa"], ["guru", "Pengajar"], ["admin", "Admin"]].map(function (x) { return '<a href="#/masuk/' + x[0] + '" class="' + (x[0] === peran ? "on" : "") + '">' + x[1] + "</a>"; }).join("") + "</div>" +
      '<label>' + { siswa: "Kode siswa", guru: "Kode pengajar atau nomor WhatsApp", admin: "Username" }[peran] + '<input id="lg" autocomplete="username" placeholder="' + { siswa: "KK-1234", guru: "PJ-1234 / 08xxxx", admin: "username" }[peran] + '"></label>' +
      '<label>PIN<input id="pin" type="password" inputmode="numeric" autocomplete="current-password"></label><button id="b" class="blok">Masuk</button>' +
      '<p class="muted kecil">' + { siswa: "Kode siswa & PIN dikirim admin lewat WhatsApp setelah pendaftaran disetujui.", guru: "PIN pengajar diberikan admin.", admin: "Lupa PIN? Hubungi pemilik akun." }[peran] + '</p><a href="#/" class="muted">← Kembali ke beranda</a>';
    $("#pin").onkeydown = function (e) { if (e.key === "Enter") $("#b").click(); };
    $("#b").onclick = function () {
      tombol(this, run("masuk", peran, $("#lg").value, $("#pin").value)).then(function (r) {
        Object.assign(S, r); simpanSesi(); try { localStorage.setItem("kk_peran", peran); } catch (e) {}
        location.hash = "#/" + { admin: "a", guru: "g", siswa: "s" }[r.peran];
      }).catch(function () {});
    };
  }).catch(function (e) { $("#kotak").innerHTML = '<div class="info merah">' + esc(e.message) + "</div>"; });
}
function formPemilik() {
  $("#kotak").innerHTML = '<h2>Buat akun pemilik</h2><p class="muted">Pertama kali dipakai. Akun ini memegang semua akses, termasuk menambah admin pembantu.</p><label>Nama<input id="nm"></label><label>Username<input id="un" placeholder="huruf kecil, mis. taufik"></label><label>PIN (minimal 6 angka)<input id="p1" type="password" inputmode="numeric"></label><label>Ulangi PIN<input id="p2" type="password" inputmode="numeric"></label><button id="b" class="blok">Buat & masuk</button>';
  $("#b").onclick = function () {
    if ($("#p1").value !== $("#p2").value) return toast("PIN tidak sama.", true);
    var b = this; b.dataset.label = "Membuat akun… (bisa sampai 15 detik, jangan ditutup)";
    tombol(b, api("buatPemilik", { nama: $("#nm").value, username: $("#un").value, pin: $("#p1").value })).then(function (r) { Object.assign(S, r); simpanSesi(); location.hash = "#/a"; }).catch(function (e) {
      if (/sudah dibuat/i.test(e.message)) { toast("Akun pemilik sudah ada. Silakan masuk dengan username & PIN Anda."); halMasuk(["admin"]); }
      else toast(e.message, true);
    });
  };
}

// ---------- kerangka aplikasi (setelah masuk) ----------
var kerangka = window.kerangka = function (menu, aktif, isi) {
  var awal = { admin: "a", guru: "g", siswa: "s" }[S.peran];
  var side = '<div class="logo"><img src="img/full-white.png" alt="Kelaskampus"></div>' + menu.map(function (m) {
    if (m.judul) return '<div class="judul">' + esc(m.judul) + "</div>";
    return '<a href="' + (m.href || "#/" + awal + "/" + m.id) + '" class="' + (m.id === aktif ? "on" : "") + (m.desktop ? " sembunyi-hp" : "") + '"' + (m.luar ? ' target="_blank" rel="noopener"' : "") + "><span>" + m.ikon + "</span>" + esc(m.label) + (m.badge ? ' <span class="pill kuning" style="margin-left:auto">' + m.badge + "</span>" : "") + "</a>";
  }).join("") + '<div class="bawah"><a href="#/' + awal + '/akun" class="' + (aktif === "akun" ? "on" : "") + '"><span>👤</span>' + esc(S.nama || "Akun") + '</a><a href="#" data-keluar><span>↩</span>Keluar</a></div>';
  var utama = menu.filter(function (m) { return m.hp; });
  app().innerHTML = '<div class="app"><nav class="side">' + side + '</nav><div class="main"><div class="topbar"><img src="img/full-white.png" alt=""><button class="sm g" id="menu-hp" style="background:transparent;color:#fff;border-color:rgba(255,255,255,.3)">☰ Menu</button></div><div class="konten" id="konten">' + isi + "</div></div></div>" +
    (utama.length ? '<nav class="bnav">' + utama.map(function (m) { return '<a href="#/' + awal + "/" + m.id + '" class="' + (m.id === aktif ? "on" : "") + '"><span>' + m.ikon + "</span>" + esc(m.pendek || m.label) + "</a>"; }).join("") + "</nav>" : "");
  $$("[data-keluar]").forEach(function (a) { a.onclick = function (e) { e.preventDefault(); api("keluar", S.token).catch(function () {}); keluarLokal(); location.hash = "#/masuk"; }; });
  $("#menu-hp").onclick = function () {
    var d = document.createElement("div"); d.className = "menu-hp"; d.innerHTML = '<nav class="side">' + side + "</nav>"; d.onclick = function (e) { if (e.target === d || e.target.closest("a")) d.remove(); };
    document.body.appendChild(d);
    $$("[data-keluar]", d).forEach(function (a) { a.onclick = function (e) { e.preventDefault(); api("keluar", S.token).catch(function () {}); keluarLokal(); location.hash = "#/masuk"; }; });
  };
  return $("#konten");
};
var halAkun = window.halAkun = function (el) {
  el.innerHTML = '<div class="kepala"><div><h1>Akun saya</h1><p class="muted">' + esc(S.nama) + " · " + { admin: S.pemilik ? "Pemilik" : "Admin", guru: "Pengajar", siswa: "Siswa" }[S.peran] + '</p></div></div><div class="kartu col" style="max-width:440px"><h3>Ganti PIN</h3><label>PIN lama<input id="p0" type="password" inputmode="numeric"></label><label>PIN baru (min. 6 angka)<input id="p1" type="password" inputmode="numeric"></label><label>Ulangi PIN baru<input id="p2" type="password" inputmode="numeric"></label><button id="b">Simpan PIN</button></div>' +
    '<div class="kartu col" style="max-width:440px;margin-top:14px"><h3>Pasang di HP</h3><p class="muted">Android (Chrome): menu ⋮ → <b>Tambahkan ke layar utama</b> / <b>Instal aplikasi</b>. iPhone (Safari): tombol Bagikan → <b>Tambah ke Layar Utama</b>.</p><button class="g" id="instal" style="display:none">Instal aplikasi</button></div>';
  $("#b").onclick = function () { if ($("#p1").value !== $("#p2").value) return toast("PIN baru tidak sama.", true); tombol(this, run("gantiPin", S.token, $("#p0").value, $("#p1").value)).then(function () { toast("PIN diganti ✓"); $$("input", el).forEach(function (i) { i.value = ""; }); }).catch(function () {}); };
  if (window.__instal) { $("#instal").style.display = ""; $("#instal").onclick = function () { window.__instal.prompt(); }; }
};
window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); window.__instal = e; });

// ---------- mulai ----------
document.addEventListener("DOMContentLoaded", function () {
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(function () {});
  render();
});
})();
