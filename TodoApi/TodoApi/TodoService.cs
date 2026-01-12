using TodoApi;

namespace TodoApi;

public class TodoService
{
    private List<TodoItem> _todoItems = new();

    public IEnumerable<TodoItem> GetAll() => _todoItems;

    public TodoItem? GetById(int id)
    {
        return _todoItems.FirstOrDefault(t => t.Id == id);
    }

    public TodoItem? Create(string title)
    {
        if (string.IsNullOrWhiteSpace(title))
        {
            return null;
        }

        var newId = _todoItems.Count > 0 ? _todoItems.Max(t => t.Id) + 1 : 1;
        var newTodo = new TodoItem(title) { Id = newId };
        _todoItems.Add(newTodo);
        return newTodo;
    }

    public TodoItem? Update(int id, string? title, bool? completed)
    {
        var todo = _todoItems.Find(t => t.Id == id);
        if (todo == null) return null;

        if (title != null) todo.Title = title;
        if (completed.HasValue) todo.IsDone = completed.Value;

        return todo;
    }

    public bool Delete(int id)
    {
        var todo = _todoItems.Find(t => t.Id == id);
        if (todo == null) return false;
        
        _todoItems.Remove(todo);
        return true;
    }
}