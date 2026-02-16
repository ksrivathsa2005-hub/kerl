using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;

namespace JobPortal.API.Services
{
    public interface IEmailService
    {
        Task SendEmailAsync(string toEmail, string toName, string subject, string htmlBody);
        Task SendApplicationStatusEmail(string toEmail, string applicantName, string jobTitle, string companyName, string newStatus, string? reason = null);
        Task SendInterviewScheduledEmail(string toEmail, string applicantName, string jobTitle, string companyName, DateTime interviewDate, string contactEmail, string? interviewMode = null, string? meetingLink = null, string? notes = null);
        Task SendRecruiterStatusEmail(string toEmail, string companyName, bool isApproved);
        Task SendWelcomeEmail(string toEmail, string name, string role);
        Task SendJobApprovalEmail(string toEmail, string companyName, string jobTitle, bool isApproved, string? reason = null);
        Task SendMockInterviewResultEmail(string toEmail, string applicantName, string topic, string quizTitle, int quizScore, int interviewScore, int finalScore, string suggestion);
        Task SendJobNotificationEmail(string toEmail, string applicantName, string jobTitle, string companyName, string location, string skills);
    }

    public class EmailService : IEmailService
    {
        private readonly IConfiguration _configuration;
        private readonly ILogger<EmailService> _logger;

        public EmailService(IConfiguration configuration, ILogger<EmailService> logger)
        {
            _configuration = configuration;
            _logger = logger;
        }

        public async Task SendEmailAsync(string toEmail, string toName, string subject, string htmlBody)
        {
            try
            {
                var smtpSettings = _configuration.GetSection("Smtp");
                var senderEmail = smtpSettings["SenderEmail"];
                var senderName = smtpSettings["SenderName"] ?? "NexGen Job Portal";
                var host = smtpSettings["Host"];
                var port = int.Parse(smtpSettings["Port"] ?? "587");
                var password = smtpSettings["Password"];

                var message = new MimeMessage();
                message.From.Add(new MailboxAddress(senderName, senderEmail));
                message.To.Add(new MailboxAddress(toName, toEmail));
                message.Subject = subject;

                var bodyBuilder = new BodyBuilder { HtmlBody = htmlBody };
                message.Body = bodyBuilder.ToMessageBody();

                using var client = new SmtpClient();
                await client.ConnectAsync(host, port, SecureSocketOptions.StartTls);
                await client.AuthenticateAsync(senderEmail, password);
                await client.SendAsync(message);
                await client.DisconnectAsync(true);

                _logger.LogInformation("Email sent to {Email} - Subject: {Subject}", toEmail, subject);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to send email to {Email}", toEmail);
                // Don't throw - email failure shouldn't break the main flow
            }
        }

        public async Task SendApplicationStatusEmail(string toEmail, string applicantName, string jobTitle, string companyName, string newStatus, string? reason = null)
        {
            var (subject, statusMessage, statusColor) = newStatus switch
            {
                "Shortlisted" => (
                    $"Great News! You've been shortlisted for {jobTitle}",
                    "Congratulations! Your application has been shortlisted. The recruitment team was impressed with your profile and would like to move forward with your candidacy.",
                    "#10b981"
                ),
                "Interview Scheduled" => (
                    $"Interview Scheduled for {jobTitle} at {companyName}",
                    "Your interview has been scheduled! Please check the details below and prepare accordingly.",
                    "#6366f1"
                ),
                "Hired" => (
                    $"Congratulations! You've been hired for {jobTitle}",
                    "We are thrilled to inform you that you have been selected for the position! The recruitment team will reach out to you shortly with the next steps.",
                    "#10b981"
                ),
                "Rejected" => (
                    $"Application Update for {jobTitle} at {companyName}",
                    reason ?? "After careful consideration, we regret to inform you that we have decided to move forward with other candidates. We appreciate your interest and encourage you to apply for future openings.",
                    "#ef4444"
                ),
                _ => (
                    $"Application Update for {jobTitle}",
                    $"Your application status has been updated to: {newStatus}",
                    "#6366f1"
                )
            };

            var html = GetStatusEmailTemplate(applicantName, jobTitle, companyName, newStatus, statusMessage, statusColor);
            await SendEmailAsync(toEmail, applicantName, subject, html);
        }

