public class TicketTests {
    public static void main(String[] args) throws Exception {
        Check.test("base-prices", () -> {
            Check.near(8.0, TicketPrice.price(11, "MONDAY"), "price(11, \"MONDAY\")");
            Check.near(14.0, TicketPrice.price(12, "MONDAY"), "price(12, \"MONDAY\")");
            Check.near(14.0, TicketPrice.price(64, "WEDNESDAY"), "price(64, \"WEDNESDAY\")");
            Check.near(9.0, TicketPrice.price(65, "THURSDAY"), "price(65, \"THURSDAY\")");
        });
        Check.test("tuesday", () -> {
            Check.near(11.0, TicketPrice.price(30, "TUESDAY"), "price(30, \"TUESDAY\")");
            Check.near(5.0, TicketPrice.price(6, "TUESDAY"), "price(6, \"TUESDAY\")");
        });
        Check.test("weekend", () -> {
            Check.near(16.0, TicketPrice.price(30, "SATURDAY"), "price(30, \"SATURDAY\")");
            Check.near(11.0, TicketPrice.price(80, "SUNDAY"), "price(80, \"SUNDAY\")");
        });
        Check.test("other-day", () -> Check.near(14.0, TicketPrice.price(40, "FRIDAY"), "price(40, \"FRIDAY\")"));
        Check.finish(args);
    }
}
