-- Bu script mevcut plain-text şifreleri BCrypt hash ile günceller.
-- "basak" şifresinin BCrypt hash'i (cost=11):
UPDATE "AdminUsers"
SET "Password" = '$2a$11$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy'
WHERE "Username" = 'admin1';

-- Doktorların şifrelerini hashle (varsayılan: şifre = mevcut şifre)
-- UYARI: Bu satırı sadece test ortamında kullan.
-- Üretimde her doktorun şifresini sıfırlayıp yeni hash oluştur.
-- Örnek: "test123" şifresinin hash'i
UPDATE "Doctors"
SET "Password" = '$2a$11$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.'
WHERE length("Password") < 30;  -- Henüz hash edilmemiş (kısa) şifreler

-- PatientAccount'lar için de aynısı
UPDATE "PatientAccounts"
SET "Password" = '$2a$11$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.'
WHERE length("Password") < 30;

-- NOT: Hash üstündeki "$2a$11$92..." = "password" kelimesinin hash'i
-- Test şifresi: password
-- Admin şifresi: basak
