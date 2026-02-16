using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using JobPortal.API.Data;
using JobPortal.API.Models;
using JobPortal.API.DTOs;
using JobPortal.API.Services;

namespace JobPortal.API.Controllers
{
    [Route("api/admin/mock")]
    [ApiController]
    [Authorize(Roles = "Admin")]
    public class AdminMockController : ControllerBase
    {
        private readonly JobPortalDbContext _context;
        private readonly IEmailService _emailService;

        public AdminMockController(JobPortalDbContext context, IEmailService emailService)
        {
            _context = context;
            _emailService = emailService;
        }

        // ===== Quiz Management =====

        // GET api/admin/mock/quizzes
        [HttpGet("quizzes")]
        public async Task<ActionResult<List<QuizListDto>>> GetQuizzes()
        {
            var quizzes = await _context.Quizzes
                .Include(q => q.Questions)
                .OrderBy(q => q.Topic)
                .Select(q => new QuizListDto
                {
                    Id = q.Id,
                    Title = q.Title,
                    Topic = q.Topic,
                    TimePerQuestionSeconds = q.TimePerQuestionSeconds,
                    IsDefault = q.IsDefault,
                    QuestionCount = q.Questions.Count,
                    CreatedAt = q.CreatedAt
                })
                .ToListAsync();

            return Ok(quizzes);
        }

        // GET api/admin/mock/quiz/{id} — full quiz with correct answers
        [HttpGet("quiz/{id}")]
        public async Task<ActionResult<QuizWithAnswersDto>> GetQuiz(int id)
        {
            var quiz = await _context.Quizzes
                .Include(q => q.Questions)
                .FirstOrDefaultAsync(q => q.Id == id);

            if (quiz == null) return NotFound("Quiz not found");

            return Ok(new QuizWithAnswersDto
            {
                Id = quiz.Id,
                Title = quiz.Title,
                Topic = quiz.Topic,
                TimePerQuestionSeconds = quiz.TimePerQuestionSeconds,
                IsDefault = quiz.IsDefault,
                Questions = quiz.Questions.Select(q => new QuizQuestionWithAnswerDto
                {
                    Id = q.Id,
                    QuestionText = q.QuestionText,
                    OptionA = q.OptionA,
                    OptionB = q.OptionB,
                    OptionC = q.OptionC,
                    OptionD = q.OptionD,
                    CorrectOption = q.CorrectOption,
                    Explanation = q.Explanation
                }).ToList()
            });
        }

        // POST api/admin/mock/quiz — create a new quiz
        [HttpPost("quiz")]
        public async Task<ActionResult> CreateQuiz([FromBody] CreateQuizDto dto)
        {
            var quiz = new Quiz
            {
                Title = dto.Title,
                Topic = dto.Topic,
                TimePerQuestionSeconds = dto.TimePerQuestionSeconds,
                IsDefault = dto.IsDefault,
                Questions = dto.Questions.Select(q => new QuizQuestion
                {
                    QuestionText = q.QuestionText,
                    OptionA = q.OptionA,
                    OptionB = q.OptionB,
                    OptionC = q.OptionC,
                    OptionD = q.OptionD,
                    CorrectOption = q.CorrectOption,
                    Explanation = q.Explanation
                }).ToList()
            };

            _context.Quizzes.Add(quiz);
            await _context.SaveChangesAsync();

            return Ok(new { quizId = quiz.Id, message = "Quiz created successfully" });
        }

        // PUT api/admin/mock/quiz/{id} — update a quiz
        [HttpPut("quiz/{id}")]
        public async Task<ActionResult> UpdateQuiz(int id, [FromBody] CreateQuizDto dto)
        {
            var quiz = await _context.Quizzes
                .Include(q => q.Questions)
                .FirstOrDefaultAsync(q => q.Id == id);

            if (quiz == null) return NotFound("Quiz not found");

            quiz.Title = dto.Title;
            quiz.Topic = dto.Topic;
            quiz.TimePerQuestionSeconds = dto.TimePerQuestionSeconds;
            quiz.IsDefault = dto.IsDefault;

            // Remove old questions and add new ones
            _context.QuizQuestions.RemoveRange(quiz.Questions);
            quiz.Questions = dto.Questions.Select(q => new QuizQuestion
            {
                QuizId = id,
                QuestionText = q.QuestionText,
                OptionA = q.OptionA,
                OptionB = q.OptionB,
                OptionC = q.OptionC,
                OptionD = q.OptionD,
                CorrectOption = q.CorrectOption,
                Explanation = q.Explanation
            }).ToList();

            await _context.SaveChangesAsync();

            return Ok(new { message = "Quiz updated successfully" });
        }

