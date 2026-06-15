namespace SecureChain.API.Middleware;

public class RequestLoggingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<RequestLoggingMiddleware> _logger;

    public RequestLoggingMiddleware(RequestDelegate next, ILogger<RequestLoggingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        var start = DateTime.UtcNow;

        await _next(context);

        var elapsed = (DateTime.UtcNow - start).TotalMilliseconds;
        _logger.LogInformation(
            "{Method} {Path} → {Status} in {Ms}ms | IP: {IP}",
            context.Request.Method,
            context.Request.Path,
            context.Response.StatusCode,
            (int)elapsed,
            context.Connection.RemoteIpAddress);
    }
}
