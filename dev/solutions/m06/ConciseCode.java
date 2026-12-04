public class ConciseCode {

    public static String letterGrade(int score) {
        return (score < 0 || score > 100) ? "Invalid"
                : score >= 90 ? "A"
                : score >= 80 ? "B"
                : score >= 70 ? "C"
                : score >= 60 ? "D"
                : "F";
    }

    public static String dayType(String day) {
        return switch (day) {
            case "SATURDAY", "SUNDAY" -> "Weekend";
            case "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY" -> "Weekday";
            default -> "Unknown";
        };
    }

    public static String parity(int n) {
        return n % 2 == 0 ? "even" : "odd";
    }

    public static double ticketPrice(int age, String day) {
        var base = age < 12 ? 8.0 : age >= 65 ? 9.0 : 14.0;
        var adjustment = switch (day) {
            case "TUESDAY" -> -3.0;
            case "SATURDAY", "SUNDAY" -> 2.0;
            default -> 0.0;
        };
        return base + adjustment;
    }

    public static void main(String[] args) {
        System.out.println(letterGrade(84) + " " + dayType("SUNDAY") + " " + parity(-3) + " " + ticketPrice(70, "TUESDAY"));
    }
}
