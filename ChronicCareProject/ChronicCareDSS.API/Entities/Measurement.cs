namespace ChronicCareDSS.API.Entities;

public class Measurement
{
    public int      Id              { get; set; }
    public int      PatientId       { get; set; }
    public double   Value           { get; set; }
    public string   MeasurementType { get; set; } = string.Empty;
    public string?  Unit            { get; set; }
    public string?  Notes           { get; set; }
    public bool     IsCritical      { get; set; } = false;
    public DateTime MeasuredAt      { get; set; } = DateTime.UtcNow;
}
