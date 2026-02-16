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
        public DbSet<SavedJob> SavedJobs { get; set; }
        public DbSet<Quiz> Quizzes { get; set; }
        public DbSet<QuizQuestion> QuizQuestions { get; set; }
        public DbSet<MockSession> MockSessions { get; set; }
        public DbSet<MockAnswer> MockAnswers { get; set; }
        public DbSet<MockVideo> MockVideos { get; set; }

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

            // Configure One Application -> Many InterviewSchedules
            modelBuilder.Entity<InterviewSchedule>()
                .HasOne(i => i.Application)
                .WithMany(a => a.InterviewSchedules)
                .HasForeignKey(i => i.ApplicationId);

            // Configure SavedJob (unique constraint on ApplicantId + JobId)
            modelBuilder.Entity<SavedJob>()
                .HasOne(s => s.Applicant)
                .WithMany(a => a.SavedJobs)
                .HasForeignKey(s => s.ApplicantId);

            modelBuilder.Entity<SavedJob>()
                .HasOne(s => s.Job)
                .WithMany(j => j.SavedByApplicants)
                .HasForeignKey(s => s.JobId);

            modelBuilder.Entity<SavedJob>()
                .HasIndex(s => new { s.ApplicantId, s.JobId })
                .IsUnique();

            // ===== Mock Interview Relationships =====

            // Quiz -> Many Questions
            modelBuilder.Entity<QuizQuestion>()
                .HasOne(q => q.Quiz)
                .WithMany(qz => qz.Questions)
                .HasForeignKey(q => q.QuizId);

            // Quiz -> Many MockSessions
            modelBuilder.Entity<MockSession>()
                .HasOne(ms => ms.Quiz)
                .WithMany(q => q.MockSessions)
                .HasForeignKey(ms => ms.QuizId);

            // Applicant -> Many MockSessions
            modelBuilder.Entity<MockSession>()
                .HasOne(ms => ms.Applicant)
                .WithMany(a => a.MockSessions)
                .HasForeignKey(ms => ms.ApplicantId);

            // MockSession -> Many Answers
            modelBuilder.Entity<MockAnswer>()
                .HasOne(ma => ma.MockSession)
                .WithMany(ms => ms.Answers)
                .HasForeignKey(ma => ma.MockSessionId);

            // MockAnswer -> QuizQuestion
            modelBuilder.Entity<MockAnswer>()
                .HasOne(ma => ma.QuizQuestion)
                .WithMany()
                .HasForeignKey(ma => ma.QuizQuestionId);

            // MockSession -> One Video
            modelBuilder.Entity<MockVideo>()
                .HasOne(mv => mv.MockSession)
                .WithOne(ms => ms.Video)
                .HasForeignKey<MockVideo>(mv => mv.MockSessionId);

            // ===== Seed Default Quizzes =====
            SeedDefaultQuizzes(modelBuilder);
        }

        private void SeedDefaultQuizzes(ModelBuilder modelBuilder)
        {
            // Seed Quiz records
            modelBuilder.Entity<Quiz>().HasData(
                new Quiz { Id = 1, Title = "Arrays & Strings Fundamentals", Topic = "Arrays", TimePerQuestionSeconds = 60, IsDefault = true, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                new Quiz { Id = 2, Title = "Graph Theory Basics", Topic = "Graphs", TimePerQuestionSeconds = 90, IsDefault = true, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                new Quiz { Id = 3, Title = "Dynamic Programming Patterns", Topic = "Dynamic Programming", TimePerQuestionSeconds = 90, IsDefault = true, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                new Quiz { Id = 4, Title = "OOP Concepts & Design Principles", Topic = "OOPS", TimePerQuestionSeconds = 60, IsDefault = true, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                new Quiz { Id = 5, Title = "Database Management Essentials", Topic = "DBMS", TimePerQuestionSeconds = 60, IsDefault = true, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                new Quiz { Id = 6, Title = "System Design Fundamentals", Topic = "System Design", TimePerQuestionSeconds = 120, IsDefault = true, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                new Quiz { Id = 7, Title = "HR & Behavioral Questions", Topic = "HR", TimePerQuestionSeconds = 60, IsDefault = true, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) }
            );

            // Seed Questions for each quiz
            var qId = 1;

            // Arrays Quiz (10 questions)
            modelBuilder.Entity<QuizQuestion>().HasData(
                new QuizQuestion { Id = qId++, QuizId = 1, QuestionText = "What is the time complexity of accessing an element in an array by index?", OptionA = "O(n)", OptionB = "O(1)", OptionC = "O(log n)", OptionD = "O(n²)", CorrectOption = "B", Explanation = "Arrays provide constant-time access by index." },
                new QuizQuestion { Id = qId++, QuizId = 1, QuestionText = "Which algorithm is best for finding a pair with a given sum in a sorted array?", OptionA = "Binary Search", OptionB = "Brute Force", OptionC = "Two Pointer Technique", OptionD = "Hashing", CorrectOption = "C", Explanation = "Two pointers from both ends efficiently find the pair in O(n)." },
                new QuizQuestion { Id = qId++, QuizId = 1, QuestionText = "What is the worst-case time complexity of QuickSort?", OptionA = "O(n log n)", OptionB = "O(n)", OptionC = "O(n²)", OptionD = "O(log n)", CorrectOption = "C", Explanation = "QuickSort degrades to O(n²) when pivot selection is poor." },
                new QuizQuestion { Id = qId++, QuizId = 1, QuestionText = "Which data structure is used in a sliding window problem?", OptionA = "Stack", OptionB = "Queue/Deque", OptionC = "Tree", OptionD = "Graph", CorrectOption = "B", Explanation = "Deque is commonly used for sliding window maximum/minimum problems." },
                new QuizQuestion { Id = qId++, QuizId = 1, QuestionText = "What does the Kadane's algorithm solve?", OptionA = "Shortest path", OptionB = "Maximum subarray sum", OptionC = "Sorting", OptionD = "String matching", CorrectOption = "B", Explanation = "Kadane's algorithm finds the maximum sum contiguous subarray in O(n)." },
                new QuizQuestion { Id = qId++, QuizId = 1, QuestionText = "How do you reverse a string in-place?", OptionA = "Use extra array", OptionB = "Swap characters from both ends", OptionC = "Use recursion only", OptionD = "Sort the string", CorrectOption = "B", Explanation = "Swapping from both ends towards center reverses in-place with O(1) space." },
                new QuizQuestion { Id = qId++, QuizId = 1, QuestionText = "What is the time complexity of binary search?", OptionA = "O(n)", OptionB = "O(n log n)", OptionC = "O(log n)", OptionD = "O(1)", CorrectOption = "C", Explanation = "Binary search halves the search space each step." },
                new QuizQuestion { Id = qId++, QuizId = 1, QuestionText = "Which approach is used to merge two sorted arrays?", OptionA = "Two pointer merge", OptionB = "Binary search on both", OptionC = "Hash map", OptionD = "Quick sort", CorrectOption = "A", Explanation = "Two pointers iterate through both arrays simultaneously." },
                new QuizQuestion { Id = qId++, QuizId = 1, QuestionText = "What is a prefix sum array used for?", OptionA = "Sorting", OptionB = "Range sum queries in O(1)", OptionC = "Finding duplicates", OptionD = "Reversing arrays", CorrectOption = "B", Explanation = "Prefix sum enables O(1) range sum queries after O(n) preprocessing." },
                new QuizQuestion { Id = qId++, QuizId = 1, QuestionText = "What is the space complexity of merge sort?", OptionA = "O(1)", OptionB = "O(log n)", OptionC = "O(n)", OptionD = "O(n²)", CorrectOption = "C", Explanation = "Merge sort requires O(n) auxiliary space for merging." }
            );

            // Graphs Quiz (10 questions)
            modelBuilder.Entity<QuizQuestion>().HasData(
                new QuizQuestion { Id = qId++, QuizId = 2, QuestionText = "Which traversal uses a queue?", OptionA = "DFS", OptionB = "BFS", OptionC = "Inorder", OptionD = "Postorder", CorrectOption = "B", Explanation = "BFS (Breadth-First Search) uses a queue to visit nodes level by level." },
                new QuizQuestion { Id = qId++, QuizId = 2, QuestionText = "What algorithm finds the shortest path in an unweighted graph?", OptionA = "Dijkstra's", OptionB = "BFS", OptionC = "DFS", OptionD = "Bellman-Ford", CorrectOption = "B", Explanation = "BFS naturally finds shortest paths in unweighted graphs." },
                new QuizQuestion { Id = qId++, QuizId = 2, QuestionText = "What is the time complexity of DFS on a graph with V vertices and E edges?", OptionA = "O(V)", OptionB = "O(E)", OptionC = "O(V + E)", OptionD = "O(V × E)", CorrectOption = "C", Explanation = "DFS visits each vertex and edge once." },
                new QuizQuestion { Id = qId++, QuizId = 2, QuestionText = "Which algorithm detects negative weight cycles?", OptionA = "Dijkstra's", OptionB = "BFS", OptionC = "Bellman-Ford", OptionD = "Prim's", CorrectOption = "C", Explanation = "Bellman-Ford can detect negative weight cycles after V-1 iterations." },
                new QuizQuestion { Id = qId++, QuizId = 2, QuestionText = "What is a topological sort used for?", OptionA = "Finding shortest path", OptionB = "Ordering tasks with dependencies", OptionC = "Finding cycles", OptionD = "Minimum spanning tree", CorrectOption = "B", Explanation = "Topological sort orders vertices in a DAG respecting edge directions." },
                new QuizQuestion { Id = qId++, QuizId = 2, QuestionText = "Which algorithm finds the minimum spanning tree?", OptionA = "Dijkstra's", OptionB = "BFS", OptionC = "Kruskal's", OptionD = "Floyd-Warshall", CorrectOption = "C", Explanation = "Kruskal's algorithm finds MST by sorting edges and using Union-Find." },
                new QuizQuestion { Id = qId++, QuizId = 2, QuestionText = "In an adjacency list, what is the space complexity?", OptionA = "O(V²)", OptionB = "O(V + E)", OptionC = "O(V)", OptionD = "O(E²)", CorrectOption = "B", Explanation = "Adjacency list stores each vertex and its edges." },
                new QuizQuestion { Id = qId++, QuizId = 2, QuestionText = "What data structure does Dijkstra's algorithm typically use?", OptionA = "Stack", OptionB = "Queue", OptionC = "Priority Queue (Min-Heap)", OptionD = "Hash Map", CorrectOption = "C", Explanation = "A min-heap efficiently extracts the minimum distance vertex." },
                new QuizQuestion { Id = qId++, QuizId = 2, QuestionText = "What does a back edge in DFS indicate?", OptionA = "Shortest path found", OptionB = "A cycle exists", OptionC = "Tree is balanced", OptionD = "Graph is bipartite", CorrectOption = "B", Explanation = "A back edge in DFS means there's a cycle in the graph." },
                new QuizQuestion { Id = qId++, QuizId = 2, QuestionText = "Which problem can be solved using Union-Find?", OptionA = "Shortest path", OptionB = "Connected components", OptionC = "Topological sort", OptionD = "Graph coloring", CorrectOption = "B", Explanation = "Union-Find efficiently tracks and merges connected components." }
            );

            // DP Quiz (10 questions)
            modelBuilder.Entity<QuizQuestion>().HasData(
                new QuizQuestion { Id = qId++, QuizId = 3, QuestionText = "What are the two key properties of dynamic programming?", OptionA = "Greedy choice and sorting", OptionB = "Optimal substructure and overlapping subproblems", OptionC = "Divide and conquer", OptionD = "Backtracking and pruning", CorrectOption = "B", Explanation = "DP requires optimal substructure and overlapping subproblems." },
                new QuizQuestion { Id = qId++, QuizId = 3, QuestionText = "What is memoization?", OptionA = "Bottom-up DP", OptionB = "Storing results of subproblems to avoid recomputation", OptionC = "A sorting technique", OptionD = "A graph traversal method", CorrectOption = "B", Explanation = "Memoization is top-down DP that caches subproblem results." },
                new QuizQuestion { Id = qId++, QuizId = 3, QuestionText = "What is the time complexity of the 0/1 Knapsack problem using DP?", OptionA = "O(n)", OptionB = "O(n × W)", OptionC = "O(2^n)", OptionD = "O(n²)", CorrectOption = "B", Explanation = "The DP table has n items × W capacity dimensions." },
                new QuizQuestion { Id = qId++, QuizId = 3, QuestionText = "Which DP problem asks for the longest common subsequence?", OptionA = "LIS", OptionB = "LCS", OptionC = "Knapsack", OptionD = "Coin Change", CorrectOption = "B", Explanation = "LCS (Longest Common Subsequence) uses a 2D DP table." },
                new QuizQuestion { Id = qId++, QuizId = 3, QuestionText = "What is the recurrence for Fibonacci using DP?", OptionA = "F(n) = F(n-1) × F(n-2)", OptionB = "F(n) = F(n-1) + F(n-2)", OptionC = "F(n) = 2 × F(n-1)", OptionD = "F(n) = F(n/2) + 1", CorrectOption = "B", Explanation = "Each Fibonacci number is the sum of the two preceding ones." },
                new QuizQuestion { Id = qId++, QuizId = 3, QuestionText = "What approach does tabulation use?", OptionA = "Top-down with recursion", OptionB = "Bottom-up iterative", OptionC = "Greedy selection", OptionD = "Backtracking", CorrectOption = "B", Explanation = "Tabulation builds solutions iteratively from base cases up." },
                new QuizQuestion { Id = qId++, QuizId = 3, QuestionText = "In the coin change problem, what are we minimizing?", OptionA = "Number of coins", OptionB = "Total value", OptionC = "Number of denominations", OptionD = "Coin weight", CorrectOption = "A", Explanation = "We minimize the number of coins needed to make the target amount." },
                new QuizQuestion { Id = qId++, QuizId = 3, QuestionText = "What is the time complexity of Longest Increasing Subsequence with DP?", OptionA = "O(n)", OptionB = "O(n log n)", OptionC = "O(n²)", OptionD = "O(2^n)", CorrectOption = "C", Explanation = "Basic DP approach uses two nested loops, O(n²). Binary search optimization gives O(n log n)." },
                new QuizQuestion { Id = qId++, QuizId = 3, QuestionText = "Which problem can be solved by the matrix chain multiplication DP pattern?", OptionA = "Shortest path", OptionB = "Optimal parenthesization", OptionC = "String sorting", OptionD = "Graph coloring", CorrectOption = "B", Explanation = "Matrix chain multiplication finds the optimal order of multiplications." },
                new QuizQuestion { Id = qId++, QuizId = 3, QuestionText = "What is state compression DP?", OptionA = "Compressing arrays", OptionB = "Using bitmask to represent states", OptionC = "Reducing space complexity", OptionD = "Sorting states", CorrectOption = "B", Explanation = "Bitmask DP uses bit representations to encode subset states." }
            );

            // OOPS Quiz (10 questions)
            modelBuilder.Entity<QuizQuestion>().HasData(
                new QuizQuestion { Id = qId++, QuizId = 4, QuestionText = "What is encapsulation?", OptionA = "Inheriting properties", OptionB = "Bundling data and methods, restricting access", OptionC = "Method overloading", OptionD = "Creating objects", CorrectOption = "B", Explanation = "Encapsulation bundles data with methods and controls access via access modifiers." },
                new QuizQuestion { Id = qId++, QuizId = 4, QuestionText = "What is polymorphism?", OptionA = "Single class with multiple objects", OptionB = "Ability of objects to take many forms", OptionC = "Hiding implementation details", OptionD = "Creating subclasses", CorrectOption = "B", Explanation = "Polymorphism allows objects to be treated as instances of their parent class." },
                new QuizQuestion { Id = qId++, QuizId = 4, QuestionText = "What is the difference between method overloading and overriding?", OptionA = "No difference", OptionB = "Overloading is compile-time, overriding is runtime", OptionC = "Both are runtime", OptionD = "Both are compile-time", CorrectOption = "B", Explanation = "Overloading resolves at compile time (same name, different params). Overriding resolves at runtime (subclass redefines parent method)." },
                new QuizQuestion { Id = qId++, QuizId = 4, QuestionText = "What is an abstract class?", OptionA = "A class that cannot have methods", OptionB = "A class that cannot be instantiated and may have abstract methods", OptionC = "A class with only static methods", OptionD = "A final class", CorrectOption = "B", Explanation = "Abstract classes provide a base with abstract methods that subclasses must implement." },
                new QuizQuestion { Id = qId++, QuizId = 4, QuestionText = "Which SOLID principle states a class should have only one reason to change?", OptionA = "Open/Closed", OptionB = "Liskov Substitution", OptionC = "Single Responsibility", OptionD = "Interface Segregation", CorrectOption = "C", Explanation = "SRP says each class should have one responsibility." },
                new QuizQuestion { Id = qId++, QuizId = 4, QuestionText = "What is the difference between an interface and an abstract class?", OptionA = "No difference", OptionB = "Interface has no implementation, abstract class can have partial implementation", OptionC = "Abstract class has no methods", OptionD = "Interface supports multiple inheritance, abstract class doesn't", CorrectOption = "B", Explanation = "Interfaces define contracts; abstract classes can have implemented methods too." },
                new QuizQuestion { Id = qId++, QuizId = 4, QuestionText = "What is composition in OOP?", OptionA = "Same as inheritance", OptionB = "A class contains objects of other classes as members", OptionC = "Creating multiple constructors", OptionD = "Defining interfaces", CorrectOption = "B", Explanation = "Composition models 'has-a' relationships instead of 'is-a'." },
                new QuizQuestion { Id = qId++, QuizId = 4, QuestionText = "What is the diamond problem in OOP?", OptionA = "Memory leak issue", OptionB = "Ambiguity in multiple inheritance", OptionC = "Stack overflow", OptionD = "Null pointer exception", CorrectOption = "B", Explanation = "Diamond problem arises when a class inherits from two classes that share a common ancestor." },
                new QuizQuestion { Id = qId++, QuizId = 4, QuestionText = "What is dependency injection?", OptionA = "Creating objects inside methods", OptionB = "Providing dependencies from outside rather than creating them internally", OptionC = "Using global variables", OptionD = "Static method calls", CorrectOption = "B", Explanation = "DI provides dependencies externally, promoting loose coupling." },
                new QuizQuestion { Id = qId++, QuizId = 4, QuestionText = "What design pattern ensures only one instance of a class exists?", OptionA = "Factory", OptionB = "Observer", OptionC = "Singleton", OptionD = "Strategy", CorrectOption = "C", Explanation = "Singleton restricts instantiation to a single instance." }
            );

            // DBMS Quiz (10 questions)
            modelBuilder.Entity<QuizQuestion>().HasData(
                new QuizQuestion { Id = qId++, QuizId = 5, QuestionText = "What is normalization in databases?", OptionA = "Adding redundancy", OptionB = "Organizing data to reduce redundancy", OptionC = "Creating indexes", OptionD = "Backing up data", CorrectOption = "B", Explanation = "Normalization organizes tables to minimize data redundancy." },
                new QuizQuestion { Id = qId++, QuizId = 5, QuestionText = "What does ACID stand for in database transactions?", OptionA = "Atomicity, Consistency, Isolation, Durability", OptionB = "Access, Control, Index, Data", OptionC = "Add, Create, Insert, Delete", OptionD = "Authentication, Caching, Integrity, Distribution", CorrectOption = "A", Explanation = "ACID properties ensure reliable database transactions." },
                new QuizQuestion { Id = qId++, QuizId = 5, QuestionText = "What is a primary key?", OptionA = "Any column in a table", OptionB = "A unique identifier for each row", OptionC = "A foreign key reference", OptionD = "An index", CorrectOption = "B", Explanation = "Primary key uniquely identifies each record in a table." },
                new QuizQuestion { Id = qId++, QuizId = 5, QuestionText = "What is the difference between INNER JOIN and LEFT JOIN?", OptionA = "No difference", OptionB = "INNER returns matching rows only; LEFT returns all left table rows", OptionC = "LEFT is faster", OptionD = "INNER returns all rows", CorrectOption = "B", Explanation = "LEFT JOIN includes all left table rows even without matches." },
                new QuizQuestion { Id = qId++, QuizId = 5, QuestionText = "What is an index in a database?", OptionA = "A backup of data", OptionB = "A data structure that improves query speed", OptionC = "A type of table", OptionD = "A stored procedure", CorrectOption = "B", Explanation = "Indexes speed up data retrieval at the cost of extra storage and slower writes." },
                new QuizQuestion { Id = qId++, QuizId = 5, QuestionText = "What is a deadlock?", OptionA = "A fast query", OptionB = "Two transactions waiting for each other indefinitely", OptionC = "A type of index", OptionD = "A backup failure", CorrectOption = "B", Explanation = "Deadlock occurs when two transactions each hold locks the other needs." },
                new QuizQuestion { Id = qId++, QuizId = 5, QuestionText = "What is the purpose of the GROUP BY clause?", OptionA = "Sorting results", OptionB = "Grouping rows with same values for aggregate functions", OptionC = "Filtering data", OptionD = "Joining tables", CorrectOption = "B", Explanation = "GROUP BY groups rows to apply aggregate functions like COUNT, SUM." },
                new QuizQuestion { Id = qId++, QuizId = 5, QuestionText = "What is a stored procedure?", OptionA = "A table type", OptionB = "A precompiled SQL code block stored in the database", OptionC = "An index type", OptionD = "A view", CorrectOption = "B", Explanation = "Stored procedures are reusable SQL code blocks executed on the server." },
                new QuizQuestion { Id = qId++, QuizId = 5, QuestionText = "What is the difference between WHERE and HAVING?", OptionA = "No difference", OptionB = "WHERE filters rows before grouping; HAVING filters after grouping", OptionC = "HAVING is for joins", OptionD = "WHERE is for subqueries only", CorrectOption = "B", Explanation = "WHERE filters individual rows; HAVING filters grouped results." },
                new QuizQuestion { Id = qId++, QuizId = 5, QuestionText = "What is a foreign key?", OptionA = "A primary key duplicate", OptionB = "A column referencing a primary key in another table", OptionC = "An auto-increment column", OptionD = "A unique constraint", CorrectOption = "B", Explanation = "Foreign keys establish relationships between tables." }
            );

            // System Design Quiz (10 questions)
            modelBuilder.Entity<QuizQuestion>().HasData(
                new QuizQuestion { Id = qId++, QuizId = 6, QuestionText = "What is horizontal scaling?", OptionA = "Adding more RAM to a server", OptionB = "Adding more servers to handle load", OptionC = "Optimizing code", OptionD = "Using a faster CPU", CorrectOption = "B", Explanation = "Horizontal scaling (scale out) adds more machines to distribute load." },
                new QuizQuestion { Id = qId++, QuizId = 6, QuestionText = "What is a load balancer?", OptionA = "A database", OptionB = "Distributes incoming traffic across multiple servers", OptionC = "A caching mechanism", OptionD = "A monitoring tool", CorrectOption = "B", Explanation = "Load balancers distribute requests to prevent any single server from being overwhelmed." },
                new QuizQuestion { Id = qId++, QuizId = 6, QuestionText = "What is the CAP theorem?", OptionA = "All systems can have C, A, and P simultaneously", OptionB = "A distributed system can only guarantee 2 of: Consistency, Availability, Partition Tolerance", OptionC = "Caching Always Performs", OptionD = "Compute, Allocate, Process", CorrectOption = "B", Explanation = "CAP theorem states you must trade off between consistency and availability during network partitions." },
                new QuizQuestion { Id = qId++, QuizId = 6, QuestionText = "What is a CDN?", OptionA = "Central Data Network", OptionB = "Content Delivery Network — caches content at edge locations", OptionC = "Compute Distribution Node", OptionD = "Cloud Database Node", CorrectOption = "B", Explanation = "CDNs serve content from geographically closer servers for faster delivery." },
                new QuizQuestion { Id = qId++, QuizId = 6, QuestionText = "What is database sharding?", OptionA = "Backing up data", OptionB = "Splitting a database into smaller partitions across servers", OptionC = "Creating indexes", OptionD = "Replicating data", CorrectOption = "B", Explanation = "Sharding horizontally partitions data across multiple database instances." },
                new QuizQuestion { Id = qId++, QuizId = 6, QuestionText = "What caching strategy does Redis typically use?", OptionA = "Disk-based caching", OptionB = "In-memory key-value store", OptionC = "File system caching", OptionD = "CPU cache", CorrectOption = "B", Explanation = "Redis stores data in memory for sub-millisecond access times." },
                new QuizQuestion { Id = qId++, QuizId = 6, QuestionText = "What is the purpose of a message queue?", OptionA = "Direct communication between services", OptionB = "Asynchronous processing and decoupling services", OptionC = "Database backup", OptionD = "Load balancing", CorrectOption = "B", Explanation = "Message queues decouple producers and consumers for async processing." },
                new QuizQuestion { Id = qId++, QuizId = 6, QuestionText = "What is a microservices architecture?", OptionA = "One large monolithic application", OptionB = "Application split into small, independent services", OptionC = "A mobile app framework", OptionD = "A database type", CorrectOption = "B", Explanation = "Microservices decompose applications into independently deployable services." },
                new QuizQuestion { Id = qId++, QuizId = 6, QuestionText = "What is eventual consistency?", OptionA = "All nodes always have same data", OptionB = "Data will become consistent across nodes over time", OptionC = "Data is never consistent", OptionD = "Consistency is guaranteed immediately", CorrectOption = "B", Explanation = "Eventual consistency allows temporary inconsistencies that resolve over time." },
                new QuizQuestion { Id = qId++, QuizId = 6, QuestionText = "What is rate limiting?", OptionA = "Limiting database size", OptionB = "Controlling the number of requests a client can make in a time window", OptionC = "Limiting server RAM", OptionD = "Reducing code complexity", CorrectOption = "B", Explanation = "Rate limiting protects services from being overwhelmed by too many requests." }
            );

            // HR Quiz (10 questions)
            modelBuilder.Entity<QuizQuestion>().HasData(
                new QuizQuestion { Id = qId++, QuizId = 7, QuestionText = "What is the STAR method for answering behavioral questions?", OptionA = "Start, Try, Act, Repeat", OptionB = "Situation, Task, Action, Result", OptionC = "Study, Test, Analyze, Review", OptionD = "Strategy, Tactics, Assessment, Reporting", CorrectOption = "B", Explanation = "STAR provides a structured way to answer behavioral interview questions." },
                new QuizQuestion { Id = qId++, QuizId = 7, QuestionText = "How should you answer 'Tell me about yourself'?", OptionA = "Share your entire life story", OptionB = "Give a concise professional summary relevant to the role", OptionC = "Just state your name", OptionD = "Talk about hobbies only", CorrectOption = "B", Explanation = "Focus on professional background, key skills, and how they relate to the role." },
                new QuizQuestion { Id = qId++, QuizId = 7, QuestionText = "What is a good way to handle 'What is your greatest weakness?'", OptionA = "Say you have none", OptionB = "Name a genuine weakness and explain how you're improving it", OptionC = "Turn it into a strength", OptionD = "Refuse to answer", CorrectOption = "B", Explanation = "Show self-awareness by identifying a real weakness and your growth plan." },
                new QuizQuestion { Id = qId++, QuizId = 7, QuestionText = "Why do interviewers ask about conflict resolution?", OptionA = "To test technical skills", OptionB = "To assess teamwork, communication, and problem-solving", OptionC = "To see if you argue", OptionD = "To waste time", CorrectOption = "B", Explanation = "Conflict questions reveal interpersonal skills and professional maturity." },
                new QuizQuestion { Id = qId++, QuizId = 7, QuestionText = "What is the best way to research a company before an interview?", OptionA = "Don't research", OptionB = "Review their website, recent news, mission, and products", OptionC = "Only check Glassdoor reviews", OptionD = "Ask the interviewer everything", CorrectOption = "B", Explanation = "Thorough research shows genuine interest and preparation." },
                new QuizQuestion { Id = qId++, QuizId = 7, QuestionText = "When asked 'Why should we hire you?', what should you focus on?", OptionA = "Your salary expectations", OptionB = "How your skills and experience match the role requirements", OptionC = "How much you need the job", OptionD = "Your personal life", CorrectOption = "B", Explanation = "Align your unique value proposition with the company's needs." },
                new QuizQuestion { Id = qId++, QuizId = 7, QuestionText = "What is active listening in an interview?", OptionA = "Interrupting to show enthusiasm", OptionB = "Fully concentrating, understanding, and responding thoughtfully", OptionC = "Taking notes only", OptionD = "Agreeing with everything", CorrectOption = "B", Explanation = "Active listening shows respect and ensures you answer the actual question asked." },
                new QuizQuestion { Id = qId++, QuizId = 7, QuestionText = "How should you explain a gap in your resume?", OptionA = "Hide it", OptionB = "Be honest and highlight what you learned or did during that time", OptionC = "Lie about it", OptionD = "Change the subject", CorrectOption = "B", Explanation = "Honesty and framing gaps positively (learning, personal growth) builds trust." },
                new QuizQuestion { Id = qId++, QuizId = 7, QuestionText = "What is the importance of body language in an interview?", OptionA = "Not important at all", OptionB = "It communicates confidence, interest, and professionalism", OptionC = "Only matters for sales roles", OptionD = "Only eye contact matters", CorrectOption = "B", Explanation = "Nonverbal cues significantly influence how you're perceived." },
                new QuizQuestion { Id = qId++, QuizId = 7, QuestionText = "What should you do after an interview?", OptionA = "Nothing", OptionB = "Send a thank-you email within 24 hours", OptionC = "Call every day for updates", OptionD = "Post about it on social media", CorrectOption = "B", Explanation = "A thank-you note shows professionalism and reinforces your interest." }
            );
        }
    }
}
