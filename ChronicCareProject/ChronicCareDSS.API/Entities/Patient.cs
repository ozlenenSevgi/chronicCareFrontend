namespace ChronicCareDSS.API.Entities;

public class Patient
{
    public int      Id                 { get; set; }
    public string   FirstName          { get; set; } = string.Empty;
    public string   LastName           { get; set; } = string.Empty;
    public string   IdentityNumber     { get; set; } = string.Empty;
    public DateTime BirthDate          { get; set; }
    public string   ChronicDiseaseType { get; set; } = string.Empty;
    public bool     IsCritical         { get; set; } = false;
    public string?  SymptomNotes       { get; set; }
    public string?  DoctorNotes        { get; set; }
    public int?     DoctorId           { get; set; }
    public string?  Password           { get; set; }
    public string?  Email              { get; set; }
}
