public class User {

    private final String name;
    private final String email;
    private final int age;
    private final boolean admin;

    // The constructor is private: the only way to make a User is through the Builder.
    private User(Builder builder) {
        this.name = builder.name;
        this.email = builder.email;
        this.age = builder.age;
        this.admin = builder.admin;
    }

    public static Builder builder() {
        return new Builder();
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public int getAge() {
        return age;
    }

    public boolean isAdmin() {
        return admin;
    }

    public static class Builder {
        private String name;
        private String email;
        private int age = 0;
        private boolean admin = false;

        // TODO: each setter stores its value and returns this, so calls can be chained.
        public Builder name(String name) {
            return this;
        }

        public Builder email(String email) {
            return this;
        }

        public Builder age(int age) {
            return this;
        }

        public Builder admin(boolean admin) {
            return this;
        }

        // TODO: throw IllegalStateException if name or email is missing or blank,
        // or if age is negative. Otherwise return new User(this).
        public User build() {
            return new User(this);
        }
    }

    public static void main(String[] args) {
        User user = User.builder().name("Yusuf").email("yusuf@example.com").age(29).build();
        System.out.println(user.getName() + " <" + user.getEmail() + ">, admin: " + user.isAdmin());
    }
}
