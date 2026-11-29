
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
        }
    }
}
