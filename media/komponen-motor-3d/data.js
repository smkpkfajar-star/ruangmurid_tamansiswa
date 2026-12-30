// Semua teks dan soal ada di berkas ini. Ubah tulisan di dalam tanda kutip, simpan, lalu muat ulang index.html.
// Nama di sebelah kiri titik dua (busi, garpu, dan seterusnya) dipakai program. Jangan diubah.
window.Motor = window.Motor || {};
window.Motor.DATA = {
  judul: 'Komponen Motor',
  lulus: 80, // nilai kelulusan mode Uji, 0 sampai 100
  soal: { letak: 4, fungsi: 3, kasus: 3 }, // jumlah soal sekali main

  sistem: [
    { id: 'mesin', nama: 'Mesin', komponen: ['busi', 'kepalaSilinder', 'blokSilinder', 'piston', 'porosEngkol', 'bakMesin', 'karburator', 'saringanUdara', 'knalpot'] },
    { id: 'tenaga', nama: 'Pemindah tenaga', komponen: ['kopling', 'girDepan', 'rantai', 'girBelakang'] },
    { id: 'kemudi', nama: 'Kemudi dan suspensi', komponen: ['setang', 'garpu', 'peredamKejut', 'lenganAyun'] },
    { id: 'rem', nama: 'Roda dan rem', komponen: ['rodaDepan', 'cakram', 'kaliper', 'rodaBelakang', 'tromol'] },
    { id: 'listrik', nama: 'Kelistrikan', komponen: ['aki', 'koil', 'lampuDepan', 'lampuSein', 'lampuBelakang', 'speedometer'] },
    { id: 'rangka', nama: 'Rangka dan bodi', komponen: ['rangka', 'tangki', 'jok', 'spakbor', 'standar'] },
  ],

  // "fungsi" juga dipakai sebagai soal, jadi jangan menyebut nama komponennya di situ.
  komponen: {
    busi: { nama: 'Busi', fungsi: 'Memercikkan bunga api untuk membakar campuran bensin dan udara.', letak: 'Di kepala silinder. Ujungnya masuk ke ruang bakar.', rawat: 'Periksa warna dan celah elektrodanya. Busi yang aus membuat mesin sulit hidup.' },
    kepalaSilinder: { nama: 'Kepala silinder', fungsi: 'Menutup ruang bakar dan menjadi tempat katup, saluran masuk, dan saluran buang.', letak: 'Di bagian paling atas mesin, di atas blok silinder.', rawat: 'Rembesan oli di sambungannya menandakan paking perlu diperiksa.' },
    blokSilinder: { nama: 'Blok silinder', fungsi: 'Menjadi jalur piston bergerak naik turun. Siripnya melepas panas mesin.', letak: 'Di antara kepala silinder dan bak mesin.', rawat: 'Bersihkan lumpur dari siripnya supaya panas mudah keluar.' },
    piston: { nama: 'Piston', fungsi: 'Menerima tekanan pembakaran, lalu meneruskannya ke poros engkol.', letak: 'Di dalam blok silinder, tersambung ke batang piston.', rawat: 'Ring yang aus membuat oli ikut terbakar. Tandanya asap putih kebiruan.' },
    porosEngkol: { nama: 'Poros engkol', fungsi: 'Mengubah gerak naik turun piston menjadi gerak putar.', letak: 'Di dalam bak mesin, di bawah blok silinder.', rawat: 'Jaga jumlah dan mutu oli. Bunyi ketukan dari bawah mesin perlu segera diperiksa.' },
    bakMesin: { nama: 'Bak mesin', fungsi: 'Menampung oli dan menjadi rumah kopling serta transmisi.', letak: 'Di bagian bawah mesin, di bawah blok silinder.', rawat: 'Ganti oli sesuai jadwal di buku servis. Periksa rembesan di baut pembuangannya.' },
    karburator: { nama: 'Karburator', fungsi: 'Mencampur bensin dengan udara sebelum masuk ke ruang bakar.', letak: 'Di belakang kepala silinder, di depan saringan udara.', rawat: 'Bersihkan dan setel secara berkala. Motor injeksi memakai throttle body dan injektor sebagai gantinya.' },
    saringanUdara: { nama: 'Saringan udara', fungsi: 'Menahan debu supaya hanya udara bersih yang masuk ke mesin.', letak: 'Di belakang karburator, di bawah jok.', rawat: 'Bersihkan atau ganti sesuai jenisnya. Saringan yang kotor membuat motor boros.' },
    knalpot: { nama: 'Knalpot', fungsi: 'Menyalurkan gas buang dari mesin dan meredam suaranya.', letak: 'Dari depan mesin sampai ke sisi kanan roda belakang.', rawat: 'Jangan disentuh saat panas. Periksa kebocoran di sambungan lehernya.' },

    kopling: { nama: 'Kopling', fungsi: 'Memutus dan menghubungkan putaran mesin ke transmisi.', letak: 'Di balik tutup mesin sebelah kanan.', rawat: 'Kampas yang aus membuat mesin meraung, tetapi motor lambat melaju.' },
    girDepan: { nama: 'Gir depan', fungsi: 'Meneruskan putaran dari transmisi ke rantai.', letak: 'Di sisi kiri mesin, pada poros keluaran transmisi.', rawat: 'Mata yang runcing menandakan aus. Ganti bersama rantai dan gir belakang.' },
    rantai: { nama: 'Rantai', fungsi: 'Memindahkan putaran dari gir depan ke gir belakang.', letak: 'Di sisi kiri, melingkari gir depan dan gir belakang.', rawat: 'Beri pelumas dan periksa kekencangannya sesuai buku servis.' },
    girBelakang: { nama: 'Gir belakang', fungsi: 'Menerima putaran dari rantai dan memutar roda belakang.', letak: 'Di sisi kiri roda belakang.', rawat: 'Periksa matanya. Jika runcing atau miring, ganti satu set dengan rantai dan gir depan.' },

    setang: { nama: 'Setang', fungsi: 'Mengarahkan roda depan dan menjadi tempat tuas gas, rem, dan kopling.', letak: 'Di atas garpu depan.', rawat: 'Setang yang berat atau oblak menandakan bantalan kemudi (komstir) perlu diperiksa.' },
    garpu: { nama: 'Garpu depan', fungsi: 'Memegang roda depan dan meredam guncangannya.', letak: 'Di kiri dan kanan roda depan.', rawat: 'Oli yang merembes di tabungnya menandakan sil oli rusak.' },
    peredamKejut: { nama: 'Peredam kejut', fungsi: 'Meredam guncangan roda belakang dengan pegas dan oli.', letak: 'Di kiri dan kanan, antara rangka dan lengan ayun.', rawat: 'Motor yang terus memantul atau oli yang merembes menandakan komponen ini lemah.' },
    lenganAyun: { nama: 'Lengan ayun', fungsi: 'Memegang poros roda belakang supaya roda dapat bergerak naik turun.', letak: 'Dari bagian tengah rangka sampai poros roda belakang.', rawat: 'Jika terasa oblak ke samping, periksa bos di porosnya.' },

    rodaDepan: { nama: 'Roda depan', fungsi: 'Menopang bagian depan motor dan berbelok mengikuti setang.', letak: 'Di ujung bawah garpu depan.', rawat: 'Periksa tekanan angin, alur ban, dan jari-jari yang kendur.' },
    cakram: { nama: 'Cakram', fungsi: 'Berputar bersama roda depan dan dijepit kampas saat pengereman.', letak: 'Di samping roda depan. Pada motor ini di sebelah kanan.', rawat: 'Jauhkan dari oli. Ganti jika tebalnya di bawah batas pada buku servis.' },
    kaliper: { nama: 'Kaliper', fungsi: 'Menekan sepasang kampas ke cakram dengan tekanan minyak rem.', letak: 'Di garpu depan, mengapit cakram. Pada motor ini di sebelah kanan.', rawat: 'Ganti kampas yang tipis dan periksa tinggi minyak rem.' },
    rodaBelakang: { nama: 'Roda belakang', fungsi: 'Mendorong motor maju saat diputar oleh rantai dan gir.', letak: 'Di ujung lengan ayun.', rawat: 'Periksa tekanan angin dan alur ban. Luruskan roda setiap selesai menyetel rantai.' },
    tromol: { nama: 'Rem tromol', fungsi: 'Memperlambat roda belakang dengan kampas yang mengembang dari dalam.', letak: 'Di tengah roda belakang, sisi kanan.', rawat: 'Setel jarak main pedalnya. Ganti kampas saat penunjuk di tuasnya mencapai batas.' },

    aki: { nama: 'Aki', fungsi: 'Menyimpan energi listrik untuk starter, klakson, dan lampu.', letak: 'Di bawah jok, di belakang saringan udara.', rawat: 'Lepas kabel negatif lebih dulu. Saat memasang, kabel positif lebih dulu.' },
    koil: { nama: 'Koil pengapian', fungsi: 'Menaikkan tegangan listrik supaya busi dapat memercik.', letak: 'Di bawah tangki, tersambung ke busi lewat kabel tebal.', rawat: 'Kabel yang retak membuat mesin tersendat. Periksa juga sambungannya.' },
    lampuDepan: { nama: 'Lampu depan', fungsi: 'Menerangi jalan dan membuat motor terlihat oleh lawan arah.', letak: 'Di depan setang, di antara kedua garpu.', rawat: 'Setel arah sorotnya supaya tidak menyilaukan. Pakai bohlam dengan daya yang sesuai.' },
    lampuSein: { nama: 'Lampu sein', fungsi: 'Memberi tahu pengendara lain ke mana motor akan berbelok.', letak: 'Di kiri dan kanan, bagian depan dan belakang.', rawat: 'Kedipan yang terlalu cepat sering berarti ada bohlam yang putus.' },
    lampuBelakang: { nama: 'Lampu belakang', fungsi: 'Membuat motor terlihat dari belakang dan menyala terang saat mengerem.', letak: 'Di ujung belakang, di atas pelat nomor.', rawat: 'Periksa nyalanya saat tuas dan pedal rem ditekan.' },
    speedometer: { nama: 'Speedometer', fungsi: 'Menunjukkan kecepatan dan jarak yang sudah ditempuh.', letak: 'Di depan setang, di atas lampu depan.', rawat: 'Jika jarumnya diam, periksa kabel atau sensornya.' },

    rangka: { nama: 'Rangka', fungsi: 'Menopang mesin, pengendara, dan semua komponen lain.', letak: 'Dari kepala kemudi sampai ke bawah jok.', rawat: 'Periksa karat dan retak di sambungan las, terutama setelah motor terjatuh.' },
    tangki: { nama: 'Tangki bensin', fungsi: 'Menyimpan bahan bakar sebelum dialirkan ke karburator.', letak: 'Di atas mesin, di depan jok.', rawat: 'Tutup kerannya sebelum dilepas dan jauhkan dari api.' },
    jok: { nama: 'Jok', fungsi: 'Menjadi tempat duduk pengendara dan penumpang.', letak: 'Di belakang tangki, di atas aki.', rawat: 'Kulit yang sobek membuat busanya menyerap air. Segera tambal atau ganti.' },
    spakbor: { nama: 'Spakbor', fungsi: 'Menahan cipratan air dan lumpur dari roda.', letak: 'Di atas roda depan dan roda belakang.', rawat: 'Kencangkan bautnya. Jika kendur, spakbor dapat menyentuh ban.' },
    standar: { nama: 'Standar', fungsi: 'Menyangga motor supaya tetap berdiri saat berhenti.', letak: 'Di bawah mesin. Ada standar tengah dan standar samping.', rawat: 'Lumasi porosnya dan periksa pegasnya supaya tidak turun sendiri saat motor berjalan.' },
  },

  // Mode Rakit. "butuh" = langkah yang harus selesai lebih dulu, beserta alasannya.
  // Urutan ini satu contoh. Bengkel atau buku servis dapat memakai urutan lain.
  rakit: [
    { id: 'lenganAyun', nama: 'Lengan ayun', butuh: {} },
    { id: 'peredamKejut', nama: 'Peredam kejut', butuh: { lenganAyun: 'Ujung bawah peredam kejut bertumpu pada lengan ayun.' } },
    { id: 'garpu', nama: 'Garpu dan spakbor depan', butuh: {} },
    { id: 'setang', nama: 'Setang', butuh: { garpu: 'Setang dibaut di bagian atas garpu.' } },
    { id: 'rodaDepan', nama: 'Roda depan dan cakram', butuh: { garpu: 'Poros roda depan dijepit ujung bawah garpu.' } },
    { id: 'kaliper', nama: 'Kaliper', butuh: { rodaDepan: 'Kaliper mengapit cakram yang menempel di roda depan.' } },
    { id: 'rodaBelakang', nama: 'Roda belakang, gir, dan rem', butuh: { lenganAyun: 'Poros roda belakang dipasang di ujung lengan ayun.' } },
    { id: 'mesin', nama: 'Mesin', butuh: {} },
    { id: 'rantai', nama: 'Rantai', butuh: { mesin: 'Rantai mengait ke gir depan di mesin.', rodaBelakang: 'Rantai mengait ke gir belakang di roda.' } },
    { id: 'karburator', nama: 'Karburator dan saringan udara', butuh: { mesin: 'Karburator dibaut ke saluran masuk di kepala silinder.' } },
    { id: 'knalpot', nama: 'Knalpot', butuh: { mesin: 'Leher knalpot dibaut ke lubang buang di kepala silinder.' } },
    { id: 'aki', nama: 'Aki dan koil', butuh: { mesin: 'Kabel koil disambungkan ke busi di mesin.' } },
    { id: 'lampuDepan', nama: 'Lampu depan dan speedometer', butuh: { garpu: 'Lampu depan dan speedometer menempel pada garpu.' } },
    { id: 'lampuBelakang', nama: 'Spakbor dan lampu belakang', butuh: {} },
    { id: 'tangki', nama: 'Tangki bensin', butuh: { karburator: 'Setelah tangki terpasang, kabel gas dan selang bensin sulit dijangkau.', aki: 'Koil berada di bawah tangki.' } },
    { id: 'jok', nama: 'Jok', butuh: { tangki: 'Ujung depan jok mengunci bagian belakang tangki.', aki: 'Aki berada di bawah jok.' } },
  ],

  // Mode Uji. "jawab" = nomor pilihan yang benar, dihitung dari 0. Urutan pilihan diacak otomatis.
  // "komponen" = komponen yang ditampilkan di motor setelah soal dijawab.
  kasus: [
    { tanya: 'Gas dibuka, suara mesin meninggi, tetapi motor lambat melaju. Apa yang diperiksa lebih dulu?', pilihan: ['Kampas kopling', 'Celah elektroda busi', 'Oli garpu depan', 'Kampas rem tromol'], jawab: 0, alasan: 'Kampas kopling yang aus akan selip, sehingga putaran mesin tidak tersalur penuh ke transmisi.', komponen: 'kopling' },
    { tanya: 'Saat mesin mati, klakson terdengar lemah dan lampu sein redup. Komponen mana yang paling mungkin bermasalah?', pilihan: ['Aki', 'Busi', 'Koil', 'Kopling'], jawab: 0, alasan: 'Saat mesin mati, klakson dan lampu sein memakai listrik dari aki.', komponen: 'aki' },
    { tanya: 'Mata gir belakang runcing dan rantai sering berbunyi. Tindakan mana yang tepat?', pilihan: ['Ganti rantai bersama kedua gir', 'Ganti rantai saja, gir tetap dipakai', 'Kencangkan rantai sampai tidak lentur', 'Beri pelumas lebih banyak dari biasanya'], jawab: 0, alasan: 'Gir yang aus membuat rantai baru cepat rusak, jadi ketiganya diganti satu set.', komponen: 'girBelakang' },
    { tanya: 'Tuas rem depan terasa dalam dan motor lambat berhenti. Apa yang diperiksa lebih dulu?', pilihan: ['Kampas dan minyak rem', 'Ring piston dan oli mesin', 'Rantai dan gir belakang', 'Komstir dan oli garpu'], jawab: 0, alasan: 'Kaliper menekan kampas dengan minyak rem. Kampas tipis atau minyak kurang membuat rem tidak pakem.', komponen: 'kaliper' },
    { tanya: 'Setelah melewati polisi tidur, bagian belakang motor terus memantul. Komponen mana yang lemah?', pilihan: ['Peredam kejut', 'Lengan ayun', 'Rem tromol', 'Garpu depan'], jawab: 0, alasan: 'Peredam kejut bertugas menghentikan pantulan pegas. Jika lemah, motor terus memantul.', komponen: 'peredamKejut' },
    { tanya: 'Motor karburator terasa boros dan asap knalpotnya hitam. Apa yang mudah diperiksa lebih dulu?', pilihan: ['Saringan udara', 'Kampas kopling', 'Oli garpu depan', 'Kabel aki'], jawab: 0, alasan: 'Saringan yang kotor mengurangi udara, sehingga campuran terlalu banyak bensin.', komponen: 'saringanUdara' },
    { tanya: 'Kamu akan melepas aki untuk diperiksa. Kabel mana yang dilepas lebih dulu?', pilihan: ['Kabel negatif', 'Kabel positif', 'Kabel busi', 'Keduanya sekaligus'], jawab: 0, alasan: 'Setelah kabel negatif lepas, kunci yang tidak sengaja menyentuh rangka tidak menimbulkan korsleting.', komponen: 'aki' },
    { tanya: 'Oli merembes di tabung garpu depan. Bagian mana yang perlu diganti?', pilihan: ['Sil oli', 'Komstir', 'Kampas rem', 'Bos lengan ayun'], jawab: 0, alasan: 'Sil oli menahan oli di dalam tabung garpu. Jika rusak, oli merembes keluar.', komponen: 'garpu' },
    { tanya: 'Knalpot terus mengeluarkan asap putih kebiruan. Apa penyebab yang paling mungkin?', pilihan: ['Ring piston aus', 'Kampas kopling aus', 'Busi terlalu dingin', 'Rantai terlalu kendur'], jawab: 0, alasan: 'Ring piston yang aus membuat oli masuk ke ruang bakar dan ikut terbakar.', komponen: 'piston' },
    { tanya: 'Setang terasa berat saat dibelokkan, padahal tekanan ban normal. Apa yang diperiksa?', pilihan: ['Bantalan kemudi (komstir)', 'Peredam kejut belakang', 'Kabel koil pengapian', 'Rem tromol belakang'], jawab: 0, alasan: 'Komstir yang aus atau terlalu kencang membuat setang berat.', komponen: 'setang' },
  ],
};
