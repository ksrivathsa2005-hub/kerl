namespace JobPortal.API.DTOs
{
    public class AppliedJobDto
    {
        public int JobId { get; set; }
        public string JobTitle { get; set; }
        public string CompanyName { get; set; }
        public string Status { get; set; }
        public DateTime AppliedDate { get; set; }
    }
}
