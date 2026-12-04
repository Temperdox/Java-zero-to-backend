public class TicketPrice {

    // Base price by age: under 12 pays 8.0, 65 and over pays 9.0, everyone else pays 14.0.
    // Then adjust by day with a switch statement:
    //   "TUESDAY" is discount day: subtract 3.0
    //   "SATURDAY" and "SUNDAY" add a 2.0 weekend charge
    //   any other day: no change
    public static double price(int age, String day) {
        // TODO
        return 0.0;
    }

    public static void main(String[] args) {
        System.out.println("Child on Tuesday: " + price(9, "TUESDAY"));
        System.out.println("Adult on Saturday: " + price(34, "SATURDAY"));
        System.out.println("Senior on Monday: " + price(70, "MONDAY"));
    }
}
