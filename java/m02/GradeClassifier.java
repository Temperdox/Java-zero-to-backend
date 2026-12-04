public class GradeClassifier {

    // Returns "A", "B", "C", "D" or "F" for a score from 0 to 100.
    // Any score below 0 or above 100 returns "Invalid".
    //
    // Use both tools from this module:
    //   1. An if statement with a combined condition (|| or &&) that returns "Invalid" for bad scores.
    //   2. A switch statement on score / 10, the tens digit, to pick the letter.
    //      Integer division turns 95 into 9 and 100 into 10, so each case covers a band of ten scores.
    public static String letterGrade(int score) {
        // TODO 1: if the score is outside 0 to 100, return "Invalid"

        // TODO 2: switch (score / 10) { case 10: case 9: return "A"; ... default: return "F"; }
        return "";
    }

    public static void main(String[] args) {
        System.out.println("95 -> " + letterGrade(95));
        System.out.println("83 -> " + letterGrade(83));
        System.out.println("64 -> " + letterGrade(64));
        System.out.println("101 -> " + letterGrade(101));
    }
}
