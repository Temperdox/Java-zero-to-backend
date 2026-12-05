import java.util.List;

public class BookJson {

    public static String toJson(Book book) {
        return "{\"id\":" + book.getId()
                + ",\"title\":" + JsonUtil.quote(book.getTitle())
                + ",\"available\":" + book.isAvailable() + "}";
    }

    public static String listToJson(List<Book> books) {
        StringBuilder json = new StringBuilder("[");
        for (int i = 0; i < books.size(); i++) {
            if (i > 0) {
                json.append(",");
            }
            json.append(toJson(books.get(i)));
        }
        return json.append("]").toString();
    }

    public static Book fromJson(String json) {
        Long id = JsonUtil.readLong(json, "id");
        String title = JsonUtil.readString(json, "title");
        if (id == null || title == null || title.isBlank()) {
            return null;
        }
        return new Book(id, title.trim(), true);
    }

    public static String errorJson(String message) {
        return "{\"error\":" + JsonUtil.quote(message) + "}";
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
