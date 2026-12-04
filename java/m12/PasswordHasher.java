import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;

public class PasswordHasher {

    // Production systems use far more iterations (OWASP suggests 600,000 for PBKDF2-HMAC-SHA256).
    // This course uses 1,000 so the checks finish quickly inside your browser.
    public static final int ITERATIONS = 1000;
    public static final int KEY_LENGTH_BITS = 256;

    // Returns 16 random bytes from a SecureRandom.
    public static byte[] newSalt() {
        // TODO
        return new byte[16];
    }

    // Derives a key with PBKDF2WithHmacSHA256 from the password and salt,
    // using ITERATIONS and KEY_LENGTH_BITS, and returns it Base64-encoded.
    public static String hash(String password, byte[] salt) {
        try {
            // TODO: build a PBEKeySpec, get a SecretKeyFactory, and encode the result
            return "";
        } catch (Exception e) {
            throw new IllegalStateException("Hashing failed", e);
        }
    }

    // Returns true if password, hashed with salt, equals expectedHash.
    // Compare with MessageDigest.isEqual, which takes the same time whether or not the values match.
    public static boolean matches(String password, byte[] salt, String expectedHash) {
        // TODO
        return false;
    }

    public static void main(String[] args) {
        byte[] salt = newSalt();
        String stored = hash("correct horse battery staple", salt);
        System.out.println("Stored hash: " + stored);
        System.out.println("Right password matches: " + matches("correct horse battery staple", salt, stored));
        System.out.println("Wrong password matches: " + matches("password123", salt, stored));
    }
}
