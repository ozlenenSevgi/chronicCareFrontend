-- Insert test patient: Kemal Aydin, 43yo male, hypertension
INSERT INTO "Patients" ("FirstName", "LastName", "IdentityNumber", "BirthDate", "ChronicDiseaseType", "IsCritical")
VALUES ('Kemal', 'Aydin', '11111111111', '1983-05-13', 'Hipertansiyon', true);

-- Insert matching PatientAccount so patient can log in
INSERT INTO "PatientAccounts" ("IdentityNumber", "FullName", "Password")
SELECT '11111111111', 'Kemal Aydin', 'hasta123'
WHERE NOT EXISTS (SELECT 1 FROM "PatientAccounts" WHERE "IdentityNumber" = '11111111111');

-- Insert critical measurement (blood pressure crisis: 185/122 mmHg on 04.04.2026 20:30)
INSERT INTO "Measurements" ("PatientId", "MeasurementType", "Value", "Unit", "Notes", "IsCritical", "MeasuredAt")
SELECT p."Id", 'Kan Basinci', 185, 'mmHg', 'Sistolik: 185 mmHg, Diyastolik: 122 mmHg - Hipertansif Kriz', true, '2026-04-04 20:30:00'
FROM "Patients" p WHERE p."IdentityNumber" = '11111111111';
