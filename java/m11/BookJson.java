import java.util.List;

public class BookJson {

    // Turns one book into a JSON object, with the keys in this order:
    //   {"id":7,"title":"Dune","available":true}
    // Numbers and true/false go in as they are. Text must go through JsonUtil.quote(...),
    // which adds the double quotes and escapes any quote or backslash inside the title.
    public static String toJson(Book book) {
        // TODO
        return "";
    }

    // Turns a list of books into a JSON array of book objects, separated by commas:
    //   [{"id":1,...},{"id":2,...}]
    // An empty list is []. Use a loop, and call toJson for each book.
    public static String listToJson(List<Book> books) {
        // TODO
        return "";
    }

    // Reads a book from a request body such as {"id":7,"title":"  Dune "}.
    // Use JsonUtil.readLong(json, "id") and JsonUtil.readString(json, "title"): each returns null
    // when the key is missing or holds the wrong kind of value.
    // Trim the title. Return null when the id is missing, or the title is missing or blank.
    // A new book is always available.
    public static Book fromJson(String json) {
        // TODO
        return null;
    }

    // Builds the error body an API sends back: {"error":"title is required"}.
    // The message is text, so quote it too.
    public static String errorJson(String message) {
        // TODO
        return "";
    }

    public static void main(String[] args) {
        Book dune = new Book(7, "Dune", true);
        Book quote = new Book(8, "Say \"hi\"", false);
        System.out.println(toJson(dune));
        System.out.println(listToJson(List.of(dune, quote)));
        System.out.println(listToJson(List.of()));
        Book read = fromJson("{\"id\":9,\"title\":\"  Emma \"}");
        System.out.println(read == null ? "null" : toJson(read));
        System.out.println(fromJson("{\"title\":\"No id\"}"));
        System.out.println(errorJson("title is required"));
    }
}
