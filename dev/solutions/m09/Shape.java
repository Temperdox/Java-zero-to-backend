import java.util.List;
import java.util.Locale;

public interface Shape {
    double area();

    String name();

    default String describe() {
        return String.format(Locale.ROOT, "%s with area %.2f", name(), area());
    }
}

class Circle implements Shape {
    private final double radius;

    Circle(double radius) {
        this.radius = radius;
    }

    public double area() {
        return Math.PI * radius * radius;
    }

    public String name() {
        return "Circle";
    }
}

class Rectangle implements Shape {
    private final double width;
    private final double height;

    Rectangle(double width, double height) {
        this.width = width;
        this.height = height;
    }

    public double area() {
        return width * height;
    }

    public String name() {
        return "Rectangle";
    }
}

class Square extends Rectangle {
    Square(double side) {
        super(side, side);
    }

    @Override
    public String name() {
        return "Square";
    }
}

class ShapeTools {
    static double totalArea(List<Shape> shapes) {
        double total = 0;
        for (Shape s : shapes) {
            total += s.area();
        }
        return total;
    }

    static Shape largest(List<Shape> shapes) {
        Shape best = null;
        for (Shape s : shapes) {
            if (best == null || s.area() > best.area()) {
                best = s;
            }
        }
        return best;
    }

    public static void main(String[] args) {
        List<Shape> shapes = List.of(new Circle(1.5), new Rectangle(2, 5), new Square(3));
        for (Shape s : shapes) {
            System.out.println(s.describe());
        }
        System.out.println("Total area: " + totalArea(shapes));
    }
}
