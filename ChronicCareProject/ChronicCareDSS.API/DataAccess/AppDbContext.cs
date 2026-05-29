using Microsoft.EntityFrameworkCore;
using ChronicCareDSS.API.Entities;

namespace ChronicCareDSS.API.DataAccess;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Patient>        Patients        { get; set; }
    public DbSet<Measurement>    Measurements    { get; set; }
    public DbSet<AdminUser>      AdminUsers      { get; set; }
    public DbSet<Doctor>         Doctors         { get; set; }
    public DbSet<Medication>     Medications     { get; set; }
    public DbSet<DirectMessage>  DirectMessages  { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // ── Unique constraints ────────────────────────────────────────────────
        modelBuilder.Entity<Doctor>()
            .HasIndex(d => d.SicilNo).IsUnique();

        modelBuilder.Entity<Patient>()
            .HasIndex(p => p.IdentityNumber).IsUnique();

        // ── Performance indexes ───────────────────────────────────────────────
        modelBuilder.Entity<Measurement>()
            .HasIndex(m => m.PatientId);

        modelBuilder.Entity<Measurement>()
            .HasIndex(m => m.MeasuredAt);

        modelBuilder.Entity<DirectMessage>()
            .HasIndex(m => new { m.PatientId, m.DoctorId });

        modelBuilder.Entity<DirectMessage>()
            .HasIndex(m => m.SentAt);

        modelBuilder.Entity<Medication>()
            .HasIndex(m => m.PatientId);

        // ── Seed data (password is BCrypt hash of "basak") ────────────────────
        modelBuilder.Entity<AdminUser>().HasData(new AdminUser
        {
            Id       = 1,
            Username = "admin1",
            Password = "$2a$11$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy"
        });
    }
}
