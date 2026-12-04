public class ConciseCode {

    // Same rules as Module 2: A 90+, B 80+, C 70+, D 60+, otherwise F.
    // Scores below 0 or above 100 return "Invalid".
    // Rule for this exercise: no if statements. Use the ternary operator.
    public static String letterGrade(int score) {
        // TODO
        return "";
    }

    // Returns "Weekend" for "SATURDAY" or "SUNDAY", "Weekday" for "MONDAY" to "FRIDAY",
    // and "Unknown" for anything else. Use a switch expression.
    public static String dayType(String day) {
        // TODO
        return "";
    }

    // Returns "even" or "odd". Negative numbers count too: -3 is odd.
    public static String parity(int n) {
        // TODO
        return "";
    }

    // Same rules as TicketPrice in Module 2, written with var, a ternary and a switch expression.
    public static double ticketPrice(int age, String day) {
        // TODO
        return 0.0;
    }

    public static void main(String[] args) {
        System.out.println(letterGrade(84) + " " + dayType("SUNDAY") + " " + parity(-3) + " " + ticketPrice(70, "TUESDAY"));
    }
}
