namespace JobPortal.API.DTOs
{
    public class RecruiterListDto
    {
        public int Id { get; set; }
        public string CompanyName { get; set; }
        public string OfficialEmail { get; set; }
        public bool IsActive { get; set; }
    }
}
