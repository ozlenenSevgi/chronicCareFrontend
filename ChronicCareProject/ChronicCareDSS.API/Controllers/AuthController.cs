using Microsoft.AspNetCore.Mvc;
using ChronicCareDSS.API.DataAccess;
using ChronicCareDSS.API.Entities;
using ChronicCareDSS.API.Services;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;

namespace ChronicCareDSS.API.Controllers;

[Route("api/[controller]")]
[ApiController]
public class AuthController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly SessionManager _sessions;

    public AuthController(AppDbContext context, SessionManager sessions)
    {
        _context = context;
        _sessions = sessions;
    }

    // Şifre doğrulama: plain-text (eski) ve BCrypt (yeni) her ikisini destekler.
    // Plain-text eşleşirse yeni BCrypt hash'i döndürür (otomatik yükseltme için).
    // Eşleşmezse null döner.
    private static string? VerifyAndGetHash(string plain, string stored)
    {
        bool isBcrypt = stored.StartsWith("$2a$") || stored.StartsWith("$2b$");

        if (isBcrypt)
            return BCrypt.Net.BCrypt.Verify(plain, stored) ? stored : null;

        // Legacy plain-text karşılaştırma — doğruysa BCrypt'e yükselt
        return plain == stored ? BCrypt.Net.BCrypt.HashPassword(plain) : null;
    }

    // ── Admin ────────────────────────────────────────────────────────────────

    [HttpPost("admin-login")]
    public async Task<IActionResult> AdminLogin([FromBody] AdminLoginDto dto)
    {
        var admin = await _context.AdminUsers
            .FirstOrDefaultAsync(a => a.Username == dto.Username);
        if (admin == null) return Unauthorized(new { message = "Kullanıcı adı veya şifre hatalı." });

        var newHash = VerifyAndGetHash(dto.Password, admin.Password);
        if (newHash == null) return Unauthorized(new { message = "Kullanıcı adı veya şifre hatalı." });
        admin.Password = newHash;
        await _context.SaveChangesAsync();
        var session = _sessions.Create("admin", admin.Id, admin.Username);
        return Ok(new { message = "Giriş başarılı.", role = "admin", username = admin.Username, sessionToken = session.Token });
    }

    // ── Doctor ───────────────────────────────────────────────────────────────

    [HttpPost("doctor-login")]
    public async Task<IActionResult> DoctorLogin([FromBody] DoctorLoginDto dto)
    {
        var doctor = await _context.Doctors
            .FirstOrDefaultAsync(d => d.SicilNo == dto.SicilNo);
        if (doctor == null) return Unauthorized(new { message = "Sicil numarası veya şifre hatalı." });

        var newHash = VerifyAndGetHash(dto.Password, doctor.Password);
        if (newHash == null) return Unauthorized(new { message = "Sicil numarası veya şifre hatalı." });
        doctor.Password = newHash;
        await _context.SaveChangesAsync();
        var session = _sessions.Create("doctor", doctor.Id, doctor.FullName, doctorId: doctor.Id);
        return Ok(new
        {
            message      = "Giriş başarılı.",
            role         = "doctor",
            id           = doctor.Id,
            sicilNo      = doctor.SicilNo,
            fullName     = doctor.FullName,
            sessionToken = session.Token
        });
    }

    [HttpPost("doctor-register")]
    public async Task<IActionResult> DoctorRegister([FromBody] DoctorRegisterDto dto)
    {
        if (await _context.Doctors.AnyAsync(d => d.SicilNo == dto.SicilNo))
            return BadRequest(new { message = "Bu sicil numarası zaten kayıtlı." });

        _context.Doctors.Add(new Doctor
        {
            SicilNo  = dto.SicilNo,
            FullName = dto.FullName,
            Password = BCrypt.Net.BCrypt.HashPassword(dto.Password)
        });
        await _context.SaveChangesAsync();
        return Ok(new { message = "Kayıt başarıyla tamamlandı." });
    }

    // ── Patient ──────────────────────────────────────────────────────────────

    [HttpPost("patient-login")]
    public async Task<IActionResult> PatientLogin([FromBody] PatientLoginDto dto)
    {
        var patient = await _context.Patients
            .FirstOrDefaultAsync(p => p.IdentityNumber == dto.IdentityNumber);
        if (patient == null || patient.Password == null)
            return Unauthorized(new { message = "TC kimlik no veya şifre hatalı." });

        var newHash = VerifyAndGetHash(dto.Password, patient.Password);
        if (newHash == null) return Unauthorized(new { message = "TC kimlik no veya şifre hatalı." });
        patient.Password = newHash;
        await _context.SaveChangesAsync();

        var fullName = $"{patient.FirstName} {patient.LastName}";
        var session = _sessions.Create("patient", patient.Id, fullName,
            patientId: patient.Id, doctorId: patient.DoctorId);

        return Ok(new
        {
            message        = "Giriş başarılı.",
            role           = "patient",
            identityNumber = patient.IdentityNumber,
            fullName       = fullName,
            patientId      = patient.Id,
            doctorId       = patient.DoctorId,
            sessionToken   = session.Token
        });
    }

    [HttpPost("patient-register")]
    public async Task<IActionResult> PatientRegister([FromBody] PatientRegisterDto dto)
    {
        if (await _context.Patients.AnyAsync(p => p.IdentityNumber == dto.IdentityNumber))
            return BadRequest(new { message = "Bu TC kimlik no zaten kayıtlı." });

        var nameParts = dto.FullName.Trim().Split(' ', StringSplitOptions.RemoveEmptyEntries);
        var firstName = nameParts[0];
        var lastName  = nameParts.Length > 1 ? string.Join(" ", nameParts.Skip(1)) : nameParts[0];

        _context.Patients.Add(new Patient
        {
            IdentityNumber     = dto.IdentityNumber,
            FirstName          = firstName,
            LastName           = lastName,
            BirthDate          = DateTime.SpecifyKind(dto.BirthDate, DateTimeKind.Utc),
            ChronicDiseaseType = dto.ChronicDiseaseType,
            Password           = BCrypt.Net.BCrypt.HashPassword(dto.Password),
            Email              = dto.Email
        });

        await _context.SaveChangesAsync();
        return Ok(new { message = "Kayıt başarıyla tamamlandı." });
    }
}

public record AdminLoginDto(
    [Required, MaxLength(50)]  string Username,
    [Required, MinLength(4)]   string Password);

public record DoctorLoginDto(
    [Required, MaxLength(20)]  string SicilNo,
    [Required, MinLength(4)]   string Password);

public record DoctorRegisterDto(
    [Required, MaxLength(20)]  string SicilNo,
    [Required, MaxLength(100)] string FullName,
    [Required, MinLength(6)]   string Password);

public record PatientLoginDto(
    [Required, MaxLength(11)]  string IdentityNumber,
    [Required, MinLength(4)]   string Password);

public record PatientRegisterDto(
    [Required, MaxLength(11)]  string   IdentityNumber,
    [Required, MaxLength(100)] string   FullName,
    [Required]                 DateTime BirthDate,
    [Required, MaxLength(100)] string   ChronicDiseaseType,
    [Required, MinLength(6)]   string   Password,
    [EmailAddress, MaxLength(150)] string? Email);
