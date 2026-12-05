import java.util.List;

public class BookJsonTests {
    public static void main(String[] args) throws Exception {
        Check.test("to-json", () -> {
            Check.eq("{\"id\":7,\"title\":\"Dune\",\"available\":true}", BookJson.toJson(new Book(7, "Dune", true)), "toJson(Book 7, Dune, available)");
            Check.eq("{\"id\":12,\"title\":\"Emma\",\"available\":false}", BookJson.toJson(new Book(12, "Emma", false)), "toJson(Book 12, Emma, not available)");
        });
        Check.test("to-json-escape", () -> {
            Check.eq("{\"id\":8,\"title\":\"Say \\\"hi\\\"\",\"available\":true}", BookJson.toJson(new Book(8, "Say \"hi\"", true)), "toJson for a title with quotes");
            Check.eq("{\"id\":9,\"title\":\"C:\\\\books\",\"available\":true}", BookJson.toJson(new Book(9, "C:\\books", true)), "toJson for a title with a backslash");
        });
        Check.test("list-empty", () -> Check.eq("[]", BookJson.listToJson(List.of()), "listToJson(an empty list)"));
        Check.test("list-many", () -> {
            Check.eq("[{\"id\":1,\"title\":\"A\",\"available\":true}]", BookJson.listToJson(List.of(new Book(1, "A", true))), "listToJson(one book)");
            Check.eq("[{\"id\":1,\"title\":\"A\",\"available\":true},{\"id\":2,\"title\":\"B\",\"available\":false}]",
                    BookJson.listToJson(List.of(new Book(1, "A", true), new Book(2, "B", false))), "listToJson(two books)");
        });
        Check.test("from-json", () -> {
            Book b = BookJson.fromJson("{\"id\":9,\"title\":\"  Emma \"}");
            Check.ok(b != null, "fromJson returned null for a valid body");
            Check.eq(9L, b.getId(), "id read from {\"id\":9,...}");
            Check.eq("Emma", b.getTitle(), "title read from \"  Emma \" (trimmed)");
            Check.ok(b.isAvailable(), "a new book should be available");
        });
        Check.test("from-json-missing", () -> {
            Check.ok(BookJson.fromJson("{\"title\":\"No id\"}") == null, "fromJson without an id should return null");
            Check.ok(BookJson.fromJson("{\"id\":3}") == null, "fromJson without a title should return null");
            Check.ok(BookJson.fromJson("{\"id\":3,\"title\":\"   \"}") == null, "fromJson with a blank title should return null");
            Check.ok(BookJson.fromJson("{\"id\":\"3\",\"title\":\"Text id\"}") == null, "fromJson with the id as text, \"3\", should return null");
            Check.ok(BookJson.fromJson("not json") == null, "fromJson for text that is not JSON should return null");
        });
        Check.test("error-json", () -> {
            Check.eq("{\"error\":\"title is required\"}", BookJson.errorJson("title is required"), "errorJson(\"title is required\")");
            Check.eq("{\"error\":\"bad \\\"id\\\"\"}", BookJson.errorJson("bad \"id\""), "errorJson with quotes in the message");
        });
        Check.test("round-trip", () -> {
            Book back = BookJson.fromJson(BookJson.toJson(new Book(5, "The \"Best\" Book", true)));
            Check.ok(back != null, "reading back your own toJson output returned null");
            Check.eq("The \"Best\" Book", back.getTitle(), "title after toJson then fromJson");
        });
        Check.finish(args);
    }
}
