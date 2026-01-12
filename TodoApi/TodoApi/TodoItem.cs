namespace TodoApi;

public class TodoItem
{
    public int Id { get; set; }
    public string Title { get; set; }
    public bool IsDone  { get; set; }
    public DateTime CreatedAt { get; }
    
    public TodoItem(string title)
    {
        Title = title;
        CreatedAt = DateTime.UtcNow;
    }
}