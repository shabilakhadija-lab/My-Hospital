'use strict';
/* ====== DATA GAME: barang, kasus penyakit, obat, staf ====== */
const D = {};
D.rp = n => { const a = Math.abs(n), s = n < 0 ? '-' : '';
  if (a >= 1e9) return s + 'Rp ' + (a / 1e9).toFixed(2).replace('.', ',') + ' M';
  if (a >= 1e6) return s + 'Rp ' + (a / 1e6).toFixed(a >= 1e7 ? 1 : 2).replace('.', ',').replace(/,?0+$/, '') + ' jt';
  if (a >= 1e3) return s + 'Rp ' + Math.round(a / 1e3) + ' rb';
  return s + 'Rp ' + Math.round(a); };
D.rpFull = n => 'Rp ' + Math.round(n).toLocaleString('id-ID');
D.rnd = (a, b) => a + Math.random() * (b - a);
D.ri = (a, b) => Math.floor(D.rnd(a, b + 1));
D.pick = a => a[Math.floor(Math.random() * a.length)];
D.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* Barang. slots: k=pat|staff|sit|doc, t=stand|sit|lie, x,z = koordinat sel lokal, f = arah hadap lokal */
D.ITEMS = {
  reg_desk:{n:'Meja Pendaftaran',cat:'Layanan',p:1500000,w:2,d:1,b:'regDesk',u:1,ic:'🗂️',desc:'Tempat pasien mendaftar. Resepsionis bekerja di sini.',
    slots:[{k:'pat',t:'stand',x:1.5,z:1.5,f:[0,-1]},{k:'staff',t:'stand',x:1.5,z:-.5,f:[0,1]}]},
  doc_desk:{n:'Meja Praktik Dokter',cat:'Layanan',p:3000000,w:2,d:3,b:'docDesk',u:1,ic:'🩺',desc:'Ruang anamnesis: dokter duduk di balik meja, pasien di depan.',
    slots:[{k:'doc',t:'sit',x:.5,z:.5,f:[0,1]},{k:'pat',t:'sit',x:.5,z:2.5,f:[0,-1]}]},
  exam_bed:{n:'Tempat Tidur Periksa',cat:'Layanan',p:3500000,w:1,d:2,b:'examBed',u:1,ic:'🛏️',desc:'Untuk pemeriksaan fisik, perut, dan tindakan.',
    slots:[{k:'pat',t:'lie',x:.5,z:1,f:[0,-1]},{k:'doc',t:'stand',x:1.5,z:1,f:[-1,0]}]},
  pharmacy:{n:'Konter Apotek',cat:'Layanan',p:6000000,w:2,d:2,b:'pharmacy',u:1,ic:'💊',desc:'Pasien menebus obat di sini. Menambah pemasukan obat.',free:[[1,0]],
    slots:[{k:'pat',t:'stand',x:1.5,z:2.5,f:[0,-1]},{k:'staff',t:'stand',x:1.5,z:.5,f:[0,1]}]},
  lab:{n:'Meja Laboratorium',cat:'Alat',p:12000000,w:3,d:1,b:'lab',u:1,ic:'🔬',eq:'lab',desc:'Membuka tes darah lengkap, urinalisis, Widal, NS1, Hb.',
    slots:[{k:'staff',t:'stand',x:1.5,z:-.5,f:[0,1]}]},
  minor:{n:'Set Bedah Minor',cat:'Alat',p:4000000,w:1,d:1,b:'minor',u:1,ic:'🧰',eq:'minor',desc:'Untuk menjahit dan merawat luka robek.',slots:[]},
  ekg:{n:'Mesin EKG',cat:'Alat',p:25000000,w:1,d:1,b:'ekg',u:2,ic:'📈',eq:'ekg',desc:'Rekam jantung. Wajib untuk nyeri dada.',slots:[]},
  xray:{n:'Unit Rontgen',cat:'Alat',p:120000000,w:2,d:2,b:'xray',u:3,ic:'☢️',eq:'xray',desc:'Rontgen thorax untuk batuk/sesak berat.',slots:[]},
  chair_wait:{n:'Kursi Tunggu',cat:'Ruang Tunggu',p:250000,w:1,d:1,b:'chair',u:1,ic:'🪑',cf:1,desc:'Satu tempat duduk.',slots:[{k:'sit',t:'sit',x:.5,z:.5,f:[0,1]}]},
  bench:{n:'Bangku Tunggu',cat:'Ruang Tunggu',p:700000,w:2,d:1,b:'bench',u:1,ic:'💺',cf:2,desc:'Dua tempat duduk.',
    slots:[{k:'sit',t:'sit',x:.5,z:.5,f:[0,1]},{k:'sit',t:'sit',x:1.5,z:.5,f:[0,1]}]},
  sofa:{n:'Sofa Nyaman',cat:'Ruang Tunggu',p:2400000,w:2,d:1,b:'sofa',u:2,ic:'🛋️',cf:4,desc:'Dua tempat duduk empuk. Pasien lebih sabar.',
    slots:[{k:'sit',t:'sit',x:.5,z:.5,f:[0,1]},{k:'sit',t:'sit',x:1.5,z:.5,f:[0,1]}]},
  tv:{n:'TV & Rak',cat:'Ruang Tunggu',p:3000000,w:2,d:1,b:'tv',u:2,ic:'📺',cf:5,desc:'Hiburan di ruang tunggu.',slots:[]},
  water:{n:'Dispenser Air',cat:'Ruang Tunggu',p:900000,w:1,d:1,b:'water',u:1,ic:'🚰',cf:2,desc:'Air minum gratis.',slots:[]},
  plant:{n:'Tanaman Hias',cat:'Dekorasi',p:150000,w:1,d:1,b:'plant',u:1,ic:'🪴',cf:1,desc:'Suasana segar.',slots:[]},
  plant_big:{n:'Pohon Dalam Ruang',cat:'Dekorasi',p:450000,w:1,d:1,b:'plantBig',u:1,ic:'🌳',cf:2,desc:'Pohon indoor besar.',slots:[]},
  aquarium:{n:'Akuarium',cat:'Dekorasi',p:4500000,w:2,d:1,b:'aquarium',u:2,ic:'🐠',cf:6,desc:'Ikan menenangkan pasien.',slots:[]},
  rug:{n:'Karpet',cat:'Dekorasi',p:600000,w:3,d:2,b:'rug',u:1,ic:'🟫',cf:1,flat:1,desc:'Karpet lantai (bisa dilewati).',slots:[]},
  lamp:{n:'Lampu Berdiri',cat:'Dekorasi',p:400000,w:1,d:1,b:'lamp',u:1,ic:'💡',cf:1,desc:'Cahaya hangat.',slots:[]},
  shelf:{n:'Rak Buku',cat:'Dekorasi',p:1200000,w:2,d:1,b:'shelf',u:1,ic:'📚',cf:2,desc:'Majalah & buku kesehatan.',slots:[]},
  cabinet:{n:'Lemari Arsip',cat:'Dekorasi',p:1500000,w:1,d:1,b:'cabinet',u:1,ic:'🗄️',cf:1,desc:'Lemari kaca.',slots:[]},
  bin:{n:'Tempat Sampah',cat:'Dekorasi',p:100000,w:1,d:1,b:'bin',u:1,ic:'🗑️',cf:0,desc:'Tempat sampah.',slots:[]},
  wall:{n:'Dinding Sekat',cat:'Struktur',p:150000,w:1,d:1,b:'wall',u:1,ic:'🧱',part:'w',desc:'Sekat ruangan (kaca di bagian atas).',slots:[]},
  door:{n:'Pintu',cat:'Struktur',p:400000,w:1,d:1,b:'door',u:1,ic:'🚪',part:'d',walk:1,desc:'Pintu antar-ruangan (letakkan di garis dinding).',slots:[]}
};
D.CATS = ['Layanan','Alat','Ruang Tunggu','Dekorasi','Struktur'];
D.FLOORS = { keramik:{n:'Keramik Putih',p:10000}, kayu:{n:'Kayu Parket',p:18000}, granit:{n:'Granit Abu',p:15000}, vinyl:{n:'Vinil Tosca',p:8000}, marmer:{n:'Marmer Krem',p:25000} };
D.WALLS = [['Putih','#f4f4f0'],['Krem','#efe2c6'],['Mint','#cfe8dc'],['Biru Muda','#cfe0ee'],['Abu Hangat','#d9d6d0'],['Kuning Lembut','#f3e6a8'],['Peach','#f3d3c0'],['Hijau Sage','#b9cdb0']];
D.PLOTS = [
  {x0:0,x1:13,z0:0,z1:9,cost:0,stars:1},
  {x0:0,x1:17,z0:0,z1:9,cost:25000000,stars:2},
  {x0:0,x1:17,z0:-4,z1:9,cost:60000000,stars:3},
  {x0:0,x1:21,z0:-4,z1:9,cost:120000000,stars:4},
  {x0:0,x1:21,z0:-8,z1:9,cost:250000000,stars:5}
];
D.DOORX = 3;

