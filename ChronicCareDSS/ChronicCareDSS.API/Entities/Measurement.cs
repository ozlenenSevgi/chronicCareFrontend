using ChronicCareDSS.API.Entities;

public class Measurement
{
    public int Id { get; set; }
    public int PatientId { get; set; }
    public double Value { get; set; }
    public string Type { get; set; } = string.Empty; // Sugar, Blood Pressure vb.
    public DateTime MeasurementDate { get; set; } = DateTime.UtcNow; // Hata CS1061 çözümü
    public bool IsCritical { get; set; } // Hata CS1061 çözümü

    // İlişki (Opsiyonel ama önerilir)
    public Patient? Patient { get; set; }
}
