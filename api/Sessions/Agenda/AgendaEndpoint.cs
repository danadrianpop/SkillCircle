using System.Net;
using System.Text.Json;

namespace SkillCircle.Api.Sessions.Agenda;

internal sealed class AgendaEndpoint(HttpClient client, IConfiguration configuration, ILogger<AgendaEndpoint> logger)
{
    private const int MaxOutputTokens = 600;
    private const int MinutesPerDay = 24 * 60;

    public async Task<IResult> GenerateAsync(GenerateAgendaRequest request, CancellationToken cancellationToken)
    {
        var provider = request.Provider?.Trim().ToLowerInvariant() ?? string.Empty;
        var title = request.Title?.Trim() ?? string.Empty;
        var description = request.Description?.Trim() ?? string.Empty;
        var durationMinutes = request.DurationMinutes.GetValueOrDefault();
        var errors = new Dictionary<string, string[]>();

        if (provider is not ("mistral" or "claude"))
        {
            errors["provider"] = ["Choose Mistral or Claude."];
        }

        if (title.Length is 0 or > 200)
        {
            errors["title"] = ["Enter a title of up to 200 characters."];
        }

        if (description.Length is 0 or > 4000)
        {
            errors["description"] = ["Enter a description of up to 4,000 characters."];
        }

        if (durationMinutes <= 0)
        {
            errors["durationMinutes"] = ["Enter a positive whole number of minutes."];
        }

        if (errors.Count > 0)
        {
            return TypedResults.ValidationProblem(errors);
        }

        var prompt = configuration["Agenda:Prompt"];
        if (string.IsNullOrWhiteSpace(prompt))
        {
            return TypedResults.Problem(
                title: "The agenda prompt is not configured.",
                statusCode: StatusCodes.Status503ServiceUnavailable);
        }

        var isMistral = provider == "mistral";
        var (providerName, secretName) = isMistral ? ("Mistral", "Mistral:ApiKey") : ("Claude", "Anthropic:ApiKey");
        var apiKey = configuration[secretName]?.Trim();
        if (string.IsNullOrWhiteSpace(apiKey))
        {
            return TypedResults.Problem(
                title: $"{providerName} is not configured for agenda generation.",
                statusCode: StatusCodes.Status503ServiceUnavailable);
        }

        var fullDays = durationMinutes / MinutesPerDay;
        var remainingMinutes = durationMinutes % MinutesPerDay;
        var duration = fullDays switch
        {
            0 => $"{durationMinutes} minutes",
            _ when remainingMinutes == 0 => $"Exactly {fullDays} full workshop {(fullDays == 1 ? "day" : "days")}",
            _ => $"Exactly {fullDays + 1} workshop days, with at most {remainingMinutes} minutes on the final day"
        };
        var sessionDetails = $"""
            Title: {title}
            Description: {description}
            Duration: {duration}
            """;

        try
        {
            using var providerRequest = isMistral
                ? MistralAgendaClient.CreateRequest(apiKey, prompt, sessionDetails, MaxOutputTokens)
                : ClaudeAgendaClient.CreateRequest(apiKey, prompt, sessionDetails, MaxOutputTokens);
            using var response = await client.SendAsync(providerRequest, cancellationToken);

            if (!response.IsSuccessStatusCode)
            {
                logger.LogWarning("Agenda generation with {Provider} returned HTTP {StatusCode}.", providerName, (int)response.StatusCode);
                if (response.StatusCode == HttpStatusCode.PaymentRequired)
                {
                    return TypedResults.Problem(
                        title: $"{providerName} API usage is blocked by billing. Check your account or choose another provider.",
                        statusCode: StatusCodes.Status503ServiceUnavailable);
                }

                return ProviderFailure(providerName);
            }

            var agenda = isMistral
                ? await MistralAgendaClient.ReadAgendaAsync(response.Content, cancellationToken)
                : await ClaudeAgendaClient.ReadAgendaAsync(response.Content, cancellationToken);

            if (string.IsNullOrWhiteSpace(agenda))
            {
                logger.LogWarning("{Provider} did not return a complete agenda.", providerName);
                return ProviderFailure(providerName);
            }

            return TypedResults.Ok(new { provider, agenda = agenda.Trim() });
        }
        catch (OperationCanceledException) when (!cancellationToken.IsCancellationRequested)
        {
            return TypedResults.Problem(
                title: $"{providerName} took too long to generate an agenda.",
                statusCode: StatusCodes.Status504GatewayTimeout);
        }
        catch (Exception exception) when (exception is HttpRequestException or JsonException or NotSupportedException)
        {
            logger.LogWarning("Agenda generation with {Provider} failed ({ErrorType}).", providerName, exception.GetType().Name);
            return ProviderFailure(providerName);
        }
    }

    private static IResult ProviderFailure(string providerName) => TypedResults.Problem(
        title: $"{providerName} could not generate an agenda. Try again or choose another provider.",
        statusCode: StatusCodes.Status502BadGateway);
}

internal sealed record GenerateAgendaRequest(string? Provider, string? Title, string? Description, int? DurationMinutes);
