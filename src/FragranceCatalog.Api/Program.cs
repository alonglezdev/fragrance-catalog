using FragranceCatalog.Api;
using FragranceCatalog.Infrastructure;

var builder = WebApplication.CreateBuilder(args);

builder.Services
    .AddInfrastructure(builder.Configuration)
    .AddApi(builder.Configuration);

var app = builder.Build();

app.UseApi();
app.MapApiEndpoints();

app.Run();
