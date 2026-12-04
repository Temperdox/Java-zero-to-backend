import java.util.ArrayList;
import java.util.List;

public class Router {

    private final List<String> items = new ArrayList<>(List.of("Notebook", "Pencil"));

    // Routes to build:
    //   GET  /health       -> 200 {"status":"ok"}
    //   GET  /items        -> 200 ["Notebook","Pencil"]   (a JSON array of every item)
    //   POST /items        -> body {"name":"Eraser"}: add it, return 201 {"name":"Eraser"}
    //                         missing or blank name: 400 {"error":"name is required"}
    //   GET  /items/{n}    -> 200 {"name":"..."} for item number n (counting from 0)
    //                         n out of range: 404, n not a number: 400
    //   A known path with the wrong method -> 405
    //   Any other path     -> 404 {"error":"not found"}
    public Response handle(Request request) {
        // TODO
        return new Response(501, "{\"error\":\"not implemented\"}");
    }

    public static void main(String[] args) {
        Router router = new Router();
        System.out.println(router.handle(new Request("GET", "/health", "")));
        System.out.println(router.handle(new Request("POST", "/items", "{\"name\":\"Eraser\"}")));
        System.out.println(router.handle(new Request("GET", "/items", "")));
        System.out.println(router.handle(new Request("GET", "/items/7", "")));
    }
}
