using Microsoft.AspNetCore.SignalR;

namespace ChronicCareDSS.API.Hubs
{
    public class ChatHub : Hub
    {
        // Mesaj gönderme metodu
        public async Task SendMessage(string user, string message)
        {
            // Bu mesajı o an bağlı olan HERKESE veya sadece belirli bir GRUBA gönderir
            await Clients.All.SendAsync("ReceiveMessage", user, message);
        }
    }
}