        public async Task SendInterviewScheduledEmail(string toEmail, string applicantName, string jobTitle, string companyName, DateTime interviewDate, string contactEmail, string? interviewMode = null, string? meetingLink = null, string? notes = null)
        {
            var subject = $"Interview Scheduled - {jobTitle} at {companyName}";
            var html = GetInterviewEmailTemplate(applicantName, jobTitle, companyName, interviewDate, contactEmail, interviewMode, meetingLink, notes);
            await SendEmailAsync(toEmail, applicantName, subject, html);
        }

        public async Task SendRecruiterStatusEmail(string toEmail, string companyName, bool isApproved)
        {
            var subject = isApproved
                ? $"Account Activated - Welcome to NexGen, {companyName}!"
                : $"Account Suspended - {companyName}";

            var message = isApproved
                ? "Your recruiter account has been verified and activated. You can now log in and start posting jobs on the NexGen platform."
                : "Your recruiter account has been suspended. If you believe this is an error, please contact our support team.";

            var html = GetGenericEmailTemplate(companyName, subject, message, isApproved ? "#10b981" : "#ef4444");
            await SendEmailAsync(toEmail, companyName, subject, html);
        }

        public async Task SendWelcomeEmail(string toEmail, string name, string role)
        {
            var subject = $"Welcome to NexGen Job Portal!";
            var message = role == "Recruiter"
                ? "Thank you for registering on NexGen! Your account is pending admin approval. You will receive an email once your account is activated."
                : "Welcome to NexGen! Your account has been created successfully. Start exploring job opportunities and build your career with us.";

            var html = GetGenericEmailTemplate(name, subject, message, "#6366f1");
            await SendEmailAsync(toEmail, name, subject, html);
        }

        public async Task SendJobApprovalEmail(string toEmail, string companyName, string jobTitle, bool isApproved, string? reason = null)
        {
            var subject = isApproved
                ? $"Job Posting Approved - {jobTitle}"
                : $"Job Posting Rejected - {jobTitle}";

            var message = isApproved
                ? $"Your job posting \"{jobTitle}\" has been approved and is now live on the platform. Applicants can now view and apply for this position."
                : $"Your job posting \"{jobTitle}\" has been rejected. {reason ?? "Please review the posting guidelines and try again."}";

            var html = GetGenericEmailTemplate(companyName, subject, message, isApproved ? "#10b981" : "#ef4444");
            await SendEmailAsync(toEmail, companyName, subject, html);
        }

        private string GetStatusEmailTemplate(string name, string jobTitle, string companyName, string status, string message, string color)
        {
            var timestamp = DateTime.Now.ToString("MMMM dd, yyyy 'at' hh:mm tt");
            return $@"
<!DOCTYPE html>
<html>
<head><meta charset='utf-8'></head>
<body style='font-family: -apple-system, BlinkMacSystemFont, ""Segoe UI"", Roboto, sans-serif; background-color: #f9fafb; color: #1f2937; margin: 0; padding: 40px 20px;'>
  <div style='max-width: 600px; margin: 0 auto;'>
    <!-- Header -->
    <div style='background-color: #ffffff; border-bottom: 3px solid #1f2937; padding: 24px; text-align: center;'>
      <h1 style='margin: 0; font-size: 28px; color: #1f2937; font-weight: 600;'>NexGen</h1>
      <p style='margin: 4px 0 0; font-size: 13px; color: #6b7280;'>Job Portal</p>
    </div>

    <!-- Main Content -->
    <div style='background-color: #ffffff; padding: 32px; border: 1px solid #e5e7eb; border-top: none;'>
      <p style='font-size: 16px; margin: 0 0 16px; color: #1f2937;'>Hello <strong>{name}</strong>,</p>
      <p style='font-size: 14px; color: #374151; line-height: 1.6; margin: 0 0 24px;'>{message}</p>

      <!-- Application Details -->
      <div style='background-color: #f3f4f6; border-left: 4px solid {color}; padding: 20px; margin: 24px 0; border-radius: 4px;'>
        <h3 style='margin: 0 0 16px; font-size: 14px; color: #1f2937; font-weight: 600;'>Application Details</h3>
        <table style='width: 100%; font-size: 13px;'>
          <tr style='border-bottom: 1px solid #d1d5db;'>
            <td style='color: #6b7280; padding: 8px 0; font-weight: 500;'>Position</td>
            <td style='color: #1f2937; padding: 8px 0; text-align: right;'>{jobTitle}</td>
          </tr>
          <tr style='border-bottom: 1px solid #d1d5db;'>
            <td style='color: #6b7280; padding: 8px 0; font-weight: 500;'>Company</td>
            <td style='color: #1f2937; padding: 8px 0; text-align: right;'>{companyName}</td>
          </tr>
          <tr>
            <td style='color: #6b7280; padding: 8px 0; font-weight: 500;'>Status</td>
            <td style='padding: 8px 0; text-align: right;'>
              <span style='background-color: {color}15; color: {color}; padding: 4px 12px; border-radius: 4px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;'>{status}</span>
            </td>
          </tr>
        </table>
      </div>

      <p style='font-size: 13px; color: #6b7280; margin: 24px 0 0;'>Updated on: {timestamp}</p>
      <p style='font-size: 13px; color: #6b7280; margin: 8px 0 0;'>For more details, log in to your <a href='https://nexgenjobportal.com' style='color: #1f2937; text-decoration: none; border-bottom: 1px solid #1f2937;'>account dashboard</a>.</p>
    </div>

    <!-- Footer -->
    <div style='background-color: #f9fafb; border-top: 1px solid #e5e7eb; padding: 24px; color: #6b7280; font-size: 11px; line-height: 1.5;'>
      <p style='margin: 0 0 12px;'>
        <strong style='color: #1f2937;'>NexGen Job Portal</strong><br>
        IIIT Kottayam Campus<br>
        Kottayam, Kerala, India
      </p>
      <div style='border-top: 1px solid #e5e7eb; padding-top: 12px; margin-bottom: 12px;'>
        <p style='margin: 0 0 8px;'>
          <a href='https://nexgenjobportal.com/privacy' style='color: #6b7280; text-decoration: none;'>Privacy Policy</a> • 
          <a href='https://nexgenjobportal.com/terms' style='color: #6b7280; text-decoration: none;'>Terms of Service</a>
        </p>
        <p style='margin: 0;'>
          © 2026 NexGen Job Portal. All rights reserved.
        </p>
      </div>
      <p style='margin: 0; color: #9ca3af;'>
        This is an automated message. Please do not reply to this email. For support, visit our <a href='https://nexgenjobportal.com/contact' style='color: #6b7280; text-decoration: none;'>contact page</a>.
      </p>
    </div>
  </div>
</body>
</html>";
        }

