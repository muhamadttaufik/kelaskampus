/* Kelaskampus App — Siswa */
(function () {
"use strict";
var MENU = [{ id: "beranda", label: "Beranda", ikon: "🏠", hp: true }, { id: "kelas", label: "Kelas", ikon: "📚", hp: true }, { id: "tagihan", label: "Tagihan", ikon: "💳", hp: true }, { id: "progres", label: "Progres & sertifikat", ikon: "🏆", hp: true, pendek: "Progres" }];
var V = { beranda: vBeranda, kelas: vKelas, tagihan: vTagihan, progres: vProgres, akun: function (el) { halAkun(el); } };
var D = null;
ROUTES.s = function (p) { var id = V[p[0]] ? p[0] : "beranda"; var el = kerangka(MENU, id, '<div class="kosong">Memuat…</div>'); muat().then(function () { V[id](el, p.slice(1)); }).catch(function (e) { el.innerHTML = '<div class="info merah">' + esc(e.message) + "</div>"; }); };
function muat(paksa) { if (D && !paksa && Date.now() - D._t < 20000) return Promise.resolve(D); return run("berandaSiswa", S.token).then(function (d) { d._t = Date.now(); D = d; return d; }); }
function semuaSesi() { var l = []; D.kelas.forEach(function (k) { k.sesiList.forEach(function (s) { s._k = k; l.push(s); }); }); return l; }
// v2.9: tab dibuka langsung saat tombol diketuk (kalau dibuka setelah menunggu server, HP sering memblokirnya sebagai pop-up)
function masuk(b, id) {
  var w = null; try { w = window.open("", "_blank"); } catch (e) {}
  if (w) try { w.document.write('<p style="font-family:sans-serif;padding:24px">Membuka Google Meet…</p>'); } catch (e) {}
  tombol(b, run("masukKelas", S.token, id)).then(function (r) { if (w && !w.closed) { try { w.opener = null; } catch (e) {} w.location.href = r.meet; } else location.href = r.meet; }).catch(function () { if (w) w.close(); });
}

function vBeranda(el) {
  var l = semuaSesi(), hari = hariIni();
  var hariIniL = l.filter(function (s) { return s.tanggal.slice(0, 10) === hari && s.status !== "Dibatalkan"; });
  var next = l.filter(function (s) { return s.tanggal.slice(0, 10) > hari && s.status === "Dijadwalkan"; }).sort(function (a, b) { return a.tanggal < b.tanggal ? -1 : 1; })[0];
  var tugas = l.filter(function (s) { return s.tugas && !s.tugasKu && s.status !== "Dibatalkan" && (s.status === "Terlaksana" || s.hariIni); });
  el.innerHTML = '<div class="kepala"><div><h1>Halo, ' + esc(D.nama.split(" ")[0]) + ' 👋</h1><p class="muted">Kode siswa ' + esc(D.kode) + "</p></div></div>" +
    (D.tagihan.length ? '<a class="info kuning" href="#/s/tagihan" style="display:block;margin-bottom:14px;text-decoration:none;color:inherit">Ada <b>' + D.tagihan.length + "</b> tagihan belum dibayar (" + rp(D.tagihan.reduce(function (n, t) { return n + t.jumlah; }, 0)) + "). Ketuk untuk bayar →</a>" : "") +
    '<div class="grid g2"><div class="kartu col"><h3>Kelas hari ini</h3>' + (hariIniL.length ? hariIniL.map(function (s) {
      return '<div class="col g6"><b>' + esc(s._k.nama) + " · P" + s.no + '</b><span class="muted">' + esc(s.judul) + " · " + tgl(s.tanggal) + " · " + esc(s.pengajar || "") + '</span><div class="row g6"><button class="ok" data-masuk="' + s.id + '">Masuk Google Meet</button><a class="btn g" href="#/s/kelas/' + s.id + '">Detail</a></div></div>';
    }).join("") : '<div class="kosong">Tidak ada kelas hari ini.' + (next ? '<br>Berikutnya: <b>' + esc(next._k.nama) + " P" + next.no + "</b> · " + tgl(next.tanggal) : "") + "</div>") + "</div>" +
    '<div class="kartu col"><h3>Tugas speaking</h3>' + (tugas.length ? tugas.map(function (s) { return '<a class="row sp" href="#/s/kelas/' + s.id + '" style="padding:8px 0;border-bottom:1px solid var(--garis);color:inherit;text-decoration:none"><span><b>P' + s.no + " · " + esc(s.judul) + '</b><br><span class="muted">' + esc(s._k.nama) + '</span></span><span class="pill kuning">Kerjakan</span></a>'; }).join("") : '<div class="kosong">Tidak ada tugas yang tertunda 🎉</div>') + "</div></div>" +
    (D.kelas.length ? "" : '<div class="info" style="margin-top:14px">Kamu belum dimasukkan ke kelas. Admin akan segera menempatkanmu.</div>');
  $$("[data-masuk]", el).forEach(function (b) { b.onclick = function () { masuk(b, b.dataset.masuk); }; });
}
function vKelas(el, p) {
  if (p[0]) return vSesi(el, p[0]);
  el.innerHTML = '<div class="kepala"><div><h1>Kelas saya</h1></div></div>' + (D.kelas.length ? D.kelas.map(function (k) {
    return '<div class="kartu col" style="margin-bottom:14px"><div class="row sp"><div><h3>' + esc(k.nama) + '</h3><span class="muted">' + esc(k.pengajar || "") + (k.jadwal ? " · " + esc(k.jadwal) : "") + "</span></div><span class='pill biru'>" + k.selesai + "/" + (k.kuotaKu || k.pertemuan || k.sesiList.length) + " sesi</span></div>" +
      k.sesiList.map(function (s) {
        var cls = s.status === "Terlaksana" ? "ok" : s.status === "Dibatalkan" ? "batal" : s.hariIni ? "hari" : "";
        return '<a class="sesi" href="#/s/kelas/' + s.id + '" style="color:inherit;text-decoration:none"><div class="no ' + cls + '">P' + s.no + '</div><div style="flex:1"><div class="row sp"><b>' + esc(s.judul) + "</b><div class='row g6'>" + (s.hadirKu ? pill(s.hadirKu) : "") + (s.tugas && !s.tugasKu && s.status !== "Dibatalkan" ? '<span class="pill kuning">Tugas</span>' : "") + (s.tugasKu && s.tugasKu.nilai ? '<span class="pill hijau">' + s.tugasKu.nilai + "/4</span>" : "") + '</div></div><span class="muted">' + tgl(s.tanggal) + (s.status !== "Dijadwalkan" ? " · " + esc(s.status) : "") + (s.rekaman ? " · 🎬 rekaman" : "") + "</span></div></a>";
      }).join("") + "</div>";
  }).join("") : '<div class="kosong">Belum ada kelas.</div>');
}
function vSesi(el, id) {
  var s = semuaSesi().filter(function (x) { return x.id === id; })[0];
  if (!s) { el.innerHTML = '<div class="kosong">Pertemuan tidak ditemukan.</div>'; return; }
  var k = s._k;
  el.innerHTML = '<a href="#/s/kelas" class="muted">← Kelas saya</a><div class="kepala"><div><h1>P' + s.no + " · " + esc(s.judul) + '</h1><p class="muted">' + esc(k.nama) + " · " + tgl(s.tanggal) + " · " + esc(s.pengajar || "") + "</p></div>" + pill(s.status) + "</div>" +
    '<div class="col g16">' + (s.status !== "Dibatalkan" && s.hariIni && s.meet ? '<div class="kartu row sp"><div><h3>Kelas live</h3><span class="muted">Kehadiran tercatat otomatis saat kamu masuk.</span></div><button class="ok" id="masuk">Masuk Google Meet</button></div>' : "") +
    '<div class="grid g2"><div class="kartu col"><h3>📄 Materi</h3>' + (tautan(s.materi, "Buka materi ↗") || '<span class="muted">Belum ada materi.</span>') + '</div><div class="kartu col"><h3>🎬 Rekaman kelas</h3>' + (tautan(s.rekaman, "Tonton rekaman ↗") || '<span class="muted">Rekaman belum tersedia.</span>') + "</div></div>" +
    (s.catatanKu ? '<div class="kartu col"><h3>Catatan pengajar untukmu</h3><p>' + esc(s.catatanKu) + "</p></div>" : "") +
    '<div class="kartu col"><h3>🎤 Tugas speaking</h3>' + (s.tugas ? '<p style="white-space:pre-line">' + esc(s.tugas) + "</p>" +
      (s.tugasKu ? '<div class="info hijau"><b>Terkirim</b> · ' + tgl(s.tugasKu.waktu) + (s.tugasKu.nilai ? "<br>Nilai: <b>" + esc(s.tugasKu.nilai) + "/4</b>" + (s.tugasKu.catatan ? "<br>" + esc(s.tugasKu.catatan) : "") : "<br>Menunggu dinilai pengajar.") + "</div>" : "") +
      (s.status !== "Dibatalkan" ? '<div class="row"><button id="rec" class="navy"><span class="rec"></span>' + (s.tugasKu ? "Rekam ulang" : "Mulai rekam") + '</button><label class="btn g" style="cursor:pointer">Unggah file audio<input type="file" id="up" accept="audio/*,video/*" style="display:none"></label></div><div id="ri"></div>' : "") : '<span class="muted">Tidak ada tugas untuk pertemuan ini.</span>') + "</div></div>";
  if ($("#masuk")) $("#masuk").onclick = function () { masuk(this, s.id); };
  function kirim(data, ext) {
    $("#ri").innerHTML = '<p class="muted">Mengirim…</p>';
    run("kirimTugas", S.token, s.id, data, ext).then(function () { toast("Tugas terkirim ✓"); muat(true).then(function () { vSesi(el, id); }); }).catch(function () { $("#ri").innerHTML = ""; });
  }
  if ($("#up")) $("#up").onchange = function () { var f = this.files[0]; if (!f) return; bacaFile(f).then(function (d) { kirim(d, (f.name.split(".").pop() || "m4a").toLowerCase()); }).catch(function (e) { toast(e.message, true); }); };
  var rec = $("#rec"), mr = null, iv = null;
  if (rec) rec.onclick = function () {
    if (mr && mr.state === "recording") { mr.stop(); return; }
    if (!navigator.mediaDevices || !window.MediaRecorder) return toast("Perekam tidak didukung di browser ini. Gunakan tombol unggah file.", true);
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
      var ch = [], t0 = Date.now(); mr = new MediaRecorder(st);
      mr.ondataavailable = function (e) { if (e.data.size) ch.push(e.data); };
      mr.onstop = function () {
        st.getTracks().forEach(function (t) { t.stop(); }); clearInterval(iv);
        var tipe = mr.mimeType || "audio/webm", blob = new Blob(ch, { type: tipe }), u = URL.createObjectURL(blob), ext = /mp4|m4a|aac/.test(tipe) ? "m4a" : "webm";
        rec.innerHTML = '<span class="rec"></span>Rekam ulang';
        $("#ri").innerHTML = '<audio controls src="' + u + '" style="width:100%"></audio><div class="row" style="margin-top:8px"><button class="ok" id="kr">Kirim ke pengajar</button></div>';
        $("#kr").onclick = function () { var r = new FileReader(); r.onload = function () { kirim(r.result, ext); }; r.readAsDataURL(blob); };
      };
      mr.start(); rec.innerHTML = '<span class="rec on"></span>Berhenti';
      iv = setInterval(function () { $("#ri").textContent = "Merekam… " + Math.round((Date.now() - t0) / 1000) + " detik"; }, 500);
    }).catch(function () { toast("Izin mikrofon ditolak. Aktifkan mikrofon atau unggah file audio.", true); });
  };
}
function vTagihan(el) {
  el.innerHTML = '<div class="kepala"><div><h1>Tagihan & pembayaran</h1></div></div>' +
    (D.tagihan.length ? D.tagihan.map(function (t) {
      return '<div class="kartu col" style="margin-bottom:12px"><div class="row sp"><div><h3>' + esc(t.keterangan) + '</h3><span class="muted">Jatuh tempo ' + tgl(t.jatuhTempo, false) + '</span></div><span class="harga">' + rp(t.jumlah) + "</span></div>" +
        (t.menunggu ? '<div class="info kuning">Bukti transfer sudah dikirim, menunggu dicek admin.</div>' : '<label>Unggah bukti transfer<input type="file" accept="image/*,application/pdf" data-f="' + t.id + '"></label><button data-b="' + t.id + '">Kirim bukti</button>') + "</div>";
    }).join("") + (D.bayarInfo ? '<div class="info"><b>Cara bayar</b><br>' + esc(D.bayarInfo).replace(/\n/g, "<br>") + "</div>" : "") : '<div class="info hijau">Tidak ada tagihan. Terima kasih! 🙏</div>') +
    '<div class="kartu col" style="margin-top:14px"><h3>Riwayat pembayaran</h3>' + (D.bayar.length ? D.bayar.map(function (b) { return '<div class="row sp sesi" style="display:flex"><div><b>' + esc(b.keterangan) + '</b><br><span class="muted">' + tgl(b.dikirim) + "</span></div><div class='kanan'><b>" + rp(b.jumlah) + "</b><br>" + pill(b.status) + "</div></div>"; }).join("") : '<div class="kosong">Belum ada.</div>') + "</div>";
  $$("[data-b]", el).forEach(function (b) { b.onclick = function () {
    var f = $('[data-f="' + b.dataset.b + '"]', el).files[0]; if (!f) return toast("Pilih file bukti transfer.", true);
    tombol(b, bacaFile(f).then(function (d) { return run("bayarTagihan", S.token, b.dataset.b, d); })).then(function () { toast("Bukti terkirim ✓"); muat(true).then(function () { vTagihan(el); }); }).catch(function (e) { if (e && e.message) toast(e.message, true); });
  }; });
}
function vProgres(el) {
  el.innerHTML = '<div class="kepala"><div><h1>Progres belajar</h1></div></div><div class="grid g2">' + (D.progres.length ? D.progres.map(function (p) {
    var pr = p.sesi ? Math.round(p.hadir / p.sesi * 100) : 0;
    return '<div class="kartu col"><h3>' + esc(p.kelas) + '</h3><div class="grid g3"><div><span class="muted">Kehadiran</span><div class="harga">' + pr + '%</div></div><div><span class="muted">Hadir</span><div class="tebal">' + p.hadir + "/" + p.sesi + '</div></div><div><span class="muted">Nilai tugas</span><div class="tebal">' + (p.nilai ? p.nilai + "/4" : "-") + '</div></div></div><div class="bar"><i style="width:' + pr + '%"></i></div>' +
      (p.catatan.length ? '<div class="col g6"><b class="kecil">Catatan pengajar</b>' + p.catatan.map(function (c) { return '<div class="info" style="font-size:13px"><b>' + esc(c.sesi) + ":</b> " + esc(c.catatan) + "</div>"; }).join("") + "</div>" : "") + "</div>";
  }).join("") : '<div class="kosong">Belum ada data.</div>') + "</div>" +
    '<div class="kartu col" style="margin-top:14px"><h3>🏆 Sertifikat</h3>' + (D.sertifikat.length ? D.sertifikat.map(function (c) { return '<div class="row sp"><span><b>' + esc(c.judul) + '</b><br><span class="muted">' + esc(c.kode) + " · " + tgl(c.tanggal, false) + '</span></span><a class="btn sm" href="#/sertifikat/' + esc(c.kode) + '">Lihat & unduh</a></div>'; }).join("") : '<p class="muted">Sertifikat terbit setelah kelas selesai dan kehadiran memenuhi syarat.</p>') + "</div>";
}
})();
