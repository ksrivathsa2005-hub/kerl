namespace JobPortal.API.DTOs
{
    public class RegisterRecruiterDto
    {
        public string CompanyName { get; set; }
        public string OfficialEmail { get; set; }
        public string Password { get; set; }
        // Add other fields as per models
    }

    public class RegisterApplicantDto
    {
        public string FullName { get; set; }
        public string Email { get; set; }
        public string Password { get; set; }
    }

    public class LoginDto
    {
        public string Username { get; set; }
        public string Password { get; set; }
    }

    public class AuthResponseDto
    {
        public string Token { get; set; }
        public string Role { get; set; }
        public string Username { get; set; }
    }
}
