namespace SkillCircle.Api.Sessions.Agenda;

internal sealed record AgendaTextBlock(string? Type, string? Text)
{
    public static string Join(AgendaTextBlock[]? blocks) => string.Join('\n',
        (blocks ?? []).Where(block => block.Type == "text" && !string.IsNullOrWhiteSpace(block.Text))
            .Select(block => block.Text));
}
