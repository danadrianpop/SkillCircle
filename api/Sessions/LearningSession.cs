namespace SkillCircle.Api.Sessions;

public sealed class LearningSession
{
    public int Id { get; set; }
    public required string Title { get; set; }
    public required string Description { get; set; }
    public DateTime StartsAtUtc { get; set; }
    public int DurationMinutes { get; set; }
    public string? Agenda { get; set; }
}
