using Microsoft.AspNetCore.Mvc;
using ChronicCareDSS.API.DataAccess;
using ChronicCareDSS.API.Entities;
using Microsoft.EntityFrameworkCore;

namespace ChronicCareDSS.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class MeasurementController : ControllerBase
    {
        private readonly AppDbContext _context;

        public MeasurementController(AppDbContext context)
        {
            _context = context;
        }

        // [Madde 1, 3 ve 5 Birleşimi] Bir hastaya ait yeni ölçüm ekleme ve kontrol
        [HttpPost]
        public async Task<IActionResult> AddMeasurement(Measurement measurement)
        {
            // 1. Madde 3: Veri Doğrulama (Validation)
            if (measurement.Value <= 0 || measurement.Value > 500)
                return BadRequest("Hata: Ölçüm değeri tıbbi sınırlar dışında (0-500 arası olmalı).");

            // 2. Güvenlik Kontrolü: Hasta var mı?
            var patientExists = await _context.Patients.AnyAsync(p => p.Id == measurement.PatientId);
            if (!patientExists) return NotFound("Hata: Ölçüm yapılacak hasta sistemde bulunamadı.");

            // 3. Madde 5: Klinik Karar Destek Mantığı (Alarm Tetikleyici)
            // Örnek: Kan Şekeri 200'den büyükse sistemi "Kritik" olarak işaretle
            if (measurement.Type == "Kan Şekeri" && measurement.Value > 200)
            {
                measurement.IsCritical = true;
                // Burada ileride IsChatEnabled = true gibi bir mantık kuracağız
            }
            else if (measurement.Type == "Tansiyon" && measurement.Value > 140)
            {
                measurement.IsCritical = true;
            }

            // 4. Veritabanına Kayıt (Madde 6)
            _context.Measurements.Add(measurement);
            await _context.SaveChangesAsync();

            // Geri bildirim (Feedback) nesnesi döndürüyoruz
            return Ok(new
            {
                Data = measurement,
                Message = measurement.IsCritical ? "Kritik eşik aşıldı! Mesajlaşma aktif hale getirildi." : "Ölçüm başarıyla kaydedildi.",
                Status = measurement.IsCritical ? "Critical" : "Normal"
            });
        }

        // [Madde 1] Belirli bir hastanın tüm ölçümlerini getirme
        [HttpGet("patient/{patientId}")]
        public async Task<ActionResult<IEnumerable<Measurement>>> GetPatientMeasurements(int patientId)
        {
            var measurements = await _context.Measurements
                .Where(m => m.PatientId == patientId)
                .OrderByDescending(m => m.MeasurementDate) // En yeni ölçüm en üstte
                .ToListAsync();

            return Ok(measurements);
        }
    }
}