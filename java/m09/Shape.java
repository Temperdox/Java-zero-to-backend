import java.util.List;
import java.util.Locale;

public interface Shape {
    double area();

    String name();

    // A default method: every Shape gets this for free.
    default String describe() {
        return String.format(Locale.ROOT, "%s with area %.2f", name(), area());
    }
}

// TODO: Circle implements Shape. Constructor takes the radius. name() returns "Circle".
class Circle implements Shape {
    Circle(double radius) {
    }

    public double area() {
        return 0.0;
    }

    public String name() {
        return "";
    }
}

// TODO: Rectangle implements Shape. Constructor takes width and height. name() returns "Rectangle".
class Rectangle implements Shape {
    Rectangle(double width, double height) {
    }

    public double area() {
        return 0.0;
    }

    public String name() {
        return "";
    }
}

// TODO: Square extends Rectangle. Constructor takes one side. name() returns "Square".
class Square extends Rectangle {
    Square(double side) {
        super(0, 0);
    }
}

class ShapeTools {
    // Adds up the area of every shape in the list.
    static double totalArea(List<Shape> shapes) {
        // TODO
        return 0.0;
    }

    // Returns the shape with the largest area, or null for an empty list.
    static Shape largest(List<Shape> shapes) {
        // TODO
        return null;
    }

    public static void main(String[] args) {
        List<Shape> shapes = List.of(new Circle(1.5), new Rectangle(2, 5), new Square(3));
        for (Shape s : shapes) {
            System.out.println(s.describe());
        }
        System.out.println("Total area: " + totalArea(shapes));
    }
}
