namespace ChronicCareDSS.API.Entities
{
    public class DirectMessage
    {
        public int Id { get; set; }
        public int PatientId { get; set; }
        public int DoctorId { get; set; }
        public string Content { get; set; } = string.Empty;
        public DateTime SentAt { get; set; } = DateTime.Now;
        public string SenderType { get; set; } = "patient"; // "patient" | "doctor"
    }
}
