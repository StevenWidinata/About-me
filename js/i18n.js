// Indonesian translations. English lives in index.html; this maps English → Indonesian.
// Keys are either plain text (matched against text nodes / aria-label / alt)
// or the exact inner HTML of an element that contains markup.
'use strict';

const ID_META = {
  title: 'Steven Widinata | Curious Mind, Endless Possibilities',
  description: 'Steven Widinata, mahasiswa Ilmu Komputer di BINUS University. Perjalanan, proyek, prestasi, dan langkah saya berikutnya.',
};

const ID = {
  // header & UI
  'Skip to content': 'Langsung ke konten',
  'Steven Widinata, back to top': 'Steven Widinata, kembali ke atas',
  'Main': 'Utama',
  'About': 'Tentang',
  'Journey': 'Perjalanan',
  'Projects': 'Proyek',
  'Contact': 'Kontak',
  'Open menu': 'Buka menu',
  'Close menu': 'Tutup menu',
  'Copied to clipboard': 'Disalin ke clipboard',
  'You found the meteor shower! Make a wish.': 'Kamu menemukan hujan meteor! Buat permohonan.',

  // intro
  'Welcome': 'Selamat datang',
  'Steven Widinata · Portfolio': 'Steven Widinata · Portofolio',
  'Skip intro': 'Lewati intro',
  'Back to my name': 'Kembali ke nama saya',
  'Sun': 'Matahari',
  'Mercury': 'Merkurius',
  'Earth': 'Bumi',
  'Saturn': 'Saturnus',
  'Neptune': 'Neptunus',
  'Start my journey': 'Mulai perjalanan saya',
  'Scroll to fly · drag to look · WASD · click a planet': 'Gulir untuk terbang · geser untuk melihat · WASD · klik planet',
  'Drag to look around': 'Geser untuk melihat sekeliling',
  'Replay intro': 'Putar ulang intro',

  // hero
  "Hi, I'm": 'Halo, saya',
  'I lead, mentor and build. I turn curiosity into projects, communities and new skills, one star at a time.':
    'Saya memimpin, membimbing, dan membangun. Saya mengubah rasa ingin tahu menjadi proyek, komunitas, dan keterampilan baru, satu bintang demi satu bintang.',
  'See my work': 'Lihat karya saya',
  'Download CV': 'Unduh CV',
  'Steven looking out at the sea': 'Steven memandang ke arah laut',

  // about
  'Who I am': 'Tentang saya',
  'A curious mind that <em>likes to lead</em>': 'Pikiran penasaran yang <em>suka memimpin</em>',
  [`I'm <strong>Steven Widinata</strong>, a <strong>Computer Science</strong> student at <strong>BINUS University</strong>. I keep asking "how does this work?" and then I go and build it.`]:
    'Saya <strong>Steven Widinata</strong>, mahasiswa <strong>Ilmu Komputer</strong> di <strong>BINUS University</strong>. Saya selalu bertanya "bagaimana cara kerjanya?", lalu mencoba membangunnya sendiri.',
  'At school I organised tournaments and led a volleyball committee. At university I learn competitive programming with <strong>Jollybee</strong>, build web apps with React and Node in <strong>Ureeka</strong>, guide new students as a <strong>Freshman Leader &amp; Partner</strong>, and mentor them academically at <strong>SASC</strong>.':
    'Di sekolah saya menyelenggarakan turnamen dan memimpin panitia voli. Di kampus saya belajar competitive programming di <strong>Jollybee</strong>, membangun aplikasi web dengan React dan Node di <strong>Ureeka</strong>, membimbing mahasiswa baru sebagai <strong>Freshman Leader &amp; Partner</strong>, dan menjadi mentor akademik di <strong>SASC</strong>.',
  "To me, every new skill is a star. Connect enough of them and you start to see the shape of what's possible.":
    'Bagi saya, setiap keterampilan baru adalah sebuah bintang. Hubungkan cukup banyak, dan bentuk dari semua kemungkinan mulai terlihat.',
  'Profile overview': 'Ringkasan profil',
  'Profile': 'Profil',
  'Study': 'Studi',
  'Campus': 'Kampus',
  'Based in': 'Domisili',
  'Languages': 'Bahasa',
  'Bachelor of Computer Science': 'Sarjana Ilmu Komputer',
  'Computer Science · BINUS University': 'Ilmu Komputer · BINUS University',
  'Indonesian · English': 'Indonesia · Inggris',
  'Open to opportunities': 'Terbuka untuk peluang',
  'Strengths': 'Kekuatan',
  'Leadership': 'Kepemimpinan',
  'Public Speaking': 'Berbicara di Depan Umum',
  'Led the volleyball committee and its budget': 'Memimpin panitia voli beserta anggarannya',
  'Guided 50+ freshmen through orientation': 'Mendampingi 50+ mahasiswa baru selama orientasi',
  'Trains with competitive programming at Jollybee': 'Berlatih competitive programming di Jollybee',
  'Ran a fair tournament for 9 schools': 'Menjalankan turnamen yang adil untuk 9 sekolah',
  'Problem Solving': 'Pemecahan Masalah',
  'Responsibility': 'Tanggung Jawab',
  'Tech I work with': 'Teknologi yang saya gunakan',

  // journey
  'My journey': 'Perjalanan saya',
  'Connecting the <em>stars</em>': 'Menghubungkan <em>bintang-bintang</em>',
  'Each chapter is a star. Scroll down and watch the constellation take shape.': 'Setiap bab adalah sebuah bintang. Gulir ke bawah dan lihat rasi bintangnya terbentuk.',
  'School': 'Sekolah',
  'School years': 'Masa sekolah',
  'Where the curiosity started, and where I first learned to lead.': 'Tempat rasa ingin tahu saya dimulai, dan tempat saya pertama kali belajar memimpin.',
  'Lots of questions, lots of numbers, and my first friends.': 'Banyak pertanyaan, banyak angka, dan teman-teman pertama saya.',
  'Best graduate of my year, and a grade 8 math competition semifinalist.': 'Lulusan terbaik angkatan saya, dan semifinalis kompetisi matematika kelas 8.',
  'Ran a table tennis tournament for 9 schools, led the volleyball committee and its budget, and took 2nd place at the BHK Cup.':
    'Menjalankan turnamen tenis meja untuk 9 sekolah, memimpin panitia voli beserta anggarannya, dan meraih juara 2 di BHK Cup.',
  '2025 – now': '2025 – sekarang',
  'BINUS University · Computer Science': 'BINUS University · Ilmu Komputer',
  'Sep 2025 – now': 'Sep 2025 – sekarang',
  'HIMTI Member': 'Anggota HIMTI',
  'Member of HIMTI, the BINUS computer science student association. Workshops, tech seminars, sharing sessions and group study with other IT students.':
    'Anggota HIMTI, himpunan mahasiswa Teknik Informatika BINUS. Workshop, seminar teknologi, sesi berbagi, dan belajar kelompok bersama mahasiswa IT lainnya.',
  'Sharpened my logic and problem solving through competitive programming, and built strong foundations in programming and algorithms.':
    'Mengasah logika dan pemecahan masalah melalui competitive programming, serta menguasai dasar pemrograman dan algoritma.',
  'May 2026 – now': 'Mei 2026 – sekarang',
  'Designing and building web apps with React and Node, and working in teams on case studies and structured software research projects.':
    'Merancang dan mengembangkan aplikasi web dengan React dan Node, serta bekerja dalam tim untuk menyelesaikan studi kasus dan proyek riset perangkat lunak yang terstruktur.',
  'Aug – Sep 2026': 'Agu – Sep 2026',
  'Sep 2026 – now': 'Sep 2026 – sekarang',
  'Guided 50+ first-year students through orientation and the First Year Program: campus rules, culture and academic life. I ran ice-breakers and workshops, kept every activity on time, and handled technical issues and absences calmly.':
    'Mendampingi 50+ mahasiswa baru selama orientasi dan First Year Program: aturan kampus, budaya, dan kehidupan akademik. Saya membawakan ice-breaking dan workshop, menjaga setiap kegiatan tepat waktu, serta menangani kendala teknis dan ketidakhadiran dengan tenang.',
  'Staying with new students after orientation. I hold check-ins online and on campus, help with course registration and campus life, and connect freshmen with the right faculty and departments.':
    'Tetap mendampingi mahasiswa baru setelah orientasi. Saya mengadakan check-in daring dan di kampus, membantu pendaftaran mata kuliah dan kehidupan kampus, serta menghubungkan mahasiswa baru dengan fakultas dan jurusan yang tepat.',
  'SASC Student Mentor': 'Mentor Mahasiswa SASC',
  'Academic mentor at the Student Advisory & Support Center. I prepare material and practice questions, run one-on-one and group sessions on problem solving, and help students set goals and manage their time.':
    'Mentor akademik di Student Advisory & Support Center. Saya menyiapkan materi dan latihan soal, mengadakan sesi pribadi maupun kelompok tentang pemecahan masalah, dan membantu mahasiswa menetapkan tujuan serta mengatur waktu.',
  '<strong>Team project:</strong> <a href="https://acel-academy.vercel.app" target="_blank" rel="noopener">Acel Academy</a>, a learning platform with an AI tutor. I built the login page, module pages, routing and the Ask AI module.':
    '<strong>Proyek tim:</strong> <a href="https://acel-academy.vercel.app" target="_blank" rel="noopener">Acel Academy</a>, platform belajar dengan tutor AI. Saya membuat halaman login, halaman modul, routing, dan modul Ask AI.',
  'Teamwork': 'Kerja tim',
  // competition badges
  'Competitions': 'Kompetisi',
  'Sep – Dec 2026': 'Sep – Des 2026',
  'Competition badges': 'Badge kompetisi',
  'Four competitions this autumn. Drag a badge to swing it, fling it hard to spin it, and click one to turn it over.':
    'Empat kompetisi di semester ini. Tarik badge untuk mengayunkannya, lempar dengan keras untuk memutarnya, dan klik untuk membaliknya.',
  'STACK 2026 by GDGoC ITB: 2nd place with Mercusoar. Turn the badge over':
    'STACK 2026 oleh GDGoC ITB: juara 2 dengan Mercusoar. Balik badge',
  '2nd Place': 'Juara 2',
  'Built Mercusoar': 'Membuat Mercusoar',
  'Team Jonathan Furry': 'Tim Jonathan Furry',
  'Classes': 'Kelas',
  'Team leader': 'Ketua tim',
  'Dec 2026 · GDGoC ITB': 'Des 2026 · GDGoC ITB',
  'Mercusoar, a private help button for lab PCs. I led the team, built the hub and its security, and made the website.':
    'Mercusoar, tombol bantuan privat untuk PC lab. Saya memimpin tim, membuat hub, keamanan, dan websitenya.',
  'Send a Flare': 'Kirim Flare',
  'Help next': 'Bantu',
  'No Flares yet': 'Belum ada Flare',
  'is next': 'berikutnya',
  'Flare': 'Flare',
  'Flares': 'Flare',
  'Website': 'Website',
  'DSCO 2026: Top 10 of 59 teams. Turn the badge over': 'DSCO 2026: Top 10 dari 59 tim. Balik badge',
  'Rumpun Day 2026 data science competition: 5th place. Turn the badge over': 'Kompetisi data science Rumpun Day 2026: peringkat 5. Balik badge',
  'GBECC 2026 business case competition: semifinalist. Turn the badge over': 'Kompetisi business case GBECC 2026: semifinalis. Balik badge',
  'of 59 teams': 'dari 59 tim',
  'Finalist': 'Finalis',
  'Semifinalist': 'Semifinalis',
  'Team Fettuccini Carbonara': 'Tim Fettuccini Carbonara',
  'Team Mengayomi': 'Tim Mengayomi',
  'Oct 2026 · Rumpun Penalaran': 'Okt 2026 · Rumpun Penalaran',
  'A model that flags students at risk of failing from their first 4 weeks, so help comes early.':
    'Model yang menandai mahasiswa berisiko gagal dari 4 minggu pertamanya, supaya bantuan datang lebih awal.',
  'An NLP model that sorts restaurant reviews about sustainability into negative, neutral or positive.':
    'Model NLP yang mengelompokkan ulasan restoran tentang keberlanjutan menjadi negatif, netral, atau positif.',
  'A business proposal for an FMCG brand: the strategy, and a study of whether it would work.':
    'Proposal bisnis untuk sebuah merek FMCG: strateginya, dan studi kelayakannya.',
  'Slide through the weeks': 'Geser minggunya',
  'Week 1 · risk 18% · on track': 'Minggu 1 · risiko 18% · aman',
  'Week': 'Minggu',
  'risk': 'risiko',
  'on track': 'aman',
  'keep an eye on them': 'perlu dipantau',
  'reach out now': 'segera dibantu',
  'A made-up student, to show the idea': 'Mahasiswa rekaan, untuk menunjukkan idenya',
  'Write a review': 'Tulis ulasan',
  'Fresh food, no plastic': 'Makanan segar, tanpa plastik',
  'Positive': 'Positif',
  'Neutral': 'Netral',
  'Negative': 'Negatif',
  'A tiny word-based guess, not the real model': 'Tebakan sederhana dari kata-kata, bukan model aslinya',
  'Leaderboard': 'Papan peringkat',
  'Certificate': 'Sertifikat',
  'Site': 'Situs',
  'Turn back': 'Balik lagi',
  'Stamp it': 'Cap',
  'Stamp again': 'Cap lagi',
  'Team builds': 'Proyek tim',
  'Projects I worked on with friends outside class.': 'Proyek yang saya kerjakan bersama teman di luar kelas.',
  '<strong><a href="https://trustped.vercel.app" target="_blank" rel="noopener">TrustPed</a></strong>: an ML tool that checks online stores for fraud. I built the React frontend and connected it to the FastAPI backend.':
    '<strong><a href="https://trustped.vercel.app" target="_blank" rel="noopener">TrustPed</a></strong>: alat ML yang memeriksa toko online dari risiko penipuan. Saya membuat frontend React dan menghubungkannya ke backend FastAPI.',
  '<strong><a href="https://stevenwidinata.github.io/reelo-site/" target="_blank" rel="noopener">Reelo</a></strong>: an Android app that counts the reels you watch. I planned the app and its features with Oneill.':
    '<strong><a href="https://stevenwidinata.github.io/reelo-site/" target="_blank" rel="noopener">Reelo</a></strong>: aplikasi Android yang menghitung reels yang kamu tonton. Saya merencanakan aplikasi dan fiturnya bersama Oneill.',
  'To be continued →': 'Bersambung →',

  // projects
  "Things I've built": 'Yang sudah saya buat',
  'Pick a <em>door.</em>': 'Pilih sebuah <em>pintu.</em>',
  'Each one opens onto something I built. Turn the hall to look around, then click a door, or whoever is waiting by it, to walk in.':
    'Setiap pintu membuka sesuatu yang saya buat. Putar aulanya untuk melihat-lihat, lalu klik sebuah pintu, atau siapa pun yang menunggu di dekatnya, untuk masuk.',
  'Open the door to Mewing Academy': 'Buka pintu ke Mewing Academy',
  'Open the door to ZeroSignal': 'Buka pintu ke ZeroSignal',
  'Coming soon. This door is locked.': 'Segera hadir. Pintu ini masih terkunci.',
  'Coming soon': 'Segera hadir',
  'Being built': 'Sedang dibuat',
  'AI · Education': 'AI · Edukasi',
  'Games · Full-stack': 'Game · Full-stack',
  'Open the door to Glitch Type': 'Buka pintu ke Glitch Type',
  'Games · Typing': 'Game · Mengetik',
  'Open the door to Sketchy': 'Buka pintu ke Sketchy',
  'Games · Multiplayer': 'Game · Multipemain',
  'Open the door to Xentinel': 'Buka pintu ke Xentinel',
  'Games · Brain battles': 'Game · Adu otak',
  'Turn to the previous project': 'Putar ke proyek sebelumnya',
  'Turn to the next project': 'Putar ke proyek berikutnya',
  'Open the ticket booth to Reelo': 'Buka loket tiket ke Reelo',
  'Android app · Habits': 'Aplikasi Android · Kebiasaan',
  'Mewy, the Mewing Academy cat. Say hi and open the door': 'Mewy, kucing Mewing Academy. Sapa dan buka pintunya',
  'Ping, the ZeroSignal bat. Say hi and open the door': 'Ping, kelelawar ZeroSignal. Sapa dan buka pintunya',
  'Shift, the Glitch Type pangolin. Say hi and open the door': 'Shift, trenggiling Glitch Type. Sapa dan buka pintunya',
  'The Sketchy raccoon. Say hi and open the door': 'Rakun Sketchy. Sapa dan buka pintunya',
  'Reelo, the film reel. Say hi and open the booth': 'Reelo, si gulungan film. Sapa dan buka loketnya',
  'Pip, the Xentinel penguin. Say hi and open the door': 'Pip, penguin Xentinel. Sapa dan buka pintunya',
  'Mew! Press start.': 'Meong! Tekan start.',
  "Hi, I'm Ping. Pick a game, any game.": 'Hai, aku Ping. Pilih game, game apa saja.',
  'Ready? Type fast.': 'Siap? Mengetik yang cepat.',
  "Draw badly. I'll judge.": 'Gambar asal saja. Aku yang menilai.',
  'Roll it!': 'Mulai putar!',
  "I'm Pip. I keep score.": 'Aku Pip. Aku yang pegang skor.',
  'Psst: type glitch.': 'Psst: ketik glitch.',
  'Click me for the next one.': 'Klik aku untuk poin berikutnya.',
  'Tap me for the next one.': 'Ketuk aku untuk poin berikutnya.',
  'Hear the next key point': 'Dengar poin penting berikutnya',
  // Xentinel's own depth names
  Shallow: 'Dangkal',
  Mid: 'Sedang',
  Deep: 'Dalam',
  'Get the app': 'Unduh aplikasinya',
  'An Android app that keeps your TikTok streaks alive and counts the reels you watch on TikTok, YouTube Shorts and Instagram, with a pixel mascot that gets tired the more you scroll.':
    'Aplikasi Android yang menjaga streak TikTok kamu tetap menyala dan menghitung reels yang kamu tonton di TikTok, YouTube Shorts, dan Instagram, dengan maskot pixel yang makin lelah setiap kamu scroll.',
  'Sends your streak messages for you every night at 00.00': 'Mengirim pesan streak untukmu setiap malam pukul 00.00',
  'Counts new reels, not swipes, so scrolling back never counts twice': 'Menghitung reels baru, bukan geseran, jadi scroll balik tidak pernah terhitung dua kali',
  'Four pixel mascots, one for each app, with five moods': 'Empat maskot pixel, satu untuk tiap aplikasi, dengan lima suasana hati',
  'No internet permission: your data never leaves the phone': 'Tanpa izin internet: datamu tidak pernah keluar dari HP',
  // Trasher
  'Open the door to Trasher': 'Buka pintu ke Trasher',
  'AI · Recycling': 'AI · Daur ulang',
  'Whiff, the Trasher skunk. Say hi and open the door': 'Whiff, sigung Trasher. Sapa dan buka pintunya',
  "Hold it up. I'll sniff it out.": 'Angkat sampahnya. Biar aku endus.',
  Metal: 'Logam',
  'A garbage sorting station that runs in your browser. Hold a piece of trash up to the camera and an on-device model works out what it is, throws it in the right truck and sends the truck off.':
    'Stasiun pemilah sampah yang berjalan di browser. Tunjukkan sampah ke kamera, lalu model di perangkatmu mengenalinya, melemparnya ke truk yang tepat, dan truknya pun berangkat.',
  'Seven trucks: organic, plastic, paper, glass, metal, e-waste and residual': 'Tujuh truk: organik, plastik, kertas, kaca, logam, limbah elektronik, dan residu',
  'Camera frames never leave the device': 'Gambar kamera tidak pernah keluar dari perangkat',
  'Trained on about 70,000 photos, most of them taken in real places': 'Dilatih dengan sekitar 70.000 foto, sebagian besar diambil di tempat nyata',
  'Correct a wrong pick and the station learns from it': 'Betulkan pilihan yang salah dan stasiunnya belajar dari situ',
  // Lysogenic
  'Open the door to Lysogenic': 'Buka pintu ke Lysogenic',
  'Game · Being built': 'Game · Sedang dibuat',
  'Lyso, the Lysogenic germ. Say hi and open the door': 'Lyso, kuman Lysogenic. Sapa dan buka pintunya',
  "Shh. The body hasn't noticed me yet.": 'Sst. Tubuhnya belum sadar aku di sini.',
  'See the game': 'Lihat game-nya',
  "A 3D exploration adventure where you play a germ inside a living body. Slip into cells, hide in them or burst them open, and spread from organ to organ before the body learns your shape. It's still being built, browser first.":
    'Petualangan eksplorasi 3D di mana kamu bermain sebagai kuman di dalam tubuh yang hidup. Menyusup ke sel, bersembunyi di dalamnya atau memecahkannya, lalu menyebar dari organ ke organ sebelum tubuh mengenali bentukmu. Masih dibuat, versi browser lebih dulu.',
  'Hide in a cell to spread quietly, or burst it into a swarm of copies': 'Bersembunyi di sel untuk menyebar diam-diam, atau pecahkan sel jadi segerombolan salinan',
  'The lungs breathe and the heart beats, and every level moves with them': 'Paru-paru bernapas dan jantung berdetak, dan setiap level ikut bergerak bersamanya',
  'Antibodies learn your spike, so you mutate to lose them': 'Antibodi mempelajari duri kamu, jadi kamu bermutasi untuk lolos dari mereka',
  'The bloodstream and the lungs are built so far': 'Sejauh ini aliran darah dan paru-paru sudah dibuat',

  'Swipe': 'Geser',
  'Journey constellation': 'Rasi bintang perjalanan',
  'Door sounds': 'Suara pintu',
  'back to its door': 'kembali ke pintunya',
  'Dismiss': 'Tutup',
  'Sound on': 'Suara nyala',
  'Sound off': 'Suara mati',
  'Go to': 'Ke',
  'More work': 'Karya lainnya',
  'Turns your notes and PDFs into AI quizzes that explain every answer.': 'Mengubah catatan dan PDF menjadi kuis AI yang menjelaskan setiap jawaban.',
  'One launchpad for AI tools: write a prompt once, send it to any AI.': 'Satu peluncur untuk alat AI: tulis prompt sekali, kirim ke AI mana pun.',
  'A phone-friendly list of 60+ daily web games, with tier lists.': 'Daftar 60+ game web harian yang nyaman di HP, lengkap dengan tier list.',
  'Snap a receipt after a group meal and it works out what everyone owes, tax and service included.':
    'Foto struk setelah makan bareng, lalu Divido menghitung bagian tiap orang, termasuk pajak dan servis.',
  'Squeeze your courses out of a toothpaste tube, type in their scores, and it works out your IPS and IPK.':
    'Keluarkan mata kuliahmu dari tube pasta gigi, isi nilainya, lalu Vgrade menghitung IPS dan IPK kamu.',
  'Track every internship application from wishlist to offer, with deadlines, follow-ups and a job-link reader.':
    'Pantau setiap lamaran magang dari incaran sampai tawaran, lengkap dengan tenggat, pengingat follow-up, dan pembaca link lowongan.',
  'The website of Toko Usaha Baru, an electronics shop in Pasar Jatinegara, plus its bookkeeping app.':
    'Situs Toko Usaha Baru, toko elektronik di Pasar Jatinegara, beserta aplikasi pembukuannya.',
  'Visit the Toko Usaha Baru website': 'Kunjungi situs Toko Usaha Baru',
  'View the code of the Usaha Baru bookkeeping app': 'Lihat kode aplikasi pembukuan Usaha Baru',
  'Code ↗': 'Kode ↗',
  'Team': 'Tim',
  "Every project I've made, hung in a 3D gallery.": 'Semua proyek saya, dipajang di galeri 3D.',
  'Walk the whole gallery': 'Jelajahi seluruh galeri',
  'A course platform whose AI tutor guides you with hints instead of answers.': 'Platform kursus dengan tutor AI yang membimbing lewat petunjuk, bukan jawaban.',
  'Checks an online store for fraud risk with machine learning.': 'Memeriksa risiko penipuan sebuah toko online dengan machine learning.',
  'An Android app that counts the reels you watch, with pixel mascots.': 'Aplikasi Android yang menghitung reels yang kamu tonton, dengan maskot piksel.',

  // project room
  'Back to the hall': 'Kembali ke lorong',
  'Live project': 'Proyek live',
  'Built with': 'Dibuat dengan',
  'Visit the live site': 'Kunjungi situsnya',
  'View the code': 'Lihat kodenya',
  'Home page of': 'Halaman utama',
  'An accessible, AI-powered learning playground for kids. Students answer with their hands: on-device camera AI reads their gestures, so learning stays inclusive for every ability.':
    'Tempat belajar berbasis AI yang ramah untuk anak-anak. Siswa menjawab dengan tangan: AI kamera di perangkat membaca gerakan mereka, sehingga belajar tetap inklusif untuk semua kemampuan.',
  'Students answer questions with hand gestures': 'Siswa menjawab pertanyaan dengan gerakan tangan',
  'The gesture AI runs on the device with MediaPipe': 'AI gerakannya berjalan langsung di perangkat dengan MediaPipe',
  'Built so kids of every ability can take part': 'Dibuat agar anak dengan kemampuan apa pun bisa ikut belajar',
  'A collection of quick arcade games for killing boredom, with real leaderboards. Every score is checked by the server, so nobody can cheat their way to the top.':
    'Kumpulan game arcade singkat untuk mengusir bosan, lengkap dengan papan peringkat sungguhan. Setiap skor diperiksa server, jadi tidak ada yang bisa curang untuk jadi nomor satu.',
  'Fourteen games, from a full-physics slingshot game to Chess, Sudoku and Brick Breaker': 'Empat belas game, dari game ketapel dengan fisika penuh sampai Catur, Sudoku, dan Brick Breaker',
  'Play Chess, Checkers and Sonar online against a friend': 'Main Catur, Dam, dan Sonar online melawan teman',
  'The server replays every move, so the leaderboard stays fair': 'Server memutar ulang setiap langkah, jadi papan peringkat tetap adil',
  'Play straight away, and sign up only to save scores': 'Langsung main, dan daftar hanya jika ingin menyimpan skor',
  'A neon typing trainer that plays like an arcade. Shoot down word asteroids from a black hole or repair a corrupted transmission before it breaks. No login: everything runs in the browser.':
    'Latihan mengetik bertema neon yang dimainkan seperti game arcade. Tembak jatuh asteroid kata dari lubang hitam, atau perbaiki transmisi yang rusak sebelum hancur. Tanpa login: semuanya berjalan di browser.',
  'Pick a mode by grabbing a crate with a claw machine': 'Pilih mode dengan mengambil peti memakai mesin capit',
  'A daily challenge, plus stats with a weak-key heatmap': 'Tantangan harian, plus statistik dengan peta tombol yang masih lemah',
  'Words in English and Bahasa Indonesia': 'Kata-kata dalam bahasa Inggris dan Bahasa Indonesia',
  'A realtime drawing and guessing game for 2 to 20 friends. One player draws a word, everyone else races to guess it in chat. Share a 5-letter code and play in any browser, no sign-up.':
    'Game menggambar dan menebak secara realtime untuk 2 sampai 20 teman. Satu pemain menggambar sebuah kata, yang lain berlomba menebaknya di chat. Bagikan kode 5 huruf dan main di browser mana pun, tanpa daftar.',
  '20 word categories, in English or Bahasa Indonesia': '20 kategori kata, dalam bahasa Inggris atau Bahasa Indonesia',
  'Pen, fill bucket and undo, with mouse, finger or stylus': 'Pena, ember cat, dan undo, pakai mouse, jari, atau stylus',
  'Every drawing replays as a timelapse at the end': 'Setiap gambar diputar ulang sebagai timelapse di akhir',
  'Guessers never receive the word, so nobody can peek': 'Penebak tidak pernah menerima katanya, jadi tidak ada yang bisa mengintip',
  'Party brain games inspired by the Indonesian TV show Clash of Champions, hosted by Pip the penguin. Mental math, memory, logic and spatial battles to play alone or pass one device around a room. Fan-made and free.':
    'Game adu otak untuk ramai-ramai, terinspirasi acara TV Clash of Champions dan dipandu Pip si penguin. Adu hitung cepat, daya ingat, logika, dan spasial, untuk main sendiri atau gantian satu perangkat bersama teman. Buatan penggemar dan gratis.',
  '22 games, each with its own rules in English and Bahasa Indonesia': '22 game, masing-masing dengan aturannya sendiri dalam bahasa Inggris dan Bahasa Indonesia',
  'Difficulty reads as depth: Shallow, Mid and Deep': 'Tingkat kesulitan dibaca sebagai kedalaman: Dangkal, Sedang, dan Dalam',
  'Pass one device around with buzzer keys and a live scoreboard': 'Gantian satu perangkat dengan tombol buzzer dan papan skor langsung',
  'No account: settings and best scores stay in your browser': 'Tanpa akun: pengaturan dan skor terbaik tersimpan di browsermu',

  // at a glance
  'At a glance': 'Sekilas',
  'Schools at the tournament I ran': 'Sekolah di turnamen yang saya kelola',
  'Live projects online': 'Proyek yang sudah online',
  'Campus roles at BINUS': 'Peran di kampus BINUS',

  // possibilities
  'Endless possibilities': 'Kemungkinan tanpa batas',
  "Where I'm <em>heading next</em>": 'Ke mana saya <em>melangkah</em>',
  "The constellation isn't finished. These are the stars I'm reaching for now.": 'Rasi bintang ini belum selesai. Inilah bintang-bintang yang sedang saya kejar.',
  'AI that helps people': 'AI yang membantu sesama',
  'Go deeper into AI and machine learning, and build tools like Mewing Academy that make technology more accessible and inclusive.':
    'Mendalami AI dan machine learning, lalu membangun alat seperti Mewing Academy yang membuat teknologi lebih mudah diakses dan inklusif.',
  'Ship real full-stack products': 'Merilis produk full-stack sungguhan',
  'Grow from React and Node into well-tested, deployed apps that real users rely on every day.':
    'Berkembang dari React dan Node menjadi aplikasi yang teruji, sudah online, dan diandalkan pengguna setiap hari.',
  'Compete & hack': 'Berkompetisi & hackathon',
  'Take my competitive programming from Jollybee into programming contests and hackathons, and learn fast under pressure.':
    'Membawa kemampuan competitive programming dari Jollybee ke lomba pemrograman dan hackathon, serta belajar cepat di bawah tekanan.',
  'Lead a tech community': 'Memimpin komunitas teknologi',
  'Keep mentoring and leading, and one day build a community where new students can learn tech together.':
    'Terus membimbing dan memimpin, lalu suatu hari membangun komunitas tempat mahasiswa baru bisa belajar teknologi bersama.',

  // contact & footer
  'Get in touch': 'Hubungi saya',
  "Let's connect<br>the <em>next star.</em>": 'Mari hubungkan<br><em>bintang berikutnya.</em>',
  'Want to collaborate, chat about tech, or just say hi? My inbox and DMs are always open.':
    'Mau berkolaborasi, ngobrol soal teknologi, atau sekadar menyapa? Inbox dan DM saya selalu terbuka.',
  'Say hello': 'Sapa saya',
  '· click to copy': '· klik untuk salin',
  'Hand-crafted with HTML, CSS & JavaScript': 'Dibuat dengan HTML, CSS & JavaScript',
  'Back to top ↑': 'Kembali ke atas ↑',
};
