using Microsoft.AspNetCore.Mvc;
using ChronicCareDSS.API.DataAccess;
using ChronicCareDSS.API.Entities;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;

namespace ChronicCareDSS.API.Controllers;

[Route("api/[controller]")]
[ApiController]
public class MeasurementController : ControllerBase
{
    private readonly AppDbContext _context;
    public MeasurementController(AppDbContext context) => _context = context;

    // Tüm ölçüm türleri için standart kritik eşikler
    private static bool IsCriticalValue(string type, double value) => type switch
    {
        "BloodPressure"      => value >= 180,
        "BloodSugar"         => value >= 300,
        "HeartRate"          => value >= 130 || value < 40,
        "Temperature"        => value >= 39.5 || value < 35.0,
        "OxygenSaturation"   => value < 90,
        _                    => false
    };

    [HttpPost]
    public async Task<IActionResult> AddMeasurement([FromBody] CreateMeasurementDto dto)
    {
        var patient = await _context.Patients.FindAsync(dto.PatientId);
        if (patient == null) return NotFound(new { message = "Hasta bulunamadı." });

        var measurement = new Measurement
        {
            PatientId       = dto.PatientId,
            MeasurementType = dto.MeasurementType,
            Value           = dto.Value,
            Unit            = dto.Unit ?? "",
            Notes           = dto.Notes?.Trim(),
            MeasuredAt      = dto.MeasuredAt ?? DateTime.UtcNow,
            IsCritical      = IsCriticalValue(dto.MeasurementType, dto.Value)
        };

        if (measurement.IsCritical) patient.IsCritical = true;

        _context.Measurements.Add(measurement);
        await _context.SaveChangesAsync();
        return Ok(measurement);
    }

    [HttpGet("patient/{patientId}")]
    public async Task<ActionResult<IEnumerable<Measurement>>> GetPatientMeasurements(int patientId)
        => await _context.Measurements
            .Where(m => m.PatientId == patientId)
            .OrderByDescending(m => m.MeasuredAt)
            .ToListAsync();

    [HttpPatch("{id}")]
    public async Task<IActionResult> UpdateMeasurement(int id, [FromBody] UpdateMeasurementDto dto)
    {
        var m = await _context.Measurements.FindAsync(id);
        if (m == null) return NotFound();

        m.Value      = dto.Value;
        m.IsCritical = IsCriticalValue(m.MeasurementType, dto.Value);

        if (m.IsCritical)
        {
            var patient = await _context.Patients.FindAsync(m.PatientId);
            if (patient != null) patient.IsCritical = true;
        }

        await _context.SaveChangesAsync();
        return Ok(m);
    }
}

public record CreateMeasurementDto(
    [Required]              int       PatientId,
    [Required, MaxLength(50)] string  MeasurementType,
    [Required, Range(0, 1000)] double Value,
    [MaxLength(20)]         string?   Unit,
    [MaxLength(500)]        string?   Notes,
    DateTime?                         MeasuredAt);

public record UpdateMeasurementDto([Required, Range(0, 1000)] double Value);
