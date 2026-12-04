public class HiddenTests {
    public static void main(String[] args) throws Exception {
        Check.test("grade", () -> {
            Check.eq("A", ConciseCode.letterGrade(90), "letterGrade(90)");
            Check.eq("B", ConciseCode.letterGrade(84), "letterGrade(84)");
            Check.eq("C", ConciseCode.letterGrade(70), "letterGrade(70)");
            Check.eq("D", ConciseCode.letterGrade(61), "letterGrade(61)");
            Check.eq("F", ConciseCode.letterGrade(12), "letterGrade(12)");
            Check.eq("Invalid", ConciseCode.letterGrade(140), "letterGrade(140)");
            Check.eq("Invalid", ConciseCode.letterGrade(-3), "letterGrade(-3)");
        });
        Check.test("day-type", () -> {
            Check.eq("Weekend", ConciseCode.dayType("SATURDAY"), "dayType(\"SATURDAY\")");
            Check.eq("Weekend", ConciseCode.dayType("SUNDAY"), "dayType(\"SUNDAY\")");
            Check.eq("Weekday", ConciseCode.dayType("MONDAY"), "dayType(\"MONDAY\")");
            Check.eq("Weekday", ConciseCode.dayType("FRIDAY"), "dayType(\"FRIDAY\")");
            Check.eq("Unknown", ConciseCode.dayType("HOLIDAY"), "dayType(\"HOLIDAY\")");
        });
        Check.test("parity", () -> {
            Check.eq("even", ConciseCode.parity(4), "parity(4)");
            Check.eq("odd", ConciseCode.parity(7), "parity(7)");
            Check.eq("odd", ConciseCode.parity(-3), "parity(-3)");
            Check.eq("even", ConciseCode.parity(0), "parity(0)");
        });
        Check.test("ticket", () -> {
            Check.near(5.0, ConciseCode.ticketPrice(6, "TUESDAY"), "ticketPrice(6, \"TUESDAY\")");
            Check.near(16.0, ConciseCode.ticketPrice(30, "SATURDAY"), "ticketPrice(30, \"SATURDAY\")");
            Check.near(9.0, ConciseCode.ticketPrice(65, "MONDAY"), "ticketPrice(65, \"MONDAY\")");
            Check.near(14.0, ConciseCode.ticketPrice(12, "FRIDAY"), "ticketPrice(12, \"FRIDAY\")");
        });
        Check.finish(args);
    }
}
