using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using JobPortal.API.Data;
using JobPortal.API.Models;
using JobPortal.API.DTOs;
using JobPortal.API.Services;
using System.Security.Cryptography;

namespace JobPortal.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly JobPortalDbContext _context;
        private readonly IConfiguration _configuration;
        private readonly IEmailService _emailService;

        public AuthController(JobPortalDbContext context, IConfiguration configuration, IEmailService emailService)
        {
            _context = context;
            _configuration = configuration;
            _emailService = emailService;
        }

        [HttpPost("register-recruiter")]
        public async Task<IActionResult> RegisterRecruiter(RegisterRecruiterDto dto)
        {
            if (await _context.Recruiters.AnyAsync(r => r.OfficialEmail == dto.OfficialEmail))
                return BadRequest("Email already exists.");

            var recruiter = new Recruiter
            {
                CompanyName = dto.CompanyName,
                CompanyType = dto.CompanyType,
                ContactNumber = dto.ContactNumber,
                OfficialEmail = dto.OfficialEmail,
                BusinessRegistrationNumber = dto.BusinessRegistrationNumber,
                PANNumber = dto.PANNumber,
                RegisteredAddress = dto.RegisteredAddress,
                Country = dto.Country,
                State = dto.State,
                City = dto.City,
                WebsiteURL = dto.WebsiteURL,
                Username = dto.OfficialEmail,
                PasswordHash = HashPassword(dto.Password),
                IsActive = false
            };

            _context.Recruiters.Add(recruiter);
            await _context.SaveChangesAsync();

            // Send welcome email
            await _emailService.SendWelcomeEmail(dto.OfficialEmail, dto.CompanyName, "Recruiter");

            return Ok("Recruiter registered. Pending admin approval.");
        }

        [HttpPost("register-applicant")]
        public async Task<IActionResult> RegisterApplicant(RegisterApplicantDto dto)
        {
            if (await _context.Applicants.AnyAsync(a => a.Email == dto.Email))
                return BadRequest("Email already exists.");

            var applicant = new Applicant
            {
                FullName = dto.FullName,
                Email = dto.Email,
                Username = dto.Email,
                PasswordHash = HashPassword(dto.Password),
                ContactNumber = dto.ContactNumber,
                LinkedInURL = dto.LinkedInURL,
                Address = dto.Address,
                Degree = dto.Degree,
                College = dto.College,
                YearOfPassing = dto.YearOfPassing,
                PercentageCGPA = dto.PercentageCGPA,
                ShortBio = dto.ShortBio,
                YearsOfExperience = dto.YearsOfExperience,
                CurrentJobTitle = dto.CurrentJobTitle,
                CurrentCompany = dto.CurrentCompany,
                Skills = dto.Skills
            };

            _context.Applicants.Add(applicant);
            await _context.SaveChangesAsync();

            // Send welcome email
            await _emailService.SendWelcomeEmail(dto.Email, dto.FullName, "Applicant");

            var authResponse = GenerateAuthResponse(applicant.Username, "Applicant");
            return Ok(authResponse);
        }

        [HttpPost("login")]
        public async Task<ActionResult<AuthResponseDto>> Login(LoginDto dto)
        {
            // Check Admin
            var admin = await _context.Admins.FirstOrDefaultAsync(a => a.Username == dto.Username);
            if (admin != null && VerifyPassword(dto.Password, admin.PasswordHash))
            {
                return GenerateAuthResponse(admin.Username, "Admin");
            }

            // Check Recruiter
            var recruiter = await _context.Recruiters.FirstOrDefaultAsync(r => r.Username == dto.Username);
            if (recruiter != null && VerifyPassword(dto.Password, recruiter.PasswordHash))
            {
                if (!recruiter.IsActive) return BadRequest("Account pending approval.");
                return GenerateAuthResponse(recruiter.Username, "Recruiter");
            }

            // Check Applicant
            var applicant = await _context.Applicants.FirstOrDefaultAsync(a => a.Username == dto.Username);
            if (applicant != null && VerifyPassword(dto.Password, applicant.PasswordHash))
            {
                return GenerateAuthResponse(applicant.Username, "Applicant");
            }

            return Unauthorized("Invalid credentials.");
        }

        private AuthResponseDto GenerateAuthResponse(string username, string role)
        {
            var tokenHandler = new JwtSecurityTokenHandler();
            var key = Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]);
            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(new[]
                {
                    new Claim(ClaimTypes.Name, username),
                    new Claim(ClaimTypes.Role, role)
                }),
                Expires = DateTime.UtcNow.AddDays(7),
                Issuer = _configuration["Jwt:Issuer"],
                Audience = _configuration["Jwt:Audience"],
                SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature)
            };
            var token = tokenHandler.CreateToken(tokenDescriptor);
            return new AuthResponseDto
            {
                Token = tokenHandler.WriteToken(token),
                Role = role,
                Username = username
            };
        }

        private string HashPassword(string password)
        {
            using var sha256 = SHA256.Create();
            var hashedBytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password));
            return Convert.ToBase64String(hashedBytes);
        }

        private bool VerifyPassword(string password, string hash)
        {
            return HashPassword(password) == hash;
        }
    }
}
