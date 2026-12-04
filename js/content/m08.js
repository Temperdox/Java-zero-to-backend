export default {
  id: 8,
  imageAlt: 'A trapeze performer in mid-air above a safety net.',
  intro: `<p>This module covers exceptions: Java's way of reporting that something went wrong, and of handling it in the right place. It takes about 20 minutes. Afterward, you will be able to validate input, throw meaningful exceptions, catch them where you can respond, and create your own exception type. You will make the bank account from Module 5 reject bad input loudly instead of quietly.</p>`,
  outcomes: [
    'Throw exceptions when input breaks the rules',
    'Catch exceptions with try and catch, and keep the original cause',
    'Tell checked and unchecked exceptions apart',
  ],
  sections: [
    {
      h: 'Why exceptions exist',
      body: [
        `<p>In Module 5, a refused withdrawal returned <code>false</code>. That works until a caller forgets to check the result, and the program carries on as if the money moved. An <strong>exception</strong> interrupts normal flow and cannot be silently ignored: it travels up through the calling methods until some code handles it, or the program stops with a report. It is a safety net under every operation.</p>`,
      ],
    },
    {
      h: 'Throwing and catching',
      body: [
        { code: String.raw`public class Validation {
    static int parseAge(String text) {
        int age;
        try {
            age = Integer.parseInt(text);
        } catch (NumberFormatException e) {
            // Keep the original exception as the cause, so nothing is lost.
            throw new IllegalArgumentException("Age is not a number: " + text, e);
        }
        if (age < 0 || age > 150) {
            throw new IllegalArgumentException("Age is out of range: " + age);
        }
        return age;
    }

    public static void main(String[] args) {
        System.out.println(parseAge("34"));
        try {
            parseAge("thirty");
        } catch (IllegalArgumentException e) {
            System.out.println("Refused: " + e.getMessage());
        } finally {
            System.out.println("Validation finished.");
        }
    }
}`, mode: 'file', file: 'Validation.java' },
        `<p>Validate at the edge, where data enters your code, and fail fast with a message that says what was wrong. A <code>finally</code> block runs whether or not an exception occurred, which suits clean-up work.</p>`,
      ],
    },
    {
      h: 'Checked and unchecked exceptions',
      body: [
        `<p>Exceptions that extend <code>RuntimeException</code>, such as <code>IllegalArgumentException</code>, are <strong>unchecked</strong>: they usually signal a programming or input error. Other exceptions are <strong>checked</strong>: the compiler insists that the caller either catches them or declares them with <code>throws</code>. Use a checked exception for situations a careful caller should plan for, such as insufficient funds.</p>`,
        { code: String.raw`class RoomFullException extends Exception {
    RoomFullException(String message) {
        super(message);
    }
}

public class Booking {
    private int seatsLeft = 1;

    void book() throws RoomFullException {
        if (seatsLeft == 0) {
            throw new RoomFullException("No seats left.");
        }
        seatsLeft--;
    }

    public static void main(String[] args) {
        Booking booking = new Booking();
        try {
            booking.book();
            booking.book();
        } catch (RoomFullException e) {
            System.out.println(e.getMessage());
        }
    }
}`, mode: 'file', file: 'Booking.java' },
        { deeper: `<p>Never catch an exception only to ignore it; an empty catch block hides bugs. Catch the most specific type you can handle, and let the rest propagate. When you translate one exception into another, pass the original as the cause, as <code>parseAge</code> does, so the stack trace still shows the root problem.</p>` },
      ],
    },
  ],
  tasks: [
    {
      id: 'safebank',
      title: 'Exercise: make the BankAccount reject bad input',
      brief: `<p><code>SafeBankAccount</code> currently accepts anything. Add validation:</p><ul><li>The constructor throws <code>IllegalArgumentException</code> for a null or blank owner, or a negative opening balance.</li><li><code>deposit</code> and <code>withdraw</code> throw <code>IllegalArgumentException</code> for amounts of zero or less.</li><li><code>withdraw</code> throws the checked <code>InsufficientFundsException</code> when the amount exceeds the balance. The balance must not change when anything is refused.</li><li><code>parseAmount</code> wraps the <code>NumberFormatException</code> in an <code>IllegalArgumentException</code> whose message contains "not a number", passing the original as the cause. A null text is also refused.</li></ul>`,
      files: ['SafeBankAccount.java'],
      provided: [],
      test: 'HiddenTests',
      run: 'SafeBankAccount',
      checks: {
        'valid-account': 'A valid account is created',
        'bad-owner': 'A null or blank owner is refused',
        'negative-opening': 'A negative opening balance is refused',
        'bad-deposit': 'Deposits of zero or less are refused',
        'bad-withdraw': 'Negative withdrawals are refused',
        'insufficient': 'Overdrafts throw InsufficientFundsException and change nothing',
        'parse-ok': 'parseAmount reads valid numbers',
        'parse-bad': 'parseAmount wraps bad input with a clear message and cause',
      },
      hints: [
        'Validate before changing anything: put each check at the top of the method, followed by throw new IllegalArgumentException("...").',
        'owner.isBlank() is true for "   ". Check owner == null first, because calling a method on null throws a NullPointerException. In withdraw, throw new InsufficientFundsException("...") when amount > balance.',
        'parseAmount: if (text == null) throw new IllegalArgumentException("not a number"); try { return Double.parseDouble(text); } catch (NumberFormatException e) { throw new IllegalArgumentException("The amount is not a number: " + text, e); }',
      ],
    },
  ],
  quiz: [
    {
      q: 'Why can a thrown exception be safer than returning false?',
      options: [
        { t: 'Exceptions run faster', why: 'Not quite. Exceptions are slightly slower; safety is the point.' },
        { t: 'The caller cannot silently ignore it', why: 'Correct. Unhandled, it stops the operation instead of letting the program continue in a wrong state.' },
        { t: 'Exceptions do not need messages', why: 'Not quite. Good exceptions carry clear messages.' },
      ],
      answer: 1,
    },
    {
      q: 'Which is a checked exception?',
      options: [
        { t: 'A class that extends Exception but not RuntimeException', why: 'Correct. The compiler makes callers handle or declare it.' },
        { t: 'IllegalArgumentException', why: 'Not quite. It extends RuntimeException, so it is unchecked.' },
        { t: 'NullPointerException', why: 'Not quite. It is unchecked.' },
      ],
      answer: 0,
    },
    {
      q: 'When does a finally block run?',
      options: [
        { t: 'Only when an exception was thrown', why: 'Not quite. That describes catch.' },
        { t: 'Only when no exception was thrown', why: 'Not quite.' },
        { t: 'In both cases, after try and any catch', why: 'Correct. That makes it the place for clean-up.' },
      ],
      answer: 2,
    },
    {
      q: 'Why pass the original exception as the cause when throwing a new one?',
      options: [
        { t: 'The compiler requires it', why: 'Not quite. It is optional, but valuable.' },
        { t: 'It keeps the root problem visible in the stack trace', why: 'Correct. Debugging is far easier when nothing is lost.' },
        { t: 'It retries the failed operation', why: 'Not quite. Nothing is retried.' },
      ],
      answer: 1,
    },
  ],
};
