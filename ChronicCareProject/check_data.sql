SELECT "Id", "FirstName", "LastName", "IdentityNumber", "ChronicDiseaseType", "IsCritical" FROM "Patients" ORDER BY "Id";
SELECT "Id", "PatientId", "MeasurementType", "Value", "IsCritical", "MeasuredAt" FROM "Measurements" ORDER BY "Id" DESC LIMIT 5;
