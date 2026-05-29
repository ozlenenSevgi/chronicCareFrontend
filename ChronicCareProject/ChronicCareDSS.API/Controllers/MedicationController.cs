using Microsoft.AspNetCore.Mvc;
using ChronicCareDSS.API.DataAccess;
using ChronicCareDSS.API.Entities;
using Microsoft.EntityFrameworkCore;

namespace ChronicCareDSS.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class MedicationController : ControllerBase
    {
        private readonly AppDbContext _context;
        public MedicationController(AppDbContext context) => _context = context;

        [HttpGet("patient/{patientId}")]
        public async Task<ActionResult<IEnumerable<Medication>>> GetByPatient(int patientId)
            => await _context.Medications.Where(m => m.PatientId == patientId)
                .OrderBy(m => m.ScheduledTime).ToListAsync();

        [HttpPatch("{id}/taken")]
        public async Task<IActionResult> MarkTaken(int id, [FromBody] MarkTakenDto dto)
        {
            var med = await _context.Medications.FindAsync(id);
            if (med == null) return NotFound();
            med.IsTaken = dto.IsTaken;
            med.TakenAt = dto.IsTaken ? DateTime.Now : null;
            await _context.SaveChangesAsync();
            return Ok(med);
        }
    }

    public record MarkTakenDto(bool IsTaken);
}