/* Pertanyaan anamnesis */
D.QS = [
 {id:'kel',t:'Apa keluhan utama Anda?',c:2},{id:'lama',t:'Sejak kapan keluhan ini muncul?',c:2},
 {id:'tmb',t:'Ada keluhan penyerta lainnya?',c:3},{id:'rps',t:'Riwayat penyakit sebelumnya?',c:3},
 {id:'alg',t:'Apakah ada alergi obat/makanan?',c:3},{id:'obt',t:'Obat apa yang sudah diminum?',c:3},
 {id:'kfam',t:'Ada keluarga dengan penyakit serupa?',c:3},{id:'pol',t:'Bagaimana pola makan & kebiasaan harian?',c:3},
 {id:'sos',t:'Ada orang di sekitar yang sakit serupa?',c:3}];
D.QDEF = {lama:'Baru beberapa hari, Dok.',tmb:'Tidak ada keluhan lain, Dok.',rps:'Tidak ada riwayat penyakit, Dok.',alg:'Tidak ada alergi, Dok.',
  obt:'Belum minum obat apa-apa, Dok.',kfam:'Setahu saya tidak ada, Dok.',pol:'Makan biasa dan teratur, Dok.',sos:'Tidak ada yang sakit serupa, Dok.'};

/* Pemeriksaan fisik */
D.EXAMS = [
 {id:'umum',t:'Keadaan umum & kesadaran',c:2,def:'Tampak sakit ringan, kesadaran compos mentis.'},
 {id:'mata',t:'Mata',c:3,def:'Konjungtiva tidak pucat, sklera tidak ikterik, tidak merah.'},
 {id:'tht',t:'Telinga-Hidung-Tenggorok',c:3,def:'Telinga normal, hidung normal, faring tidak hiperemis.'},
 {id:'jantung',t:'Auskultasi jantung',c:3,def:'Bunyi jantung I-II reguler, tidak ada murmur.'},
 {id:'paru',t:'Auskultasi paru',c:3,def:'Suara napas vesikuler, tidak ada ronki atau mengi.'},
 {id:'abd',t:'Palpasi abdomen',c:4,def:'Supel, nyeri tekan (-), hepar/lien tidak teraba.',bed:1},
 {id:'kulit',t:'Kulit',c:3,def:'Tidak ada ruam, turgor baik.'},
 {id:'ekst',t:'Ekstremitas & neurologis',c:3,def:'Akral hangat, tidak ada edema, neurologis normal.'}];

