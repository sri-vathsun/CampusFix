using CampusFix.API.Models;
using Microsoft.AspNetCore.Identity;

namespace CampusFix.API.Services
{
    public class AuthService
    {
        private readonly PasswordHasher<User> _passwordHasher;

        public AuthService()
        {
            _passwordHasher = new PasswordHasher<User>();
        }

        // Hash the user's password before storing it
        public string HashPassword(User user, string password)
        {
            return _passwordHasher.HashPassword(user, password);
        }

        // Verify the entered password during login
        public bool VerifyPassword(User user, string password)
        {
            var result = _passwordHasher.VerifyHashedPassword(
                user,
                user.PasswordHash,
                password
            );

            return result != PasswordVerificationResult.Failed;
        }
    }
}