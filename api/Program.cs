using System.Text.Json;

var builder = WebApplication.CreateBuilder(args);
var origins = (builder.Configuration["PortfolioOrigins"] ?? "http://localhost:5173")
    .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
builder.Services.AddCors(options => options.AddDefaultPolicy(policy =>
    policy.WithOrigins(origins).WithMethods("GET").AllowAnyHeader()));

var app = builder.Build();
app.UseCors();
var path = Path.Combine(AppContext.BaseDirectory, "data", "projects.json");
var projects = JsonSerializer.Deserialize<Project[]>(File.ReadAllText(path), new JsonSerializerOptions(JsonSerializerDefaults.Web))
    ?? throw new InvalidDataException("Missing portfolio projects.");

app.MapGet("/api/projects", () => projects);
app.MapGet("/api/projects/{id}", (string id) =>
    projects.FirstOrDefault(project => project.Id == id) is { } project
        ? Results.Ok(project) : Results.NotFound());
app.Run();

record Project(string Id, string Company, string Sector, string Title, string Summary,
    string[] Tags, string Role, string Date, string Problem, string Implementation, string Result);