        private string GetInterviewEmailTemplate(string name, string jobTitle, string companyName, DateTime interviewDate, string contactEmail, string? mode, string? meetingLink, string? notes)
        {
            var formattedDate = interviewDate.ToString("dddd, MMMM dd, yyyy");
            var formattedTime = interviewDate.ToString("hh:mm tt");
            var modeRow = !string.IsNullOrEmpty(mode)
                ? $"<tr style='border-bottom: 1px solid #d1d5db;'><td style='color: #6b7280; padding: 8px 0; font-weight: 500;'>Interview Mode</td><td style='color: #1f2937; padding: 8px 0; text-align: right;'>{mode}</td></tr>"
                : "";
            var linkButton = !string.IsNullOrEmpty(meetingLink)
                ? $"<div style='text-align: center; margin: 24px 0;'><a href='{meetingLink}' style='background-color: #1f2937; color: white; padding: 12px 32px; text-decoration: none; border-radius: 4px; font-weight: 600; font-size: 14px; display: inline-block;'>Join Interview</a></div>"
                : "";
            var notesSection = !string.IsNullOrEmpty(notes)
                ? $"<div style='background-color: #fffacd; border-left: 4px solid #f59e0b; padding: 16px; margin: 24px 0; border-radius: 4px;'><h3 style='margin: 0 0 8px; font-size: 14px; color: #78350f; font-weight: 600;'>Additional Notes</h3><p style='margin: 0; font-size: 13px; color: #474d0f; line-height: 1.6;'>{notes}</p></div>"
                : "";

            return $@"
<!DOCTYPE html>
<html>
<head><meta charset='utf-8'></head>
<body style='font-family: -apple-system, BlinkMacSystemFont, ""Segoe UI"", Roboto, sans-serif; background-color: #f9fafb; color: #1f2937; margin: 0; padding: 40px 20px;'>
  <div style='max-width: 600px; margin: 0 auto;'>
    <!-- Header -->
    <div style='background-color: #ffffff; border-bottom: 3px solid #1f2937; padding: 24px; text-align: center;'>
      <h1 style='margin: 0; font-size: 28px; color: #1f2937; font-weight: 600;'>NexGen</h1>
      <p style='margin: 4px 0 0; font-size: 13px; color: #6b7280;'>Job Portal</p>
    </div>

    <!-- Main Content -->
    <div style='background-color: #ffffff; padding: 32px; border: 1px solid #e5e7eb; border-top: none;'>
      <h2 style='margin: 0 0 16px; font-size: 20px; color: #1f2937;'>Interview Scheduled</h2>
      <p style='font-size: 16px; margin: 0 0 8px; color: #1f2937;'>Hello <strong>{name}</strong>,</p>
      <p style='font-size: 14px; color: #374151; line-height: 1.6; margin: 0 0 24px;'>Your interview for <strong>{jobTitle}</strong> at <strong>{companyName}</strong> has been successfully scheduled. Please find all the details below.</p>

      <!-- Interview Details -->
      <div style='background-color: #f3f4f6; border-left: 4px solid #059669; padding: 20px; margin: 24px 0; border-radius: 4px;'>
        <h3 style='margin: 0 0 16px; font-size: 14px; color: #1f2937; font-weight: 600;'>Interview Details</h3>
        <table style='width: 100%; font-size: 13px;'>
          <tr style='border-bottom: 1px solid #d1d5db;'>
            <td style='color: #6b7280; padding: 8px 0; font-weight: 500;'>Position</td>
            <td style='color: #1f2937; padding: 8px 0; text-align: right;'>{jobTitle}</td>
          </tr>
          <tr style='border-bottom: 1px solid #d1d5db;'>
            <td style='color: #6b7280; padding: 8px 0; font-weight: 500;'>Company</td>
            <td style='color: #1f2937; padding: 8px 0; text-align: right;'>{companyName}</td>
          </tr>
          <tr style='border-bottom: 1px solid #d1d5db;'>
            <td style='color: #6b7280; padding: 8px 0; font-weight: 500;'>Date</td>
            <td style='color: #1f2937; padding: 8px 0; text-align: right;'>{formattedDate}</td>
          </tr>
          <tr style='border-bottom: 1px solid #d1d5db;'>
            <td style='color: #6b7280; padding: 8px 0; font-weight: 500;'>Time</td>
            <td style='color: #1f2937; padding: 8px 0; text-align: right;'>{formattedTime}</td>
          </tr>
          <tr style='border-bottom: 1px solid #d1d5db;'>
            <td style='color: #6b7280; padding: 8px 0; font-weight: 500;'>Contact</td>
            <td style='padding: 8px 0; text-align: right;'><a href='mailto:{contactEmail}' style='color: #1f2937; text-decoration: underline;'>{contactEmail}</a></td>
          </tr>
          {modeRow}
        </table>
      </div>

      {linkButton}
      {notesSection}

      <!-- Preparation Tips -->
      <div style='background-color: #f0f9ff; border-left: 4px solid #0284c7; padding: 16px; margin: 24px 0; border-radius: 4px;'>
        <h3 style='margin: 0 0 8px; font-size: 14px; color: #0c4a6e; font-weight: 600;'>Preparation Suggestions</h3>
        <ul style='margin: 0; padding-left: 20px; color: #0c4a6e; font-size: 13px;'>
          <li style='margin: 4px 0;'>Arrive 5 minutes early</li>
          <li style='margin: 4px 0;'>Test your internet connection</li>
          <li style='margin: 4px 0;'>Ensure proper lighting and background</li>
          <li style='margin: 4px 0;'>Have relevant documents ready</li>
        </ul>
      </div>

      <p style='font-size: 13px; color: #6b7280; margin: 24px 0 0;'>If you need to reschedule, contact the recruiter as soon as possible at <a href='mailto:{contactEmail}' style='color: #1f2937; text-decoration: underline;'>{contactEmail}</a>.</p>
    </div>

    <!-- Footer -->
    <div style='background-color: #f9fafb; border-top: 1px solid #e5e7eb; padding: 24px; color: #6b7280; font-size: 11px; line-height: 1.5;'>
      <p style='margin: 0 0 12px;'>
        <strong style='color: #1f2937;'>NexGen Job Portal</strong><br>
        IIIT Kottayam Campus<br>
        Kottayam, Kerala, India
      </p>
      <div style='border-top: 1px solid #e5e7eb; padding-top: 12px; margin-bottom: 12px;'>
        <p style='margin: 0 0 8px;'>
          <a href='https://nexgenjobportal.com/privacy' style='color: #6b7280; text-decoration: none;'>Privacy Policy</a> • 
          <a href='https://nexgenjobportal.com/terms' style='color: #6b7280; text-decoration: none;'>Terms of Service</a>
        </p>
        <p style='margin: 0;'>
          © 2026 NexGen Job Portal. All rights reserved.
        </p>
      </div>
      <p style='margin: 0; color: #9ca3af;'>
        This is an automated message. Please do not reply to this email. For support, visit our <a href='https://nexgenjobportal.com/contact' style='color: #6b7280; text-decoration: none;'>contact page</a>.
      </p>
    </div>
  </div>
</body>
</html>";
        }

