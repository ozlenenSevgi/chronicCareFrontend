using System.Collections.Concurrent;

namespace ChronicCareDSS.API.Services;

public record SessionInfo(
    string Token,
    string UserType,   // "admin" | "doctor" | "patient"
    int UserId,
    string FullName,
    int? PatientId,    // Patient.Id (from Patients table)
    int? DoctorId,     // Doctor.Id
    DateTime ExpiresAt
);

public class SessionManager
{
    private readonly ConcurrentDictionary<string, SessionInfo> _sessions = new();

    public SessionInfo Create(
        string userType, int userId, string fullName,
        int? patientId = null, int? doctorId = null)
    {
        var token = Guid.NewGuid().ToString("N");
        var info = new SessionInfo(
            token, userType, userId, fullName,
            patientId, doctorId,
            DateTime.UtcNow.AddHours(8));

        _sessions[token] = info;
        CleanExpired();
        return info;
    }

    public SessionInfo? Validate(string? token)
    {
        if (string.IsNullOrEmpty(token)) return null;
        if (!_sessions.TryGetValue(token, out var info)) return null;

        if (info.ExpiresAt <= DateTime.UtcNow)
        {
            _sessions.TryRemove(token, out _);
            return null;
        }
        return info;
    }

    public void Revoke(string token) => _sessions.TryRemove(token, out _);

    private void CleanExpired()
    {
        var expired = _sessions
            .Where(kv => kv.Value.ExpiresAt <= DateTime.UtcNow)
            .Select(kv => kv.Key)
            .ToList();
        foreach (var key in expired)
            _sessions.TryRemove(key, out _);
    }
}
