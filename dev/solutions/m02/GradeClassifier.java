public class GradeClassifier {

    public static String letterGrade(int score) {
        if (score < 0 || score > 100) {
            return "Invalid";
        }
        switch (score / 10) {
            case 10:
            case 9:
                return "A";
            case 8:
                return "B";
            case 7:
                return "C";
            case 6:
                return "D";
            default:
                return "F";
        }
    }

    public static void main(String[] args) {
        System.out.println("95 -> " + letterGrade(95));
        System.out.println("83 -> " + letterGrade(83));
        System.out.println("64 -> " + letterGrade(64));
        System.out.println("101 -> " + letterGrade(101));
    }
}
