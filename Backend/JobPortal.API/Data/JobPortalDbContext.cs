using Microsoft.EntityFrameworkCore;
using JobPortal.API.Models;

namespace JobPortal.API.Data
{
    public class JobPortalDbContext : DbContext
    {
        public JobPortalDbContext(DbContextOptions<JobPortalDbContext> options) : base(options) { }

        public DbSet<Admin> Admins { get; set; }
        public DbSet<Recruiter> Recruiters { get; set; }
        public DbSet<Applicant> Applicants { get; set; }
        public DbSet<Job> Jobs { get; set; }
        public DbSet<Application> Applications { get; set; }
        public DbSet<InterviewSchedule> InterviewSchedules { get; set; }
        public DbSet<MockInterviewQuestion> MockInterviewQuestions { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // Configure One Recruiter -> Many Jobs
            modelBuilder.Entity<Job>()
                .HasOne(j => j.Recruiter)
                .WithMany(r => r.Jobs)
                .HasForeignKey(j => j.RecruiterId);

            // Configure One Job -> Many Applications
            modelBuilder.Entity<Application>()
                .HasOne(a => a.Job)
                .WithMany(j => j.Applications)
                .HasForeignKey(a => a.JobId);

            // Configure One Applicant -> Many Applications
            modelBuilder.Entity<Application>()
                .HasOne(a => a.Applicant)
                .WithMany(ap => ap.Applications)
                .HasForeignKey(a => a.ApplicantId);

            // Configure One Job -> Many Mock Questions
            modelBuilder.Entity<MockInterviewQuestion>()
                .HasOne(mq => mq.Job)
                .WithMany(j => j.MockQuestions)
                .HasForeignKey(mq => mq.JobId);
        }
    }
}
