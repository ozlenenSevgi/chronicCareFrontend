using Microsoft.EntityFrameworkCore;
using ChronicCareDSS.API.Entities;

namespace ChronicCareDSS.API.DataAccess;
public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<Patient> Patients { get; set; }
    public DbSet<Measurement> Measurements { get; set; }
}
