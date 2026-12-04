import java.util.Map;

/** Provided: an HTTP request sent by the TaskBoard front end. */
public record Request(String method, String path, Map<String, String> headers, String body) {

    /** Returns a header value, ignoring upper and lower case in the name, or null if it is absent. */
    public String header(String name) {
        if (headers == null) {
            return null;
        }
        for (Map.Entry<String, String> entry : headers.entrySet()) {
            if (entry.getKey().equalsIgnoreCase(name)) {
                return entry.getValue();
            }
        }
        return null;
    }
}
