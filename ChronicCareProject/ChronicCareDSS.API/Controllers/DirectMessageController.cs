using Microsoft.AspNetCore.Mvc;
using ChronicCareDSS.API.DataAccess;
using ChronicCareDSS.API.Entities;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;

namespace ChronicCareDSS.API.Controllers;

[Route("api/[controller]")]
[ApiController]
public class DirectMessageController : ControllerBase
{
    private readonly AppDbContext _context;
    public DirectMessageController(AppDbContext context) => _context = context;

    [HttpGet("conversation")]
    public async Task<ActionResult<IEnumerable<DirectMessage>>> GetConversation(
        [FromQuery] int patientId, [FromQuery] int doctorId)
        => await _context.DirectMessages
            .Where(m => m.PatientId == patientId && m.DoctorId == doctorId)
            .OrderBy(m => m.SentAt)
            .ToListAsync();

    [HttpPost]
    public async Task<IActionResult> Send([FromBody] SendMessageDto dto)
    {
        var msg = new DirectMessage
        {
            PatientId  = dto.PatientId,
            DoctorId   = dto.DoctorId,
            Content    = dto.Content.Trim(),
            SentAt     = DateTime.UtcNow,
            SenderType = dto.SenderType
        };
        _context.DirectMessages.Add(msg);
        await _context.SaveChangesAsync();
        return Ok(msg);
    }
}

public record SendMessageDto(
    [Required]               int    PatientId,
    [Required]               int    DoctorId,
    [Required, MaxLength(2000)] string Content,
    [Required]               string SenderType);
