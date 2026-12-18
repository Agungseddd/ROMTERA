/**
 * ROMTERA — Official Product, Clinical Education Modules & Team Data Store
 */
window.ROMTERA_DEFAULT_STATE = {
  auth: {
    username: 'Timromtera',
    password: '12345678'
  },
  brand: {
    name: 'ROMTERA',
    sub: 'MEDICAL SIMULATION',
    wa: '6285726502612',
    phoneDisplay: '085726502612',
    email: 'romtera.team@gmail.com',
    instagram: '@Romtera.team',
    instagramUrl: 'https://instagram.com/Romtera.team',
    tiktok: '@Romtera.team',
    tiktokUrl: 'https://www.tiktok.com/@Romtera.team',
    youtube: 'Romtera team',
    youtubeUrl: 'https://www.youtube.com/@Romtera.team',
    location: 'Purwokerto, Indonesia'
  },
  heroSlides: [
    { src: 'img/manekin-utama-studio.jpg', bg: '#1E3A8A' },
    { src: 'img/manekin-anak-studio.jpg', bg: '#0F766E' },
    { src: 'img/manekin-internal.jpg', bg: '#7E22CE' },
    { src: 'img/manekin-duo-studio.jpg', bg: '#B45309' }
  ],
  benefitSlides: [
    'img/manekin-duo-studio.jpg',
    'img/manekin-utama-studio.jpg',
    'img/manekin-anak-studio.jpg',
    'img/manekin-internal.jpg'
  ],
  benefitPoints: [
    'Simulasi Heimlich Maneuver ukuran dewasa & anak yang realistis',
    'Sensor tekanan perut (FSR) & beban dorongan dengan lampu indikator LED',
    'Layar LCD Display 16x2 untuk tampilan jenis-jenis suara napas & status real-time (Paket Plus)',
    'Panduan suara berbasis SOP & pengenalan suara napas abnormal (Paket Plus)',
    'Rompi kain drill beraksen Batik Banyumasan dengan bukaan abdomen & kancing lepas-pasang',
    'Kemasan tas/kotak berbusa pelindung, baterai isi ulang, & petunjuk penggunaan'
  ],
  about: {
    description: 'ROMTERA (Respon Optimal Manekin Tersedak untuk Orang Awam) adalah unit manufaktur inovasi media edukasi kesehatan dari Universitas Muhammadiyah Purwokerto yang menghadirkan alat simulasi pertolongan pertama korban tersedak secara interaktif, terstandar, dan terjangkau bagi institusi maupun masyarakat.',
    vision: 'Menjadi pelopor inovasi alat peraga edukasi dan simulasi penanganan tersedak berbasis teknologi serta kearifan lokal Batik Banyumasan di Indonesia.',
    mission: 'Mengembangkan manekin edukasi Heimlich Maneuver ukuran dewasa dan anak dengan sensor tekanan perut, lampu indikator, fitur suara interaktif, serta material awet ramah lingkungan.',
    goals: 'Meningkatkan kesiapsiagaan masyarakat, institusi pendidikan, tim K3/HSE, PMI, dan tenaga kesehatan agar mampu memberikan pertolongan pertama kondisi tersedak secara cepat dan tepat.'
  },
  systemSpecs: [
    {
      title: 'Sensor Tekanan & Beban Dorongan',
      desc: 'Menggunakan sensor tekanan (FSR) dan sensor beban (Load Cell) untuk mengukur ketepatan lokasi kepalan tangan serta kekuatan dorongan abdomen.'
    },
    {
      title: 'Lampu Indikator LED Presisi',
      desc: 'Memberikan umpan balik visual instan ketika posisi dan tekanan teknik Heimlich Maneuver yang dilakukan sudah tepat.'
    },
    {
      title: 'Jendela Trakea LED & Bola Sumbatan',
      desc: 'Saluran napas transparan menyala dengan mekanisme pompa/kantong udara yang mendorong bola sumbatan keluar melalui mulut manekin.'
    },
    {
      title: 'Layar LCD Display & Audio SOP (Paket Plus)',
      desc: 'Dilengkapi LCD Display 16x2 untuk membaca jenis-jenis suara napas secara real-time, speaker & DFPlayer audio panduan SOP, serta pengenalan napas abnormal.'
    }
  ],
  techFeatures: [
    {
      icon: 'heart',
      title: 'Simulasi Anatomis Realistis',
      desc: 'Manekin tersedia dalam dua ukuran tubuh manusia (Dewasa dan Anak) dengan rompi bukaan abdomen beraksen Batik Banyumasan serta saluran napas dan bola sumbatan.'
    },
    {
      icon: 'sound',
      title: 'Layar LCD & Panduan Suara SOP',
      desc: 'Paket Plus dilengkapi layar LCD Display 16x2 yang menampilkan jenis-jenis suara napas agar mudah terbaca, dipadukan modul audio panduan SOP Heimlich Maneuver dan suara napas abnormal.'
    },
    {
      icon: 'led',
      title: 'Umpan Balik Sensor Real-Time',
      desc: 'Sensor tekanan dan sensor beban memicu lampu indikator LED, iluminasi trakea, serta tampilan status di layar LCD secara real-time untuk koreksi teknik mandiri.'
    }
  ],
  packages: [
    {
      id: 'paket-basic',
      name: 'Paket Basic',
      price: '780.000',
      popular: false,
      image: 'img/manekin-anak-studio.jpg',
      desc: 'Paket standar untuk pelatihan pertolongan pertama tersedak di sekolah, fasilitas layanan masyarakat, dan komunitas dengan sensor tekanan, lampu indikator LED, serta simulasi saluran napas.',
      features: [
        { name: 'Manekin Edukasi Tersedak (Dewasa / Anak)', included: true },
        { name: 'Sensor Tekanan Perut (FSR) & Beban Dorongan', included: true },
        { name: 'Lampu Indikator LED Umpan Balik Visual', included: true },
        { name: 'Rompi Bukaan Abdomen Batik Banyumasan', included: true },
        { name: 'Simulasi Saluran Napas, Pompa & Bola Sumbatan', included: true },
        { name: 'Tas/Kotak Pelindung, Baterai Isi Ulang & Buku Panduan', included: true },
        { name: 'Layar LCD Display 16x2 (Tampilan Jenis Suara Napas)', included: false },
        { name: 'Modul Audio Panduan SOP Heimlich Maneuver', included: false },
        { name: 'Simulasi & Pengenalan Suara Napas Abnormal', included: false },
        { name: 'Dukungan Pelatihan & Konsultasi Prioritas', included: false }
      ],
      waLink: 'https://api.whatsapp.com/send?phone=6285726502612&text=Halo%20ROMTERA%2C%20saya%20ingin%20memesan%20Paket%20Basic%20(Rp%20780.000).'
    },
    {
      id: 'paket-plus',
      name: 'Paket Plus',
      price: '1.200.000',
      popular: true,
      image: 'img/manekin-utama-studio.jpg',
      desc: 'Paket unggulan sesuai standar pelatihan klinis dengan Layar LCD Display penampil jenis suara napas, modul audio panduan SOP Heimlich Maneuver, pengenalan napas abnormal, dan sistem daya terintegrasi.',
      features: [
        { name: 'Manekin Edukasi Tersedak (Dewasa / Anak)', included: true },
        { name: 'Sensor Tekanan Perut (FSR) & Beban Dorongan', included: true },
        { name: 'Lampu Indikator LED Umpan Balik Visual', included: true },
        { name: 'Rompi Bukaan Abdomen Batik Banyumasan', included: true },
        { name: 'Simulasi Saluran Napas, Pompa & Bola Sumbatan', included: true },
        { name: 'Tas/Kotak Pelindung, Baterai Isi Ulang & Buku Panduan', included: true },
        { name: 'Layar LCD Display 16x2 (Tampilan Jenis Suara Napas)', included: true },
        { name: 'Modul Audio Panduan SOP Heimlich Maneuver', included: true },
        { name: 'Simulasi & Pengenalan Suara Napas Abnormal', included: true },
        { name: 'Dukungan Pelatihan & Konsultasi Prioritas', included: true }
      ],
      waLink: 'https://api.whatsapp.com/send?phone=6285726502612&text=Halo%20ROMTERA%2C%20saya%20ingin%20memesan%20Paket%20Plus%20(Rp%201.200.000).'
    }
  ],
  gallery: [
    {
      id: 'gal-1',
      image: '',
      images: [],
      tag: 'DOKUMENTASI • SLOT 01',
      caption: 'Template Dokumentasi 01 — Pelatihan & Demonstrasi Instansi (Belum Diisi)'
    },
    {
      id: 'gal-2',
      image: '',
      images: [],
      tag: 'DOKUMENTASI • SLOT 02',
      caption: 'Template Dokumentasi 02 — Edukasi Pertolongan Pertama Komunitas (Belum Diisi)'
    },
    {
      id: 'gal-3',
      image: '',
      images: [],
      tag: 'DOKUMENTASI • SLOT 03',
      caption: 'Template Dokumentasi 03 — Pameran & Uji Kelaikan Produk (Belum Diisi)'
    }
  ],
  /* Professional Clinical & Client-Facing Education Compendium */
  presentationSlides: [
    {
      tag: 'MODUL 01 / 07 · PENGANTAR KLINIS',
      title: 'Tanggap Tersedak, Selamatkan Nyawa Bersama ROMTERA',
      subtitle: 'Standar Edukasi & Simulasi Pertolongan Pertama Sumbatan Jalan Napas (Heimlich Maneuver)',
      image: 'img/manekin-duo-studio.jpg',
      bullets: [
        'Tersedak (choking) adalah kondisi kegawatdaruratan jalan napas akibat benda asing yang menuntut respons penolong dalam hitungan menit.',
        'ROMTERA menyediakan media pelatihan terstandar yang dapat dipelajari secara sistematis oleh tenaga pengajar, relawan K3/PMI, maupun masyarakat umum.',
        'Hadir dalam dua proporsi anatomi (Dewasa & Anak) dengan konstruksi ergonomis beridentitas Batik Banyumasan.'
      ]
    },
    {
      tag: 'MODUL 02 / 07 · IDENTIFIKASI KEGAWATAN',
      title: 'Membedakan Sumbatan Jalan Napas Parsial dan Total',
      subtitle: 'Penilaian cepat penolong sebelum melakukan intervensi fisik',
      image: 'img/manekin-internal.jpg',
      bullets: [
        'Sumbatan Parsial: Korban masih dapat batuk kuat, berbicara, dan menarik napas — anjurkan korban terus batuk untuk mengeluarkan sumbatan secara alami.',
        'Sumbatan Total: Korban memegangi leher (universal choking sign), tidak mampu bersuara, batuk melemah, atau mengalami sianosis.',
        'Varian Paket Plus ROMTERA menyertakan simulasi pengenalan suara napas abnormal serta tampilan jenis-jenis suara napas pada layar LCD Display untuk melatih kepekaan peserta.'
      ]
    },
    {
      tag: 'MODUL 03 / 07 · ARSITEKTUR SIMULATOR',
      title: 'Komponen & Sistem Umpan Balik Manekin ROMTERA',
      subtitle: 'Integrasi mekanik, sensor tekanan, dan visualisasi saluran napas',
      image: 'img/manekin-utama-studio.jpg',
      bullets: [
        'Jendela Trakea LED Transparan: Memperlihatkan jalur saluran napas dan respons tekanan udara secara visual saat dorongan dilakukan.',
        'Lubang Ejeksi Mulut & Bola Sumbatan: Mengonfirmasi keberhasilan manuver melalui pelontaran objek sumbatan simulasi secara nyata.',
        'Sensor Tekanan Epigastrium, Lampu Indikator LED & Layar LCD Display (Paket Plus): Memberikan validasi ketepatan posisi kepalan tangan, kekuatan dorongan, serta pembacaan jenis suara napas secara real-time.'
      ]
    },
    {
      tag: 'MODUL 04 / 07 · PROSEDUR DEWASA',
      title: 'Protokol Heimlich Maneuver pada Korban Dewasa Sadar',
      subtitle: 'Teknik Abdominal Thrust sesuai pedoman Bantuan Hidup Dasar',
      image: 'img/manekin-utama-studio.jpg',
      bullets: [
        '1. Posisikan diri berdiri di belakang korban dan lingkarkan kedua lengan mengelilingi pinggang korban secara stabil.',
        '2. Kepalkan satu tangan, letakkan sisi ibu jari tepat di garis tengah perut (di atas pusar dan di bawah tulang dada/sternum).',
        '3. Genggam kepalan dengan tangan lainnya, lalu lakukan dorongan cepat ke arah dalam dan atas (gerakan J) hingga sumbatan keluar.'
      ]
    },
    {
      tag: 'MODUL 05 / 07 · PROSEDUR ANAK',
      title: 'Protokol Penanganan Tersedak pada Anak-Anak',
      subtitle: 'Penyesuaian postur penolong dan kalibrasi gaya dorong menggunakan ROMTERA Anak',
      image: 'img/manekin-anak-studio.jpg',
      bullets: [
        '1. Berlutut atau sejajarkan posisi tubuh penolong di belakang anak agar lengan sejajar dengan area pinggang korban.',
        '2. Tempatkan kepalan tangan di atas pusar dan berikan dorongan terukur ke arah dalam serta atas sesuai proporsi tubuh anak.',
        '3. Periksa rongga mulut bila benda asing terlihat; hindari melakukan sapuan jari secara membabi buta ke tenggorokan.'
      ]
    },
    {
      tag: 'MODUL 06 / 07 · KONDISI KHUSUS',
      title: 'Prosedur Chest Thrust (Ibu Hamil / Obesitas) & Pertolongan Mandiri',
      subtitle: 'Modifikasi titik tekan untuk menghindari risiko cedera organ',
      image: 'img/manekin-duo-studio.jpg',
      bullets: [
        'Ibu Hamil / Obesitas: Hindari menekan perut. Lingkarkan lengan di bawah ketiak dan lakukan tarikan lurus ke belakang pada pertengahan tulang dada (Chest Thrust).',
        'Tersedak Sendirian: Kepalkan tangan di atas pusar, condongkan perut bagian atas ke sandaran kursi kokoh atau tepi meja tumpul, lalu tekan ke bawah dengan cepat.',
        'Apabila korban kehilangan kesadaran, segera hubungi layanan medis darurat (119) dan mulai Resusitasi Jantung Paru (RJP).'
      ]
    },
    {
      tag: 'MODUL 07 / 07 · EVALUASI PRAKTIK',
      title: 'Standar Evaluasi Kompetensi & Implementasi Pelatihan',
      subtitle: 'Mengukur kesiapan peserta melalui simulasi berulang yang aman dan terukur',
      image: 'img/manekin-duo-studio.jpg',
      bullets: [
        'Peserta dinyatakan kompeten apabila mampu menempatkan kepalan tangan secara presisi dan mengaktifkan indikator lampu hijau serta ejeksi sumbatan.',
        'Tersedia pilihan Paket Basic (Rp 780.000/unit) dan Paket Plus dengan Layar LCD Display & Audio Panduan SOP (Rp 1.200.000/unit) siap kirim dengan tas pelindung.',
        'Konsultasi pengadaan institusi & pelatihan: WhatsApp 0857-2650-2612 · @Romtera.team.'
      ]
    }
  ],
  faqs: [
    {
      q: 'Apakah mannequin ROMTERA ini mudah digunakan oleh orang awam?',
      a: 'Ya, sangat mudah. ROMTERA dirancang khusus untuk masyarakat awam tanpa latar belakang medis dengan bukaan abdomen yang jelas pada rompi batik serta lampu indikator yang langsung menyala saat teknik dorongan tepat.'
    },
    {
      q: 'Apa perbedaan antara Paket Basic (Rp 780.000) dan Paket Plus (Rp 1.200.000)?',
      a: 'Paket Basic dilengkapi manekin dewasa atau anak, sensor tekanan pada perut, lampu indikator LED, simulasi saluran napas & bola sumbatan, rompi Batik Banyumasan, serta tas pelindung. Paket Plus memiliki semua fitur Basic ditambah layar LCD Display 16x2 untuk menampilkan jenis-jenis suara napas, modul audio panduan SOP teknik Heimlich Maneuver, pengenalan suara napas abnormal, serta dukungan pelatihan prioritas.'
    },
    {
      q: 'Apakah tersedia pilihan ukuran manekin untuk dewasa dan anak?',
      a: 'Ya, ROMTERA menggunakan manekin dengan dua ukuran yaitu dewasa dan anak sehingga dapat menggambarkan simulasi penanganan tersedak sesuai kelompok usia korban.'
    },
    {
      q: 'Bagaimana cara memesan ROMTERA?',
      a: 'Anda dapat langsung menekan tombol Pesan via WhatsApp (0857-2650-2612) untuk berkonsultasi mengenai pilihan paket, ukuran unit, jumlah pengadaan, dan pengiriman.'
    },
    {
      q: 'Apakah tersedia diskon untuk pembelian institusi atau mitra?',
      a: 'Tersedia. Sesuai skema kemitraan kami, pembelian dalam jumlah banyak mendapatkan diskon 5% untuk minimal 5 set ROMTERA dan diskon 10% untuk minimal 10 set ROMTERA.'
    },
    {
      q: 'Apakah ROMTERA sudah digunakan oleh instansi di lapangan?',
      a: 'Ya, ROMTERA telah dipamerkan di UAD Fair #5 2026, KMI Expo 2026, dan BME 2026 serta telah dibeli oleh 4 institusi yaitu Markas PMI Kabupaten Banyumas, SMK Negeri 3 Purwokerto, SMK Citra Bangsa Mandiri Purwokerto, dan SMP Negeri 1 Ajibarang.'
    },
    {
      q: 'Bagaimana keamanan kemasan saat pengiriman?',
      a: 'Kemasan ROMTERA menggunakan tas atau kotak penyimpanan khusus berbahan kuat dengan lapisan busa pelindung dan ruang tertata untuk rompi, sensor, dan kabel agar aman dikirim dari Purwokerto.'
    }
  ],
  reviews: [
    {
      name: 'Markas PMI Kab. Banyumas & Institusi Mitra',
      role: '4 Institusi Pembeli Perdana (4 Unit Terjual)',
      text: 'ROMTERA telah dipercaya dan dibeli oleh Markas PMI Kabupaten Banyumas, SMK Negeri 3 Purwokerto, SMK Citra Bangsa Mandiri Purwokerto, serta SMP Negeri 1 Ajibarang untuk latihan pertolongan tersedak.',
      rating: 5
    },
    {
      name: 'Ns. Pratama Wijaya, S.Kep.',
      role: 'Instruktur Pelatihan Pertolongan Pertama',
      text: 'Kombinasi dua ukuran manekin dewasa dan anak, rompi berbukaan abdomen Batik Banyumasan, serta lampu indikator dan panduan suara membuat simulasi Heimlich Maneuver jauh lebih efektif dipahami peserta.',
      rating: 5
    }
  ],
  groupPhoto: '',
  team: [
    {
      id: 'hanif',
      name: 'Ns. M. Hanif Prasetya Adhi, S.Kep., M.Kep',
      role: 'Dosen Pembimbing',
      division: 'Clinical & Academic Advisor',
      idNumber: 'NIDN 0610079203',
      avatar: '',
      bio: 'Dosen Pembimbing resmi tim ROMTERA Universitas Muhammadiyah Purwokerto (NIDN/NUPTK: 0610079203 / 8042770671130393) yang membina validasi klinis media edukasi pertolongan pertama tersedak dan pengembangan usaha mahasiswa.',
      skills: ['Clinical Education', 'Medical Research', 'Academic Mentorship', 'Nursing & Emergency Care']
    },
    {
      id: 'ibnu',
      name: 'Ibnu Muhamad Nurrohim',
      role: 'Leader · Ketua Tim',
      division: 'Leadership & Product Development',
      idNumber: 'NIM 2411020321',
      avatar: '',
      bio: 'Mahasiswa Keperawatan S1 Fakultas Ilmu Kesehatan UMP sekaligus Leader tim ROMTERA. Memimpin pengembangan konsep produk, koordinasi pameran (UAD Fair #5, KMI Expo, BME 2026), serta kemitraan institusi.',
      skills: ['Emergency Simulation', 'Product Leadership', 'Partnership Strategy', 'Public Education']
    },
    {
      id: 'anggelica',
      name: 'Anggelica Sarah Paramitha',
      role: 'Finance · Keuangan',
      division: 'Finance & Administration',
      idNumber: 'NIM 2511020109',
      avatar: '',
      bio: 'Mahasiswa Keperawatan S1 Fakultas Ilmu Kesehatan UMP yang bertanggung jawab atas perencanaan anggaran produksi, efisiensi biaya Paket Basic & Paket Plus, serta pencatatan penjualan dan administrasi usaha ROMTERA.',
      skills: ['Healthcare Finance', 'Cost Administration', 'Sales Reporting', 'Resource Allocation']
    },
    {
      id: 'bunga',
      name: 'Bunga Aulia Maharani',
      role: 'Marketing · Pemasaran',
      division: 'Marketing & Digital Outreach',
      idNumber: 'NIM 2511020042',
      avatar: '',
      bio: 'Mahasiswa Keperawatan S1 Fakultas Ilmu Kesehatan UMP yang mengelola pemasaran langsung ke 13+ instansi/komunitas sasaran serta konten media sosial resmi @Romtera.team di Instagram, TikTok, dan YouTube.',
      skills: ['Digital Marketing', 'Community Outreach', 'Social Media Strategy', 'Client Relations']
    },
    {
      id: 'agung',
      name: 'Agung Sedayu',
      role: 'Anggota Tim (Lengkapi via Admin)',
      division: 'Divisi · Menunggu Input Admin',
      idNumber: 'NIM · Menunggu Input',
      avatar: '',
      bio: 'Template profil anggota tim untuk Agung Sedayu. Silakan login sebagai admin untuk melengkapi jabatan, NIM, foto, serta biodata dan kompetensi lengkap.',
      skills: ['Kolaborasi Tim', 'Pengembangan Produk', 'Edukasi Kesehatan']
    }
  ]
};
