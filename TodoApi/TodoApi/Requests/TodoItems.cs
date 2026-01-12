namespace TodoApi.Requests;

public record CreateTodoItemRequest(string Title);
public record UpdateTodoItemRequest(int Id, string? Title, bool? IsComplete);
public record DeleteTodoItemRequest(int Id);