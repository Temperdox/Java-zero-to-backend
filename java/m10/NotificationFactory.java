interface Notification {
    // Returns the text that would be sent.
    String send(String message);
}

// EmailNotification.send("Hi") returns "Email: Hi"
class EmailNotification implements Notification {
    public String send(String message) {
        return "Email: " + message;
    }
}

// TODO: SmsNotification.send("Hi") returns "SMS: Hi"

// TODO: PushNotification.send("Hi") returns "Push: Hi"

public class NotificationFactory {

    // Returns the right Notification for "email", "sms" or "push".
    // Ignore upper and lower case: "SMS" and "sms" both work.
    // For null or any other type, throw IllegalArgumentException.
    public static Notification create(String type) {
        // TODO
        return null;
    }

    public static void main(String[] args) {
        Notification n = create("email");
        System.out.println(n.send("Your order has shipped."));
    }
}
