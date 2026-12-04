import java.util.ArrayList;
import java.util.List;

public class Router {

    private final List<String> items = new ArrayList<>(List.of("Notebook", "Pencil"));

    public Response handle(Request request) {
        String method = request.method();
        String path = request.path();
        if (path.equals("/health")) {
            return method.equals("GET") ? new Response(200, "{\"status\":\"ok\"}") : methodNotAllowed();
        }
        if (path.equals("/items")) {
            return switch (method) {
                case "GET" -> new Response(200, listItems());
                case "POST" -> addItem(request.body());
                default -> methodNotAllowed();
            };
        }
        if (path.startsWith("/items/")) {
            if (!method.equals("GET")) {
                return methodNotAllowed();
            }
            return getItem(path.substring("/items/".length()));
        }
        return new Response(404, "{\"error\":\"not found\"}");
    }

    private String listItems() {
        List<String> quoted = new ArrayList<>();
        for (String item : items) {
            quoted.add(JsonUtil.quote(item));
        }
        return "[" + String.join(",", quoted) + "]";
    }

    private Response addItem(String body) {
        String name = JsonUtil.readString(body, "name");
        if (name == null || name.isBlank()) {
            return new Response(400, "{\"error\":\"name is required\"}");
        }
        items.add(name);
        return new Response(201, "{\"name\":" + JsonUtil.quote(name) + "}");
    }

    private Response getItem(String text) {
        int index;
        try {
            index = Integer.parseInt(text);
        } catch (NumberFormatException e) {
            return new Response(400, "{\"error\":\"item number must be a number\"}");
        }
        if (index < 0 || index >= items.size()) {
            return new Response(404, "{\"error\":\"not found\"}");
        }
        return new Response(200, "{\"name\":" + JsonUtil.quote(items.get(index)) + "}");
    }

    private Response methodNotAllowed() {
        return new Response(405, "{\"error\":\"method not allowed\"}");
    }

    public static void main(String[] args) {
        Router router = new Router();
        System.out.println(router.handle(new Request("GET", "/health", "")));
        System.out.println(router.handle(new Request("POST", "/items", "{\"name\":\"Eraser\"}")));
        System.out.println(router.handle(new Request("GET", "/items", "")));
        System.out.println(router.handle(new Request("GET", "/items/7", "")));
    }
}
