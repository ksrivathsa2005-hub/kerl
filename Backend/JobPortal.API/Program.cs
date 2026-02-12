using Microsoft.EntityFrameworkCore;
using JobPortal.API.Data;
using JobPortal.API.Models;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using System.Security.Cryptography;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new Microsoft.OpenApi.Models.OpenApiInfo { Title = "JobPortal API", Version = "v1" });
});

// Configure MySQL
builder.Services.AddDbContext<JobPortalDbContext>(options =>
    options.UseMySql(builder.Configuration.GetConnectionString("DefaultConnection"), 
        new MySqlServerVersion(new Version(8, 0, 0))));

// Configure JWT Authentication
var jwtKey = builder.Configuration["Jwt:Key"];
var jwtIssuer = builder.Configuration["Jwt:Issuer"];
var jwtAudience = builder.Configuration["Jwt:Audience"];

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtIssuer,
            ValidAudience = jwtAudience,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
        };
    });

// Configure CORS for React frontend
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp",
        policy => policy.WithOrigins("http://localhost:3000", "http://localhost:3001", "http://localhost:5173")
                        .WithMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                        .WithHeaders("Content-Type", "Authorization")
                        .AllowCredentials());
});

var app = builder.Build();

// Configure the HTTP request pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseStaticFiles();
app.UseRouting();
app.UseCors("AllowReactApp");
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

// Seed database with initial data
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<JobPortalDbContext>();
    await context.Database.MigrateAsync();
    await SeedDatabase(context);
}

app.Run();

// Helper function to hash passwords
static string HashPassword(string password)
{
    using var sha256 = SHA256.Create();
    var hashedBytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password));
    return Convert.ToBase64String(hashedBytes);
}

