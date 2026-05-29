using System.Collections.Concurrent;

namespace ChronicCareDSS.API.Services;

public record ConnectedUser(
    string ConnectionId,
    string UserType,   // "doctor" | "patient"
    int UserId,
    string FullName,
    int PatientId,
    int DoctorId
);

public class ChatConnectionManager
{
    private readonly ConcurrentDictionary<string, ConnectedUser> _connections = new();

    public void Add(ConnectedUser user) =>
        _connections[user.ConnectionId] = user;

    public void Remove(string connectionId) =>
        _connections.TryRemove(connectionId, out _);

    public ConnectedUser? Get(string connectionId) =>
        _connections.TryGetValue(connectionId, out var u) ? u : null;

    /// <summary>Deterministic group name for a patient-doctor conversation.</summary>
    public static string GroupName(int patientId, int doctorId) =>
        $"chat-{patientId}-{doctorId}";
}
