/* Kelaskampus App — Pengajar */
(function () {
"use strict";
var MENU = [{ id: "beranda", label: "Beranda", ikon: "🏠", hp: true }, { id: "kelas", label: "Kelas saya", ikon: "🏫", hp: true, pendek: "Kelas" }, { id: "jadwal", label: "Jadwal saya", ikon: "🗓", hp: true, pendek: "Jadwal" }, { id: "honor", label: "Honor", ikon: "💵", hp: true }];
var V = { beranda: vBeranda, kelas: vKelas, jadwal: vJadwal, honor: vHonor, akun: function (el) { halAkun(el); } };
ROUTES.g = function (p) { var id = V[p[0]] ? p[0] : "beranda"; V[id](kerangka(MENU, id, '<div class="kosong">Memuat…</div>'), p.slice(1)); };
function gagal(el) { return function (e) { el.innerHTML = '<div class="info merah">' + esc(e.message) + "</div>"; }; }

function vBeranda(el) {
  run("berandaGuru", S.token).then(function (d) {
    var blok = function (judul, list, kosong, tombolLapor) {
      return '<div class="kartu col"><h3>' + judul + "</h3>" + (list.length ? list.map(function (s) {
        return '<div class="sesi"><div class="no ' + (s.tanggal.slice(0, 10) === hariIni() ? "hari" : "") + '">P' + s.no + '</div><div style="flex:1"><b>' + esc(s.kelas) + '</b><br><span class="muted">' + esc(s.judul) + " · " + tgl(s.tanggal) + "</span>" +
          '<div class="row g6" style="margin-top:6px">' + (s.meet && s.status === "Dijadwalkan" && s.tanggal.slice(0, 10) === hariIni() ? '<a class="btn sm ok" target="_blank" rel="noopener" href="' + esc(linkAman(s.meet)) + '">Buka Meet</a>' : "") + (tombolLapor ? '<a class="btn sm" href="#/g/kelas/' + s.kelasId + "/" + s.id + '">Isi laporan</a>' : '<a class="btn g sm" href="#/g/kelas/' + s.kelasId + '">Lihat kelas</a>') + "</div></div></div>";
      }).join("") : '<div class="kosong">' + kosong + "</div>") + "</div>";
    };
    el.innerHTML = '<div class="kepala"><div><h1>Halo, ' + esc(d.nama) + ' 👋</h1><p class="muted">Kode pengajar ' + esc(d.kode) + "</p></div></div>" +
      (d.perluLapor.length ? '<div class="info kuning" style="margin-bottom:14px">Ada <b>' + d.perluLapor.length + "</b> sesi yang belum dilaporkan. Honor dihitung setelah laporan lengkap (catatan, link dokumentasi, kehadiran).</div>" : "") +
      kartuPayroll(d.payroll || []) + pengingatLapor(d) +
      (!d.slot.length ? '<div class="info" style="margin-bottom:14px">Isi <a href="#/g/jadwal">ketersediaan jadwal</a> supaya admin bisa mencocokkan jadwal siswa Private/Semi Private.</div>' : "") +
      '<div class="grid g2">' + blok("Perlu dilaporkan", d.perluLapor, "Semua sesi sudah dilaporkan 👍", true) + blok("Jadwal mendatang", d.mendatang, "Belum ada jadwal mendatang.") + "</div>";
    $$("[data-ok]", el).forEach(function (b) { b.onclick = function () { tombol(b, run("konfirmasiPayroll", S.token, b.dataset.ok, "Sesuai")).then(function () { toast("Terima kasih, payroll dikonfirmasi ✓"); vBeranda(el); }).catch(function () {}); }; });
    $$("[data-kr]", el).forEach(function (b) { b.onclick = function () {
      var m = modal('<h2 style="font-size:17px">Ada koreksi payroll ' + esc(namaBulan(b.dataset.kr)) + '</h2><p class="muted">Tulis sesi mana yang belum tercatat atau berbeda. Admin akan memeriksa dan mengirim draf baru.</p><label>Koreksi<textarea id="c" placeholder="mis. Sesi Kelas A tanggal 16 belum masuk"></textarea></label><div class="row" style="justify-content:flex-end"><button class="g" data-tutup>Batal</button><button id="y">Kirim koreksi</button></div>');
      $("#y", m).onclick = function () { tombol(this, run("konfirmasiPayroll", S.token, b.dataset.kr, "Koreksi", $("#c", m).value)).then(function () { m.remove(); toast("Koreksi terkirim ke admin ✓"); vBeranda(el); }).catch(function () {}); };
    }; });
    $$("[data-rinci]", el).forEach(function (b) { b.onclick = function () { rincianPayroll(b.dataset.rinci); }; });
  }).catch(gagal(el));
}
function tglP(s) { if (!s) return "-"; var d = new Date(String(s).slice(0, 10) + "T00:00:00"); return isNaN(d) ? s : d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }); }
function kartuPayroll(list) {
  return list.map(function (p) {
    var lewat = p.batas && p.batas < hariIni();
    var st = p.status === "Sesuai" ? '<span class="pill hijau">✅ Sudah dikonfirmasi sesuai</span>' : p.status === "Koreksi" ? '<span class="pill merah">✏️ Koreksi dikirim, menunggu draf baru dari admin</span>' : lewat ? '<span class="pill hijau">Dianggap sesuai (lewat batas)</span>' : '<span class="pill kuning">Mohon dicek paling lambat ' + esc(tglP(p.batas)) + "</span>";
    return '<div class="kartu col" style="margin-bottom:14px;border-left:4px solid ' + (p.status === "Menunggu" && !lewat ? "var(--kuning)" : "var(--hijau)") + '"><div class="row sp"><h3>💵 Draf payroll ' + esc(namaBulan(p.bulan)) + "</h3>" + st + '</div><div class="grid g3"><div><span class="muted">Total honor</span><div class="harga">' + rp(p.total) + '</div></div><div><span class="muted">Gajian</span><div class="tebal">' + esc(tglP(p.gajian)) + '</div></div><div><span class="muted">Batas cek</span><div class="tebal">' + esc(tglP(p.batas)) + "</div></div></div>" +
      '<div class="row g6"><button class="g sm" data-rinci="' + esc(p.bulan) + '">Lihat rincian sesi</button>' + (p.status === "Menunggu" && !lewat ? '<button class="ok sm" data-ok="' + esc(p.bulan) + '">✅ Sesuai</button><button class="sm" data-kr="' + esc(p.bulan) + '">✏️ Ada koreksi</button>' : p.status === "Sesuai" && !lewat ? '<button class="g sm" data-kr="' + esc(p.bulan) + '">Ubah: ada koreksi</button>' : "") + "</div></div>";
  }).join("");
}
function pengingatLapor(d) {
  var j = d.jadwal || { tutup: 3 }, hi = hariIni(), tglKe = +hi.slice(8, 10), lalu = geserBulan(hi.slice(0, 7), -1);
  if (tglKe >= j.tutup) return "";
  var n = (d.perluLapor || []).filter(function (s) { return s.tanggal.slice(0, 7) === lalu; }).length;
  return n ? '<div class="info merah" style="margin-bottom:14px">⏰ Buku ' + esc(namaBulan(lalu)) + " ditutup tanggal " + j.tutup + ". Masih ada <b>" + n + "</b> sesi bulan lalu yang belum dilaporkan. Lengkapi sebelum tanggal " + j.tutup + " supaya masuk payroll; setelah itu laporan terkunci.</div>" : "";
}
function rincianPayroll(bulan) {
  run("payrollSaya", S.token).then(function (l) {
    var p = l.filter(function (x) { return x.bulan === bulan; })[0]; if (!p) return;
    modal('<div class="row sp"><h2 style="font-size:17px">Rincian payroll ' + esc(namaBulan(bulan)) + '</h2><button class="g sm" data-tutup>Tutup</button></div><div class="tabel"><table><tr><th>Tanggal</th><th>Kelas</th><th class="kanan">Honor</th></tr>' +
      p.rincian.map(function (s) { return "<tr><td>" + esc(tglP(s.tanggal)) + "</td><td><b>" + esc(s.kelas) + '</b><br><span class="muted">P' + s.no + " " + esc(s.judul || "") + "</span></td><td class='kanan'>" + rp(s.tarif) + "</td></tr>"; }).join("") +
      "<tr><th colspan='2'>Total (" + p.rincian.length + " sesi)</th><th class='kanan'>" + rp(p.rincian.reduce(function (n, s) { return n + s.tarif; }, 0)) + "</th></tr></table></div>");
  }).catch(function (e) { toast(e.message, true); });
}
function vKelas(el, p) {
  if (p[0]) return vKelasDetail(el, p[0], p[1]);
  run("kelasList", S.token).then(function (l) {
    el.innerHTML = '<div class="kepala"><div><h1>Kelas saya</h1></div></div><div class="grid g2">' + (l.length ? l.map(function (k) {
      return '<a class="kartu klik col" href="#/g/kelas/' + k.id + '" style="text-decoration:none;color:inherit"><div class="row sp"><span class="pill biru">' + esc(k.tipe) + "</span>" + pill(k.status) + "</div><h3>" + esc(k.nama) + '</h3><span class="muted">' + esc(k.jadwal || "") + '</span><div class="bar"><i style="width:' + (k.pertemuan ? Math.round(k.selesai / k.pertemuan * 100) : 0) + '%"></i></div><span class="muted">' + k.selesai + "/" + (k.pertemuan || k.sesi) + " sesi · 👥 " + k.siswa + " siswa</span></a>";
    }).join("") : '<div class="kosong">Belum ada kelas.</div>') + "</div>";
  }).catch(gagal(el));
}
function vKelasDetail(el, id, bukaSesi) {
  run("kelasDetail", S.token, id).then(function (k) {
    el.innerHTML = '<a href="#/g/kelas" class="muted">← Kelas saya</a><div class="kepala"><div><h1>' + esc(k.nama) + '</h1><p class="muted">' + esc(k.tipe) + (k.jadwal ? " · " + esc(k.jadwal) : "") + (k.materi ? " · " + esc(k.materi) : "") + "</p></div>" + (linkAman(k.meet) ? '<a class="btn ok" target="_blank" rel="noopener" href="' + esc(linkAman(k.meet)) + '">Buka Google Meet</a>' : "") + "</div>" +
      '<div class="grid" style="grid-template-columns:minmax(0,2fr) minmax(250px,1fr);align-items:start"><div class="kartu col"><h3>Sesi</h3>' + (k.daftarSesi.length ? k.daftarSesi.map(function (s) {
        var aksi = s.honor === "Dibayar" ? '<span class="muted kecil">Sudah dibayar</span>' : s.terkunci ? '<span class="muted kecil">🔒 Buku sudah ditutup · koreksi lewat admin</span>' : '<button class="' + (s.status === "Dijadwalkan" ? "" : "g ") + 'xs" data-lp="' + s.id + '">' + (s.status === "Terlaksana" ? "Lihat/ubah laporan" : "Isi laporan") + '</button><button class="g xs" data-ed="' + s.id + '">Materi & tugas</button>' + (s.status === "Dijadwalkan" ? '<button class="g xs" data-bt="' + s.id + '">Batalkan</button>' : "");
        return sesiBaris(s, aksi);
      }).join("") : '<div class="kosong">Admin belum membuat jadwal sesi.</div>') + "</div>" +
      '<div class="col"><div class="kartu col"><h3>Siswa (' + k.anggota.length + ")</h3>" + (k.anggota.map(function (a) { return "<div>" + esc(a.nama) + ' <span class="muted">' + esc(a.kode) + "</span></div>"; }).join("") || '<div class="kosong">Belum ada siswa.</div>') + "</div>" +
      '<div class="kartu col"><h3>Tugas speaking</h3>' + (k.tugas.length ? k.tugas.map(function (t) {
        return '<div class="col g6" style="padding:8px 0;border-bottom:1px solid var(--garis)"><b>' + esc(t.siswa) + '</b><span class="muted">' + esc(t.sesi) + " · " + tgl(t.waktu) + '</span><div class="row g6"><button class="g xs" data-dg="' + t.id + '">▶ Dengarkan</button>' + (t.nilai ? '<span class="pill hijau">Nilai ' + t.nilai + "/4</span>" : "") + '<button class="xs" data-nl="' + t.id + '">' + (t.nilai ? "Ubah nilai" : "Beri nilai") + "</button></div></div>";
      }).join("") : '<div class="kosong">Belum ada tugas masuk.</div>') + "</div></div></div>";
    var ulang = function () { vKelasDetail(el, id); };
    $$("[data-lp]", el).forEach(function (b) { b.onclick = function () { formLaporan(k, k.daftarSesi.filter(function (s) { return s.id === b.dataset.lp; })[0], ulang); }; });
    $$("[data-ed]", el).forEach(function (b) { b.onclick = function () {
      var s = k.daftarSesi.filter(function (x) { return x.id === b.dataset.ed; })[0];
      var m = modal('<h2 style="font-size:18px">Materi & tugas P' + s.no + '</h2><label>Link materi<input id="mt" value="' + esc(s.materi || "") + '"></label><label>Tugas speaking untuk siswa<textarea id="tu" placeholder="mis. Rekam perkenalan diri 1 menit">' + esc(s.tugas || "") + "</textarea></label>" + (k.tipe !== "Reguler" ? '<label>Tanggal & jam <span class="muted">(Private/Semi bisa dijadwal ulang)</span><input id="tg" type="datetime-local" value="' + esc((s.tanggal || "").replace(" ", "T")) + '"></label>' : "") + '<div class="row" style="justify-content:flex-end"><button class="g" data-tutup>Batal</button><button id="y">Simpan</button></div>');
      $("#y", m).onclick = function () { var d = { id: s.id, materi: $("#mt", m).value, tugas: $("#tu", m).value }; if ($("#tg", m)) d.tanggal = ($("#tg", m).value || "").replace("T", " "); tombol(this, run("simpanSesi", S.token, d)).then(function () { m.remove(); ulang(); }).catch(function () {}); };
    }; });
    $$("[data-bt]", el).forEach(function (b) { b.onclick = function () {
      var m = modal('<h2 style="font-size:17px">Batalkan sesi</h2><p class="muted">Sesi batal tidak dihitung honor. Kabari admin untuk jadwal pengganti.</p><label>Alasan<input id="al"></label><div class="row" style="justify-content:flex-end"><button class="g" data-tutup>Tidak</button><button class="no" id="y">Batalkan</button></div>');
      $("#y", m).onclick = function () { tombol(this, run("batalSesi", S.token, b.dataset.bt, $("#al", m).value)).then(function () { m.remove(); ulang(); }).catch(function () {}); };
    }; });
    $$("[data-dg]", el).forEach(function (b) { b.onclick = function () { lihatBukti("tugas", b.dataset.dg, b); }; });
    $$("[data-nl]", el).forEach(function (b) { b.onclick = function () {
      var t = k.tugas.filter(function (x) { return x.id === b.dataset.nl; })[0];
      var m = modal('<h2 style="font-size:17px">Nilai tugas · ' + esc(t.siswa) + '</h2><label>Nilai (1–4)<select id="n">' + [4, 3, 2, 1].map(function (n) { return '<option value="' + n + '"' + (String(t.nilai) === String(n) ? " selected" : "") + ">" + n + " — " + ["", "Perlu banyak latihan", "Cukup", "Baik", "Sangat baik"][n] + "</option>"; }).join("") + '</select></label><label>Masukan untuk siswa<textarea id="c">' + esc(t.catatan || "") + '</textarea></label><div class="row" style="justify-content:flex-end"><button class="g" data-tutup>Batal</button><button id="y">Simpan</button></div>');
      $("#y", m).onclick = function () { tombol(this, run("nilaiTugas", S.token, t.id, $("#n", m).value, $("#c", m).value)).then(function () { m.remove(); ulang(); }).catch(function () {}); };
    }; });
    if (bukaSesi) { var s0 = k.daftarSesi.filter(function (s) { return s.id === bukaSesi; })[0]; if (s0) formLaporan(k, s0, ulang); }
  }).catch(gagal(el));
}
function vJadwal(el) {
  run("berandaGuru", S.token).then(function (d) {
    var HARI = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"], JAM = ["07:00", "08:00", "09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00", "21:00"];
    var pilih = {}; d.slot.forEach(function (s) { pilih[s] = 1; });
    el.innerHTML = '<div class="kepala"><div><h1>Jadwal saya</h1><p class="muted">Centang waktu Anda bisa mengajar setiap minggu. Pilihan ini ditawarkan ke calon siswa Private/Semi Private.</p></div><button id="simpan">Simpan</button></div><div class="kartu" style="padding:8px"><div class="tabel"><table><tr><th></th>' + HARI.map(function (h) { return '<th class="tengah">' + h.slice(0, 3) + "</th>"; }).join("") + "</tr>" +
      JAM.map(function (j) { return "<tr><td class='kecil tebal'>" + j + "</td>" + HARI.map(function (h) { var k = h + " " + j; return '<td class="tengah" style="padding:4px"><input type="checkbox" data-s="' + k + '"' + (pilih[k] ? " checked" : "") + ' style="width:20px;height:20px"></td>'; }).join("") + "</tr>"; }).join("") + "</table></div></div>";
    $("#simpan").onclick = function () { tombol(this, run("simpanKetersediaan", S.token, $$("[data-s]:checked").map(function (c) { return c.dataset.s; }))).then(function (r) { toast(r.length + " slot disimpan ✓"); }).catch(function () {}); };
  }).catch(gagal(el));
}
function vHonor(el, p) {
  var b = /^\d{4}-\d{2}$/.test(p[0] || "") ? p[0] : bulanIni();
  run("honor", S.token, b).then(function (h) {
    var r = h.rekap[0] || { sesi: 0, total: 0, dibayar: 0, belum: 0, belumLapor: 0 };
    el.innerHTML = '<div class="kepala"><div><h1>Honor</h1><p class="muted">Dihitung per bulan kalender dari sesi Terlaksana.</p></div><div class="row"><a class="btn g sm" href="#/g/honor/' + geserBulan(b, -1) + '">‹</a><b style="min-width:120px;text-align:center">' + namaBulan(b) + '</b><a class="btn g sm" href="#/g/honor/' + geserBulan(b, 1) + '">›</a></div></div>' +
      '<div class="grid g4"><div class="stat"><span class="muted">Sesi terlaksana</span><b>' + r.sesi + '</b></div><div class="stat"><span class="muted">Total honor</span><b>' + rp(r.total) + '</b></div><div class="stat"><span class="muted">Sudah dibayar</span><b style="color:var(--hijau)">' + rp(r.dibayar) + '</b></div><div class="stat"><span class="muted">Belum dilaporkan</span><b style="color:' + (r.belumLapor ? "var(--merah)" : "inherit") + '">' + r.belumLapor + " sesi</b></div></div>" +
      '<div class="kartu" style="margin-top:14px;padding:6px 12px"><div class="row sp" style="padding:8px 4px"><h3>Rincian</h3>' + (r.sesi ? '<button class="g sm" id="slip">Slip honor</button>' : "") + '</div><div class="tabel">' + (h.sesi.length ? "<table><tr><th>Tanggal</th><th>Kelas</th><th>Status</th><th class='kanan'>Honor</th></tr>" + h.sesi.map(function (s) { return "<tr><td>" + tgl(s.tanggal) + "</td><td><b>" + esc(s.kelas) + '</b><br><span class="muted">P' + s.no + " · " + esc(s.jenis) + "</span></td><td>" + pill(s.status) + (s.status === "Terlaksana" ? " " + pill(s.honor) : "") + '</td><td class="kanan">' + (s.status === "Terlaksana" ? rp(s.tarif) : "-") + "</td></tr>"; }).join("") + "</table>" : '<div class="kosong">Belum ada sesi bulan ini.</div>') + "</div></div>";
    if ($("#slip")) $("#slip").onclick = function () { window.slipHonor(h, r.pengajarId); };
  }).catch(gagal(el));
}
})();
