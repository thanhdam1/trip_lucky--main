using Microsoft.EntityFrameworkCore;
using TripLucky.Api.Models;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;

namespace TripLucky.Api.Data
{
    public static class DbInitializer
    {
        public static void SeedData(ApplicationDbContext context, string webRootPath)
        {
            Console.WriteLine("--> Starting Database Seeding process...");

            try
            {
                if (!context.Database.CanConnect())
                {
                    Console.WriteLine("--> Database is unavailable. Skipping seed until SQL Server is reachable.");
                    return;
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"--> Database connection check failed: {ex.Message}");
                Console.WriteLine("--> Skipping seed until SQL Server is reachable.");
                return;
            }

            // Apply any pending migrations
            try
            {
                if (context.Database.GetPendingMigrations().Any())
                {
                    Console.WriteLine("--> Applying pending migrations...");
                    context.Database.Migrate();
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"--> Error applying migrations: {ex.Message}");
            }

            // Create a default HOST user if none exists
            var defaultHost = context.Users.FirstOrDefault(u => u.Email == "host@locavibe.com");
            if (defaultHost == null)
            {
                Console.WriteLine("--> Creating default host user...");
                defaultHost = new User
                {
                    Email = "host@locavibe.com",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("Host@123"),
                    FullName = "Super Host",
                    PhoneNumber = "0900000000",
                    Role = "HOST"
                };
                context.Users.Add(defaultHost);
                context.SaveChanges();

                var hostProfile = new HostProfile
                {
                    UserId = defaultHost.Id,
                    IdentityCardNumber = "000000000000",
                    BankAccountNumber = "123456789",
                    BankName = "Vietcombank",
                    IsVerified = true
                };
                context.HostProfiles.Add(hostProfile);
                context.SaveChanges();
                Console.WriteLine("--> Default host created successfully.");
            }

            if (!context.Vouchers.AsNoTracking().Any())
            {
                Console.WriteLine("--> Creating sample vouchers...");
                context.Vouchers.AddRange(
                    new Voucher
                    {
                        Code = "LOCAL10",
                        DiscountType = DiscountType.Percentage,
                        DiscountValue = 10,
                        MaxDiscountAmount = 50,
                        ExpiryDate = DateTime.UtcNow.AddMonths(6),
                        UsageLimit = 200,
                        UsedCount = 0,
                        IsActive = true
                    },
                    new Voucher
                    {
                        Code = "WELCOME25",
                        DiscountType = DiscountType.FixedAmount,
                        DiscountValue = 25,
                        MaxDiscountAmount = 0,
                        ExpiryDate = DateTime.UtcNow.AddMonths(3),
                        UsageLimit = 100,
                        UsedCount = 0,
                        IsActive = true
                    });
                context.SaveChanges();
                Console.WriteLine("--> Sample vouchers created successfully.");
            }

            // Avoid destructive reseeding when there are existing bookings.
            // Otherwise it causes FK conflicts (Bookings -> Properties) and also wipes in-progress payment tests.
            var hasBookings = context.Bookings.AsNoTracking().Any();
            if (hasBookings)
            {
                Console.WriteLine("--> Existing bookings detected. Skipping property reseed to avoid FK conflicts.");
                Console.WriteLine("--> Database Seeding process completed.");
                return;
            }

            // Re-seed only when safe (no bookings). Keep this idempotent and avoid throwing on FK constraints.
            Console.WriteLine("--> Clearing old property data to integrate real data...");
            try
            {
                context.Database.ExecuteSqlRaw("DELETE FROM [Reviews]");
                context.Database.ExecuteSqlRaw("DELETE FROM [Payments]");
                context.Database.ExecuteSqlRaw("DELETE FROM [Bookings]");
                context.Database.ExecuteSqlRaw("DELETE FROM [PropertyImages]");
                context.Database.ExecuteSqlRaw("DELETE FROM [PropertyAmenities]");
                context.Database.ExecuteSqlRaw("DELETE FROM [Properties]");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"--> Error clearing data for reseed: {ex.Message}");
                Console.WriteLine("--> Skipping property reseed.");
                Console.WriteLine("--> Database Seeding process completed.");
                return;
            }

            Console.WriteLine("--> Starting property seeding with real assets...");
            var uploadsDir = Path.Combine(webRootPath ?? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot"), "uploads");
            
            var imageFiles = Directory.Exists(uploadsDir) 
                ? Directory.GetFiles(uploadsDir, "Properties*.*").Select(Path.GetFileName).OfType<string>().ToList() 
                : new List<string>();

            if (!imageFiles.Any())
            {
                Console.WriteLine("--> WARNING: No property images found in wwwroot/uploads. Seeding might look plain.");
            }

            var random = new Random();
            var cities = new[] { "Da Nang", "Hanoi", "Ho Chi Minh", "Hoi An", "Nha Trang", "Da Lat" };
            var propertyTypes = new[] { "Villa", "Apartment", "Homestay", "Resort", "House" };
            var adjectives = new[] { "Luxury", "Cozy", "Modern", "Vintage", "Beautiful", "Spacious", "Peaceful" };
            
            var newProperties = new List<Property>();

            for (int i = 1; i <= 20; i++)
            {
                var city = cities[random.Next(cities.Length)];
                var type = propertyTypes[random.Next(propertyTypes.Length)];
                var adj = adjectives[random.Next(adjectives.Length)];

                var property = new Property
                {
                    HostId = defaultHost.Id,
                    Title = $"{adj} {type} in {city}",
                    Description = $"Experience the best of {city} in this amazing {type.ToLower()}. Perfectly located and beautifully furnished.",
                    Address = $"{random.Next(1, 999)} Main Street",
                    City = city,
                    PricePerNight = random.Next(30, 250),
                    MaxGuests = random.Next(2, 10),
                    Status = "Active",
                    CreatedAt = DateTime.UtcNow
                };

                newProperties.Add(property);
            }

            context.Properties.AddRange(newProperties);
            context.SaveChanges();
            Console.WriteLine($"--> Added 20 new properties.");

            // Assign random images and amenities
            foreach (var property in newProperties)
            {
                // Images
                if (imageFiles.Any())
                {
                    int imageCount = random.Next(2, 5);
                    for (int i = 0; i < imageCount; i++)
                    {
                        var randomImage = imageFiles[random.Next(imageFiles.Count)];
                        context.PropertyImages.Add(new PropertyImage
                        {
                            PropertyId = property.Id,
                            ImageUrl = $"/uploads/{randomImage}",
                            IsThumbnail = i == 0
                        });
                    }
                }

                // Amenities
                var allAmenities = new[] { "WiFi", "Pool", "Kitchen", "Air Conditioning", "Free Parking", "TV", "Washer" };
                var propertyAmenities = allAmenities.OrderBy(x => random.Next()).Take(random.Next(3, 6)).ToList();
                foreach (var amenity in propertyAmenities)
                {
                    context.PropertyAmenities.Add(new PropertyAmenity
                    {
                        PropertyId = property.Id,
                        AmenityName = amenity
                    });
                }
            }
            
            context.SaveChanges();
            Console.WriteLine("--> Property images and amenities seeded successfully.");

            Console.WriteLine("--> Database Seeding process completed.");
        }
    }
}
