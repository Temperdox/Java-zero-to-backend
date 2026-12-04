/** Provided: an HTTP response with a status code and a JSON body. */
public record Response(int status, String body) {
}
