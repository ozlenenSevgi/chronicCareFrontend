namespace ChronicCareDSS.API.Entities
{
    public class Medication
    {
        public int Id { get; set; }
        public int PatientId { get; set; }
        public string DrugName { get; set; } = string.Empty;
        public string Dosage { get; set; } = string.Empty;      // "10mg"
        public string ScheduledTime { get; set; } = string.Empty; // "12:00"
        public bool IsTaken { get; set; } = false;
        public DateTime? TakenAt { get; set; }
    }
}