/* Pemeriksaan penunjang */
D.TESTS = [
 {id:'gds',t:'Gula Darah Sewaktu',p:20000,c:3,eq:null,def:'GDS 104 mg/dL (normal).'},
 {id:'hb',t:'Hemoglobin',p:25000,c:3,eq:'lab',def:'Hb 13,8 g/dL (normal).'},
 {id:'dl',t:'Darah Lengkap',p:70000,c:4,eq:'lab',def:'Leukosit 7.400, Hb 13,9, Ht 41%, Trombosit 262.000 (normal).'},
 {id:'urin',t:'Urinalisis',p:35000,c:3,eq:'lab',def:'Leukosit (-), nitrit (-), glukosa (-), protein (-).'},
 {id:'widal',t:'Tes Widal / Typhidot',p:60000,c:3,eq:'lab',def:'Negatif.'},
 {id:'ns1',t:'NS1 Dengue',p:130000,c:3,eq:'lab',def:'Negatif.'},
 {id:'ekg',t:'EKG',p:90000,c:4,eq:'ekg',def:'Irama sinus normal, tanpa ST elevasi/depresi.'},
 {id:'rontgen',t:'Rontgen Thorax',p:170000,c:5,eq:'xray',def:'Cor dan pulmo normal.'}];

/* Obat & tindakan */
D.RX = {
 para:{n:'Parasetamol 500 mg',p:8000},ibu:{n:'Ibuprofen 400 mg',p:10000},cet:{n:'Cetirizine 10 mg',p:12000},
 amox:{n:'Amoksisilin 500 mg',p:25000},cipro:{n:'Ciprofloksasin 500 mg',p:35000},azit:{n:'Azitromisin 500 mg',p:60000},
 omep:{n:'Omeprazol 20 mg',p:20000},anta:{n:'Antasida DOEN',p:8000},amlo:{n:'Amlodipin 5 mg',p:15000},
 metf:{n:'Metformin 500 mg',p:15000},oral:{n:'Oralit',p:5000},zinc:{n:'Zinc 20 mg',p:12000},
 salb:{n:'Salbutamol inhaler',p:45000},pred:{n:'Prednison / Deksametason',p:10000},miko:{n:'Krim mikonazol',p:18000},
 klor:{n:'Tetes mata kloramfenikol',p:20000},fe:{n:'Tablet tambah darah',p:10000},asa:{n:'Aspirin 160-320 mg kunyah',p:8000},
 isdn:{n:'Nitrat sublingual (ISDN)',p:15000},iv:{n:'Infus cairan IV',p:70000},asv:{n:'Asiklovir',p:40000},
 bedak:{n:'Bedak salisil / kalamin',p:12000},tt:{n:'Suntik TT (tetanus)',p:60000},luka:{n:'Rawat & jahit luka',p:90000,eq:'minor'},
 vit:{n:'Vitamin C dosis tinggi',p:10000},dxm:{n:'Obat batuk (DMP)',p:10000},
 minum:{n:'Edukasi: banyak minum cairan',p:0,edu:1},istirahat:{n:'Edukasi: istirahat cukup',p:0,edu:1},diet:{n:'Edukasi: atur pola makan',p:0,edu:1},
 hindar:{n:'Edukasi: hindari pencetus',p:0,edu:1},hyg:{n:'Edukasi: kebersihan & cuci tangan',p:0,edu:1},
 puasa:{n:'Puasakan pasien',p:0,edu:1},rujuk:{n:'Rujuk ke RS / IGD',p:0,edu:1,ref:1}
};