        private string GetGenericEmailTemplate(string name, string title, string message, string accentColor)
        {
            return $@"
<!DOCTYPE html>
<html>
<head><meta charset='utf-8'></head>
<body style='font-family: -apple-system, BlinkMacSystemFont, ""Segoe UI"", Roboto, sans-serif; background-color: #f9fafb; color: #1f2937; margin: 0; padding: 40px 20px;'>
  <div style='max-width: 600px; margin: 0 auto;'>
    <!-- Header -->
    <div style='background-color: {accentColor}; color: white; border-bottom: 3px solid #1f2937; padding: 24px; text-align: center;'>
      <h1 style='margin: 0; font-size: 28px; font-weight: 600;'>NexGen</h1>
      <p style='margin: 4px 0 0; font-size: 13px; opacity: 0.9;'>Job Portal</p>
    </div>

    <!-- Main Content -->
    <div style='background-color: #ffffff; padding: 32px; border: 1px solid #e5e7eb; border-top: none;'>
      <p style='font-size: 16px; margin: 0 0 8px; color: #1f2937;'>Hello <strong>{name}</strong>,</p>
      <p style='font-size: 14px; color: #374151; line-height: 1.6; margin: 0 0 24px;'>{message}</p>
      
      <div style='background-color: #f3f4f6; border-left: 4px solid {accentColor}; padding: 16px; margin: 24px 0; border-radius: 4px;'>
        <p style='margin: 0; font-size: 13px; color: #6b7280; line-height: 1.6;'>
          <strong style='color: #1f2937;'>What Happens Next?</strong><br>
          Log in to your account to view more details and take any required actions.
        </p>
      </div>
    </div>

    <!-- Footer -->
    <div style='background-color: #f9fafb; border-top: 1px solid #e5e7eb; padding: 24px; color: #6b7280; font-size: 11px; line-height: 1.5;'>
      <p style='margin: 0 0 12px;'>
        <strong style='color: #1f2937;'>NexGen Job Portal</strong><br>
        IIIT Kottayam Campus<br>
        Kottayam, Kerala, India
      </p>
      <div style='border-top: 1px solid #e5e7eb; padding-top: 12px; margin-bottom: 12px;'>
        <p style='margin: 0 0 8px;'>
          <a href='https://nexgenjobportal.com/privacy' style='color: #6b7280; text-decoration: none;'>Privacy Policy</a> • 
          <a href='https://nexgenjobportal.com/terms' style='color: #6b7280; text-decoration: none;'>Terms of Service</a>
        </p>
        <p style='margin: 0;'>
          © 2026 NexGen Job Portal. All rights reserved.
        </p>
      </div>
      <p style='margin: 0; color: #9ca3af;'>
        This is an automated message. Please do not reply to this email. For support, visit our <a href='https://nexgenjobportal.com/contact' style='color: #6b7280; text-decoration: none;'>contact page</a>.
      </p>
    </div>
  </div>
</body>
</html>";
        }

