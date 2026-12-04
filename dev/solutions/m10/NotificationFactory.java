import java.util.Locale;

interface Notification {
    String send(String message);
}

class EmailNotification implements Notification {
    public String send(String message) {
        return "Email: " + message;
    }
}

class SmsNotification implements Notification {
    public String send(String message) {
        return "SMS: " + message;
    }
}

class PushNotification implements Notification {
    public String send(String message) {
        return "Push: " + message;
    }
}

public class NotificationFactory {

    public static Notification create(String type) {
        if (type == null) {
            throw new IllegalArgumentException("A notification type is required.");
        }
        return switch (type.toLowerCase(Locale.ROOT)) {
            case "email" -> new EmailNotification();
            case "sms" -> new SmsNotification();
            case "push" -> new PushNotification();
            default -> throw new IllegalArgumentException("Unknown notification type: " + type);
        };
    }

    public static void main(String[] args) {
        Notification n = create("email");
        System.out.println(n.send("Your order has shipped."));
    }
}