        // DELETE api/admin/mock/quiz/{id}
        [HttpDelete("quiz/{id}")]
        public async Task<ActionResult> DeleteQuiz(int id)
        {
            var quiz = await _context.Quizzes
                .Include(q => q.Questions)
                .FirstOrDefaultAsync(q => q.Id == id);

            if (quiz == null) return NotFound("Quiz not found");

            // Check if quiz has sessions
            var hasSessions = await _context.MockSessions.AnyAsync(s => s.QuizId == id);
            if (hasSessions)
                return BadRequest("Cannot delete quiz with existing sessions. Consider creating a new version instead.");

            _context.QuizQuestions.RemoveRange(quiz.Questions);
            _context.Quizzes.Remove(quiz);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Quiz deleted successfully" });
        }

        // ===== Session Management =====

        // GET api/admin/mock/sessions
        [HttpGet("sessions")]
        public async Task<ActionResult<List<MockSessionListDto>>> GetSessions([FromQuery] string? status = null)
        {
            var query = _context.MockSessions
                .Include(s => s.Applicant)
                .Include(s => s.Quiz)
                .AsQueryable();

            if (!string.IsNullOrEmpty(status))
                query = query.Where(s => s.Status == status);

            var sessions = await query
                .OrderByDescending(s => s.CreatedAt)
                .Select(s => new MockSessionListDto
                {
                    Id = s.Id,
                    ApplicantName = s.Applicant.FullName,
                    ApplicantEmail = s.Applicant.Email,
                    Topic = s.Topic,
                    QuizTitle = s.Quiz.Title,
                    QuizScore = s.QuizScore,
                    TotalQuestions = s.TotalQuestions,
                    InterviewScore = s.InterviewScore,
                    FinalScore = s.FinalScore,
                    Status = s.Status,
                    TabSwitchCount = s.TabSwitchCount,
                    CreatedAt = s.CreatedAt,
                    SubmittedAt = s.SubmittedAt,
                    ReviewedAt = s.ReviewedAt
                })
                .ToListAsync();

            return Ok(sessions);
        }

        // GET api/admin/mock/session/{id}
        [HttpGet("session/{id}")]
        public async Task<ActionResult<MockSessionDetailDto>> GetSessionDetail(int id)
        {
            var session = await _context.MockSessions
                .Where(s => s.Id == id)
                .Include(s => s.Applicant)
                .Include(s => s.Quiz)
                .Include(s => s.Answers).ThenInclude(a => a.QuizQuestion)
                .Include(s => s.Video)
                .FirstOrDefaultAsync();

            if (session == null) return NotFound("Session not found");

            return Ok(new MockSessionDetailDto
            {
                Id = session.Id,
                ApplicantName = session.Applicant.FullName,
                ApplicantEmail = session.Applicant.Email,
                Topic = session.Topic,
                QuizTitle = session.Quiz.Title,
                QuizScore = session.QuizScore,
                TotalQuestions = session.TotalQuestions,
                InterviewScore = session.InterviewScore,
                FinalScore = session.FinalScore,
                Suggestion = session.Suggestion,
                Status = session.Status,
                TabSwitchCount = session.TabSwitchCount,
                CreatedAt = session.CreatedAt,
                SubmittedAt = session.SubmittedAt,
                ReviewedAt = session.ReviewedAt,
                Answers = session.Answers.Select(a => new MockAnswerDetailDto
                {
                    QuestionId = a.QuizQuestionId,
                    QuestionText = a.QuizQuestion.QuestionText,
                    OptionA = a.QuizQuestion.OptionA,
                    OptionB = a.QuizQuestion.OptionB,
                    OptionC = a.QuizQuestion.OptionC,
                    OptionD = a.QuizQuestion.OptionD,
                    CorrectOption = a.QuizQuestion.CorrectOption,
                    SelectedOption = a.SelectedOption,
                    IsCorrect = a.IsCorrect,
                    Explanation = a.QuizQuestion.Explanation
                }).ToList(),
                Video = session.Video != null ? new MockVideoDto
                {
                    Id = session.Video.Id,
                    VideoUrl = session.Video.VideoUrl,
                    DurationSeconds = session.Video.DurationSeconds,
                    Feedback = session.Video.Feedback,
                    UploadedAt = session.Video.UploadedAt
                } : null
            });
        }

