namespace JobPortal.API.DTOs
{
    public class RegisterRecruiterDto
    {
        public string CompanyName { get; set; }
        public string? CompanyType { get; set; }
        public string? ContactNumber { get; set; }
        public string OfficialEmail { get; set; }
        public string? BusinessRegistrationNumber { get; set; }
        public string? PANNumber { get; set; }
        public string? RegisteredAddress { get; set; }
        public string? Country { get; set; }
        public string? State { get; set; }
        public string? City { get; set; }
        public string? WebsiteURL { get; set; }
        public string Password { get; set; }
    }

    public class RegisterApplicantDto
    {
        public string FullName { get; set; }
        public string Email { get; set; }
        public string Password { get; set; }
        public string? ContactNumber { get; set; }
        public string? LinkedInURL { get; set; }
        public string? Address { get; set; }
        // Education
        public string? Degree { get; set; }
        public string? College { get; set; }
        public int? YearOfPassing { get; set; }
        public string? PercentageCGPA { get; set; }
        // Professional
        public string? ShortBio { get; set; }
        public double? YearsOfExperience { get; set; }
        public string? CurrentJobTitle { get; set; }
        public string? CurrentCompany { get; set; }
        public string? Skills { get; set; }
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
