namespace JobPortal.API.DTOs
{
    public class AppliedJobDto
    {
        public int ApplicationId { get; set; }
        public int JobId { get; set; }
        public string JobTitle { get; set; }
        public string CompanyName { get; set; }
        public string Location { get; set; }
        public string Status { get; set; }
        public DateTime AppliedDate { get; set; }
        public DateTime? StatusChangedDate { get; set; }
    }

    public class SavedJobDto
    {
        public int Id { get; set; }
        public int JobId { get; set; }
        public string Title { get; set; }
        public string Location { get; set; }
        public string CompanyName { get; set; }
        public string? JobType { get; set; }
        public string? WorkMode { get; set; }
        public double YearsOfExperienceRequired { get; set; }
        public string MandatorySkills { get; set; }
        public DateTime SavedDate { get; set; }
    }
}
