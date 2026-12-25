#!/usr/bin/env bash
# ==========================================================================
# Süper Parkur Dünyası - Hostinger VPS (Ubuntu / Debian) Otomatik Kurulum
# Kullanım:
#   sudo bash deploy/vps-kurulum.sh parkur.alanadiniz.com [ssl-icin@eposta.com]
# ==========================================================================

set -euo pipefail

DOMAIN="${1:-}"
EMAIL="${2:-}"
TARGET_DIR="/var/www/parkur-oyunu"
REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

if [[ -z "$DOMAIN" ]]; then
  echo "❌ Lütfen alt alan adınızı parametre olarak yazın."
  echo "Örnek: sudo bash deploy/vps-kurulum.sh parkur.ornekdomain.com"
  exit 1
fi

if [[ "$EUID" -ne 0 ]]; then
  echo "❌ Lütfen bu betiği root veya sudo ile çalıştırın:"
  echo "   sudo bash deploy/vps-kurulum.sh $DOMAIN"
  exit 1
fi

echo "🚀 Süper Parkur Dünyası kurulumu başlıyor -> $DOMAIN"

# 1. Proje dosyalarını /var/www/parkur-oyunu dizinine yerleştir
if [[ "$REPO_DIR" != "$TARGET_DIR" ]]; then
  mkdir -p "$TARGET_DIR"
  cp -r "$REPO_DIR"/* "$TARGET_DIR"/
fi

chown -R www-data:www-data "$TARGET_DIR"
find "$TARGET_DIR" -type d -exec chmod 755 {} \;
find "$TARGET_DIR" -type f -exec chmod 644 {} \;

# 2. Mevcut Web Sunucusunu Algıla (Mevcut sitelere zarar vermez!)
if command -v nginx >/dev/null 2>&1 && systemctl is-active --quiet nginx; then
  echo "✅ Aktif Nginx sunucusu algılandı."
  CONF_PATH="/etc/nginx/sites-available/parkur-oyunu"
  sed "s/__DOMAIN__/$DOMAIN/g" "$REPO_DIR/deploy/nginx-parkur.conf" > "$CONF_PATH"
  ln -sf "$CONF_PATH" /etc/nginx/sites-enabled/parkur-oyunu
  nginx -t
  systemctl reload nginx
  WEB_SERVER="nginx"

elif command -v apache2 >/dev/null 2>&1 && systemctl is-active --quiet apache2; then
  echo "✅ Aktif Apache sunucusu algılandı."
  a2enmod headers >/dev/null 2>&1 || true
  CONF_PATH="/etc/apache2/sites-available/parkur-oyunu.conf"
  sed "s/__DOMAIN__/$DOMAIN/g" "$REPO_DIR/deploy/apache-parkur.conf" > "$CONF_PATH"
  a2ensite parkur-oyunu.conf >/dev/null
  apache2ctl configtest
  systemctl reload apache2
  WEB_SERVER="apache"

else
  echo "📦 Aktif web sunucusu bulunamadı; Nginx kuruluyor..."
  apt-get update -y
  apt-get install -y nginx
  CONF_PATH="/etc/nginx/sites-available/parkur-oyunu"
  sed "s/__DOMAIN__/$DOMAIN/g" "$REPO_DIR/deploy/nginx-parkur.conf" > "$CONF_PATH"
  ln -sf "$CONF_PATH" /etc/nginx/sites-enabled/parkur-oyunu
  nginx -t
  systemctl enable --now nginx
  WEB_SERVER="nginx"
fi

# 3. Ücretsiz SSL (HTTPS) - Android Tablette "Uygulamayı Yükle" (PWA) için önerilir
if [[ -n "$EMAIL" ]]; then
  echo "🔒 Let's Encrypt SSL sertifikası kuruluyor..."
  if ! command -v certbot >/dev/null 2>&1; then
    apt-get update -y
    if [[ "$WEB_SERVER" == "nginx" ]]; then
      apt-get install -y certbot python3-certbot-nginx
    else
      apt-get install -y certbot python3-certbot-apache
    fi
  fi

  if [[ "$WEB_SERVER" == "nginx" ]]; then
    certbot --nginx -d "$DOMAIN" --non-interactive --agree-tos -m "$EMAIL" --redirect
  else
    certbot --apache -d "$DOMAIN" --non-interactive --agree-tos -m "$EMAIL" --redirect
  fi
  echo "🎉 Harika! Oyun yayında: https://$DOMAIN"
else
  echo "✅ HTTP kurulumu tamamlandı: http://$DOMAIN"
  echo "💡 Ücretsiz HTTPS (SSL) eklemek ve Android tablette uygulama olarak yüklemek için:"
  if [[ "$WEB_SERVER" == "nginx" ]]; then
    echo "   sudo certbot --nginx -d $DOMAIN"
  else
    echo "   sudo certbot --apache -d $DOMAIN"
  fi
fi
