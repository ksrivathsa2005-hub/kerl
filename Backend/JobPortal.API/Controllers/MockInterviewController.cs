using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using JobPortal.API.Data;
using JobPortal.API.Models;
using JobPortal.API.DTOs;
using System.Security.Claims;

namespace JobPortal.API.Controllers
{
    [Route("api/mock")]
    [ApiController]
    [Authorize(Roles = "Applicant")]
    public class MockInterviewController : ControllerBase
    {
        private readonly JobPortalDbContext _context;
        private readonly IWebHostEnvironment _env;

        public MockInterviewController(JobPortalDbContext context, IWebHostEnvironment env)
        {
            _context = context;
            _env = env;
        }

        private int GetApplicantId()
        {
            var username = User.FindFirst(ClaimTypes.Name)?.Value;
            var applicant = _context.Applicants.FirstOrDefault(a => a.Username == username);
            return applicant?.Id ?? 0;
        }

        // GET api/mock/quizzes — list all quizzes (topics)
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

        // GET api/mock/quiz/{id} — get quiz questions (NO correct answers)
        [HttpGet("quiz/{id}")]
        public async Task<ActionResult<QuizDetailDto>> GetQuiz(int id)
        {
            var quiz = await _context.Quizzes
                .Include(q => q.Questions)
                .FirstOrDefaultAsync(q => q.Id == id);

            if (quiz == null) return NotFound("Quiz not found");

            return Ok(new QuizDetailDto
            {
                Id = quiz.Id,
                Title = quiz.Title,
                Topic = quiz.Topic,
                TimePerQuestionSeconds = quiz.TimePerQuestionSeconds,
                Questions = quiz.Questions.Select(q => new QuizQuestionDto
                {
                    Id = q.Id,
                    QuestionText = q.QuestionText,
                    OptionA = q.OptionA,
                    OptionB = q.OptionB,
                    OptionC = q.OptionC,
                    OptionD = q.OptionD
                }).ToList()
            });
        }

        // POST api/mock/start — start a new mock session
        [HttpPost("start")]
        public async Task<ActionResult> StartSession([FromBody] StartSessionDto dto)
        {
            var applicantId = GetApplicantId();
            if (applicantId == 0) return Unauthorized();

            var quiz = await _context.Quizzes.FindAsync(dto.QuizId);
            if (quiz == null) return NotFound("Quiz not found");

            var session = new MockSession
            {
                ApplicantId = applicantId,
                QuizId = dto.QuizId,
                Topic = quiz.Topic,
                Status = "InProgress"
            };

            _context.MockSessions.Add(session);
            await _context.SaveChangesAsync();

            return Ok(new { sessionId = session.Id });
        }

        // POST api/mock/submit-answers — submit quiz answers and auto-score
        [HttpPost("submit-answers")]
        public async Task<ActionResult<SubmitResultDto>> SubmitAnswers([FromBody] SubmitAnswersDto dto)
        {
            var applicantId = GetApplicantId();
            if (applicantId == 0) return Unauthorized();

            var session = await _context.MockSessions
                .FirstOrDefaultAsync(s => s.Id == dto.SessionId && s.ApplicantId == applicantId);

            if (session == null) return NotFound("Session not found");

            var questionIds = dto.Answers.Select(a => a.QuestionId).ToList();
            var questions = await _context.QuizQuestions
                .Where(q => questionIds.Contains(q.Id) && q.QuizId == session.QuizId)
                .ToDictionaryAsync(q => q.Id);

            int correct = 0;
            var mockAnswers = new List<MockAnswer>();

            foreach (var answer in dto.Answers)
            {
                if (!questions.TryGetValue(answer.QuestionId, out var question)) continue;

                bool isCorrect = question.CorrectOption.Equals(answer.SelectedOption, StringComparison.OrdinalIgnoreCase);
                if (isCorrect) correct++;

                mockAnswers.Add(new MockAnswer
                {
                    MockSessionId = session.Id,
                    QuizQuestionId = answer.QuestionId,
                    SelectedOption = answer.SelectedOption,
                    IsCorrect = isCorrect
                });
            }

            _context.MockAnswers.AddRange(mockAnswers);

            int total = questions.Count;
            int scorePercent = total > 0 ? (int)Math.Round((double)correct / total * 100) : 0;

            session.QuizScore = scorePercent;
            session.TotalQuestions = total;
            session.Status = "QuizCompleted";

            await _context.SaveChangesAsync();

            return Ok(new SubmitResultDto
            {
                SessionId = session.Id,
                CorrectCount = correct,
                TotalQuestions = total,
                ScorePercent = scorePercent
            });
        }

