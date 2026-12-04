import java.util.List;

public class HiddenTests {
    public static void main(String[] args) throws Exception {
        Check.test("circle", () -> {
            Shape c = new Circle(2);
            Check.near(Math.PI * 4, c.area(), "new Circle(2).area()");
            Check.eq("Circle", c.name(), "new Circle(2).name()");
        });
        Check.test("rectangle", () -> {
            Shape r = new Rectangle(3, 4.5);
            Check.near(13.5, r.area(), "new Rectangle(3, 4.5).area()");
            Check.eq("Rectangle", r.name(), "new Rectangle(3, 4.5).name()");
        });
        Check.test("square", () -> {
            Shape s = new Square(3);
            Check.near(9.0, s.area(), "new Square(3).area()");
            Check.eq("Square", s.name(), "new Square(3).name()");
            Check.ok(s instanceof Rectangle, "Square should extend Rectangle.");
        });
        Check.test("describe", () ->
                Check.eq("Rectangle with area 10.00", new Rectangle(2, 5).describe(), "new Rectangle(2, 5).describe()"));
        Check.test("total", () -> {
            List<Shape> shapes = List.of(new Rectangle(2, 5), new Square(3), new Circle(1));
            Check.near(19 + Math.PI, ShapeTools.totalArea(shapes), "totalArea of a 2x5 rectangle, a 3x3 square and a circle of radius 1");
            Check.near(0.0, ShapeTools.totalArea(List.of()), "totalArea of an empty list");
        });
        Check.test("largest", () -> {
            Shape big = new Circle(3);
            List<Shape> shapes = List.of(new Rectangle(2, 5), big, new Square(4));
            Check.ok(ShapeTools.largest(shapes) == big, "largest() should return the circle of radius 3 (area about 28.27).");
            Check.eq(null, ShapeTools.largest(List.of()), "largest() of an empty list");
        });
        Check.finish(args);
    }
}