        // POST api/admin/mock/session/{id}/review — admin reviews session
        [HttpPost("session/{id}/review")]
        public async Task<ActionResult> ReviewSession(int id, [FromBody] ReviewSessionDto dto)
        {
            var session = await _context.MockSessions
                .Include(s => s.Applicant)
                .Include(s => s.Quiz)
                .Include(s => s.Video)
                .FirstOrDefaultAsync(s => s.Id == id);

            if (session == null) return NotFound("Session not found");

            session.InterviewScore = dto.InterviewScore;

            // Calculate final score: 60% quiz, 40% interview
            int quizPart = session.QuizScore ?? 0;
            session.FinalScore = (int)Math.Round(quizPart * 0.6 + dto.InterviewScore * 0.4);

            // Generate suggestion based on scores
            session.Suggestion = GenerateSuggestion(session.FinalScore ?? 0, quizPart, dto.InterviewScore, session.TabSwitchCount, session.Topic);

            // Save video feedback if provided
            if (session.Video != null && !string.IsNullOrEmpty(dto.Feedback))
            {
                session.Video.Feedback = dto.Feedback;
            }

            session.Status = "Reviewed";
            session.ReviewedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            // Send email to applicant with results
            try
            {
                await _emailService.SendMockInterviewResultEmail(
                    session.Applicant.Email,
                    session.Applicant.FullName,
                    session.Topic,
                    session.Quiz.Title,
                    session.QuizScore ?? 0,
                    dto.InterviewScore,
                    session.FinalScore ?? 0,
                    session.Suggestion
                );
            }
            catch (Exception ex)
            {
                // Log but don't fail the review
                Console.WriteLine($"Email send failed: {ex.Message}");
            }

            return Ok(new
            {
                message = "Session reviewed successfully",
                finalScore = session.FinalScore,
                suggestion = session.Suggestion
            });
        }

        // ===== Suggestion Engine =====
        private string GenerateSuggestion(int finalScore, int quizScore, int interviewScore, int tabSwitches, string topic)
        {
            var suggestions = new List<string>();

            // Overall performance
            if (finalScore >= 80)
                suggestions.Add("Excellent performance! You demonstrate strong skills in " + topic + ".");
            else if (finalScore >= 60)
                suggestions.Add("Good performance overall. With some focused practice, you can reach the next level.");
            else if (finalScore >= 40)
                suggestions.Add("You show foundational understanding but need more practice in " + topic + ".");
            else
                suggestions.Add("This topic needs significant improvement. Consider revisiting the fundamentals of " + topic + ".");

            // Quiz-specific feedback
            if (quizScore < 50)
                suggestions.Add("Your MCQ score indicates gaps in theoretical knowledge. Review core concepts and practice more questions.");
            else if (quizScore < 70)
                suggestions.Add("Your conceptual understanding is decent. Focus on edge cases and deeper understanding.");
            else
                suggestions.Add("Strong conceptual knowledge demonstrated in the quiz section.");

            // Interview-specific feedback
            if (interviewScore < 50)
                suggestions.Add("Your interview performance needs work. Practice articulating your thoughts clearly and structuring answers.");
            else if (interviewScore < 70)
                suggestions.Add("Your interview skills are developing. Work on providing more concrete examples and structured responses.");
            else
                suggestions.Add("Good communication and interview skills demonstrated.");

            // Tab switch warning
            if (tabSwitches > 5)
                suggestions.Add("⚠️ High number of tab switches detected (" + tabSwitches + "). This may indicate reliance on external resources. Practice solving problems independently.");
            else if (tabSwitches > 2)
                suggestions.Add("Some tab switches were detected (" + tabSwitches + "). Try to minimize this in actual interviews.");

            // Topic-specific recommendations
            switch (topic.ToLower())
            {
                case "arrays":
                    if (finalScore < 60) suggestions.Add("Recommended: Practice array manipulation problems on LeetCode. Focus on two-pointer and sliding window techniques.");
                    break;
                case "graphs":
                    if (finalScore < 60) suggestions.Add("Recommended: Start with BFS/DFS fundamentals, then move to shortest path algorithms.");
                    break;
                case "dynamic programming":
                    if (finalScore < 60) suggestions.Add("Recommended: Begin with simple DP problems (Fibonacci, Coin Change) before tackling complex ones.");
                    break;
                case "oops":
                    if (finalScore < 60) suggestions.Add("Recommended: Review SOLID principles and practice implementing common design patterns.");
                    break;
                case "dbms":
                    if (finalScore < 60) suggestions.Add("Recommended: Practice SQL queries and study normalization, indexing, and transaction concepts.");
                    break;
                case "system design":
                    if (finalScore < 60) suggestions.Add("Recommended: Study system design fundamentals — load balancing, caching, database scaling.");
                    break;
                case "hr":
                    if (finalScore < 60) suggestions.Add("Recommended: Practice STAR method responses and prepare stories for common behavioral questions.");
                    break;
            }

            return string.Join("\n\n", suggestions);
        }
    }
}
