using System;
using System.Collections.Generic;

namespace TripLucky.Api.DTOs
{
    public class PropertyCreateRequest
    {
        public string Title { get; set; } = null!;
        public string? Description { get; set; }
        public string Address { get; set; } = null!;
        public string City { get; set; } = null!;
        public decimal PricePerNight { get; set; }
        public int MaxGuests { get; set; }
        public List<string> Amenities { get; set; } = new List<string>();
    }

    public class PropertySearchRequest
    {
        public string? City { get; set; }
        public DateOnly? CheckInDate { get; set; }
        public DateOnly? CheckOutDate { get; set; }
        public int? Guests { get; set; }
        public decimal? MinPrice { get; set; }
        public decimal? MaxPrice { get; set; }
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 10;
    }

    public class PagedResponse<T>
    {
        public int PageNumber { get; set; }
        public int PageSize { get; set; }
        public int TotalRecords { get; set; }
        public int TotalPages { get; set; }
        public List<T> Data { get; set; } = new List<T>();
    }
}
