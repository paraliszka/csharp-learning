using TodoApi;
using TodoApi.Requests;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddSingleton<TodoService>();
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors();
app.UseStaticFiles();

app.MapGet("/todos", (TodoService service) => service.GetAll());

app.MapPost("/todos", (CreateTodoItemRequest request, TodoService service) =>
{
    var newTodo = service.Create(request.Title);
    return newTodo != null 
        ? Results.Created($"/todos/{newTodo.Id}", newTodo)
        : Results.BadRequest("Title cannot be empty");
});

app.MapPut("/todos/{id}", (int id, UpdateTodoItemRequest request, TodoService service) =>
{
    var updated = service.Update(id, request.Title, request.IsComplete);
    return updated != null ? Results.Ok(updated) : Results.NotFound();
});

app.MapDelete("/todos/{id}", (int id, TodoService service) =>
{
    var deleted = service.Delete(id);
    return deleted ? Results.NoContent() : Results.NotFound();
});

app.MapFallbackToFile("index.html");

app.UseHttpsRedirection();

app.Run();
