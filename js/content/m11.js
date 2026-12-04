export default {
  id: 11,
  imageAlt: 'A restaurant server carrying plates of food between diners and the open kitchen.',
  intro: `<p>This module covers how backend APIs work: requests, routes, JSON bodies and HTTP status codes. It takes about 35 minutes. Afterward, you will be able to read an HTTP request, send it to the right handler, return JSON with an accurate status code, and handle bad input. You will build a router that answers GET and POST, the same shape as the capstone backend.</p>`,
  outcomes: [
    'Describe the parts of an HTTP request and response',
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
      h: 'JSON',
      body: [
        `<p>Most APIs exchange data as <strong>JSON</strong>, a text format of objects in braces and arrays in brackets: <code>{"name":"Eraser","price":1.25}</code> and <code>["Notebook","Pencil"]</code>. Text values sit in double quotes, so a quote inside a value must be escaped as <code>\\"</code>. This module provides a small <code>JsonUtil</code> class to read fields and quote text safely; production code uses a library such as Jackson.</p>`,
        { code: String.raw`String body = "{\"name\":\"Eraser\",\"count\":3}";
String name = JsonUtil.readString(body, "name");   // "Eraser"
Long count = JsonUtil.readLong(body, "count");      // 3
String reply = "{\"name\":" + JsonUtil.quote(name) + "}";
System.out.println(name + " " + count + " " + reply);`, mode: 'stmt', needs: ['JsonUtil'] },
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
      q: 'Why must a title like Say "hi" be escaped before it goes into JSON?',
      options: [
        { t: 'Otherwise the inner quotes end the text value early and break the JSON', why: 'Correct. Escaping also prevents callers from injecting extra fields.' },
        { t: 'JSON cannot contain capital letters', why: 'Not quite. Any text is allowed once it is escaped.' },
        { t: 'Escaping makes the response smaller', why: 'Not quite. It adds characters.' },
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
