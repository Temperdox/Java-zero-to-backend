public class GradeTests {
    public static void main(String[] args) throws Exception {
        Check.test("grade-a", () -> {
            Check.eq("A", GradeClassifier.letterGrade(95), "letterGrade(95)");
            Check.eq("A", GradeClassifier.letterGrade(90), "letterGrade(90)");
        });
        Check.test("grade-b", () -> {
            Check.eq("B", GradeClassifier.letterGrade(89), "letterGrade(89)");
            Check.eq("B", GradeClassifier.letterGrade(80), "letterGrade(80)");
        });
        Check.test("grade-c-d", () -> {
            Check.eq("C", GradeClassifier.letterGrade(70), "letterGrade(70)");
            Check.eq("D", GradeClassifier.letterGrade(65), "letterGrade(65)");
        });
        Check.test("grade-f", () -> {
            Check.eq("F", GradeClassifier.letterGrade(59), "letterGrade(59)");
            Check.eq("F", GradeClassifier.letterGrade(0), "letterGrade(0)");
        });
        Check.test("grade-bounds", () -> {
            Check.eq("A", GradeClassifier.letterGrade(100), "letterGrade(100)");
            Check.eq("Invalid", GradeClassifier.letterGrade(101), "letterGrade(101)");
            Check.eq("Invalid", GradeClassifier.letterGrade(-1), "letterGrade(-1)");
        });
        Check.finish(args);
    }
}
