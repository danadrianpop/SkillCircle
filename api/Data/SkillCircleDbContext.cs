using Microsoft.EntityFrameworkCore;
using SkillCircle.Api.Sessions;

namespace SkillCircle.Api.Data;

public sealed class SkillCircleDbContext(DbContextOptions<SkillCircleDbContext> options) : DbContext(options)
{
    public DbSet<LearningSession> LearningSessions => Set<LearningSession>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<LearningSession>()
            .Property(session => session.StartsAtUtc)
            .HasConversion(
                value => value.ToUniversalTime(),
                value => DateTime.SpecifyKind(value, DateTimeKind.Utc));
    }
}