/* Kasus. v=tanda vital, e=temuan fisik, t=hasil penunjang, good=wajib (array dalam array = salah satu), ok=boleh, bad=berbahaya/tidak perlu */
D.CASES = [
{id:'ispa',n:'ISPA (common cold)',tier:1,age:[6,60],fee:60000,cc:'Batuk dan pilek',
 q:{kel:'Saya batuk dan pilek, Dok, tenggorokan agak gatal.',lama:'Sudah 2 hari ini.',tmb:'Badan agak meriang dan hidung tersumbat.',sos:'Teman kantor juga lagi pilek.'},
 key:['kel','lama','tmb'],v:{s:37.6},e:{tht:'Faring hiperemis ringan, sekret hidung bening, tonsil T1 tenang.',paru:'Vesikuler, tidak ada ronki/mengi.'},t:{},
 dx:'ISPA (common cold)',diff:['Tonsilitis bakteri','Pneumonia','Influenza berat'],good:['para','cet'],ok:['minum','istirahat','vit','dxm'],bad:['amox','cipro','pred'],
 tip:'ISPA umumnya disebabkan virus: cukup terapi simtomatik. Antibiotik tidak diperlukan.'},
{id:'faring',n:'Tonsilofaringitis akut',tier:1,age:[8,40],fee:70000,cc:'Nyeri menelan, demam',
 q:{kel:'Tenggorokan sakit sekali kalau menelan, Dok, dan demam.',lama:'Sudah 3 hari.',tmb:'Tidak batuk. Leher pegal dan kepala nyeri.',sos:'Adik saya juga sakit tenggorokan.'},
 key:['kel','lama','tmb'],v:{s:38.8,n:98},e:{tht:'Tonsil T3 hiperemis dengan detritus, uvula di tengah, tidak ada batuk.',umum:'Tampak sakit ringan, demam.'},t:{dl:'Leukosit 14.500 (meningkat), Hb 13,5, Trombosit 280.000.'},
 dx:'Tonsilofaringitis akut (bakteri)',diff:['ISPA (common cold)','Difteri','Mononukleosis'],good:['amox','para'],ok:['minum','istirahat'],bad:['pred','cipro'],
 tip:'Skor Centor tinggi (demam, eksudat tonsil, tanpa batuk): beri amoksisilin 5-10 hari + parasetamol.'},
{id:'gastritis',n:'Gastritis / dispepsia',tier:1,age:[18,60],fee:70000,cc:'Nyeri ulu hati, mual',bed:1,
 q:{kel:'Perut bagian ulu hati perih, mual, Dok.',lama:'Seminggu ini, hilang timbul.',tmb:'Sering sendawa, kembung, kadang mual.',obt:'Kadang minum obat pegal linu (ibuprofen) kalau sakit gigi.',pol:'Sering telat makan, minum kopi dan suka makanan pedas.'},
 key:['kel','obt','pol'],v:{},e:{abd:'Nyeri tekan epigastrium, tidak ada defans muskular.'},t:{},
 dx:'Gastritis / dispepsia',diff:['Apendisitis akut','Kolesistitis','Gastroenteritis'],good:['omep','diet'],ok:['anta','para'],bad:['ibu','pred','cipro'],
 tip:'Hindari OAINS (ibuprofen), atur pola makan, beri PPI/antasida.'},
{id:'diare',n:'Gastroenteritis akut',tier:1,age:[3,50],fee:70000,cc:'Mencret sejak kemarin',
 q:{kel:'Buang air besar cair terus, Dok, sudah 6 kali.',lama:'Sejak kemarin.',tmb:'Mual, perut melilit, tidak ada darah.',pol:'Kemarin makan di warung pinggir jalan.',sos:'Teman makan bareng juga mencret.'},
 key:['kel','tmb','pol'],v:{s:37.8,n:104,td:'100/70'},e:{umum:'Tampak lemas, mukosa bibir kering (dehidrasi ringan).',abd:'Bising usus meningkat, nyeri tekan difus ringan.'},t:{dl:'Leukosit 9.200, Hb 14, Trombosit normal.'},
 dx:'Gastroenteritis akut (dehidrasi ringan)',diff:['Disentri amuba','Demam tifoid','Kolera'],good:['oral','zinc','minum'],ok:['para'],bad:['cipro','amox','pred'],
 tip:'Diare akut: rehidrasi (oralit) dan zinc. Antibiotik tidak rutin diberikan.'},
{id:'urtikaria',n:'Urtikaria alergi',tier:1,age:[8,50],fee:65000,cc:'Gatal & bentol-bentol',
 q:{kel:'Badan gatal dan bentol-bentol merah, Dok.',lama:'Sejak tadi malam.',alg:'Tadi malam makan udang. Dulu juga pernah gatal begini.',rps:'Pernah gatal begini kalau makan seafood.',tmb:'Tidak sesak dan bibir tidak bengkak.'},
 key:['kel','alg','rps'],v:{},e:{kulit:'Urtika eritematosa multipel di badan dan lengan, tidak ada sesak.',paru:'Vesikuler, tidak ada mengi.'},t:{},
 dx:'Urtikaria alergi (alergi makanan)',diff:['Skabies','Dermatitis kontak','Varisela'],good:['cet','hindar'],ok:['pred'],bad:['amox','cipro','ibu'],
 tip:'Antihistamin dan hindari alergen. Hindari OAINS yang dapat memicu urtikaria.'},
{id:'konj',n:'Konjungtivitis bakterial',tier:1,age:[5,60],fee:65000,cc:'Mata merah, belekan',
 q:{kel:'Mata merah, berair, dan belekan, Dok.',lama:'2 hari, awalnya satu mata saja.',tmb:'Kelopak lengket pagi hari, tidak nyeri hebat, penglihatan jelas.',sos:'Anak tetangga mata merah juga.'},
 key:['kel','tmb','sos'],v:{},e:{mata:'Injeksi konjungtiva, sekret mukopurulen, visus normal, pupil normal.'},t:{},
 dx:'Konjungtivitis bakterial',diff:['Glaukoma akut','Uveitis','Konjungtivitis alergi'],good:['klor','hyg'],ok:['para'],bad:['pred','amox'],
 tip:'Tetes/salep antibiotik topikal dan jaga kebersihan tangan.'},
{id:'tinea',n:'Tinea korporis (kurap)',tier:1,age:[12,55],fee:65000,cc:'Bercak gatal melingkar',
 q:{kel:'Ada bercak merah melingkar yang gatal di paha, Dok.',lama:'Sebulan, makin melebar.',tmb:'Gatal terutama saat berkeringat.',pol:'Sering memakai pakaian lembap dan ketat.'},
 key:['kel','lama','pol'],v:{},e:{kulit:'Plak eritematosa anular, tepi aktif, central clearing, skuama halus.'},t:{},
 dx:'Tinea korporis / kruris (kurap)',diff:['Dermatitis atopik','Psoriasis','Pitiriasis rosea'],good:['miko','hyg'],ok:['cet'],bad:['pred','amox'],
 tip:'Antijamur topikal (mikonazol) + jaga kulit tetap kering. Hindari steroid topikal.'},
{id:'tth',n:'Tension-type headache',tier:1,age:[18,50],fee:65000,cc:'Sakit kepala',
 q:{kel:'Kepala terasa berat seperti diikat, Dok.',lama:'3 hari, terutama sore hari.',tmb:'Leher tegang. Tidak mual, tidak ada kelemahan anggota gerak.',pol:'Lembur terus, tidur kurang, banyak pikiran.'},
 key:['kel','tmb','pol'],v:{},e:{ekst:'Neurologis normal, tidak ada tanda rangsang meningeal; otot leher tegang.'},t:{},
 dx:'Tension-type headache',diff:['Migrain','Hipertensi','Meningitis'],good:['para','istirahat'],ok:['ibu'],bad:['amox','cipro'],
 tip:'Analgesik sederhana dan manajemen stres/tidur. Singkirkan red flag (kaku kuduk, defisit neurologis).'},
{id:'htn',n:'Hipertensi',tier:2,age:[45,75],fee:90000,cc:'Pusing, tengkuk berat',
 q:{kel:'Kepala pusing, tengkuk terasa berat, Dok.',lama:'Seminggu, sering pagi hari.',kfam:'Orang tua saya darah tinggi.',pol:'Suka makanan asin, jarang olahraga, merokok.',tmb:'Kadang berdebar, tidak ada nyeri dada.'},
 key:['kel','kfam','pol'],v:{td:'172/104',n:88},e:{jantung:'Bunyi jantung reguler, tidak ada murmur.',ekst:'Tidak ada edema, neurologis normal.'},t:{},
 dx:'Hipertensi derajat 2',diff:['Vertigo perifer','Tension-type headache','Anemia'],good:['amlo','diet'],ok:['para','istirahat'],bad:['pred','ibu'],
 tip:'Hipertensi: obat antihipertensi + diet rendah garam. OAINS dan steroid dapat menaikkan tekanan darah.'},
{id:'dm',n:'Diabetes melitus tipe 2',tier:2,age:[40,70],fee:100000,cc:'Sering haus & BAK, lemas',
 q:{kel:'Saya sering haus dan kencing malam hari, badan lemas, Dok.',lama:'Sebulan terakhir, berat badan turun.',tmb:'Mudah lapar, luka di kaki lama sembuh, pandangan agak kabur.',kfam:'Ibu saya kencing manis.',pol:'Suka teh manis dan makan nasi banyak.'},
 key:['kel','tmb','kfam'],v:{td:'130/85'},e:{ekst:'Luka kecil di tungkai belum sembuh, sensasi menurun ringan.'},t:{gds:'GDS 342 mg/dL (tinggi).',urin:'Glukosuria (+++), keton negatif.',dl:'Leukosit 8.100, Hb 13, Trombosit normal.'},
 dx:'Diabetes melitus tipe 2',diff:['Diabetes insipidus','Infeksi saluran kemih','Hipertiroid'],good:['metf','diet'],ok:['hyg','minum'],bad:['pred','amox'],
 tip:'GDS tinggi + gejala klasik = DM. Mulai metformin, diet, olahraga, dan kontrol rutin.'},
{id:'asma',n:'Asma bronkial (eksaserbasi)',tier:2,age:[8,55],fee:95000,cc:'Sesak napas, mengi',
 q:{kel:'Sesak napas dan bunyi ngik-ngik, Dok.',lama:'Sejak semalam, sering kambuh malam hari.',tmb:'Batuk kering, dada terasa berat.',alg:'Kalau kena debu atau udara dingin langsung kambuh.',rps:'Sejak kecil sering sesak begini.'},
 key:['kel','alg','rps'],v:{rr:26,n:108,spo2:94},e:{paru:'Wheezing ekspirasi bilateral, ekspirasi memanjang.',umum:'Tampak sesak ringan, bicara kalimat pendek.'},t:{},
 dx:'Asma bronkial (eksaserbasi)',diff:['Pneumonia','PPOK','Gagal jantung'],good:['salb','hindar'],ok:['pred','minum'],bad:['amox','cipro'],
 tip:'Beta-2 agonis kerja cepat (salbutamol) dan hindari pencetus.'},
{id:'isk',n:'Infeksi saluran kemih',tier:2,age:[20,60],fee:85000,cc:'Nyeri saat BAK',
 q:{kel:'Anyang-anyangan, Dok, sakit kalau kencing.',lama:'3 hari.',tmb:'Sering ingin BAK tapi sedikit, nyeri perut bawah, urin keruh.',pol:'Jarang minum air putih, sering menahan kencing.'},
 key:['kel','tmb','pol'],v:{s:37.9},e:{abd:'Nyeri tekan suprapubik, nyeri ketok CVA negatif.'},t:{urin:'Leukosit (+++), nitrit (+), eritrosit (+).'},
 dx:'Infeksi saluran kemih (sistitis)',diff:['Batu ureter','Vaginitis','Pielonefritis'],good:['cipro','minum'],ok:['para'],bad:['pred','metf'],
 tip:'ISK bawah: antibiotik yang sesuai + banyak minum. Urinalisis membantu menegakkan.'},
{id:'otitis',n:'Otitis media akut',tier:2,age:[2,9],fee:90000,cc:'Anak rewel, nyeri telinga',
 q:{kel:'Anak saya menangis sambil pegang telinga, Dok, dan demam.',lama:'2 hari, setelah pilek.',tmb:'Pendengaran berkurang, nafsu makan turun.',sos:'Kakaknya baru pilek minggu lalu.'},
 key:['kel','lama','tmb'],v:{s:38.6,n:110},e:{tht:'Membran timpani hiperemis dan menonjol, refleks cahaya hilang.'},t:{},
 dx:'Otitis media akut',diff:['Otitis eksterna','Serumen prop','Mastoiditis'],good:['amox','para'],ok:['minum','cet'],bad:['cipro','asa'],
 tip:'OMA: amoksisilin dan analgesik-antipiretik. Hindari aspirin pada anak.'},
{id:'varisela',n:'Varisela (cacar air)',tier:2,age:[3,12],fee:85000,cc:'Bintil berair & demam',
 q:{kel:'Muncul bintil-bintil berair di badan, Dok, gatal sekali.',lama:'Demam kemarin, bintil muncul pagi ini.',tmb:'Bintil di wajah, dada, punggung; ada yang baru ada yang sudah lenting.',sos:'Teman sekelas ada yang cacar air.',rps:'Belum pernah cacar air dan belum imunisasi varisela.'},
 key:['kel','sos','rps'],v:{s:38.0},e:{kulit:'Vesikel di atas dasar eritem (tetesan embun), berbagai stadium, di badan dan wajah.'},t:{},
 dx:'Varisela (cacar air)',diff:['Impetigo','Herpes zoster','Skabies'],good:['para','bedak','hyg'],ok:['asv','minum','istirahat'],bad:['asa','ibu','pred'],
 tip:'Parasetamol (bukan aspirin/ibuprofen), bedak antigatal, potong kuku, isolasi di rumah.'},
{id:'dbd',n:'Demam berdarah dengue',tier:2,req:['lab'],age:[6,45],fee:110000,cc:'Demam tinggi 3 hari',bed:1,
 q:{kel:'Demam tinggi sudah 3 hari, badan nyeri semua, Dok.',lama:'3 hari, panas naik turun.',tmb:'Nyeri di belakang mata, mual, ada bintik merah di tangan.',sos:'Tetangga ada yang kena DBD, banyak nyamuk di rumah.'},
 key:['kel','tmb','sos'],v:{s:39.2,n:110,td:'100/70'},e:{kulit:'Petekie di lengan, uji tourniquet positif.',abd:'Nyeri tekan epigastrium ringan, hepar teraba 1 cm.'},
 t:{dl:'Leukosit 3.200, Hb 15, Ht 47% (meningkat), Trombosit 82.000 (turun).',ns1:'Positif.'},
 dx:'Demam berdarah dengue (DBD)',diff:['Demam tifoid','Malaria','Influenza'],good:['minum','para','rujuk'],ok:['iv','istirahat'],bad:['ibu','asa','amox','pred'],
 tip:'DBD: cairan, parasetamol, pantau tanda bahaya; trombosit turun + hematokrit naik = rawat inap/observasi. Hindari OAINS/aspirin.'},
{id:'tifoid',n:'Demam tifoid',tier:2,age:[10,40],fee:105000,cc:'Demam seminggu',bed:1,
 q:{kel:'Demam sudah seminggu, makin sore makin tinggi, Dok.',lama:'7 hari.',tmb:'Mual, tidak nafsu makan, perut tidak enak, susah BAB.',pol:'Sering jajan sembarangan.'},
 key:['kel','lama','tmb'],v:{s:39.0,n:76},e:{umum:'Lidah kotor (tepi hiperemis), tampak lemas.',abd:'Nyeri tekan epigastrium, hepar/lien teraba ringan.'},
 t:{widal:'Titer O 1/320 (positif).',dl:'Leukopenia 3.800, trombosit normal.'},
 dx:'Demam tifoid',diff:['Demam berdarah dengue','Malaria','Hepatitis A'],good:[['azit','cipro'],'para','minum'],ok:['istirahat','diet'],bad:['pred','ibu'],
 tip:'Demam >5 hari, lidah kotor, bradikardia relatif: tifoid. Beri antibiotik (azitromisin/siprofloksasin) + suportif.'},
{id:'vulnus',n:'Vulnus laceratum',tier:2,age:[10,60],fee:100000,cc:'Luka robek di tangan',bed:1,
 q:{kel:'Tangan saya terkena pisau, lukanya dalam, Dok.',lama:'Baru 1 jam lalu.',tmb:'Darah sudah berhenti ditekan, jari masih bisa digerakkan.',rps:'Belum pernah suntik tetanus.',alg:'Tidak ada alergi.'},
 key:['kel','tmb','rps'],v:{n:92},e:{kulit:'Luka robek 4 cm di telapak tangan, tepi rapi, dasar subkutis, tanpa kontaminasi berat.',ekst:'Sensasi dan gerak jari normal.'},t:{},
 dx:'Vulnus laceratum (luka robek)',diff:['Luka bakar','Fraktur terbuka','Abses'],good:['luka','tt'],ok:['amox','para'],bad:['pred','metf'],
 tip:'Luka robek: bersihkan, jahit, profilaksis tetanus. Perlu Set Bedah Minor.'},
{id:'anemia',n:'Anemia defisiensi besi',tier:2,age:[18,50],fee:90000,cc:'Lemas dan pucat',
 q:{kel:'Saya lemas, pucat, cepat lelah, Dok.',lama:'Sebulan.',tmb:'Pusing kalau berdiri, jantung berdebar, mata berkunang.',pol:'Jarang makan daging, haid banyak.'},
 key:['kel','tmb','pol'],v:{n:102,td:'100/60'},e:{mata:'Konjungtiva pucat.',ekst:'Telapak tangan pucat, kuku sendok.'},
 t:{hb:'Hb 7,9 g/dL (rendah).',dl:'Hb 7,9, MCV 68 (mikrositik hipokrom), leukosit & trombosit normal.'},
 dx:'Anemia defisiensi besi',diff:['Talasemia','Anemia aplastik','Hipotiroid'],good:['fe','diet'],ok:['vit'],bad:['pred','amox'],
 tip:'Anemia mikrositik hipokrom: suplemen besi dan diet kaya zat besi; cari penyebabnya.'},
{id:'acs',n:'Sindrom koroner akut (STEMI)',tier:3,req:['ekg'],age:[50,75],fee:150000,cc:'Nyeri dada hebat!',emerg:1,bed:1,
 q:{kel:'Dada saya sakit seperti ditindih benda berat, Dok!',lama:'Sejak 30 menit lalu, tidak hilang walau istirahat.',tmb:'Menjalar ke lengan kiri dan rahang, keringat dingin, mual.',rps:'Darah tinggi dan kolesterol tinggi.',pol:'Perokok berat.',kfam:'Ayah meninggal karena serangan jantung.'},
 key:['kel','tmb','rps'],v:{td:'150/95',n:104,spo2:95},e:{umum:'Tampak kesakitan, keringat dingin, pucat.',jantung:'Takikardia, reguler, tanpa murmur.'},
 t:{ekg:'ST elevasi V1-V4 (infark miokard anterior).'},
 dx:'Sindrom koroner akut (STEMI)',diff:['Gastritis / GERD','Nyeri otot dinding dada','Emboli paru'],good:['asa','isdn','rujuk'],ok:['para'],bad:['ibu','anta','pred'],
 tip:'STEMI: aspirin kunyah, nitrat, EKG, lalu RUJUK segera ke RS dengan fasilitas PCI. Waktu adalah otot jantung.'},
{id:'pneu',n:'Pneumonia komunitas',tier:3,age:[20,70],fee:130000,cc:'Batuk berdahak & sesak',
 q:{kel:'Batuk berdahak kuning kehijauan dan demam, Dok.',lama:'5 hari makin berat.',tmb:'Sesak ringan, nyeri dada saat menarik napas.',pol:'Perokok.'},
 key:['kel','tmb','pol'],v:{s:38.9,rr:26,spo2:94,n:100},e:{paru:'Ronki basah kasar di paru kanan bawah, perkusi redup.',umum:'Tampak sakit sedang, napas cepat.'},
 t:{rontgen:'Infiltrat lobus kanan bawah (pneumonia lobaris).',dl:'Leukosit 16.800.'},
 dx:'Pneumonia komunitas',diff:['Bronkitis akut','TB paru','Asma'],good:[['amox','azit'],'para','minum'],ok:['istirahat'],bad:['pred','anta'],
 tip:'Pneumonia ringan-sedang rawat jalan: amoksisilin (atau makrolid) + suportif. Rontgen membantu.'},
{id:'appen',n:'Apendisitis akut',tier:3,age:[12,40],fee:130000,cc:'Nyeri perut kanan bawah',bed:1,
 q:{kel:'Perut kanan bawah sakit sekali, Dok.',lama:'Sejak kemarin; awalnya di ulu hati lalu pindah ke kanan bawah.',tmb:'Mual muntah, demam ringan, tidak nafsu makan.'},
 key:['kel','lama','tmb'],v:{s:38.1,n:98},e:{abd:'Nyeri tekan McBurney (+), nyeri lepas (+), Rovsing (+).'},
 t:{dl:'Leukosit 15.600 (neutrofilia).'},
 dx:'Apendisitis akut',diff:['Gastroenteritis','Batu ureter','Gastritis'],good:['rujuk','puasa'],ok:['iv','para'],bad:['anta','omep','ibu'],
 tip:'Nyeri berpindah ke fossa iliaka kanan + McBurney (+) = apendisitis: puasakan dan RUJUK untuk bedah.'}
];
D.VDEF = {td:'120/80',n:80,s:36.7,rr:18,spo2:98};

