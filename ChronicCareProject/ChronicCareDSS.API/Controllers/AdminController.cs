using Microsoft.AspNetCore.Mvc;
using ChronicCareDSS.API.DataAccess;
using Microsoft.EntityFrameworkCore;

namespace ChronicCareDSS.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AdminController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AdminController(AppDbContext context)
        {
            _context = context;
        }

        // Admin paneli istatistikleri
        [HttpGet("stats")]
        public async Task<IActionResult> GetStats()
        {
            var totalPatients = await _context.Patients.CountAsync();
            var criticalPatients = await _context.Patients.CountAsync(p => p.IsCritical);
            var totalDoctors = await _context.Doctors.CountAsync();
            var totalPatientAccounts = await _context.Patients.CountAsync(p => p.Password != null);

            return Ok(new
            {
                totalPatients,
                criticalPatients,
                stablePatients = totalPatients - criticalPatients,
                totalDoctors,
                totalPatientAccounts
            });
        }

        // Sansürlü hasta listesi (admin için)
        [HttpGet("patients")]
        public async Task<IActionResult> GetPatients()
        {
            var patients = await _context.Patients
                .GroupJoin(
                    _context.Doctors,
                    p => p.DoctorId,
                    d => d.Id,
                    (p, docs) => new { p, docs })
                .SelectMany(
                    x => x.docs.DefaultIfEmpty(),
                    (x, d) => new
                    {
                        x.p.Id,
                        maskedName = x.p.FirstName.Substring(0, 1) + "*** " + x.p.LastName.Substring(0, 1) + "***",
                        x.p.ChronicDiseaseType,
                        x.p.IsCritical,
                        x.p.DoctorId,
                        doctorName = d != null ? d.FullName : null
                    })
                .ToListAsync();

            return Ok(patients);
        }

        // Doktor listesi (admin için)
        [HttpGet("doctors")]
        public async Task<IActionResult> GetDoctors()
        {
            var doctors = await _context.Doctors
                .Select(d => new
                {
                    d.Id,
                    d.SicilNo,
                    d.FullName
                })
                .ToListAsync();

            return Ok(doctors);
        }
    }
}
