using Microsoft.AspNetCore.SignalR;
using ChronicCareDSS.API.DataAccess;
using ChronicCareDSS.API.Entities;
using ChronicCareDSS.API.Services;

namespace ChronicCareDSS.API.Hubs;

public class ChatHub : Hub
{
    private readonly SessionManager _sessions;
    private readonly ChatConnectionManager _connections;
    private readonly AppDbContext _db;

    public ChatHub(SessionManager sessions, ChatConnectionManager connections, AppDbContext db)
    {
        _sessions = sessions;
        _connections = connections;
        _db = db;
    }

    // ── Connection lifecycle ────────────────────────────────────────────────

    public override async Task OnConnectedAsync()
    {
        var qs = Context.GetHttpContext()?.Request.Query;

        var token    = qs?["token"].ToString();
        var patientOk = int.TryParse(qs?["patientId"], out var patientId);
        var doctorOk  = int.TryParse(qs?["doctorId"],  out var doctorId);

        if (!patientOk || !doctorOk || string.IsNullOrEmpty(token))
        {
            Context.Abort();
            return;
        }

        var session = _sessions.Validate(token);
        if (session == null)
        {
            Context.Abort();
            return;
        }

        // Each user may only join conversations they belong to
        var authorized = session.UserType switch
        {
            "doctor"  => session.DoctorId  == doctorId,
            "patient" => session.PatientId == patientId,
            _         => false
        };

        if (!authorized)
        {
            Context.Abort();
            return;
        }

        var group = ChatConnectionManager.GroupName(patientId, doctorId);
        await Groups.AddToGroupAsync(Context.ConnectionId, group);

        _connections.Add(new ConnectedUser(
            Context.ConnectionId,
            session.UserType,
            session.UserId,
            session.FullName,
            patientId,
            doctorId));

        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        var user = _connections.Get(Context.ConnectionId);
        if (user != null)
        {
            var group = ChatConnectionManager.GroupName(user.PatientId, user.DoctorId);
            await Groups.RemoveFromGroupAsync(Context.ConnectionId, group);
            _connections.Remove(Context.ConnectionId);
        }
        await base.OnDisconnectedAsync(exception);
    }

    // ── Hub methods ─────────────────────────────────────────────────────────

    /// <summary>
    /// Persist the message and broadcast to everyone in the conversation group.
    /// The caller must be an authenticated member of this conversation.
    /// </summary>
    public async Task SendMessage(int patientId, int doctorId, string content)
    {
        var user = _connections.Get(Context.ConnectionId);
        if (user == null) return;

        if (string.IsNullOrWhiteSpace(content)) return;

        // Guard: caller must belong to this conversation
        if (user.PatientId != patientId || user.DoctorId != doctorId) return;

        var message = new DirectMessage
        {
            PatientId  = patientId,
            DoctorId   = doctorId,
            Content    = content.Trim(),
            SentAt     = DateTime.UtcNow,
            SenderType = user.UserType == "doctor" ? "doctor" : "patient"
        };

        _db.DirectMessages.Add(message);
        await _db.SaveChangesAsync();

        var group = ChatConnectionManager.GroupName(patientId, doctorId);

        // Broadcast to all group members including sender so UI stays in sync
        await Clients.Group(group).SendAsync("ReceiveMessage", new
        {
            id         = message.Id,
            patientId  = message.PatientId,
            doctorId   = message.DoctorId,
            content    = message.Content,
            sentAt     = message.SentAt,
            senderType = message.SenderType,
            senderName = user.FullName
        });
    }
}
