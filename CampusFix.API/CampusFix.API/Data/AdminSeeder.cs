
using CampusFix.API.Enums;
using CampusFix.API.Models;
using CampusFix.API.Services;
using Microsoft.EntityFrameworkCore;

namespace CampusFix.API.Data
{
    public static class AdminSeeder
    {
        public static async Task SeedAdminAsync(
            AppDbContext context,
            AuthService authService)
        {
            // Check whether the Admin account already exists
            var adminExists = await context.Users
                .AnyAsync(u => u.Email == "admin@campusfix.com");

            if (adminExists)
            {
                return;
            }

            // Create the Admin account
            var admin = new User
            {
                FullName = "Campus Admin",
                Email = "admin@campusfix.com",
                Role = Role.Admin,
                IsActive = true
            };

            // Hash the password before saving
            admin.PasswordHash = authService.HashPassword(
                admin,
                "Admin@123"
            );

            context.Users.Add(admin);

            await context.SaveChangesAsync();
        }
    }
}
