namespace ChronicCareDSS.API.Entities
{
    public class Doctor
    {
        public int Id { get; set; }
        public string SicilNo { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public string? Specialty { get; set; }
        public string? Hospital { get; set; }
    }
}