        public async Task SendMockInterviewResultEmail(string toEmail, string applicantName, string topic, string quizTitle, int quizScore, int interviewScore, int finalScore, string suggestion)
        {
            var timestamp = DateTime.Now.ToString("MMMM dd, yyyy 'at' hh:mm tt");
            var scoreColor = finalScore >= 70 ? "#059669" : finalScore >= 50 ? "#d97706" : "#dc2626";
            var suggestionHtml = suggestion.Replace("\n\n", "</p><p style='font-size: 13px; color: #374151; line-height: 1.6;'>");

            var body = $@"<!DOCTYPE html>
<html>
<head><meta charset='utf-8'></head>
<body style='font-family: -apple-system, BlinkMacSystemFont, ""Segoe UI"", Roboto, sans-serif; background-color: #f9fafb; color: #1f2937; margin: 0; padding: 40px 20px;'>
  <div style='max-width: 600px; margin: 0 auto;'>
    <!-- Header -->
    <div style='background-color: #ffffff; border-bottom: 3px solid #1f2937; padding: 24px; text-align: center;'>
      <h1 style='margin: 0; font-size: 28px; color: #1f2937; font-weight: 600;'>NexGen</h1>
      <p style='margin: 4px 0 0; font-size: 13px; color: #6b7280;'>Mock Interview Results</p>
    </div>

    <!-- Main Content -->
    <div style='background-color: #ffffff; padding: 32px; border: 1px solid #e5e7eb; border-top: none;'>
      <p style='font-size: 16px; margin: 0 0 8px; color: #1f2937;'>Hello <strong>{applicantName}</strong>,</p>
      <p style='font-size: 14px; color: #374151; line-height: 1.6; margin: 0 0 24px;'>Your mock interview for <strong>{topic}</strong> has been reviewed by our team. Here's your comprehensive performance report:</p>

      <!-- Interview Details -->
      <div style='background-color: #f3f4f6; border-left: 4px solid #1f2937; padding: 16px; margin: 24px 0; border-radius: 4px;'>
        <h3 style='margin: 0 0 12px; font-size: 13px; color: #1f2937; font-weight: 600;'>Assessment Details</h3>
        <table style='width: 100%; font-size: 13px;'>
          <tr style='border-bottom: 1px solid #d1d5db;'>
            <td style='color: #6b7280; padding: 6px 0; font-weight: 500;'>Topic</td>
            <td style='color: #1f2937; padding: 6px 0; text-align: right;'>{topic}</td>
          </tr>
          <tr style='border-bottom: 1px solid #d1d5db;'>
            <td style='color: #6b7280; padding: 6px 0; font-weight: 500;'>Quiz Title</td>
            <td style='color: #1f2937; padding: 6px 0; text-align: right;'>{quizTitle}</td>
          </tr>
          <tr>
            <td style='color: #6b7280; padding: 6px 0; font-weight: 500;'>Review Date</td>
            <td style='color: #1f2937; padding: 6px 0; text-align: right;'>{timestamp}</td>
          </tr>
        </table>
      </div>

      <!-- Scores Section -->
      <div style='display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; margin: 24px 0;'>
        <div style='background-color: #f0f9ff; border-left: 4px solid #0284c7; padding: 16px; border-radius: 4px; text-align: center;'>
          <div style='font-size: 28px; font-weight: bold; color: #0284c7; margin-bottom: 4px;'>{quizScore}%</div>
          <div style='font-size: 12px; color: #0c4a6e; font-weight: 500;'>Quiz Score</div>
        </div>
        <div style='background-color: #fef3c7; border-left: 4px solid #d97706; padding: 16px; border-radius: 4px; text-align: center;'>
          <div style='font-size: 28px; font-weight: bold; color: #d97706; margin-bottom: 4px;'>{interviewScore}%</div>
          <div style='font-size: 12px; color: #78350f; font-weight: 500;'>Interview Score</div>
        </div>
        <div style='background-color: #f0fdf4; border-left: 4px solid {scoreColor}; padding: 16px; border-radius: 4px; text-align: center;'>
          <div style='font-size: 28px; font-weight: bold; color: {scoreColor}; margin-bottom: 4px;'>{finalScore}%</div>
          <div style='font-size: 12px; color: #166534; font-weight: 500;'>Final Score</div>
        </div>
      </div>

      <!-- Performance Rating -->
      <div style='background-color: #f3f4f6; padding: 16px; margin: 24px 0; border-radius: 4px; text-align: center;'>
        <p style='margin: 0; font-size: 13px; color: #6b7280;'>
          <strong style='color: #1f2937;'>Performance Level:</strong>
          <span style='display: inline-block; background-color: {scoreColor}; color: white; padding: 4px 12px; border-radius: 4px; margin-left: 8px; font-size: 12px; font-weight: 600; text-transform: uppercase;'>
            {(finalScore >= 70 ? "Excellent" : finalScore >= 50 ? "Good" : "Needs Improvement")}
          </span>
        </p>
      </div>

      <!-- Feedback Section -->
      <div style='background-color: #f9fafb; border-left: 4px solid #6b7280; padding: 16px; margin: 24px 0; border-radius: 4px;'>
        <h3 style='margin: 0 0 12px; font-size: 14px; color: #1f2937; font-weight: 600;'>Detailed Feedback & Suggestions</h3>
        <p style='margin: 0; font-size: 13px; color: #374151; line-height: 1.6;'>{suggestionHtml}</p>
      </div>

      <!-- Next Steps -->
      <div style='background-color: #f0f9ff; border-left: 4px solid #0284c7; padding: 16px; margin: 24px 0; border-radius: 4px;'>
        <h3 style='margin: 0 0 12px; font-size: 14px; color: #0c4a6e; font-weight: 600;'>Recommended Next Steps</h3>
        <ul style='margin: 0; padding-left: 20px; color: #0c4a6e; font-size: 13px;'>
          <li style='margin: 4px 0;'>Review the detailed feedback above</li>
          <li style='margin: 4px 0;'>Practice areas marked for improvement</li>
          <li style='margin: 4px 0;'>Schedule another mock interview in 1-2 weeks</li>
          <li style='margin: 4px 0;'>Review answer breakdowns in your dashboard</li>
        </ul>
      </div>

      <p style='font-size: 13px; color: #6b7280; margin: 24px 0 0;'>
        <strong style='color: #1f2937;'>Want to take another mock interview?</strong> Visit your dashboard to explore more topics and practice areas.
      </p>
    </div>

    <!-- Footer -->
    <div style='background-color: #f9fafb; border-top: 1px solid #e5e7eb; padding: 24px; color: #6b7280; font-size: 11px; line-height: 1.5;'>
      <p style='margin: 0 0 12px;'>
        <strong style='color: #1f2937;'>NexGen Job Portal</strong><br>
        IIIT Kottayam Campus<br>
        Kottayam, Kerala, India
      </p>
      <div style='border-top: 1px solid #e5e7eb; padding-top: 12px; margin-bottom: 12px;'>
        <p style='margin: 0 0 8px;'>
          <a href='https://nexgenjobportal.com/privacy' style='color: #6b7280; text-decoration: none;'>Privacy Policy</a> • 
          <a href='https://nexgenjobportal.com/terms' style='color: #6b7280; text-decoration: none;'>Terms of Service</a>
        </p>
        <p style='margin: 0;'>
          © 2026 NexGen Job Portal. All rights reserved.
        </p>
      </div>
      <p style='margin: 0; color: #9ca3af;'>
        This is an automated message. Please do not reply to this email. For support, visit our <a href='https://nexgenjobportal.com/contact' style='color: #6b7280; text-decoration: none;'>contact page</a>.
      </p>
    </div>
  </div>
</body>
</html>";

            await SendEmailAsync(toEmail, applicantName, $"Mock Interview Results — {topic}", body);
        }