// Seed database with test data
static async Task SeedDatabase(JobPortalDbContext context)
{
    // Only seed if database is empty
    if (context.Admins.Any() || context.Recruiters.Any() || context.Applicants.Any())
        return;

    // Add Admin
    var admin = new Admin
    {
        Username = "admin",
        PasswordHash = HashPassword("admin123")
    };
    context.Admins.Add(admin);
    await context.SaveChangesAsync();

    // Add Recruiters
    var recruiter1 = new Recruiter
    {
        CompanyName = "Tech Innovations Inc.",
        OfficialEmail = "hr@techinnovations.com",
        Username = "hr@techinnovations.com",
        PasswordHash = HashPassword("recruiter123"),
        IsActive = true,
        CompanyType = "IT Services",
        ContactNumber = "+91-9876543210",
        WebsiteURL = "https://techinnovations.com",
        Country = "India",
        State = "Telangana",
        City = "Hyderabad"
    };

    var recruiter2 = new Recruiter
    {
        CompanyName = "DataSoft Solutions",
        OfficialEmail = "careers@datasoftsolutions.com",
        Username = "careers@datasoftsolutions.com",
        PasswordHash = HashPassword("recruiter123"),
        IsActive = true,
        CompanyType = "Software Development",
        ContactNumber = "+91-8765432109",
        WebsiteURL = "https://datasoftsolutions.com",
        Country = "India",
        State = "Karnataka",
        City = "Bangalore"
    };

    var recruiter3 = new Recruiter
    {
        CompanyName = "CloudNine Systems",
        OfficialEmail = "recruitment@cloudnine.com",
        Username = "recruitment@cloudnine.com",
        PasswordHash = HashPassword("recruiter123"),
        IsActive = false, // Pending approval
        CompanyType = "Cloud Services",
        ContactNumber = "+91-7654321098",
        Country = "India",
        State = "Delhi",
        City = "New Delhi"
    };

    context.Recruiters.AddRange(recruiter1, recruiter2, recruiter3);
    await context.SaveChangesAsync();

    // Add Applicants
    var applicant1 = new Applicant
    {
        FullName = "Rajesh Kumar",
        Email = "rajesh.kumar@email.com",
        Username = "rajesh.kumar@email.com",
        PasswordHash = HashPassword("applicant123"),
        Address = "123 Main Street, Hyderabad",
        ContactNumber = "+91-9876543210",
        LinkedInURL = "https://linkedin.com/in/rajesh-kumar",
        Degree = "B.Tech",
        College = "IIIT Hyderabad",
        YearOfPassing = 2023,
        PercentageCGPA = "8.5",
        ShortBio = "Passionate full-stack developer with expertise in web technologies",
        YearsOfExperience = 1.5,
        CurrentJobTitle = "Junior Developer",
        CurrentCompany = "Tech Startup XYZ",
        Skills = "C#, JavaScript, React, Node.js, MySQL, MongoDB"
    };

    var applicant2 = new Applicant
    {
        FullName = "Priya Sharma",
        Email = "priya.sharma@email.com",
        Username = "priya.sharma@email.com",
        PasswordHash = HashPassword("applicant123"),
        Address = "456 Oak Avenue, Bangalore",
        ContactNumber = "+91-8765432109",
        LinkedInURL = "https://linkedin.com/in/priya-sharma",
        Degree = "B.Tech",
        College = "NIT Bangalore",
        YearOfPassing = 2022,
        PercentageCGPA = "8.8",
        ShortBio = "Data analyst with strong SQL and Python skills",
        YearsOfExperience = 2,
        CurrentJobTitle = "Data Analyst",
        CurrentCompany = "Analytics Hub",
        Skills = "Python, SQL, Tableau, Power BI, Excel"
    };

    var applicant3 = new Applicant
    {
        FullName = "Arjun Singh",
        Email = "arjun.singh@email.com",
        Username = "arjun.singh@email.com",
        PasswordHash = HashPassword("applicant123"),
        Address = "789 Pine Road, Pune",
        ContactNumber = "+91-7654321098",
        LinkedInURL = "https://linkedin.com/in/arjun-singh",
        Degree = "B.Tech",
        College = "Pune University",
        YearOfPassing = 2024,
        PercentageCGPA = "8.2",
        ShortBio = "Recent graduate eager to start career in software development",
        YearsOfExperience = 0,
        Skills = "Java, Spring Boot, Angular, PostgreSQL"
    };

    var applicant4 = new Applicant
    {
        FullName = "Neha Verma",
        Email = "neha.verma@email.com",
        Username = "neha.verma@email.com",
        PasswordHash = HashPassword("applicant123"),
        Address = "321 Elm Street, Mumbai",
        ContactNumber = "+91-9123456789",
        LinkedInURL = "https://linkedin.com/in/neha-verma",
        Degree = "M.Tech",
        College = "IIT Mumbai",
        YearOfPassing = 2023,
        PercentageCGPA = "9.1",
        ShortBio = "Cloud architect specializing in AWS and Azure",
        YearsOfExperience = 3,
        CurrentJobTitle = "Cloud Engineer",
        CurrentCompany = "Cloud Solutions Ltd",
        Skills = "AWS, Azure, Docker, Kubernetes, Terraform"
    };

    context.Applicants.AddRange(applicant1, applicant2, applicant3, applicant4);
    await context.SaveChangesAsync();

    // Add Jobs
    var job1 = new Job
    {
        Title = "Senior Full Stack Developer",
        Location = "Hyderabad, India",
        YearsOfExperienceRequired = 2,
        Description = "We're looking for an experienced full-stack developer to join our dynamic team. You'll work on modern web applications using the latest technologies.",
        MandatorySkills = "C#, JavaScript, React, Node.js, MongoDB",
        RecruiterId = recruiter1.Id
    };

    var job2 = new Job
    {
        Title = "Data Scientist",
        Location = "Bangalore, India",
        YearsOfExperienceRequired = 1,
        Description = "Join our data team to analyze complex datasets and build predictive models. Experience with machine learning is a plus.",
        MandatorySkills = "Python, SQL, Machine Learning, Tableau",
        RecruiterId = recruiter2.Id
    };

    var job3 = new Job
    {
        Title = "DevOps Engineer",
        Location = "Bangalore, India",
        YearsOfExperienceRequired = 3,
        Description = "Manage and optimize our cloud infrastructure. Experience with containerization and orchestration required.",
        MandatorySkills = "Docker, Kubernetes, AWS, Linux",
        RecruiterId = recruiter2.Id
    };

    var job4 = new Job
    {
        Title = "Frontend Developer (React)",
        Location = "Hyderabad, India",
        YearsOfExperienceRequired = 1,
        Description = "Build beautiful and responsive user interfaces. Join our team and create amazing user experiences.",
        MandatorySkills = "JavaScript, React, CSS, HTML",
        RecruiterId = recruiter1.Id
    };

    var job5 = new Job
    {
        Title = "Backend Engineer (Java/Spring)",
        Location = "Remote",
        YearsOfExperienceRequired = 2,
        Description = "Develop robust backend services using Spring Boot. Remote work opportunity available.",
        MandatorySkills = "Java, Spring Boot, MySQL, REST APIs",
        RecruiterId = recruiter1.Id
    };

    context.Jobs.AddRange(job1, job2, job3, job4, job5);
    await context.SaveChangesAsync();

    // Add Applications
    var application1 = new Application
    {
        JobId = job1.Id,
        ApplicantId = applicant1.Id,
        AppliedDate = DateTime.UtcNow.AddDays(-5),
        Status = "Shortlisted"
    };

    var application2 = new Application
    {
        JobId = job2.Id,
        ApplicantId = applicant2.Id,
        AppliedDate = DateTime.UtcNow.AddDays(-3),
        Status = "Applied"
    };

    var application3 = new Application
    {
        JobId = job4.Id,
        ApplicantId = applicant3.Id,
        AppliedDate = DateTime.UtcNow.AddDays(-2),
        Status = "Applied"
    };

    var application4 = new Application
    {
        JobId = job3.Id,
        ApplicantId = applicant4.Id,
        AppliedDate = DateTime.UtcNow.AddDays(-1),
        Status = "Applied"
    };

    var application5 = new Application
    {
        JobId = job5.Id,
        ApplicantId = applicant1.Id,
        AppliedDate = DateTime.UtcNow,
        Status = "Applied"
    };

    context.Applications.AddRange(application1, application2, application3, application4, application5);
    await context.SaveChangesAsync();

    // Add Mock Interview Questions
    var mockQuestions = new[]
    {
        new MockInterviewQuestion { JobId = job1.Id, Question = "Explain the difference between async/await and promises in JavaScript." },
        new MockInterviewQuestion { JobId = job1.Id, Question = "How do you optimize React performance?" },
        new MockInterviewQuestion { JobId = job1.Id, Question = "Describe your experience with REST APIs and microservices." },
        
        new MockInterviewQuestion { JobId = job2.Id, Question = "What is the difference between supervised and unsupervised learning?" },
        new MockInterviewQuestion { JobId = job2.Id, Question = "How do you handle missing values in a dataset?" },
        new MockInterviewQuestion { JobId = job2.Id, Question = "Explain overfitting and how to prevent it." },
        
        new MockInterviewQuestion { JobId = job3.Id, Question = "What is the difference between Docker and Kubernetes?" },
        new MockInterviewQuestion { JobId = job3.Id, Question = "How do you manage secrets in a containerized environment?" },
        new MockInterviewQuestion { JobId = job3.Id, Question = "Describe your CI/CD pipeline setup." },
        
        new MockInterviewQuestion { JobId = job4.Id, Question = "What are React hooks and why are they useful?" },
        new MockInterviewQuestion { JobId = job4.Id, Question = "How do you handle state management in large React applications?" },
        
        new MockInterviewQuestion { JobId = job5.Id, Question = "Explain Spring Boot annotations and their purpose." },
        new MockInterviewQuestion { JobId = job5.Id, Question = "How do you secure a Spring Boot REST API?" }
    };

    context.MockInterviewQuestions.AddRange(mockQuestions);
    await context.SaveChangesAsync();
}
