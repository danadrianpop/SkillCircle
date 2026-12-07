using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace SkillCircle.Api.Sessions.Agenda;

internal static class MistralAgendaClient
{
    public static HttpRequestMessage CreateRequest(string apiKey, string instructions, string sessionDetails, int maxTokens)
    {
        var request = new HttpRequestMessage(HttpMethod.Post, "https://api.mistral.ai/v1/chat/completions")
        {
            Content = JsonContent.Create(new
            {
                model = "mistral-small-latest",
                max_tokens = maxTokens,
                messages = new[]
                {
                    new { role = "system", content = instructions },
                    new { role = "user", content = sessionDetails }
                }
            })
        };
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);
        return request;
    }

    public static async Task<string?> ReadAgendaAsync(HttpContent content, CancellationToken cancellationToken)
    {
        var completion = await content.ReadFromJsonAsync<MistralCompletion>(cancellationToken);
        var choice = completion?.Choices?.FirstOrDefault();
        if (choice?.FinishReason is "length" or "content_filter" || choice?.Message is null)
        {
            return null;
        }

        var message = choice.Message.Content;
        return message.ValueKind switch
        {
            JsonValueKind.String => message.GetString(),
            JsonValueKind.Array => AgendaTextBlock.Join(message.Deserialize<AgendaTextBlock[]>(JsonSerializerOptions.Web)),
            _ => null
        };
    }

    private sealed record MistralCompletion(MistralChoice[]? Choices);
    private sealed record MistralChoice(MistralMessage? Message, [property: JsonPropertyName("finish_reason")] string? FinishReason);
    private sealed record MistralMessage(JsonElement Content);
}
