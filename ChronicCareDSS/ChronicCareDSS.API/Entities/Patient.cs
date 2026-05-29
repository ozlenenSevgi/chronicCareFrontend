namespace ChronicCareDSS.API.Entities
{
    public class Patient
    {
        public int Id { get; set; }
        public string FirstName { get; set; }
        public string LastName { get; set; }
        public string IdentityNumber { get; set; } // TC No
        public DateTime BirthDate { get; set; }
        public string ChronicDiseaseType { get; set; } // Örn: Diyabet
    }

}
