import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Base64;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

public class Jwt {

    public static final String HEADER = "{\"alg\":\"HS256\",\"typ\":\"JWT\"}";

    static String base64Url(byte[] bytes) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    static byte[] hmacSha256(String data, String secret) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            return mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
        } catch (Exception e) {
            throw new IllegalStateException("HMAC failed", e);
        }
    }

    public static String sign(String payloadJson, String secret) {
        String header = base64Url(HEADER.getBytes(StandardCharsets.UTF_8));
        String payload = base64Url(payloadJson.getBytes(StandardCharsets.UTF_8));
        String signingInput = header + "." + payload;
        return signingInput + "." + base64Url(hmacSha256(signingInput, secret));
    }

    public static boolean verify(String token, String secret) {
        if (token == null) {
            return false;
        }
        String[] parts = token.split("\\.", -1);
        if (parts.length != 3) {
            return false;
        }
        String expected = base64Url(hmacSha256(parts[0] + "." + parts[1], secret));
        return MessageDigest.isEqual(expected.getBytes(StandardCharsets.UTF_8), parts[2].getBytes(StandardCharsets.UTF_8));
    }

    public static String payload(String token) {
        String[] parts = token.split("\\.", -1);
        return new String(Base64.getUrlDecoder().decode(parts[1]), StandardCharsets.UTF_8);
    }

    public static boolean isValid(String token, String secret, long nowSeconds) {
        if (!verify(token, secret)) {
            return false;
        }
        Long exp = JsonUtil.readLong(payload(token), "exp");
        return exp != null && exp > nowSeconds;
    }

    public static void main(String[] args) {
        String token = sign("{\"sub\":\"nadia\",\"exp\":1900000000}", "course-secret");
        System.out.println(token);
        System.out.println("Verifies: " + verify(token, "course-secret"));
        System.out.println("Payload: " + payload(token));
    }
}