        public async Task SendJobNotificationEmail(string toEmail, string applicantName, string jobTitle, string companyName, string location, string skills)
        {
            var subject = $"New Job Alert: {jobTitle} at {companyName} Matches Your Skills!";
            var skillsList = skills.Split(',')
                .Select(s => s.Trim())
                .Where(s => !string.IsNullOrWhiteSpace(s))
                .Take(5)
                .ToList();
            
            var skillsHtml = string.Join("", skillsList.Select(skill => 
                $"<span style='display: inline-block; background-color: #dbeafe; color: #0c4a6e; padding: 4px 12px; border-radius: 4px; margin-right: 8px; margin-bottom: 8px; font-size: 12px; font-weight: 500;'>{skill}</span>"
            ));

            var body = $@"<!DOCTYPE html>
<html>
<head><meta charset='utf-8'></head>
<body style='font-family: -apple-system, BlinkMacSystemFont, ""Segoe UI"", Roboto, sans-serif; background-color: #f9fafb; color: #1f2937; margin: 0; padding: 40px 20px;'>
  <div style='max-width: 600px; margin: 0 auto;'>
    <!-- Header -->
    <div style='background-color: #ffffff; border-bottom: 3px solid #1f2937; padding: 24px; text-align: center;'>
      <h1 style='margin: 0; font-size: 28px; color: #1f2937; font-weight: 600;'>NexGen</h1>
      <p style='margin: 4px 0 0; font-size: 13px; color: #6b7280;'>Job Portal</p>
    </div>

    <!-- Main Content -->
    <div style='background-color: #ffffff; padding: 32px; border: 1px solid #e5e7eb; border-top: none;'>
      <h2 style='margin: 0 0 16px; font-size: 20px; color: #059669;'>Perfect Match Found!</h2>
      <p style='font-size: 16px; margin: 0 0 8px; color: #1f2937;'>Hello <strong>{applicantName}</strong>,</p>
      <p style='font-size: 14px; color: #374151; line-height: 1.6; margin: 0 0 24px;'>We found a job opportunity that matches your interests and skills! A new position has been posted that aligns perfectly with your career goals.</p>

      <!-- Job Details -->
      <div style='background-color: #f0fdf4; border-left: 4px solid #059669; padding: 20px; margin: 24px 0; border-radius: 4px;'>
        <h3 style='margin: 0 0 16px; font-size: 16px; color: #1f2937; font-weight: 600;'>{jobTitle}</h3>
        <table style='width: 100%; font-size: 13px;'>
          <tr style='border-bottom: 1px solid #dcfce7;'>
            <td style='color: #6b7280; padding: 8px 0; font-weight: 500;'>Company</td>
            <td style='color: #1f2937; padding: 8px 0; text-align: right;'>{companyName}</td>
          </tr>
          <tr>
            <td style='color: #6b7280; padding: 8px 0; font-weight: 500;'>Location</td>
            <td style='color: #1f2937; padding: 8px 0; text-align: right;'>{location}</td>
          </tr>
        </table>
      </div>

      <!-- Matching Skills -->
      <div style='background-color: #f0f9ff; border-left: 4px solid #0284c7; padding: 16px; margin: 24px 0; border-radius: 4px;'>
        <h3 style='margin: 0 0 12px; font-size: 14px; color: #0c4a6e; font-weight: 600;'>Matching Skills Required</h3>
        <div style='display: flex; flex-wrap: wrap;'>
          {skillsHtml}
        </div>
      </div>

      <!-- Call to Action -->
      <div style='text-align: center; margin: 24px 0;'>
        <a href='https://nexgenjobportal.com/applicant/job-search' style='background-color: #059669; color: white; padding: 12px 32px; text-decoration: none; border-radius: 4px; font-weight: 600; font-size: 14px; display: inline-block;'>View Full Details</a>
      </div>

      <!-- Why This Job -->
      <div style='background-color: #fef3c7; border-left: 4px solid #d97706; padding: 16px; margin: 24px 0; border-radius: 4px;'>
        <h3 style='margin: 0 0 8px; font-size: 14px; color: #78350f; font-weight: 600;'>Why You Might Love This Role</h3>
        <ul style='margin: 0; padding-left: 20px; color: #78350f; font-size: 13px;'>
          <li style='margin: 4px 0;'>Matches your job interests and career goals</li>
          <li style='margin: 4px 0;'>Requires skills you've listed in your profile</li>
          <li style='margin: 4px 0;'>Open positions are filling up quickly</li>
          <li style='margin: 4px 0;'>Apply now to stand out from other candidates</li>
        </ul>
      </div>

      <!-- Quick Tips -->
      <div style='background-color: #f3f4f6; padding: 16px; margin: 24px 0; border-radius: 4px;'>
        <h3 style='margin: 0 0 8px; font-size: 14px; color: #1f2937; font-weight: 600;'>Tips for Your Application</h3>
        <ul style='margin: 0; padding-left: 20px; color: #374151; font-size: 13px;'>
          <li style='margin: 4px 0;'>Customize your resume for this specific role</li>
          <li style='margin: 4px 0;'>Write a compelling cover letter</li>
          <li style='margin: 4px 0;'>Highlight relevant projects and experience</li>
        </ul>
      </div>

      <p style='font-size: 13px; color: #6b7280; margin: 24px 0 0;'>
        <strong>Don't Miss This Opportunity!</strong> Jobs matching your interests don't come around every day. Apply today and take the next step in your career journey.
      </p>
    </div>

    <!-- Footer -->
    <div style='background-color: #f9fafb; border-top: 1px solid #e5e7eb; padding: 24px; color: #6b7280; font-size: 11px; line-height: 1.5;'>
      <p style='margin: 0 0 12px;'>
        <strong style='color: #1f2937;'>NexGen Job Portal</strong><br>
        IIIT Kottayam Campus<br>
        Kottayam, Kerala, India
      </p>
      <div style='border-top: 1px solid #e5e7eb; padding-top: 12px; margin-bottom: 12px;'>
        <p style='margin: 0 0 8px;'>
          <a href='https://nexgenjobportal.com/privacy' style='color: #6b7280; text-decoration: none;'>Privacy Policy</a> • 
          <a href='https://nexgenjobportal.com/terms' style='color: #6b7280; text-decoration: none;'>Terms of Service</a>
        </p>
        <p style='margin: 0;'>
          © 2026 NexGen Job Portal. All rights reserved.
        </p>
      </div>
      <p style='margin: 0; color: #9ca3af;'>
        This is an automated message. Please do not reply to this email.<br>
        To manage your notification preferences, visit your profile settings.
      </p>
    </div>
  </div>
</body>
</html>";

            await SendEmailAsync(toEmail, applicantName, subject, body);
        }
    }
}
