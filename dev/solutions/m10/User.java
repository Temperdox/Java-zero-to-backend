public class User {

    private final String name;
    private final String email;
    private final int age;
    private final boolean admin;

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

        public Builder name(String name) {
            this.name = name;
            return this;
        }

        public Builder email(String email) {
            this.email = email;
            return this;
        }

        public Builder age(int age) {
            this.age = age;
            return this;
        }

        public Builder admin(boolean admin) {
            this.admin = admin;
            return this;
        }

        public User build() {
            if (name == null || name.isBlank()) {
                throw new IllegalStateException("A name is required.");
            }
            if (email == null || email.isBlank()) {
                throw new IllegalStateException("An email is required.");
            }
            if (age < 0) {
                throw new IllegalStateException("Age cannot be negative.");
            }
            return new User(this);
        }
    }

    public static void main(String[] args) {
        User user = User.builder().name("Yusuf").email("yusuf@example.com").age(29).build();
        System.out.println(user.getName() + " <" + user.getEmail() + ">, admin: " + user.isAdmin());
    }
}
