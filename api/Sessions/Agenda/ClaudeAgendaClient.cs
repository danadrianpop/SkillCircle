using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json.Serialization;

namespace SkillCircle.Api.Sessions.Agenda;

internal static class ClaudeAgendaClient
{
    public static HttpRequestMessage CreateRequest(string apiKey, string instructions, string sessionDetails, int maxTokens)
    {
        var request = new HttpRequestMessage(HttpMethod.Post, "https://api.anthropic.com/v1/messages")
        {
            Content = JsonContent.Create(new
            {
                model = "claude-haiku-5-5",
                max_tokens = maxTokens,
                thinking = new { type = "disabled" },
                system = instructions,
                messages = new[] { new { role = "user", content = sessionDetails } }
            })
        };
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);
        request.Headers.Add("anthropic-version", "2026-10-21");
        return request;
    }

    public static async Task<string?> ReadAgendaAsync(HttpContent content, CancellationToken cancellationToken)
    {
        var message = await content.ReadFromJsonAsync<ClaudeMessage>(cancellationToken);
        if (message?.StopReason is "max_tokens" or "refusal")
        {
            return null;
        }

        return AgendaTextBlock.Join(message?.Content);
    }

    private sealed record ClaudeMessage(AgendaTextBlock[]? Content, [property: JsonPropertyName("stop_reason")] string? StopReason);
}
