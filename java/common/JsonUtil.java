import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Provided helper: reads and writes small, flat JSON objects such as
 * {"name":"Eraser","count":3}. It is deliberately small so you can read it.
 * Production code would use a library such as Jackson or Gson.
 */
public final class JsonUtil {

    private JsonUtil() {
    }

    /** Returns the text value for key, or null if the key is missing or not text. */
    public static String readString(String json, String key) {
        Object value = parse(json).get(key);
        return value instanceof String ? (String) value : null;
    }

    /** Returns the whole-number value for key, or null if the key is missing or not a whole number. */
    public static Long readLong(String json, String key) {
        Object value = parse(json).get(key);
        return value instanceof Long ? (Long) value : null;
    }

    /** Wraps text in quotes and escapes it, so it is safe to put inside JSON. */
    public static String quote(String text) {
        StringBuilder out = new StringBuilder("\"");
        for (int i = 0; i < text.length(); i++) {
            char c = text.charAt(i);
            switch (c) {
                case '"' -> out.append("\\\"");
                case '\\' -> out.append("\\\\");
                case '\n' -> out.append("\\n");
                case '\r' -> out.append("\\r");
                case '\t' -> out.append("\\t");
                default -> {
                    if (c < 0x20) {
                        out.append(String.format("\\u%04x", (int) c));
                    } else {
                        out.append(c);
                    }
                }
            }
        }
        return out.append('"').toString();
    }

    /** Parses a flat JSON object. Returns an empty map for null, blank or malformed input. */
    public static Map<String, Object> parse(String json) {
        Map<String, Object> result = new LinkedHashMap<>();
        if (json == null) {
            return result;
        }
        try {
            int[] pos = {skip(json, 0)};
            if (pos[0] >= json.length() || json.charAt(pos[0]) != '{') {
                return result;
            }
            pos[0] = skip(json, pos[0] + 1);
            if (json.charAt(pos[0]) == '}') {
                return result;
            }
            while (true) {
                String key = readQuoted(json, pos);
                pos[0] = skip(json, pos[0]);
                if (json.charAt(pos[0]) != ':') {
                    return new LinkedHashMap<>();
                }
                pos[0] = skip(json, pos[0] + 1);
                result.put(key, readValue(json, pos));
                pos[0] = skip(json, pos[0]);
                char c = json.charAt(pos[0]);
                if (c == ',') {
                    pos[0] = skip(json, pos[0] + 1);
                } else if (c == '}') {
                    return result;
                } else {
                    return new LinkedHashMap<>();
                }
            }
        } catch (RuntimeException e) {
            return new LinkedHashMap<>();
        }
    }

    private static Object readValue(String json, int[] pos) {
        char c = json.charAt(pos[0]);
        if (c == '"') {
            return readQuoted(json, pos);
        }
        if (c == '{' || c == '[') {
            char open = c;
            char close = c == '{' ? '}' : ']';
            int depth = 0;
            int start = pos[0];
            boolean inString = false;
            for (int i = pos[0]; i < json.length(); i++) {
                char d = json.charAt(i);
                if (inString) {
                    if (d == '\\') {
                        i++;
                    } else if (d == '"') {
                        inString = false;
                    }
                } else if (d == '"') {
                    inString = true;
                } else if (d == open) {
                    depth++;
                } else if (d == close) {
                    depth--;
                    if (depth == 0) {
                        pos[0] = i + 1;
                        return json.substring(start, i + 1);
                    }
                }
            }
            throw new IllegalArgumentException("Unclosed " + open);
        }
        int start = pos[0];
        while (pos[0] < json.length() && ",}] \t\r\n".indexOf(json.charAt(pos[0])) < 0) {
            pos[0]++;
        }
        String word = json.substring(start, pos[0]);
        switch (word) {
            case "true":
                return Boolean.TRUE;
            case "false":
                return Boolean.FALSE;
            case "null":
                return null;
            default:
                if (word.matches("-?\\d+")) {
                    return Long.parseLong(word);
                }
                return Double.parseDouble(word);
        }
    }

    private static String readQuoted(String json, int[] pos) {
        if (json.charAt(pos[0]) != '"') {
            throw new IllegalArgumentException("Expected a quote");
        }
        StringBuilder out = new StringBuilder();
        int i = pos[0] + 1;
        while (true) {
            char c = json.charAt(i);
            if (c == '"') {
                pos[0] = i + 1;
                return out.toString();
            }
            if (c == '\\') {
                char e = json.charAt(i + 1);
                switch (e) {
                    case 'n' -> out.append('\n');
                    case 'r' -> out.append('\r');
                    case 't' -> out.append('\t');
                    case 'b' -> out.append('\b');
                    case 'f' -> out.append('\f');
                    case 'u' -> {
                        out.append((char) Integer.parseInt(json.substring(i + 2, i + 6), 16));
                        i += 4;
                    }
                    default -> out.append(e);
                }
                i += 2;
            } else {
                out.append(c);
                i++;
            }
        }
    }

    private static int skip(String json, int i) {
        while (i < json.length() && Character.isWhitespace(json.charAt(i))) {
            i++;
        }
        return i;
    }
}