/* Staf */
D.ROLES = {
 resepsionis:{n:'Resepsionis',sal:130000,ic:'🧑‍💼',eq:'reg_desk',desc:'Mendaftarkan pasien otomatis.'},
 perawat:{n:'Perawat',sal:170000,ic:'👩‍⚕️',eq:null,desc:'Mengukur tanda vital pasien sebelum konsultasi & menenangkan antrean.'},
 apoteker:{n:'Apoteker',sal:220000,ic:'💊',eq:'pharmacy',desc:'Menyerahkan obat otomatis di konter apotek.'},
 analis:{n:'Analis Lab',sal:240000,ic:'🧪',eq:'lab',desc:'Tes laboratorium lebih cepat & hemat waktu konsultasi.'},
 dokter:{n:'Dokter Umum',sal:520000,ic:'🧑‍⚕️',eq:'doc_desk',desc:'Memeriksa pasien sendiri di meja praktik/tempat tidur lain.'}
};
D.MN = ['Budi','Agus','Andi','Bambang','Rizky','Dimas','Eko','Fajar','Hendra','Joko','Wahyu','Yusuf','Rudi','Taufik','Ilham','Galih','Bayu','Reza','Anton','Dedi'];
D.FN = ['Siti','Ani','Dewi','Rina','Putri','Sri','Maya','Nur','Lestari','Ayu','Fitri','Indah','Wulan','Citra','Tika','Yuni','Rahma','Dian','Mega','Lia'];
D.LN = ['Santoso','Wijaya','Pratama','Hidayat','Saputra','Rahayu','Nugroho','Kusuma','Siregar','Nasution','Wibowo','Setiawan','Lubis','Hakim','Permata','Utami','Maulana','Susanto','Harahap','Firmansyah'];
D.SKIN = ['#f3d2b3','#e8bb94','#d19a6e','#b57c52','#8f5e3d'];
D.HAIR = ['#1b1512','#2a1d16','#3a281c','#5a3a22','#8b8b8b','#c9c9c9'];
D.CLOTH = ['#c0504d','#4f81bd','#6aa84f','#e69138','#8e7cc3','#d5a6bd','#3d85c6','#a64d79','#76a5af','#b45f06','#7f6000','#45818e'];
D.name = g => (g === 'm' ? D.pick(D.MN) : D.pick(D.FN)) + ' ' + D.pick(D.LN);

