public class HiddenTests {
    static Response call(String method, String path, String body) {
        return new Router().handle(new Request(method, path, body));
    }

    public static void main(String[] args) throws Exception {
        Check.test("health", () -> {
            Response r = call("GET", "/health", "");
            Check.eq(200, r.status(), "status of GET /health");
            Check.eq("ok", JsonUtil.readString(r.body(), "status"), "\"status\" in the body of GET /health");
        });
        Check.test("list", () -> {
            Response r = call("GET", "/items", "");
            Check.eq(200, r.status(), "status of GET /items");
            Check.eq("[\"Notebook\",\"Pencil\"]", r.body().replace(" ", ""), "body of GET /items");
        });
        Check.test("post", () -> {
            Router router = new Router();
            Response r = router.handle(new Request("POST", "/items", "{\"name\":\"Eraser\"}"));
            Check.eq(201, r.status(), "status of POST /items");
            Check.eq("Eraser", JsonUtil.readString(r.body(), "name"), "\"name\" in the body of POST /items");
            Response list = router.handle(new Request("GET", "/items", ""));
            Check.ok(list.body().contains("\"Eraser\""), "GET /items should include \"Eraser\" after it was added.");
        });
        Check.test("post-invalid", () -> {
            Check.eq(400, call("POST", "/items", "{}").status(), "status of POST /items with no name");
            Check.eq(400, call("POST", "/items", "{\"name\":\"  \"}").status(), "status of POST /items with a blank name");
            Check.eq(400, call("POST", "/items", "").status(), "status of POST /items with an empty body");
        });
        Check.test("get-one", () -> {
            Response r = call("GET", "/items/1", "");
            Check.eq(200, r.status(), "status of GET /items/1");
            Check.eq("Pencil", JsonUtil.readString(r.body(), "name"), "\"name\" in GET /items/1");
        });
        Check.test("get-one-errors", () -> {
            Check.eq(404, call("GET", "/items/7", "").status(), "status of GET /items/7");
            Check.eq(404, call("GET", "/items/-1", "").status(), "status of GET /items/-1");
            Check.eq(400, call("GET", "/items/abc", "").status(), "status of GET /items/abc");
        });
        Check.test("not-found", () -> Check.eq(404, call("GET", "/unknown", "").status(), "status of GET /unknown"));
        Check.test("wrong-method", () -> {
            Check.eq(405, call("DELETE", "/items", "").status(), "status of DELETE /items");
            Check.eq(405, call("POST", "/health", "").status(), "status of POST /health");
        });
        Check.finish(args);
    }
}
