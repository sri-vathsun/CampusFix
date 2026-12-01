
using CampusFix.API.Models;
using Microsoft.EntityFrameworkCore;

namespace CampusFix.API.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options)
        {
        }

        public DbSet<User> Users { get; set; }

        public DbSet<Issue> Issues { get; set; }

        public DbSet<Feedback> Feedbacks { get; set; }

        public DbSet<WorkUpdate> WorkUpdates { get; set; }


        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Issue>()
                .HasOne<User>()
                .WithMany()
                .HasForeignKey(i => i.StudentId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Issue>()
                .HasOne<User>()
                .WithMany()
                .HasForeignKey(i => i.AssignedStaffId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Feedback>()
               .HasOne<Issue>()
               .WithMany()
               .HasForeignKey(f => f.IssueId)
               .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<Feedback>()
                .HasOne<User>()
                .WithMany()
                .HasForeignKey(f => f.StudentId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Feedback>()
                .HasIndex(f => f.IssueId)
                .IsUnique();
        }
    }
}
