public class FactoryTests {
    public static void main(String[] args) throws Exception {
        Check.test("email", () -> Check.eq("Email: Hi", NotificationFactory.create("email").send("Hi"), "create(\"email\").send(\"Hi\")"));
        Check.test("sms", () -> Check.eq("SMS: Hi", NotificationFactory.create("sms").send("Hi"), "create(\"sms\").send(\"Hi\")"));
        Check.test("push", () -> Check.eq("Push: Hi", NotificationFactory.create("push").send("Hi"), "create(\"push\").send(\"Hi\")"));
        Check.test("case", () -> {
            Check.eq("SMS: Ok", NotificationFactory.create("SMS").send("Ok"), "create(\"SMS\").send(\"Ok\")");
            Check.eq("Push: Ok", NotificationFactory.create("Push").send("Ok"), "create(\"Push\").send(\"Ok\")");
        });
        Check.test("unknown", () -> {
            Check.throwsType(IllegalArgumentException.class, () -> NotificationFactory.create("fax"), "create(\"fax\")");
            Check.throwsType(IllegalArgumentException.class, () -> NotificationFactory.create(null), "create(null)");
        });
        Check.finish(args);
    }
}
