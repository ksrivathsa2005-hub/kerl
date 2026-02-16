namespace JobPortal.API.DTOs
{
    // ===== Admin: Quiz Management =====
    public class CreateQuizDto
    {
        public string Title { get; set; }
        public string Topic { get; set; }
        public int TimePerQuestionSeconds { get; set; } = 60;
        public bool IsDefault { get; set; } = false;
        public List<CreateQuizQuestionDto> Questions { get; set; }
    }

    public class CreateQuizQuestionDto
    {
        public string QuestionText { get; set; }
        public string OptionA { get; set; }
        public string OptionB { get; set; }
        public string OptionC { get; set; }
        public string OptionD { get; set; }
        public string CorrectOption { get; set; }
        public string? Explanation { get; set; }
    }

    public class QuizListDto
    {
        public int Id { get; set; }
        public string Title { get; set; }
        public string Topic { get; set; }
        public int TimePerQuestionSeconds { get; set; }
        public bool IsDefault { get; set; }
        public int QuestionCount { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class QuizDetailDto
    {
        public int Id { get; set; }
        public string Title { get; set; }
        public string Topic { get; set; }
        public int TimePerQuestionSeconds { get; set; }
        public List<QuizQuestionDto> Questions { get; set; }
    }

    public class QuizQuestionDto
    {
        public int Id { get; set; }
        public string QuestionText { get; set; }
        public string OptionA { get; set; }
        public string OptionB { get; set; }
        public string OptionC { get; set; }
        public string OptionD { get; set; }
        // Note: CorrectOption is NOT included for applicant-facing endpoints
    }

    // ===== Applicant: Session Flow =====
    public class StartSessionDto
    {
        public int QuizId { get; set; }
    }

    public class SubmitAnswersDto
    {
        public int SessionId { get; set; }
        public List<AnswerDto> Answers { get; set; }
    }

    public class AnswerDto
    {
        public int QuestionId { get; set; }
        public string SelectedOption { get; set; }
    }

    public class SubmitResultDto
    {
        public int SessionId { get; set; }
        public int CorrectCount { get; set; }
        public int TotalQuestions { get; set; }
        public int ScorePercent { get; set; }
    }

    public class ReportViolationDto
    {
        public int SessionId { get; set; }
        public int TabSwitchCount { get; set; }
    }

    // ===== Admin: Session Review =====
    public class ReviewSessionDto
    {
        public int InterviewScore { get; set; } // 0-100
        public string? Feedback { get; set; }
    }

    public class MockSessionListDto
    {
        public int Id { get; set; }
        public string ApplicantName { get; set; }
        public string ApplicantEmail { get; set; }
        public string Topic { get; set; }
        public string QuizTitle { get; set; }
        public int? QuizScore { get; set; }
        public int? TotalQuestions { get; set; }
        public int? InterviewScore { get; set; }
        public int? FinalScore { get; set; }
        public string Status { get; set; }
        public int TabSwitchCount { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? SubmittedAt { get; set; }
        public DateTime? ReviewedAt { get; set; }
    }

    public class MockSessionDetailDto
    {
        public int Id { get; set; }
        public string ApplicantName { get; set; }
        public string ApplicantEmail { get; set; }
        public string Topic { get; set; }
        public string QuizTitle { get; set; }
        public int? QuizScore { get; set; }
        public int? TotalQuestions { get; set; }
        public int? InterviewScore { get; set; }
        public int? FinalScore { get; set; }
        public string? Suggestion { get; set; }
        public string Status { get; set; }
        public int TabSwitchCount { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? SubmittedAt { get; set; }
        public DateTime? ReviewedAt { get; set; }
        public List<MockAnswerDetailDto> Answers { get; set; }
        public MockVideoDto? Video { get; set; }
    }

    public class MockAnswerDetailDto
    {
        public int QuestionId { get; set; }
        public string QuestionText { get; set; }
        public string OptionA { get; set; }
        public string OptionB { get; set; }
        public string OptionC { get; set; }
        public string OptionD { get; set; }
        public string CorrectOption { get; set; }
        public string SelectedOption { get; set; }
        public bool IsCorrect { get; set; }
        public string? Explanation { get; set; }
    }

    public class MockVideoDto
    {
        public int Id { get; set; }
        public string VideoUrl { get; set; }
        public int DurationSeconds { get; set; }
        public string? Feedback { get; set; }
        public DateTime UploadedAt { get; set; }
    }

    // ===== Applicant: My Sessions =====
    public class MyMockSessionDto
    {
        public int Id { get; set; }
        public string Topic { get; set; }
        public string QuizTitle { get; set; }
        public int? QuizScore { get; set; }
        public int? TotalQuestions { get; set; }
        public int? InterviewScore { get; set; }
        public int? FinalScore { get; set; }
        public string? Suggestion { get; set; }
        public string Status { get; set; }
        public int TabSwitchCount { get; set; }
        public bool HasVideo { get; set; }
        public string? VideoFeedback { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? SubmittedAt { get; set; }
        public DateTime? ReviewedAt { get; set; }
    }

    // ===== Admin: Quiz with answers (for editing) =====
    public class QuizWithAnswersDto
    {
        public int Id { get; set; }
        public string Title { get; set; }
        public string Topic { get; set; }
        public int TimePerQuestionSeconds { get; set; }
        public bool IsDefault { get; set; }
        public List<QuizQuestionWithAnswerDto> Questions { get; set; }
    }

    public class QuizQuestionWithAnswerDto
    {
        public int Id { get; set; }
        public string QuestionText { get; set; }
        public string OptionA { get; set; }
        public string OptionB { get; set; }
        public string OptionC { get; set; }
        public string OptionD { get; set; }
        public string CorrectOption { get; set; }
        public string? Explanation { get; set; }
    }
}
