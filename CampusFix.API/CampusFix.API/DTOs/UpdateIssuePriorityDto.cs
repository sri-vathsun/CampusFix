
using System.ComponentModel.DataAnnotations;
using CampusFix.API.Enums;

namespace CampusFix.API.DTOs
{
    public class UpdateIssuePriorityDto
    {
        [Required]
        [EnumDataType(typeof(IssuePriority))]
        public IssuePriority Priority { get; set; }
    }
}
