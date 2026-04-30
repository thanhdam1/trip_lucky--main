using Microsoft.AspNetCore.Mvc;

namespace TripLucky.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AiAgentController : ControllerBase
    {
        [HttpPost("chat")]
        public IActionResult Chat([FromBody] ChatRequest request)
        {
            // MOCK logic to simulate AI processing the request
            // For example: "Tôi muốn tìm villa Đà Lạt cho 4 người"
            
            var text = request.Message.ToLower();
            string city = "";
            int guests = 1;

            if (text.Contains("đà lạt") || text.Contains("dalat")) city = "Dalat";
            else if (text.Contains("nha trang")) city = "Nha Trang";
            else if (text.Contains("vũng tàu")) city = "Vung Tau";

            if (text.Contains("4 người")) guests = 4;
            else if (text.Contains("2 người")) guests = 2;
            else if (text.Contains("gia đình")) guests = 4;

            return Ok(new
            {
                Message = "AI Agent suggests these search parameters based on your input.",
                SuggestedSearch = new
                {
                    City = city,
                    Guests = guests
                }
            });
        }
    }

    public class ChatRequest
    {
        public string Message { get; set; } = null!;
    }
}
