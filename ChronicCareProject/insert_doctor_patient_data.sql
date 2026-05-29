-- Update Dr. Ayse Kaya with specialty and hospital
UPDATE "Doctors" SET "Specialty" = 'Kardiyoloji', "Hospital" = 'İstanbul Tıp Fakültesi Hastanesi' WHERE "SicilNo" = 'A001';
UPDATE "Doctors" SET "Specialty" = 'İç Hastalıkları', "Hospital" = 'Ankara Numune Eğitim Hastanesi' WHERE "SicilNo" = 'A002';

-- Find Dr. Ayse Kaya's ID and link Kemal Aydin to her
UPDATE "Patients"
SET "DoctorId" = (SELECT "Id" FROM "Doctors" WHERE "SicilNo" = 'A001')
WHERE "IdentityNumber" = '11111111111';

-- Fix measurement type to match frontend constant
UPDATE "Measurements" SET "MeasurementType" = 'BloodPressure' WHERE "PatientId" = (SELECT "Id" FROM "Patients" WHERE "IdentityNumber" = '11111111111');
