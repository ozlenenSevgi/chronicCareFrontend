using ChronicCareDSS.API.DataAccess;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddSignalR(); 




// PostgreSQL Baðlantýsý
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

// CORS Politikasý (Angular 4202 portu için)
builder.Services.AddCors(options => {
    options.AddPolicy("AllowAngular", policy => policy
        .WithOrigins("http://localhost:4202")
        .AllowAnyMethod()
        .AllowAnyHeader()
        .AllowCredentials()); // SignalR için gerekli
});

var app = builder.Build(); // BU SATIR SADECE BURADA OLMALI

// 2. Middleware (Ara Yazýlým) Ayarlarý
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("AllowAngular"); // CORS'u aktif et
app.UseAuthorization();
app.MapControllers();

// SignalR Hub Baðlantýsý (Klasörün içindeki ChatHub class'ýna göre)
// app.MapHub<ChatHub>("/chatHub"); 

app.Run();



