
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
            AuthService authService,
            IConfiguration configuration,
            IHostEnvironment environment)
        {
            var adminEmail = configuration["Admin:Email"];
            var adminPassword = configuration["Admin:Password"];

            if (environment.IsDevelopment())
            {
                adminEmail ??= "admin@campusfix.com";
                adminPassword ??= "Admin@123";
            }

            if (string.IsNullOrWhiteSpace(adminEmail) ||
                string.IsNullOrWhiteSpace(adminPassword))
            {
                throw new InvalidOperationException(
                    "Admin:Email and Admin:Password must be configured outside Development.");
            }

            // Check whether the Admin account already exists
            var adminExists = await context.Users
                .AnyAsync(u => u.Email == adminEmail);

            if (adminExists)
            {
                return;
            }

            // Create the Admin account
            var admin = new User
            {
                FullName = "Campus Admin",
                Email = adminEmail,
                Role = Role.Admin,
                IsActive = true
            };

            // Hash the password before saving
            admin.PasswordHash = authService.HashPassword(admin, adminPassword);

            context.Users.Add(admin);

            await context.SaveChangesAsync();
        }
    }
}
