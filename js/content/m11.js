export default {
  id: 11,
  imageAlt: 'A restaurant server carrying plates of food between diners and the open kitchen.',
  intro: `<p>This module covers how backend APIs work: requests, headers, routes, JSON bodies and HTTP status codes. It takes about an hour. Afterward, you will be able to read an HTTP request and its Authorization header, write and read JSON safely in Java, send each request to the right handler, and return JSON with an accurate status code. You will build the JSON layer for a small library of books, then a router that answers GET and POST, the same two jobs the capstone backend does.</p>`,
  outcomes: [
    'Describe the parts of an HTTP request and response, including headers',
    'Read and write JSON objects, arrays and the six kinds of value',
    'Turn Java objects and lists into valid JSON, and reject bad JSON input',
    'Route requests by method and path',
    'Return JSON with the correct status code for each outcome',
  ],
  sections: [
    {
      h: 'Why APIs exist',
      body: [
        `<p>A restaurant server takes an order from the table, carries it to the kitchen and brings back the result. Diners never enter the kitchen. An <strong>API</strong> (application programming interface) plays the server's role between a front end, such as a website or phone app, and the backend that holds the data and the rules. Because the front end only sees requests and responses, the backend can change its internals freely.</p>`,
      ],
    },
    {
      h: 'Requests and responses',
      body: [
        `<p>An HTTP request has a <strong>method</strong> that states the intent, a <strong>path</strong> that names the resource, optional <strong>headers</strong>, and an optional <strong>body</strong>. The common methods are GET (read), POST (create), PUT (replace) and DELETE (remove). The response carries a <strong>status code</strong> and usually a body.</p>`,
        `<table class="w3-table data-table"><caption>Status codes used in this course</caption><thead><tr><th scope="col">Code</th><th scope="col">Meaning</th></tr></thead><tbody><tr><td>200 OK</td><td>The request worked</td></tr><tr><td>201 Created</td><td>Something new was created</td></tr><tr><td>204 No Content</td><td>It worked and there is nothing to return</td></tr><tr><td>400 Bad Request</td><td>The input is invalid</td></tr><tr><td>401 Unauthorized</td><td>The caller is not authenticated</td></tr><tr><td>404 Not Found</td><td>The resource does not exist</td></tr><tr><td>405 Method Not Allowed</td><td>The path exists, but not with this method</td></tr><tr><td>409 Conflict</td><td>The request clashes with existing data</td></tr><tr><td>500 Server Error</td><td>Something failed on the server</td></tr></tbody></table>`,
        `<p>Codes in the 400s say the client should change its request; codes in the 500s say the server failed. Accurate codes let front ends react correctly, for example by showing a validation message for 400 and a sign-in page for 401.</p>`,
      ],
    },
    {
      h: 'Headers and the Authorization header',
      body: [
        `<p><strong>Headers</strong> are extra name and value pairs sent with a request, such as <code>Content-Type: application/json</code>, which says the body is JSON. Header names ignore upper and lower case, so <code>authorization</code> and <code>Authorization</code> are the same header.</p>`,
        `<p>The header that matters most to a backend is <code>Authorization</code>. After a user logs in, the front end sends a token with every request as <code>Authorization: Bearer &lt;token&gt;</code>. The backend reads the header, checks that it starts with <code>Bearer </code>, takes the rest as the token and verifies it. A missing header, a different scheme or a bad token all mean the same answer: 401 Unauthorized. Module 12 shows how to sign and verify the token itself; the capstone puts both together.</p>`,
        { code: String.raw`java.util.Map<String, String> headers = java.util.Map.of("Authorization", "Bearer abc.def.ghi");
String auth = headers.get("Authorization");
String token = null;
if (auth != null && auth.startsWith("Bearer ")) {
    token = auth.substring("Bearer ".length()).trim();
}
System.out.println(token == null ? "401: no token" : "token: " + token);   // token: abc.def.ghi`, mode: 'stmt' },
        { deeper: `<p>A 204 No Content response, such as the answer to a successful DELETE, has an empty body: send <code>""</code>, not <code>{}</code>. The status code alone tells the front end it worked.</p>` },
      ],
    },
    {
      h: 'The shape of JSON',
      body: [
        `<p>A front end written in JavaScript and a backend written in Java cannot share objects directly: each language stores data in its own way. They need a common format that both can produce and read. <strong>JSON</strong> (JavaScript Object Notation) is that format for most web APIs. It is plain text, so it travels over HTTP, it is easy for people to read, and every mainstream language can read and write it.</p>`,
        `<p>Every request body the capstone receives, and every response it sends, is JSON. When the TaskBoard front end creates a task, it sends <code>{"title":"Pack bags"}</code>, and your backend answers with <code>{"id":1,"title":"Pack bags","done":false}</code>.</p>`,
        `<p>JSON has two structures. An <strong>object</strong> is a set of key and value pairs in braces, <code>{"title":"Dune","pages":412}</code>. Keys are always text in double quotes, a colon separates each key from its value, and commas separate the pairs. An <strong>array</strong> is an ordered list of values in brackets, <code>["Dune","Emma"]</code>.</p>`,
        `<div class="table-scroll"><table class="w3-table data-table"><caption>The six kinds of JSON value</caption><thead><tr><th scope="col">Kind</th><th scope="col">Example</th><th scope="col">Java type it usually becomes</th></tr></thead><tbody>
          <tr><th scope="row">String</th><td><code>"Dune"</code></td><td><code>String</code></td></tr>
          <tr><th scope="row">Number</th><td><code>412</code>, <code>4.5</code></td><td><code>long</code> or <code>double</code></td></tr>
          <tr><th scope="row">Boolean</th><td><code>true</code>, <code>false</code></td><td><code>boolean</code></td></tr>
          <tr><th scope="row">Null</th><td><code>null</code></td><td><code>null</code></td></tr>
          <tr><th scope="row">Object</th><td><code>{"id":7}</code></td><td>An object of your class, or a <code>Map</code></td></tr>
          <tr><th scope="row">Array</th><td><code>[1,2,3]</code></td><td>A <code>List</code></td></tr>
        </tbody></table></div>`,
        `<p>Objects and arrays can hold each other, so JSON describes nested data naturally. JSON is strict: text needs double quotes, never single quotes; there are no comments; and a comma after the last item is an error. <code>"412"</code> in quotes is text, not a number, which matters when your code expects a number.</p>`,
        { code: String.raw`String book = """
        {
          "id": 7,
          "title": "Dune",
          "available": true,
          "tags": ["classic", "science fiction"],
          "author": { "name": "Frank Herbert" }
        }""";
System.out.println(book);`, mode: 'stmt' },
      ],
    },
    {
      h: 'Writing JSON from Java',
      body: [
        `<p>To send an object as JSON, build the text one value at a time. Numbers and booleans go in as they are, because Java prints them exactly as JSON writes them. <strong>Text must be quoted and escaped</strong>: a title such as <code>Say "hi"</code> contains quotes that would otherwise end the JSON string early and break the whole document. Inside JSON, a quote is written <code>\\"</code> and a backslash <code>\\\\</code>.</p>`,
        `<p>This course provides <code>JsonUtil.quote(text)</code>, which adds the surrounding quotes and escapes everything inside. Always use it for text; never paste text between quotes yourself. For a list, loop over the items and put a comma <em>between</em> them, never after the last one.</p>`,
        { code: String.raw`String title = "Say \"hi\"";
int pages = 96;
String json = "{\"title\":" + JsonUtil.quote(title) + ",\"pages\":" + pages + "}";
System.out.println(json);   // {"title":"Say \"hi\"","pages":96}

java.util.List<String> names = java.util.List.of("Dune", "Emma");
StringBuilder array = new StringBuilder("[");
for (int i = 0; i < names.size(); i++) {
    if (i > 0) {
        array.append(",");
    }
    array.append(JsonUtil.quote(names.get(i)));
}
array.append("]");
System.out.println(array);  // ["Dune","Emma"]`, mode: 'stmt', needs: ['JsonUtil'] },
        { deeper: `<p><code>StringBuilder</code> builds text in place, so a loop that appends many pieces does not create a new <code>String</code> on every step. Production code rarely writes JSON by hand: libraries such as Jackson and Gson turn objects into JSON, and back, automatically. Writing it yourself once shows you exactly what those libraries do, and why escaping matters.</p>` },
      ],
    },
    {
      h: 'Reading JSON in Java',
      body: [
        `<p>A request body arrives as one <code>String</code>. <code>JsonUtil.readString(json, key)</code> returns the text value for a key, and <code>JsonUtil.readLong(json, key)</code> returns a whole number. Both return <code>null</code> when the key is missing or holds the wrong kind of value, for example <code>"7"</code> in quotes where a number belongs. <code>JsonUtil.parse(json)</code> returns every field as a <code>Map</code>.</p>`,
        `<p>Never trust a body. It may be empty, missing a field, or not JSON at all, and JsonUtil returns <code>null</code> or an empty map rather than crashing. <strong>Check every value before you use it</strong>, and answer bad input with a 400 response and a JSON error message, such as <code>{"error":"title is required"}</code>.</p>`,
        { code: String.raw`String body = "{\"id\":7,\"title\":\"  Dune \"}";
Long id = JsonUtil.readLong(body, "id");            // 7
String title = JsonUtil.readString(body, "title");  // "  Dune "
Long missing = JsonUtil.readLong(body, "pages");    // null: there is no "pages" key
if (id == null || title == null || title.isBlank()) {
    System.out.println("{\"error\":\"id and title are required\"}");
} else {
    System.out.println("Book " + id + ": " + title.trim() + ", pages: " + missing);
}`, mode: 'stmt', needs: ['JsonUtil'] },
      ],
    },
    {
      h: 'Routing',
      body: [
        `<p>A <strong>router</strong> looks at the method and path and calls the code responsible. Check the path first, then the method, so a known path with the wrong method returns 405 rather than 404. Paths such as <code>/items/2</code> carry a parameter in the path itself.</p>`,
        { code: String.raw`record Req(String method, String path) {
}

public class MiniRouter {
    static int route(Req r) {
        if (r.path().equals("/status")) {
            return r.method().equals("GET") ? 200 : 405;
        }
        if (r.path().startsWith("/orders/")) {
            String id = r.path().substring("/orders/".length());
            return id.matches("\\d+") ? 200 : 400;
        }
        return 404;
    }

    public static void main(String[] args) {
        System.out.println(route(new Req("GET", "/status")));     // 200
        System.out.println(route(new Req("POST", "/status")));    // 405
        System.out.println(route(new Req("GET", "/orders/x")));   // 400
        System.out.println(route(new Req("GET", "/missing")));    // 404
    }
}`, mode: 'file', file: 'MiniRouter.java' },
        { deeper: `<p>A browser page cannot open a network port, so this course calls your handler directly with <code>Request</code> objects, which is also how unit tests exercise real web frameworks. In production, a server such as the JDK's built-in <code>com.sun.net.httpserver.HttpServer</code>, or frameworks such as Spring Boot and Javalin, parse raw HTTP into request objects and pass them to handlers like yours.</p>` },
      ],
    },
  ],
  tasks: [
    {
      id: 'bookjson',
      title: 'Exercise: the JSON layer for a library',
      brief: `<p>Complete the four methods in <code>BookJson</code>. A <code>Book</code> has an id, a title and whether it is available (see the read-only <code>Book</code> tab). <code>JsonUtil</code> is provided too.</p><ul><li><code>toJson(book)</code> returns <code>{"id":7,"title":"Dune","available":true}</code>, with the keys in that order. <strong>Quote the title with <code>JsonUtil.quote</code></strong>, so titles with quotes or backslashes stay valid.</li><li><code>listToJson(books)</code> returns a JSON array of book objects separated by commas, and <code>[]</code> for an empty list. <strong>Use a loop</strong>, and call your <code>toJson</code> for each book.</li><li><code>fromJson(json)</code> reads a body such as <code>{"id":9,"title":"  Emma "}</code> with <strong><code>JsonUtil.readLong</code> and <code>JsonUtil.readString</code></strong>, trims the title, and returns a new, available <code>Book</code>. It returns <code>null</code> when the id is missing or not a number, or the title is missing or blank.</li><li><code>errorJson(message)</code> returns <code>{"error":"..."}</code> with the message quoted.</li></ul><p>These are the same steps the capstone takes for every task it stores and returns.</p>`,
      files: ['BookJson.java'],
      provided: ['Book.java', 'common/JsonUtil.java'],
      test: 'BookJsonTests',
      run: 'BookJson',
      requires: [
        { id: 'uses-quote', method: 'toJson', pattern: String.raw`\bJsonUtil\s*\.\s*quote\s*\(`, msg: 'Put the title into the JSON with JsonUtil.quote(book.getTitle()), so quotes and backslashes are escaped.' },
        { id: 'uses-loop', method: 'listToJson', pattern: String.raw`\b(for|while)\s*\(`, msg: 'Build the array in listToJson with a loop over the books.' },
        { id: 'uses-read', method: 'fromJson', pattern: String.raw`\bJsonUtil\s*\.\s*readLong\s*\([\s\S]*\bJsonUtil\s*\.\s*readString\s*\(|\bJsonUtil\s*\.\s*readString\s*\([\s\S]*\bJsonUtil\s*\.\s*readLong\s*\(`, msg: 'Read the body in fromJson with JsonUtil.readLong(json, "id") and JsonUtil.readString(json, "title").' },
      ],
      checks: {
        'uses-quote': 'toJson quotes the title with JsonUtil.quote',
        'uses-loop': 'listToJson builds the array with a loop',
        'uses-read': 'fromJson reads fields with JsonUtil.readLong and readString',
        'to-json': 'toJson writes the id, title and availability',
        'to-json-escape': 'Titles with quotes and backslashes stay valid JSON',
        'list-empty': 'An empty list is []',
        'list-many': 'Books are separated by commas, with none after the last',
        'from-json': 'fromJson reads the id and a trimmed title',
        'from-json-missing': 'Missing, blank or wrongly typed fields give null',
        'error-json': 'errorJson quotes the message',
        'round-trip': 'A book survives toJson then fromJson',
      },
      hints: [
        'toJson joins pieces of text: "{\\"id\\":" + book.getId() + ",\\"title\\":" + ... + "}". In Java source, a quote inside a string is written \\".',
        'listToJson: start a StringBuilder with "[", loop with an index, append "," before every book except the first, then append "]". fromJson: if (id == null || title == null || title.isBlank()) return null;',
        'toJson: return "{\\"id\\":" + book.getId() + ",\\"title\\":" + JsonUtil.quote(book.getTitle()) + ",\\"available\\":" + book.isAvailable() + "}";  fromJson ends with return new Book(id, title.trim(), true);',
      ],
    },
    {
      id: 'router',
      title: 'Exercise: a router that answers GET and POST',
      brief: `<p>Complete <code>Router.handle</code>. The <code>Request</code>, <code>Response</code> and <code>JsonUtil</code> classes are provided (see the read-only tabs).</p><ul><li><code>GET /health</code>: 200 with <code>{"status":"ok"}</code></li><li><code>GET /items</code>: 200 with a JSON array of every item, starting as <code>["Notebook","Pencil"]</code></li><li><code>POST /items</code> with <code>{"name":"Eraser"}</code>: add it and return 201 with <code>{"name":"Eraser"}</code>; a missing or blank name returns 400</li><li><code>GET /items/{n}</code>: 200 with <code>{"name":"..."}</code> for item n, counting from 0; out of range returns 404; not a number returns 400</li><li>A known path with the wrong method returns 405; any other path returns 404</li></ul>`,
      files: ['Router.java'],
      provided: ['Request.java', 'Response.java', 'common/JsonUtil.java'],
      test: 'HiddenTests',
      run: 'Router',
      checks: {
        'health': 'GET /health returns 200 and status ok',
        'list': 'GET /items returns the items as a JSON array',
        'post': 'POST /items adds an item and returns 201',
        'post-invalid': 'POST /items without a name returns 400',
        'get-one': 'GET /items/1 returns the second item',
        'get-one-errors': 'GET /items/{n} returns 404 or 400 for bad numbers',
        'not-found': 'Unknown paths return 404',
        'wrong-method': 'Wrong methods on known paths return 405',
      },
      hints: [
        'Handle each path in turn with if (path.equals(...)), and inside each one check the method. For /items/{n}, use path.startsWith("/items/") and substring to get n.',
        'Build the array by quoting each item with JsonUtil.quote and joining them with commas: "[" + String.join(",", quotedItems) + "]". Use Integer.parseInt inside try/catch to turn n into a number.',
        'POST: String name = JsonUtil.readString(request.body(), "name"); if (name == null || name.isBlank()) return new Response(400, "{\\"error\\":\\"name is required\\"}"); items.add(name); return new Response(201, "{\\"name\\":" + JsonUtil.quote(name) + "}");',
      ],
    },
  ],
  quiz: [
    {
      q: 'A client sends POST /items with a valid body and the item is created. Which status code fits best?',
      options: [
        { t: '200 OK', why: 'Not quite. It is acceptable, but 201 says more precisely that something was created.' },
        { t: '201 Created', why: 'Correct.' },
        { t: '204 No Content', why: 'Not quite. 204 means there is no body, but the new item is usually returned.' },
      ],
      answer: 1,
    },
    {
      q: 'The path /items exists, but the request uses DELETE, which it does not support. Which code?',
      options: [
        { t: '404 Not Found', why: 'Not quite. The path does exist.' },
        { t: '400 Bad Request', why: 'Not quite. The body is not the problem; the method is.' },
        { t: '405 Method Not Allowed', why: 'Correct.' },
      ],
      answer: 2,
    },
    {
      q: 'Which of these is valid JSON?',
      options: [
        { t: `{'title': 'Dune'}`, why: 'Not quite. JSON needs double quotes around keys and text; single quotes are not allowed.' },
        { t: '{"title": "Dune", "pages": 412}', why: 'Correct. Keys and text use double quotes, and the number needs none.' },
        { t: '{"title": "Dune", "pages": 412,}', why: 'Not quite. A comma after the last pair is an error in JSON.' },
      ],
      answer: 1,
    },
    {
      q: 'A book title is Say "hi". Why build the JSON with JsonUtil.quote(title) instead of "\\"" + title + "\\""?',
      options: [
        { t: 'quote() is faster', why: 'Not quite. Speed is not the issue; correctness is.' },
        { t: 'The quotes inside the title would end the JSON string early and break the document', why: 'Correct. quote() escapes them as \\" so the title stays one valid string.' },
        { t: 'JSON does not allow quotes in text at all', why: 'Not quite. It allows them, as long as each one is escaped.' },
      ],
      answer: 1,
    },
    {
      q: 'A body is {"id":"7","title":"Dune"}. What does JsonUtil.readLong(body, "id") return?',
      options: [
        { t: '7', why: 'Not quite. "7" in quotes is text, not a number.' },
        { t: 'null', why: 'Correct. The value has the wrong kind, so readLong returns null, and your code should answer with a 400.' },
        { t: 'It throws an exception', why: 'Not quite. JsonUtil returns null instead of crashing, so you can check the value.' },
      ],
      answer: 1,
    },
    {
      q: 'Your listToJson puts a comma after every book. What does it return for two books?',
      options: [
        { t: 'Valid JSON, because extra commas are ignored', why: 'Not quite. JSON is strict: a trailing comma is an error.' },
        { t: 'Invalid JSON, such as [{...},{...},]', why: 'Correct. Put commas between items: add one before every item except the first.' },
        { t: 'An empty array', why: 'Not quite. The books are there; the extra comma is what breaks it.' },
      ],
      answer: 1,
    },
    {
      q: 'Which Java type fits the JSON value ["classic","science fiction"] best?',
      options: [
        { t: 'List<String>', why: 'Correct. A JSON array of text is an ordered list of strings.' },
        { t: 'Map<String, String>', why: 'Not quite. A Map fits a JSON object, with keys, not an array.' },
        { t: 'String', why: 'Not quite. It arrives as text, but its meaning is a list of values.' },
      ],
      answer: 0,
    },
    {
      q: 'What does a 4xx status code tell the client?',
      options: [
        { t: 'The server crashed', why: 'Not quite. That is 5xx.' },
        { t: 'The request needs to change, for example its input or credentials', why: 'Correct.' },
        { t: 'The request is still being processed', why: 'Not quite. That is not what 4xx means.' },
      ],
      answer: 1,
    },
  ],
};
