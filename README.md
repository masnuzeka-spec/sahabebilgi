# SAHABEYİ TANI — Instagram Test Stüdyosu

Muhammed Emin Yıldırım’ın **“82 İl 82 Sahabî”** video serisinden doğrulanmış verilerle hazırlanan, Instagram Hikâye Test (Quiz) çıkartması uyumlu (`≤63` karakter soru kökü, `≤34` karakter şık) mobil ve masaüstü paylaşım stüdyosu.

## Klasör Yapısı

```text
├── index.html                  # Ana sayfa kabuğu
├── vercel.json                 # Vercel statik yayın ayarları
├── css/
│   ├── tokens.css              # Renk sistemi (Varsayılan Açık tema + Koyu tema)
│   ├── layout.css              # Mobil ve masaüstü yerleşim düzeni
│   └── components.css          # Soru kartları, tek tıkla kopyala butonları, IG önizleme modalı
├── js/
│   ├── app.js                  # Uygulama başlangıcı ve olay yönetimi
│   ├── data-loader.js          # Ana kataloğu ve seçili sahabî JSON dosyasını dinamik yükler
│   ├── storage.js              # Tema tercihi (varsayılan açık) ve paylaşıldı takibi
│   ├── clipboard.js            # Mobil + masaüstü uyumlu kopyalama yardımcıları
│   ├── render.js               # Arayüz çizim fonksiyonları
│   └── preview-modal.js        # Instagram Hikâye Quiz önizleme modalı
└── data/
    ├── index.json              # Tüm 82 sahabînin ana listesi
    └── episodes/               # Her sahabî için ayrı JSON dosyası
        ├── sahabi-001.json
        ├── sahabi-002.json
        └── ...
```

## Yeni Sahabî Ekleme (Modüler Akış)

Yeni bir sahabî grubu hazırlandığında **HTML, CSS veya JS dosyalarına dokunmanıza gerek yoktur**:

1. Yeni oluşturulan `sahabi-011.json`, `sahabi-012.json` ... dosyalarını `data/episodes/` klasörüne ekleyin.
2. `data/index.json` dosyasında ilgili sahabîler için `"ready": true` ve `"questionCount": 20` değerlerini güncelleyin (veya yeni `data/index.json` dosyasını üzerine yazın).
3. GitHub’a push ettiğinizde Vercel siteyi saniyeler içinde otomatik günceller.

## GitHub ve Vercel ile Yayınlama

1. Bu klasörü yeni bir GitHub deposuna yükleyin.
2. [vercel.com](https://vercel.com) üzerinden **Add New → Project** seçip GitHub deponuzu bağlayın.
3. **Framework Preset:** `Other` (statik HTML/CSS/JS), **Build Command:** boş, **Output Directory:** `.` (kök dizin) olarak bırakıp **Deploy** butonuna tıklayın.

## Yerel Bilgisayarda Test Etme

ES Modülleri ve `fetch()` kullanıldığı için dosyayı çift tıklamak yerine küçük bir yerel sunucu ile açın:

```bash
python3 -m http.server 8080
```

Ardından tarayıcıda `http://localhost:8080` adresini açın.
