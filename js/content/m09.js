export default {
  id: 9,
  imageAlt: 'A single universal power socket accepting several different styles of plug.',
  intro: `<p>This module covers interfaces, inheritance and polymorphism: the tools that let one piece of code work with many kinds of objects. It takes about 25 minutes. Afterward, you will be able to define an interface, implement it in several classes, extend a class, and write methods that work with any implementation. You will build a Shape hierarchy with <code>area()</code>.</p>`,
  outcomes: [
    'Define an interface as a contract and implement it',
    'Extend a class and override its methods',
    'Write polymorphic code that works with any implementation',
  ],
  sections: [
    {
      h: 'Why interfaces exist',
      body: [
        `<p>A wall socket does not care which appliance you plug in, as long as the plug fits. An <strong>interface</strong> is that kind of contract in code: it lists the methods a type must provide, without saying how. Code written against the interface works with every class that implements it, including classes written years later. This is how large systems stay flexible.</p>`,
        { code: String.raw`interface Payment {
    double fee(double amount);
}

class CardPayment implements Payment {
    public double fee(double amount) {
        return amount * 0.02;
    }
}

class BankTransfer implements Payment {
    public double fee(double amount) {
        return 0.5;
    }
}

public class Checkout {
    public static void main(String[] args) {
        Payment[] options = {new CardPayment(), new BankTransfer()};
        for (Payment p : options) {
            System.out.println(p.getClass().getSimpleName() + " fee: " + p.fee(100));
        }
    }
}`, mode: 'file', file: 'Checkout.java' },
      ],
    },
    {
      h: 'Polymorphism',
      body: [
        `<p>In the loop above, the variable <code>p</code> has the type <code>Payment</code>, yet each call runs the right class's <code>fee</code> method. Choosing the method by the object's actual class at run time is called <strong>polymorphism</strong>, from the Greek for "many forms". The checkout code never needs an <code>if</code> for each payment type, so adding a new one changes nothing there.</p>`,
      ],
    },
    {
      h: 'Inheritance',
      body: [
        `<p>A class can <code>extends</code> one other class to reuse its fields and methods, then <strong>override</strong> the methods that should behave differently. Use inheritance for a true "is a" relationship: a square is a rectangle whose sides are equal. The constructor calls <code>super(...)</code> to run the parent's constructor first.</p>`,
        { code: String.raw`class Vehicle {
    protected final int wheels;

    Vehicle(int wheels) {
        this.wheels = wheels;
    }

    String describe() {
        return "Vehicle with " + wheels + " wheels";
    }
}

class Bicycle extends Vehicle {
    Bicycle() {
        super(2);
    }

    @Override
    String describe() {
        return "Bicycle: " + super.describe();
    }
}

public class Garage {
    public static void main(String[] args) {
        Vehicle v = new Bicycle();
        System.out.println(v.describe());
    }
}`, mode: 'file', file: 'Garage.java' },
        { deeper: `<p>A class can extend only one class but implement many interfaces. Interfaces can provide <code>default</code> methods with a body, as <code>Shape.describe()</code> does in the exercise. Many designers prefer composition (holding another object) over deep inheritance trees, because changes to a parent class ripple into every subclass. The <code>@Override</code> annotation asks the compiler to confirm that you really are overriding a method, which catches spelling mistakes.</p>` },
      ],
    },
  ],
  tasks: [
    {
      id: 'shapes',
      title: 'Exercise: a Shape hierarchy',
      brief: `<p>The <code>Shape</code> interface declares <code>area()</code> and <code>name()</code>, and provides a <code>describe()</code> default method. Complete:</p><ul><li><code>Circle</code> (radius) and <code>Rectangle</code> (width, height), which implement <code>Shape</code>. Their names are "Circle" and "Rectangle".</li><li><code>Square</code>, which extends <code>Rectangle</code> and is named "Square".</li><li><code>ShapeTools.totalArea</code> and <code>ShapeTools.largest</code>, which work with any list of shapes.</li></ul><p>Use <code>Math.PI</code> for the circle.</p>`,
      files: ['Shape.java'],
      provided: [],
      test: 'HiddenTests',
      run: 'ShapeTools',
      checks: {
        'circle': 'Circle computes its area and name',
        'rectangle': 'Rectangle computes its area and name',
        'square': 'Square extends Rectangle with its own name',
        'describe': 'describe() works through the interface',
        'total': 'totalArea adds any shapes',
        'largest': 'largest finds the biggest shape, or null',
      },
      hints: [
        'Each class needs private fields for its measurements, set in its constructor.',
        'Square only needs a constructor that calls super(side, side) and an overriding name() method. In largest, start with Shape best = null and replace it whenever a larger shape appears.',
        'Circle area: Math.PI * radius * radius. totalArea: double total = 0; for (Shape s : shapes) total += s.area(); return total;',
      ],
    },
  ],
  quiz: [
    {
      q: 'What does an interface define?',
      options: [
        { t: 'A contract of methods that implementing classes must provide', why: 'Correct.' },
        { t: 'A complete class that cannot be changed', why: 'Not quite. That describes a final class.' },
        { t: 'A list of variables shared by every class', why: 'Not quite. Interfaces describe behavior.' },
      ],
      answer: 0,
    },
    {
      q: 'Shape s = new Square(3); s.name() returns "Square". What makes that happen?',
      options: [
        { t: 'The variable type Shape decides which method runs', why: 'Not quite. The object\'s actual class decides.' },
        { t: 'Polymorphism: the object\'s actual class decides which method runs', why: 'Correct.' },
        { t: 'Java copies Square\'s code into Shape', why: 'Not quite. Nothing is copied.' },
      ],
      answer: 1,
    },
    {
      q: 'How many classes can a Java class extend directly?',
      options: [
        { t: 'As many as needed', why: 'Not quite. That is true of interfaces, not classes.' },
        { t: 'Two', why: 'Not quite.' },
        { t: 'One', why: 'Correct. A class can extend one class and implement many interfaces.' },
      ],
      answer: 2,
    },
    {
      q: 'What does super(side, side) do in Square\'s constructor?',
      options: [
        { t: 'Calls Rectangle\'s constructor with width and height equal to side', why: 'Correct.' },
        { t: 'Creates a second, separate Rectangle object', why: 'Not quite. It initializes the parent part of this same object.' },
        { t: 'Overrides the area method', why: 'Not quite. super(...) calls a constructor.' },
      ],
      answer: 0,
    },
  ],
};
