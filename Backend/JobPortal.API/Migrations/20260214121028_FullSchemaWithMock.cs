using System;
using Microsoft.EntityFrameworkCore.Metadata;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace JobPortal.API.Migrations
{
    /// <inheritdoc />
    public partial class FullSchemaWithMock : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterDatabase()
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "Admins",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    Username = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    PasswordHash = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Admins", x => x.Id);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "Applicants",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    FullName = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Address = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    ContactNumber = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Email = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    LinkedInURL = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Degree = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    College = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    YearOfPassing = table.Column<int>(type: "int", nullable: true),
                    PercentageCGPA = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    ShortBio = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    YearsOfExperience = table.Column<double>(type: "double", nullable: true),
                    CurrentJobTitle = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    CurrentCompany = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Skills = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    ResumeUrl = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Username = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    PasswordHash = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    CreatedDate = table.Column<DateTime>(type: "datetime(6)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Applicants", x => x.Id);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "Quizzes",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    Title = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Topic = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    TimePerQuestionSeconds = table.Column<int>(type: "int", nullable: false),
                    IsDefault = table.Column<bool>(type: "tinyint(1)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime(6)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Quizzes", x => x.Id);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "Recruiters",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    CompanyName = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    CompanyType = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    ContactNumber = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    OfficialEmail = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    BusinessRegistrationNumber = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    PANNumber = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    RegisteredAddress = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Country = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    State = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    City = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    WebsiteURL = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Username = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    PasswordHash = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    IsActive = table.Column<bool>(type: "tinyint(1)", nullable: false),
                    CreatedDate = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                    VerifiedDate = table.Column<DateTime>(type: "datetime(6)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Recruiters", x => x.Id);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "MockSessions",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    ApplicantId = table.Column<int>(type: "int", nullable: false),
                    QuizId = table.Column<int>(type: "int", nullable: false),
                    Topic = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    QuizScore = table.Column<int>(type: "int", nullable: true),
                    TotalQuestions = table.Column<int>(type: "int", nullable: true),
                    InterviewScore = table.Column<int>(type: "int", nullable: true),
                    FinalScore = table.Column<int>(type: "int", nullable: true),
                    Suggestion = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Status = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    TabSwitchCount = table.Column<int>(type: "int", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime(6)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_MockSessions", x => x.Id);
                    table.ForeignKey(
                        name: "FK_MockSessions_Applicants_ApplicantId",
                        column: x => x.ApplicantId,
                        principalTable: "Applicants",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_MockSessions_Quizzes_QuizId",
                        column: x => x.QuizId,
                        principalTable: "Quizzes",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "QuizQuestions",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    QuizId = table.Column<int>(type: "int", nullable: false),
                    QuestionText = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    OptionA = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    OptionB = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    OptionC = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    OptionD = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    CorrectOption = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Explanation = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_QuizQuestions", x => x.Id);
                    table.ForeignKey(
                        name: "FK_QuizQuestions_Quizzes_QuizId",
                        column: x => x.QuizId,
                        principalTable: "Quizzes",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "Jobs",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    Title = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Location = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    YearsOfExperienceRequired = table.Column<double>(type: "double", nullable: false),
                    Description = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    MandatorySkills = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    JobType = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    WorkMode = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    IsApproved = table.Column<bool>(type: "tinyint(1)", nullable: false),
                    ApprovedDate = table.Column<DateTime>(type: "datetime(6)", nullable: true),
                    PostedDate = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                    RecruiterId = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Jobs", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Jobs_Recruiters_RecruiterId",
                        column: x => x.RecruiterId,
                        principalTable: "Recruiters",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "MockVideos",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    MockSessionId = table.Column<int>(type: "int", nullable: false),
                    VideoUrl = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    DurationSeconds = table.Column<int>(type: "int", nullable: false),
                    Feedback = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_MockVideos", x => x.Id);
                    table.ForeignKey(
                        name: "FK_MockVideos_MockSessions_MockSessionId",
                        column: x => x.MockSessionId,
                        principalTable: "MockSessions",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "MockAnswers",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    MockSessionId = table.Column<int>(type: "int", nullable: false),
                    QuizQuestionId = table.Column<int>(type: "int", nullable: false),
                    SelectedOption = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    IsCorrect = table.Column<bool>(type: "tinyint(1)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_MockAnswers", x => x.Id);
                    table.ForeignKey(
                        name: "FK_MockAnswers_MockSessions_MockSessionId",
                        column: x => x.MockSessionId,
                        principalTable: "MockSessions",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_MockAnswers_QuizQuestions_QuizQuestionId",
                        column: x => x.QuizQuestionId,
                        principalTable: "QuizQuestions",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "Applications",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    JobId = table.Column<int>(type: "int", nullable: false),
                    ApplicantId = table.Column<int>(type: "int", nullable: false),
                    AppliedDate = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                    Status = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    StatusChangedDate = table.Column<DateTime>(type: "datetime(6)", nullable: true),
                    CoverLetter = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    ResumeUrl = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Applications", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Applications_Applicants_ApplicantId",
                        column: x => x.ApplicantId,
                        principalTable: "Applicants",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_Applications_Jobs_JobId",
                        column: x => x.JobId,
                        principalTable: "Jobs",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "SavedJobs",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    ApplicantId = table.Column<int>(type: "int", nullable: false),
                    JobId = table.Column<int>(type: "int", nullable: false),
                    SavedDate = table.Column<DateTime>(type: "datetime(6)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_SavedJobs", x => x.Id);
                    table.ForeignKey(
                        name: "FK_SavedJobs_Applicants_ApplicantId",
                        column: x => x.ApplicantId,
                        principalTable: "Applicants",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_SavedJobs_Jobs_JobId",
                        column: x => x.JobId,
                        principalTable: "Jobs",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "InterviewSchedules",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    ApplicationId = table.Column<int>(type: "int", nullable: false),
                    InterviewDate = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                    ContactEmail = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    InterviewMode = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    MeetingLink = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Notes = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    CreatedDate = table.Column<DateTime>(type: "datetime(6)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_InterviewSchedules", x => x.Id);
                    table.ForeignKey(
                        name: "FK_InterviewSchedules_Applications_ApplicationId",
                        column: x => x.ApplicationId,
                        principalTable: "Applications",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.InsertData(
                table: "Quizzes",
                columns: new[] { "Id", "CreatedAt", "IsDefault", "TimePerQuestionSeconds", "Title", "Topic" },
                values: new object[,]
                {
                    { 1, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), true, 60, "Arrays & Strings Fundamentals", "Arrays" },
                    { 2, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), true, 90, "Graph Theory Basics", "Graphs" },
                    { 3, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), true, 90, "Dynamic Programming Patterns", "Dynamic Programming" },
                    { 4, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), true, 60, "OOP Concepts & Design Principles", "OOPS" },
                    { 5, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), true, 60, "Database Management Essentials", "DBMS" },
                    { 6, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), true, 120, "System Design Fundamentals", "System Design" },
                    { 7, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), true, 60, "HR & Behavioral Questions", "HR" }
                });

            migrationBuilder.InsertData(
                table: "QuizQuestions",
                columns: new[] { "Id", "CorrectOption", "Explanation", "OptionA", "OptionB", "OptionC", "OptionD", "QuestionText", "QuizId" },
                values: new object[,]
                {
                    { 1, "B", "Arrays provide constant-time access by index.", "O(n)", "O(1)", "O(log n)", "O(n²)", "What is the time complexity of accessing an element in an array by index?", 1 },
                    { 2, "C", "Two pointers from both ends efficiently find the pair in O(n).", "Binary Search", "Brute Force", "Two Pointer Technique", "Hashing", "Which algorithm is best for finding a pair with a given sum in a sorted array?", 1 },
                    { 3, "C", "QuickSort degrades to O(n²) when pivot selection is poor.", "O(n log n)", "O(n)", "O(n²)", "O(log n)", "What is the worst-case time complexity of QuickSort?", 1 },
                    { 4, "B", "Deque is commonly used for sliding window maximum/minimum problems.", "Stack", "Queue/Deque", "Tree", "Graph", "Which data structure is used in a sliding window problem?", 1 },
                    { 5, "B", "Kadane's algorithm finds the maximum sum contiguous subarray in O(n).", "Shortest path", "Maximum subarray sum", "Sorting", "String matching", "What does the Kadane's algorithm solve?", 1 },
                    { 6, "B", "Swapping from both ends towards center reverses in-place with O(1) space.", "Use extra array", "Swap characters from both ends", "Use recursion only", "Sort the string", "How do you reverse a string in-place?", 1 },
                    { 7, "C", "Binary search halves the search space each step.", "O(n)", "O(n log n)", "O(log n)", "O(1)", "What is the time complexity of binary search?", 1 },
                    { 8, "A", "Two pointers iterate through both arrays simultaneously.", "Two pointer merge", "Binary search on both", "Hash map", "Quick sort", "Which approach is used to merge two sorted arrays?", 1 },
                    { 9, "B", "Prefix sum enables O(1) range sum queries after O(n) preprocessing.", "Sorting", "Range sum queries in O(1)", "Finding duplicates", "Reversing arrays", "What is a prefix sum array used for?", 1 },
                    { 10, "C", "Merge sort requires O(n) auxiliary space for merging.", "O(1)", "O(log n)", "O(n)", "O(n²)", "What is the space complexity of merge sort?", 1 },
                    { 11, "B", "BFS (Breadth-First Search) uses a queue to visit nodes level by level.", "DFS", "BFS", "Inorder", "Postorder", "Which traversal uses a queue?", 2 },
                    { 12, "B", "BFS naturally finds shortest paths in unweighted graphs.", "Dijkstra's", "BFS", "DFS", "Bellman-Ford", "What algorithm finds the shortest path in an unweighted graph?", 2 },
                    { 13, "C", "DFS visits each vertex and edge once.", "O(V)", "O(E)", "O(V + E)", "O(V × E)", "What is the time complexity of DFS on a graph with V vertices and E edges?", 2 },
                    { 14, "C", "Bellman-Ford can detect negative weight cycles after V-1 iterations.", "Dijkstra's", "BFS", "Bellman-Ford", "Prim's", "Which algorithm detects negative weight cycles?", 2 },
                    { 15, "B", "Topological sort orders vertices in a DAG respecting edge directions.", "Finding shortest path", "Ordering tasks with dependencies", "Finding cycles", "Minimum spanning tree", "What is a topological sort used for?", 2 },
                    { 16, "C", "Kruskal's algorithm finds MST by sorting edges and using Union-Find.", "Dijkstra's", "BFS", "Kruskal's", "Floyd-Warshall", "Which algorithm finds the minimum spanning tree?", 2 },
                    { 17, "B", "Adjacency list stores each vertex and its edges.", "O(V²)", "O(V + E)", "O(V)", "O(E²)", "In an adjacency list, what is the space complexity?", 2 },
                    { 18, "C", "A min-heap efficiently extracts the minimum distance vertex.", "Stack", "Queue", "Priority Queue (Min-Heap)", "Hash Map", "What data structure does Dijkstra's algorithm typically use?", 2 },
                    { 19, "B", "A back edge in DFS means there's a cycle in the graph.", "Shortest path found", "A cycle exists", "Tree is balanced", "Graph is bipartite", "What does a back edge in DFS indicate?", 2 },
                    { 20, "B", "Union-Find efficiently tracks and merges connected components.", "Shortest path", "Connected components", "Topological sort", "Graph coloring", "Which problem can be solved using Union-Find?", 2 },
                    { 21, "B", "DP requires optimal substructure and overlapping subproblems.", "Greedy choice and sorting", "Optimal substructure and overlapping subproblems", "Divide and conquer", "Backtracking and pruning", "What are the two key properties of dynamic programming?", 3 },
                    { 22, "B", "Memoization is top-down DP that caches subproblem results.", "Bottom-up DP", "Storing results of subproblems to avoid recomputation", "A sorting technique", "A graph traversal method", "What is memoization?", 3 },
                    { 23, "B", "The DP table has n items × W capacity dimensions.", "O(n)", "O(n × W)", "O(2^n)", "O(n²)", "What is the time complexity of the 0/1 Knapsack problem using DP?", 3 },
                    { 24, "B", "LCS (Longest Common Subsequence) uses a 2D DP table.", "LIS", "LCS", "Knapsack", "Coin Change", "Which DP problem asks for the longest common subsequence?", 3 },
                    { 25, "B", "Each Fibonacci number is the sum of the two preceding ones.", "F(n) = F(n-1) × F(n-2)", "F(n) = F(n-1) + F(n-2)", "F(n) = 2 × F(n-1)", "F(n) = F(n/2) + 1", "What is the recurrence for Fibonacci using DP?", 3 },
                    { 26, "B", "Tabulation builds solutions iteratively from base cases up.", "Top-down with recursion", "Bottom-up iterative", "Greedy selection", "Backtracking", "What approach does tabulation use?", 3 },
                    { 27, "A", "We minimize the number of coins needed to make the target amount.", "Number of coins", "Total value", "Number of denominations", "Coin weight", "In the coin change problem, what are we minimizing?", 3 },
                    { 28, "C", "Basic DP approach uses two nested loops, O(n²). Binary search optimization gives O(n log n).", "O(n)", "O(n log n)", "O(n²)", "O(2^n)", "What is the time complexity of Longest Increasing Subsequence with DP?", 3 },
                    { 29, "B", "Matrix chain multiplication finds the optimal order of multiplications.", "Shortest path", "Optimal parenthesization", "String sorting", "Graph coloring", "Which problem can be solved by the matrix chain multiplication DP pattern?", 3 },
                    { 30, "B", "Bitmask DP uses bit representations to encode subset states.", "Compressing arrays", "Using bitmask to represent states", "Reducing space complexity", "Sorting states", "What is state compression DP?", 3 },
                    { 31, "B", "Encapsulation bundles data with methods and controls access via access modifiers.", "Inheriting properties", "Bundling data and methods, restricting access", "Method overloading", "Creating objects", "What is encapsulation?", 4 },
                    { 32, "B", "Polymorphism allows objects to be treated as instances of their parent class.", "Single class with multiple objects", "Ability of objects to take many forms", "Hiding implementation details", "Creating subclasses", "What is polymorphism?", 4 },
                    { 33, "B", "Overloading resolves at compile time (same name, different params). Overriding resolves at runtime (subclass redefines parent method).", "No difference", "Overloading is compile-time, overriding is runtime", "Both are runtime", "Both are compile-time", "What is the difference between method overloading and overriding?", 4 },
                    { 34, "B", "Abstract classes provide a base with abstract methods that subclasses must implement.", "A class that cannot have methods", "A class that cannot be instantiated and may have abstract methods", "A class with only static methods", "A final class", "What is an abstract class?", 4 },
                    { 35, "C", "SRP says each class should have one responsibility.", "Open/Closed", "Liskov Substitution", "Single Responsibility", "Interface Segregation", "Which SOLID principle states a class should have only one reason to change?", 4 },
                    { 36, "B", "Interfaces define contracts; abstract classes can have implemented methods too.", "No difference", "Interface has no implementation, abstract class can have partial implementation", "Abstract class has no methods", "Interface supports multiple inheritance, abstract class doesn't", "What is the difference between an interface and an abstract class?", 4 },
                    { 37, "B", "Composition models 'has-a' relationships instead of 'is-a'.", "Same as inheritance", "A class contains objects of other classes as members", "Creating multiple constructors", "Defining interfaces", "What is composition in OOP?", 4 },
                    { 38, "B", "Diamond problem arises when a class inherits from two classes that share a common ancestor.", "Memory leak issue", "Ambiguity in multiple inheritance", "Stack overflow", "Null pointer exception", "What is the diamond problem in OOP?", 4 },
                    { 39, "B", "DI provides dependencies externally, promoting loose coupling.", "Creating objects inside methods", "Providing dependencies from outside rather than creating them internally", "Using global variables", "Static method calls", "What is dependency injection?", 4 },
                    { 40, "C", "Singleton restricts instantiation to a single instance.", "Factory", "Observer", "Singleton", "Strategy", "What design pattern ensures only one instance of a class exists?", 4 },
                    { 41, "B", "Normalization organizes tables to minimize data redundancy.", "Adding redundancy", "Organizing data to reduce redundancy", "Creating indexes", "Backing up data", "What is normalization in databases?", 5 },
                    { 42, "A", "ACID properties ensure reliable database transactions.", "Atomicity, Consistency, Isolation, Durability", "Access, Control, Index, Data", "Add, Create, Insert, Delete", "Authentication, Caching, Integrity, Distribution", "What does ACID stand for in database transactions?", 5 },
                    { 43, "B", "Primary key uniquely identifies each record in a table.", "Any column in a table", "A unique identifier for each row", "A foreign key reference", "An index", "What is a primary key?", 5 },
                    { 44, "B", "LEFT JOIN includes all left table rows even without matches.", "No difference", "INNER returns matching rows only; LEFT returns all left table rows", "LEFT is faster", "INNER returns all rows", "What is the difference between INNER JOIN and LEFT JOIN?", 5 },
                    { 45, "B", "Indexes speed up data retrieval at the cost of extra storage and slower writes.", "A backup of data", "A data structure that improves query speed", "A type of table", "A stored procedure", "What is an index in a database?", 5 },
                    { 46, "B", "Deadlock occurs when two transactions each hold locks the other needs.", "A fast query", "Two transactions waiting for each other indefinitely", "A type of index", "A backup failure", "What is a deadlock?", 5 },
                    { 47, "B", "GROUP BY groups rows to apply aggregate functions like COUNT, SUM.", "Sorting results", "Grouping rows with same values for aggregate functions", "Filtering data", "Joining tables", "What is the purpose of the GROUP BY clause?", 5 },
                    { 48, "B", "Stored procedures are reusable SQL code blocks executed on the server.", "A table type", "A precompiled SQL code block stored in the database", "An index type", "A view", "What is a stored procedure?", 5 },
                    { 49, "B", "WHERE filters individual rows; HAVING filters grouped results.", "No difference", "WHERE filters rows before grouping; HAVING filters after grouping", "HAVING is for joins", "WHERE is for subqueries only", "What is the difference between WHERE and HAVING?", 5 },
                    { 50, "B", "Foreign keys establish relationships between tables.", "A primary key duplicate", "A column referencing a primary key in another table", "An auto-increment column", "A unique constraint", "What is a foreign key?", 5 },
                    { 51, "B", "Horizontal scaling (scale out) adds more machines to distribute load.", "Adding more RAM to a server", "Adding more servers to handle load", "Optimizing code", "Using a faster CPU", "What is horizontal scaling?", 6 },
                    { 52, "B", "Load balancers distribute requests to prevent any single server from being overwhelmed.", "A database", "Distributes incoming traffic across multiple servers", "A caching mechanism", "A monitoring tool", "What is a load balancer?", 6 },
                    { 53, "B", "CAP theorem states you must trade off between consistency and availability during network partitions.", "All systems can have C, A, and P simultaneously", "A distributed system can only guarantee 2 of: Consistency, Availability, Partition Tolerance", "Caching Always Performs", "Compute, Allocate, Process", "What is the CAP theorem?", 6 },
                    { 54, "B", "CDNs serve content from geographically closer servers for faster delivery.", "Central Data Network", "Content Delivery Network — caches content at edge locations", "Compute Distribution Node", "Cloud Database Node", "What is a CDN?", 6 },
                    { 55, "B", "Sharding horizontally partitions data across multiple database instances.", "Backing up data", "Splitting a database into smaller partitions across servers", "Creating indexes", "Replicating data", "What is database sharding?", 6 },
                    { 56, "B", "Redis stores data in memory for sub-millisecond access times.", "Disk-based caching", "In-memory key-value store", "File system caching", "CPU cache", "What caching strategy does Redis typically use?", 6 },
                    { 57, "B", "Message queues decouple producers and consumers for async processing.", "Direct communication between services", "Asynchronous processing and decoupling services", "Database backup", "Load balancing", "What is the purpose of a message queue?", 6 },
                    { 58, "B", "Microservices decompose applications into independently deployable services.", "One large monolithic application", "Application split into small, independent services", "A mobile app framework", "A database type", "What is a microservices architecture?", 6 },
                    { 59, "B", "Eventual consistency allows temporary inconsistencies that resolve over time.", "All nodes always have same data", "Data will become consistent across nodes over time", "Data is never consistent", "Consistency is guaranteed immediately", "What is eventual consistency?", 6 },
                    { 60, "B", "Rate limiting protects services from being overwhelmed by too many requests.", "Limiting database size", "Controlling the number of requests a client can make in a time window", "Limiting server RAM", "Reducing code complexity", "What is rate limiting?", 6 },
                    { 61, "B", "STAR provides a structured way to answer behavioral interview questions.", "Start, Try, Act, Repeat", "Situation, Task, Action, Result", "Study, Test, Analyze, Review", "Strategy, Tactics, Assessment, Reporting", "What is the STAR method for answering behavioral questions?", 7 },
                    { 62, "B", "Focus on professional background, key skills, and how they relate to the role.", "Share your entire life story", "Give a concise professional summary relevant to the role", "Just state your name", "Talk about hobbies only", "How should you answer 'Tell me about yourself'?", 7 },
                    { 63, "B", "Show self-awareness by identifying a real weakness and your growth plan.", "Say you have none", "Name a genuine weakness and explain how you're improving it", "Turn it into a strength", "Refuse to answer", "What is a good way to handle 'What is your greatest weakness?'", 7 },
                    { 64, "B", "Conflict questions reveal interpersonal skills and professional maturity.", "To test technical skills", "To assess teamwork, communication, and problem-solving", "To see if you argue", "To waste time", "Why do interviewers ask about conflict resolution?", 7 },
                    { 65, "B", "Thorough research shows genuine interest and preparation.", "Don't research", "Review their website, recent news, mission, and products", "Only check Glassdoor reviews", "Ask the interviewer everything", "What is the best way to research a company before an interview?", 7 },
                    { 66, "B", "Align your unique value proposition with the company's needs.", "Your salary expectations", "How your skills and experience match the role requirements", "How much you need the job", "Your personal life", "When asked 'Why should we hire you?', what should you focus on?", 7 },
                    { 67, "B", "Active listening shows respect and ensures you answer the actual question asked.", "Interrupting to show enthusiasm", "Fully concentrating, understanding, and responding thoughtfully", "Taking notes only", "Agreeing with everything", "What is active listening in an interview?", 7 },
                    { 68, "B", "Honesty and framing gaps positively (learning, personal growth) builds trust.", "Hide it", "Be honest and highlight what you learned or did during that time", "Lie about it", "Change the subject", "How should you explain a gap in your resume?", 7 },
                    { 69, "B", "Nonverbal cues significantly influence how you're perceived.", "Not important at all", "It communicates confidence, interest, and professionalism", "Only matters for sales roles", "Only eye contact matters", "What is the importance of body language in an interview?", 7 },
                    { 70, "B", "A thank-you note shows professionalism and reinforces your interest.", "Nothing", "Send a thank-you email within 24 hours", "Call every day for updates", "Post about it on social media", "What should you do after an interview?", 7 }
                });

            migrationBuilder.CreateIndex(
                name: "IX_Applications_ApplicantId",
                table: "Applications",
                column: "ApplicantId");

            migrationBuilder.CreateIndex(
                name: "IX_Applications_JobId",
                table: "Applications",
                column: "JobId");

            migrationBuilder.CreateIndex(
                name: "IX_InterviewSchedules_ApplicationId",
                table: "InterviewSchedules",
                column: "ApplicationId");

            migrationBuilder.CreateIndex(
                name: "IX_Jobs_RecruiterId",
                table: "Jobs",
                column: "RecruiterId");

            migrationBuilder.CreateIndex(
                name: "IX_MockAnswers_MockSessionId",
                table: "MockAnswers",
                column: "MockSessionId");

            migrationBuilder.CreateIndex(
                name: "IX_MockAnswers_QuizQuestionId",
                table: "MockAnswers",
                column: "QuizQuestionId");

            migrationBuilder.CreateIndex(
                name: "IX_MockSessions_ApplicantId",
                table: "MockSessions",
                column: "ApplicantId");

            migrationBuilder.CreateIndex(
                name: "IX_MockSessions_QuizId",
                table: "MockSessions",
                column: "QuizId");

            migrationBuilder.CreateIndex(
                name: "IX_MockVideos_MockSessionId",
                table: "MockVideos",
                column: "MockSessionId",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_QuizQuestions_QuizId",
                table: "QuizQuestions",
                column: "QuizId");

            migrationBuilder.CreateIndex(
                name: "IX_SavedJobs_ApplicantId_JobId",
                table: "SavedJobs",
                columns: new[] { "ApplicantId", "JobId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_SavedJobs_JobId",
                table: "SavedJobs",
                column: "JobId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Admins");

            migrationBuilder.DropTable(
                name: "InterviewSchedules");

            migrationBuilder.DropTable(
                name: "MockAnswers");

            migrationBuilder.DropTable(
                name: "MockVideos");

            migrationBuilder.DropTable(
                name: "SavedJobs");

            migrationBuilder.DropTable(
                name: "Applications");

            migrationBuilder.DropTable(
                name: "QuizQuestions");

            migrationBuilder.DropTable(
                name: "MockSessions");

            migrationBuilder.DropTable(
                name: "Jobs");

            migrationBuilder.DropTable(
                name: "Applicants");

            migrationBuilder.DropTable(
                name: "Quizzes");

            migrationBuilder.DropTable(
                name: "Recruiters");
        }
    }
}
