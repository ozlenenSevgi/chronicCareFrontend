using Microsoft.AspNetCore.Mvc;
using ChronicCareDSS.API.DataAccess;
using ChronicCareDSS.API.Entities;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;

namespace ChronicCareDSS.API.Controllers;

[Route("api/[controller]")]
[ApiController]
public class PatientController : ControllerBase
{
    private readonly AppDbContext _context;
    public PatientController(AppDbContext context) => _context = context;

    [HttpPost]
    public async Task<IActionResult> CreatePatient([FromBody] CreatePatientDto dto)
    {
        var patient = new Patient
        {
            FirstName          = dto.FirstName.Trim(),
            LastName           = dto.LastName.Trim(),
            IdentityNumber     = dto.IdentityNumber.Trim(),
            BirthDate          = dto.BirthDate,
            ChronicDiseaseType = dto.ChronicDiseaseType.Trim(),
            DoctorId           = dto.DoctorId
        };
        _context.Patients.Add(patient);
        await _context.SaveChangesAsync();
        return Ok(patient);
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Patient>>> GetPatients()
        => await _context.Patients.OrderBy(p => p.LastName).ToListAsync();

    [HttpGet("{id}")]
    public async Task<ActionResult<Patient>> GetPatientById(int id)
    {
        var patient = await _context.Patients.FindAsync(id);
        return patient == null ? NotFound() : patient;
    }

    [HttpGet("by-identity/{identityNumber}")]
    public async Task<ActionResult<Patient>> GetByIdentityNumber(string identityNumber)
    {
        var patient = await _context.Patients
            .FirstOrDefaultAsync(p => p.IdentityNumber == identityNumber);
        return patient == null ? NotFound() : patient;
    }

    [HttpPatch("{patientId}/assign-doctor")]
    public async Task<IActionResult> AssignDoctor(int patientId, [FromBody] AssignDoctorDto dto)
    {
        var patient = await _context.Patients.FindAsync(patientId);
        if (patient == null) return NotFound(new { message = "Hasta bulunamadı." });

        var doctor = await _context.Doctors.FindAsync(dto.DoctorId);
        if (doctor == null) return BadRequest(new { message = "Doktor bulunamadı." });

        patient.DoctorId = dto.DoctorId;
        await _context.SaveChangesAsync();
        return Ok(patient);
    }

    [HttpPatch("{id}/symptoms")]
    public async Task<IActionResult> UpdateSymptoms(int id, [FromBody] UpdateSymptomsDto dto)
    {
        var patient = await _context.Patients.FindAsync(id);
        if (patient == null) return NotFound();
        patient.SymptomNotes = dto.SymptomNotes?.Trim();
        await _context.SaveChangesAsync();
        return Ok(patient);
    }

    [HttpPatch("{id}/doctor-notes")]
    public async Task<IActionResult> UpdateDoctorNotes(int id, [FromBody] UpdateDoctorNotesDto dto)
    {
        var patient = await _context.Patients.FindAsync(id);
        if (patient == null) return NotFound();
        patient.DoctorNotes = dto.DoctorNotes?.Trim();
        await _context.SaveChangesAsync();
        return Ok(patient);
    }

    [HttpGet("{id}/doctor")]
    public async Task<IActionResult> GetPatientDoctor(int id)
    {
        var patient = await _context.Patients.FindAsync(id);
        if (patient?.DoctorId == null) return NotFound();
        var doctor = await _context.Doctors.FindAsync(patient.DoctorId);
        if (doctor == null) return NotFound();
        return Ok(new { doctor.Id, doctor.SicilNo, doctor.FullName, doctor.Specialty, doctor.Hospital });
    }
}

public record CreatePatientDto(
    [Required, MaxLength(50)]  string    FirstName,
    [Required, MaxLength(50)]  string    LastName,
    [Required, MaxLength(11)]  string    IdentityNumber,
    [Required]                 DateTime  BirthDate,
    [Required, MaxLength(100)] string    ChronicDiseaseType,
    int? DoctorId);

public record AssignDoctorDto([Required] int DoctorId);
public record UpdateSymptomsDto([MaxLength(2000)] string? SymptomNotes);
public record UpdateDoctorNotesDto([MaxLength(2000)] string? DoctorNotes);
