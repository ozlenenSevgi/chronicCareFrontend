-- Fix Patient 1's IdentityNumber to match Ali Veli's PatientAccount
UPDATE "Patients" SET "IdentityNumber" = '12345678901', "FirstName" = 'Ali', "LastName" = 'Veli' WHERE "Id" = 1;

-- Remove the duplicate measurement that was inserted for Patient 1 by mistake
DELETE FROM "Measurements" WHERE "PatientId" = 1 AND "MeasurementType" = 'Kan Basinci' AND "MeasuredAt" = '2026-04-04 20:30:00';