/* Misi */
D.MISSIONS = [
 {id:'m1',t:'Daftarkan pasien pertama: ketuk ikon 📋 di atas pasien',r:300000,ev:'register',n:1},
 {id:'m2',t:'Periksa pasien: ketuk ikon 🩺 lalu lakukan anamnesis',r:500000,ev:'consult',n:1},
 {id:'m3',t:'Selesaikan 4 konsultasi',r:800000,ev:'consult',n:4},
 {id:'m4',t:'Buka Mode Desain 🏗️ dan beli sebuah tanaman',r:400000,ev:'buy_plant',n:1},
 {id:'m5',t:'Rekrut seorang Resepsionis (menu Staf)',r:500000,ev:'hire_resepsionis',n:1},
 {id:'m6',t:'Beli Meja Laboratorium agar bisa tes darah',r:1000000,ev:'buy_lab',n:1},
 {id:'m7',t:'Capai reputasi bintang 2 ⭐⭐',r:1500000,ev:'stars',n:2},
 {id:'m8',t:'Rekrut Perawat',r:1000000,ev:'hire_perawat',n:1},
 {id:'m9',t:'Perluas klinik ke Level 2',r:2000000,ev:'expand',n:2},
 {id:'m10',t:'Beli Mesin EKG',r:3000000,ev:'buy_ekg',n:1},
 {id:'m11',t:'Rekrut Dokter Umum untuk membantu',r:3000000,ev:'hire_dokter',n:1},
 {id:'m12',t:'Capai reputasi bintang 4 ⭐⭐⭐⭐',r:8000000,ev:'stars',n:4}
];
