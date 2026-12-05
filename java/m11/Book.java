/**
 * Provided: one book in a small library. Read-only for this exercise.
 */
public class Book {

    private final long id;
    private final String title;
    private final boolean available;

    public Book(long id, String title, boolean available) {
        this.id = id;
        this.title = title;
        this.available = available;
    }

    public long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public boolean isAvailable() {
        return available;
    }
}
