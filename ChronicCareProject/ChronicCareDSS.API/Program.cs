using ChronicCareDSS.API.DataAccess;
using Microsoft.EntityFrameworkCore;
using ChronicCareDSS.API.Hubs;
using ChronicCareDSS.API.Middleware;
using ChronicCareDSS.API.Services;

var builder = WebApplication.CreateBuilder(args);

// ── CORS ──────────────────────────────────────────────────────────────────────
builder.Services.AddCors(options =>
    options.AddPolicy("AllowAngularApp", policy =>
        policy.WithOrigins("http://localhost:4202")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials()));

// ── Services ──────────────────────────────────────────────────────────────────
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new() { Title = "ChronicCare DSS API", Version = "v1",
        Description = "Kronik Hasta Takip Sistemi — Klinik Yönetim API" });
});

builder.Services.AddDbContext<AppDbContext>(opt =>
    opt.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddSingleton<SessionManager>();
builder.Services.AddSingleton<ChatConnectionManager>();

builder.Services.AddSignalR().AddJsonProtocol(opt =>
    opt.PayloadSerializerOptions.PropertyNamingPolicy =
        System.Text.Json.JsonNamingPolicy.CamelCase);

builder.Services.AddLogging();

// ── Pipeline ──────────────────────────────────────────────────────────────────
var app = builder.Build();

// Global exception handler — must be first
app.UseMiddleware<ExceptionMiddleware>();

// Security headers
app.Use(async (context, next) =>
{
    context.Response.Headers["X-Content-Type-Options"] = "nosniff";
    context.Response.Headers["X-Frame-Options"]        = "DENY";
    context.Response.Headers["X-XSS-Protection"]       = "1; mode=block";
    await next();
});

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c => c.SwaggerEndpoint("/swagger/v1/swagger.json", "ChronicCare API v1"));
}

app.UseCors("AllowAngularApp");
app.UseAuthorization();
app.MapControllers();
app.MapHub<ChatHub>("/chatHub");

app.Run();
