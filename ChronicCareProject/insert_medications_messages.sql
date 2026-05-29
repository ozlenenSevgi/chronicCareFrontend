-- Kemal'in ilaçları
INSERT INTO "Medications" ("PatientId", "DrugName", "Dosage", "ScheduledTime", "IsTaken")
SELECT p."Id", 'Lisinopril', '10mg', '08:00', false FROM "Patients" p WHERE p."IdentityNumber" = '11111111111';

INSERT INTO "Medications" ("PatientId", "DrugName", "Dosage", "ScheduledTime", "IsTaken")
SELECT p."Id", 'Atorvastatin', '20mg', '20:00', false FROM "Patients" p WHERE p."IdentityNumber" = '11111111111';

INSERT INTO "Medications" ("PatientId", "DrugName", "Dosage", "ScheduledTime", "IsTaken")
SELECT p."Id", 'Amlodipine', '5mg', '12:00', false FROM "Patients" p WHERE p."IdentityNumber" = '11111111111';

INSERT INTO "Medications" ("PatientId", "DrugName", "Dosage", "ScheduledTime", "IsTaken")
SELECT p."Id", 'Metoprolol', '25mg', '22:00', false FROM "Patients" p WHERE p."IdentityNumber" = '11111111111';

-- Demo mesajlar (Dr. Ayse Kaya <-> Kemal)
INSERT INTO "DirectMessages" ("PatientId", "DoctorId", "Content", "SentAt", "SenderType")
SELECT p."Id", d."Id",
  'Merhaba Kemal Bey, tansiyon değerlerinizi düzenli ölçmeye devam edin. Sonuçları takip ediyorum.',
  '2026-04-04 09:15:00', 'doctor'
FROM "Patients" p, "Doctors" d
WHERE p."IdentityNumber" = '11111111111' AND d."SicilNo" = 'A001';

INSERT INTO "DirectMessages" ("PatientId", "DoctorId", "Content", "SentAt", "SenderType")
SELECT p."Id", d."Id",
  'İyi günler doktor hanım. Dün akşam tansiyon değerim çok yüksek çıktı, başım ağrıyor.',
  '2026-04-04 20:45:00', 'patient'
FROM "Patients" p, "Doctors" d
WHERE p."IdentityNumber" = '11111111111' AND d."SicilNo" = 'A001';

INSERT INTO "DirectMessages" ("PatientId", "DoctorId", "Content", "SentAt", "SenderType")
SELECT p."Id", d."Id",
  'Değerlerinizi gördüm. Acil olarak Lisinopril dozunuzu alın ve 30 dakika dinlenin. Eğer 185 mmHg üzerinde devam ederse kliniğe gelin.',
  '2026-04-04 21:00:00', 'doctor'
FROM "Patients" p, "Doctors" d
WHERE p."IdentityNumber" = '11111111111' AND d."SicilNo" = 'A001';

INSERT INTO "DirectMessages" ("PatientId", "DoctorId", "Content", "SentAt", "SenderType")
SELECT p."Id", d."Id",
  'Tamam doktor hanım, ilacı aldım. Biraz daha iyi hissediyorum, teşekkürler.',
  '2026-04-04 21:45:00', 'patient'
FROM "Patients" p, "Doctors" d
WHERE p."IdentityNumber" = '11111111111' AND d."SicilNo" = 'A001';
