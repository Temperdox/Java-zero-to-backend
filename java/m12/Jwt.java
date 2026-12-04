import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Base64;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

public class Jwt {

    // The header is always this exact JSON text in this course.
    public static final String HEADER = "{\"alg\":\"HS256\",\"typ\":\"JWT\"}";

    // Encodes bytes as Base64URL without padding, the encoding JWTs use.
    static String base64Url(byte[] bytes) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    // Returns HMAC-SHA256 of data, keyed with secret (both as UTF-8 bytes).
    static byte[] hmacSha256(String data, String secret) {
        // TODO: Mac.getInstance("HmacSHA256"), init with a SecretKeySpec, then doFinal
        return new byte[0];
    }

    // Returns header.payload.signature, where header and payload are Base64URL-encoded JSON
    // and signature is the Base64URL-encoded HMAC of "header.payload".
    public static String sign(String payloadJson, String secret) {
        // TODO
        return "";
    }

    // Returns true only if the token has exactly three parts and its signature is correct.
    // Never throw: a malformed token returns false.
    public static boolean verify(String token, String secret) {
        // TODO
        return false;
    }

    // Returns the decoded payload JSON of a token (the middle part).
    public static String payload(String token) {
        // TODO
        return "";
    }

    // Returns true if verify(token, secret) passes AND the payload's "exp" value
    // (seconds since 1970) is greater than nowSeconds. A missing "exp" means not valid.
    public static boolean isValid(String token, String secret, long nowSeconds) {
        // TODO: use JsonUtil.readLong(payload(token), "exp")
        return false;
    }

    public static void main(String[] args) {
        String token = sign("{\"sub\":\"nadia\",\"exp\":1900000000}", "course-secret");
        System.out.println(token);
        System.out.println("Verifies: " + verify(token, "course-secret"));
        System.out.println("Payload: " + payload(token));
    }
}
