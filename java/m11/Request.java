/** Provided: an HTTP request, reduced to the parts this module needs. */
public record Request(String method, String path, String body) {
}
