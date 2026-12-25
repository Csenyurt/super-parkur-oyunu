# 🌟 Süper Parkur Dünyası

Android tabletler ve bilgisayarlar için tasarlanmış, çoklu dokunmatik (multi-touch) kontrollü, çevrimdışı çalışabilen (PWA) 6 haritalı parkur oyunu.

## 🎮 Özellikler
- **8 Animasyonlu Avatar:** Yıldız Prenses, Sihirli Unicorn, Cesur Astronot, Zıpzıp Kedi, Doğa Perisi, Rüzgar Ninja, Okyanus İncisi ve Süper Robot.
- **Oyuncu İsmi Seçimi:** Seçilen isim karakterin başının üzerinde canlı olarak görünür.
- **6 Parkur Haritası:**
  1. ⭐ **Yıldız Parkuru**
  2. 🌿 **Doğa Parkuru**
  3. 🚀 **Uzay Parkuru**
  4. 🌈 **Cennet Parkuru**
  5. 🌊 **Okyanus Parkuru**
  6. 🌋 **Yanardağ Parkuru**
- **Android Tablet PWA Desteği:** HTTPS üzerinden yayınlandığında Android Chrome tarayıcısından **"Uygulamayı Yükle / Ana Ekrana Ekle"** ile tam ekran tablet uygulaması olarak kurulur.

---

## 🚀 Hostinger VPS Üzerine Kurulum (GitHub + Nginx/Apache)

### 1. Alt Alan Adı (DNS) Ayarı
Alan adınızın DNS panelinden (Hostinger hPanel veya Cloudflare) bir **A Kaydı** ekleyin:
- **Tür:** `A`
- **Ad (Host):** `parkur` *(veya istediğiniz alt alan adı)*
- **Hedef (Points to):** `HOSTINGER_VPS_IP_ADRESİNİZ`

### 2. VPS'e SSH ile Bağlanıp Projeyi Çekin
```bash
sudo mkdir -p /var/www
cd /var/www
sudo git clone https://github.com/Csenyurt/super-parkur-oyunu.git parkur-oyunu
cd parkur-oyunu
```

### 3. Otomatik Kurulum ve SSL Betiğini Çalıştırın
Mevcut Nginx veya Apache sunucunuzdaki diğer sitelere dokunmadan alt alan adını ve ücretsiz HTTPS sertifikasını otomatik tanımlar:
```bash
sudo bash deploy/vps-kurulum.sh parkur.alanadiniz.com sizin@epostaniz.com
```

### 4. İleride Oyunu Güncellemek İçin
GitHub'a yeni bir değişiklik gönderdiğinizde VPS üzerinde sadece şu komutu çalıştırmanız yeterlidir:
```bash
cd /var/www/parkur-oyunu && sudo git pull
```