        // POST api/mock/report-violation — report tab switches
        [HttpPost("report-violation")]
        public async Task<ActionResult> ReportViolation([FromBody] ReportViolationDto dto)
        {
            var applicantId = GetApplicantId();
            if (applicantId == 0) return Unauthorized();

            var session = await _context.MockSessions
                .FirstOrDefaultAsync(s => s.Id == dto.SessionId && s.ApplicantId == applicantId);

            if (session == null) return NotFound("Session not found");

            session.TabSwitchCount = dto.TabSwitchCount;
            await _context.SaveChangesAsync();

            return Ok();
        }

        // POST api/mock/upload-video/{sessionId} — upload interview video
        [HttpPost("upload-video/{sessionId}")]
        [Consumes("multipart/form-data")]
        public async Task<ActionResult> UploadVideo(int sessionId, IFormFile video)
        {
            var applicantId = GetApplicantId();
            if (applicantId == 0) return Unauthorized();

            var session = await _context.MockSessions
                .Include(s => s.Video)
                .FirstOrDefaultAsync(s => s.Id == sessionId && s.ApplicantId == applicantId);

            if (session == null) return NotFound("Session not found");

            if (video == null || video.Length == 0)
                return BadRequest("No video file provided");

            // Save video to wwwroot/uploads/videos/
            var uploadsDir = Path.Combine(_env.WebRootPath ?? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot"), "uploads", "videos");
            Directory.CreateDirectory(uploadsDir);

            var fileName = $"mock_{sessionId}_{DateTime.UtcNow:yyyyMMddHHmmss}.webm";
            var filePath = Path.Combine(uploadsDir, fileName);

            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await video.CopyToAsync(stream);
            }

            var videoUrl = $"/uploads/videos/{fileName}";

            if (session.Video != null)
            {
                session.Video.VideoUrl = videoUrl;
                session.Video.UploadedAt = DateTime.UtcNow;
            }
            else
            {
                var mockVideo = new MockVideo
                {
                    MockSessionId = sessionId,
                    VideoUrl = videoUrl,
                    DurationSeconds = 90,
                    UploadedAt = DateTime.UtcNow
                };
                _context.MockVideos.Add(mockVideo);
            }

            session.Status = "Completed";
            session.SubmittedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return Ok(new { videoUrl });
        }

        // GET api/mock/my-sessions — get all sessions for current applicant
        [HttpGet("my-sessions")]
        public async Task<ActionResult<List<MyMockSessionDto>>> GetMySessions()
        {
            var applicantId = GetApplicantId();
            if (applicantId == 0) return Unauthorized();

            var sessions = await _context.MockSessions
                .Where(s => s.ApplicantId == applicantId)
                .Include(s => s.Quiz)
                .Include(s => s.Video)
                .OrderByDescending(s => s.CreatedAt)
                .Select(s => new MyMockSessionDto
                {
                    Id = s.Id,
                    Topic = s.Topic,
                    QuizTitle = s.Quiz.Title,
                    QuizScore = s.QuizScore,
                    TotalQuestions = s.TotalQuestions,
                    InterviewScore = s.InterviewScore,
                    FinalScore = s.FinalScore,
                    Suggestion = s.Suggestion,
                    Status = s.Status,
                    TabSwitchCount = s.TabSwitchCount,
                    HasVideo = s.Video != null,
                    VideoFeedback = s.Video != null ? s.Video.Feedback : null,
                    CreatedAt = s.CreatedAt,
                    SubmittedAt = s.SubmittedAt,
                    ReviewedAt = s.ReviewedAt
                })
                .ToListAsync();

            return Ok(sessions);
        }

        // GET api/mock/session/{id} — get detailed session result for applicant
        [HttpGet("session/{id}")]
        public async Task<ActionResult<MockSessionDetailDto>> GetSessionDetail(int id)
        {
            var applicantId = GetApplicantId();
            if (applicantId == 0) return Unauthorized();

            var session = await _context.MockSessions
                .Where(s => s.Id == id && s.ApplicantId == applicantId)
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
    }
}
