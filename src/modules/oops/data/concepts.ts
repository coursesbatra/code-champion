import type { OopConcept } from "./types";

/** The core OOP concepts, in the order they're best learned. */
export const concepts: OopConcept[] = [
  {
    id: "class-object",
    name: "Class & Object",
    icon: "🏗️",
    color: "#4f46e5",
    tagline: "A class is the blueprint; objects are the things built from it.",
    definition:
      "A class describes what something has (fields) and what it can do (methods). An object is one real instance " +
      "of that class, with its own values. One class, many objects.",
    analogy: {
      title: "A cookie cutter",
      text: "The cutter (class) has one shape. Every cookie (object) has that shape, but each can have its own topping.",
    },
    points: [
      "A class is written once; you create as many objects as you need with new.",
      "Each object has its own copy of the fields: changing one car's color doesn't change another's.",
      "The constructor runs when an object is created and sets its starting values.",
      "Methods use this (or self) to work with the object they were called on.",
    ],
    visualHint: "Press new Car(…) to build objects from the blueprint. Each one gets its own values.",
    code: {
      typescript: `class Car {
  constructor(public brand: string, public color: string, private speed = 0) {}

  accelerate(amount: number): void {
    this.speed += amount;
    console.log(\`\${this.brand} is going \${this.speed} km/h\`);
  }
}

const tesla = new Car("Tesla", "red");   // object 1
const bmw = new Car("BMW", "blue");      // object 2
tesla.accelerate(50);                    // Tesla is going 50 km/h
bmw.accelerate(30);                      // BMW is going 30 km/h: its own speed`,
      java: `public class Car {
    private final String brand;
    private final String color;
    private int speed = 0;

    public Car(String brand, String color) {
        this.brand = brand;
        this.color = color;
    }

    public void accelerate(int amount) {
        speed += amount;
        System.out.println(brand + " is going " + speed + " km/h");
    }

    public static void main(String[] args) {
        Car tesla = new Car("Tesla", "red");
        Car bmw = new Car("BMW", "blue");
        tesla.accelerate(50);
        bmw.accelerate(30);
    }
}`,
      python: `class Car:
    def __init__(self, brand: str, color: str):
        self.brand = brand
        self.color = color
        self.speed = 0

    def accelerate(self, amount: int) -> None:
        self.speed += amount
        print(f"{self.brand} is going {self.speed} km/h")


tesla = Car("Tesla", "red")   # object 1
bmw = Car("BMW", "blue")      # object 2
tesla.accelerate(50)          # Tesla is going 50 km/h
bmw.accelerate(30)            # BMW is going 30 km/h`,
      csharp: `public class Car
{
    public string Brand { get; }
    public string Color { get; }
    private int _speed;

    public Car(string brand, string color)
    {
        Brand = brand;
        Color = color;
    }

    public void Accelerate(int amount)
    {
        _speed += amount;
        Console.WriteLine($"{Brand} is going {_speed} km/h");
    }
}

var tesla = new Car("Tesla", "red");
var bmw = new Car("BMW", "blue");
tesla.Accelerate(50);
bmw.Accelerate(30);`,
    },
    mistakes: [
      "Thinking the class itself holds data: it's only the plan until you create an object.",
      "Forgetting this / self inside methods, so the code uses a local variable instead of the field.",
      "Putting everything in one giant class instead of one class per idea.",
    ],
    takeaway: "Class = blueprint, written once. Object = a real thing built from it, with its own values.",
  },
  {
    id: "encapsulation",
    name: "Encapsulation",
    icon: "💊",
    color: "#0891b2",
    tagline: "Keep data private; change it only through methods that protect the rules.",
    definition:
      "Encapsulation bundles data with the methods that use it, and hides the data from the outside. " +
      "Other code can't set values directly; it has to go through public methods that check the rules first.",
    analogy: {
      title: "An ATM",
      text: "You can't open the machine and take cash. You use the buttons (methods), and the machine checks your balance first.",
    },
    points: [
      "Make fields private so nobody outside the class can change them directly.",
      "Expose public methods (deposit, withdraw) that validate input before changing data.",
      "The object can never get into an invalid state, like a negative balance.",
      "You can change how data is stored inside without breaking the code that uses the class.",
    ],
    visualHint: "Try the public methods, then try to change balance directly. The private field is protected.",
    code: {
      typescript: `class BankAccount {
  #balance = 0; // private: only code inside this class can touch it

  deposit(amount: number): void {
    if (amount <= 0) throw new Error("Deposit must be positive.");
    this.#balance += amount;
  }

  withdraw(amount: number): void {
    if (amount > this.#balance) throw new Error("Not enough money.");
    this.#balance -= amount;
  }

  get balance(): number {
    return this.#balance; // read-only from outside
  }
}

const account = new BankAccount();
account.deposit(100);
account.withdraw(30);
console.log(account.balance);  // 70
// account.#balance = -500;    // ❌ compile error: it's private`,
      java: `public class BankAccount {
    private double balance = 0; // hidden from other classes

    public void deposit(double amount) {
        if (amount <= 0) throw new IllegalArgumentException("Deposit must be positive.");
        balance += amount;
    }

    public void withdraw(double amount) {
        if (amount > balance) throw new IllegalStateException("Not enough money.");
        balance -= amount;
    }

    public double getBalance() {
        return balance; // read-only access
    }
}

// account.balance = -500;  // ❌ compile error: balance has private access`,
      python: `class BankAccount:
    def __init__(self):
        self.__balance = 0  # "private" by convention (name-mangled)

    def deposit(self, amount: float) -> None:
        if amount <= 0:
            raise ValueError("Deposit must be positive.")
        self.__balance += amount

    def withdraw(self, amount: float) -> None:
        if amount > self.__balance:
            raise ValueError("Not enough money.")
        self.__balance -= amount

    @property
    def balance(self) -> float:
        return self.__balance  # read-only property


account = BankAccount()
account.deposit(100)
print(account.balance)  # 100
# account.balance = -500  # ❌ AttributeError: no setter`,
      csharp: `public class BankAccount
{
    private decimal _balance;               // hidden

    public decimal Balance => _balance;     // read-only from outside

    public void Deposit(decimal amount)
    {
        if (amount <= 0) throw new ArgumentException("Deposit must be positive.");
        _balance += amount;
    }

    public void Withdraw(decimal amount)
    {
        if (amount > _balance) throw new InvalidOperationException("Not enough money.");
        _balance -= amount;
    }
}

// account.Balance = -500;  // ❌ compile error: Balance is read-only`,
    },
    mistakes: [
      "Making every field public \"to keep it simple\": now any code can break the rules.",
      "Adding a getter and setter for every field with no checks: that's public data with extra steps.",
      "Returning internal lists directly, so callers can change them without the class knowing.",
    ],
    takeaway: "Hide the data, expose safe methods. The class guards its own rules.",
  },
  {
    id: "abstraction",
    name: "Abstraction",
    icon: "🎭",
    color: "#7c3aed",
    tagline: "Show what something does; hide how it does it.",
    definition:
      "Abstraction gives users a simple interface and hides the complex details behind it. " +
      "Callers only need to know what a method does, not the steps inside it. Interfaces and abstract classes define that simple surface.",
    analogy: {
      title: "Driving a car",
      text: "You press start and the accelerator. You don't manage fuel injection, spark timing or gear ratios: the car hides them.",
    },
    points: [
      "Define what an object can do with an interface or abstract class.",
      "Hide the steps inside private methods; callers see only the simple public method.",
      "Different classes can implement the same interface in completely different ways.",
      "Code that depends on the interface doesn't change when the hidden details change.",
    ],
    visualHint: "Use the simple controls, then reveal what's hidden behind each one.",
    code: {
      typescript: `interface Vehicle {
  start(): void;   // WHAT it does: that's all callers see
}

class Car implements Vehicle {
  start(): void {
    this.checkFuel();
    this.injectFuel();
    this.fireSparkPlugs();
    console.log("Engine running");
  }

  // HOW it does it: hidden details
  private checkFuel() { /* ... */ }
  private injectFuel() { /* ... */ }
  private fireSparkPlugs() { /* ... */ }
}

const myCar: Vehicle = new Car();
myCar.start();  // one simple call`,
      java: `public interface Vehicle {
    void start(); // what, not how
}

public class Car implements Vehicle {
    @Override
    public void start() {
        checkFuel();
        injectFuel();
        fireSparkPlugs();
        System.out.println("Engine running");
    }

    private void checkFuel() { /* ... */ }
    private void injectFuel() { /* ... */ }
    private void fireSparkPlugs() { /* ... */ }
}

Vehicle myCar = new Car();
myCar.start();`,
      python: `from abc import ABC, abstractmethod


class Vehicle(ABC):
    @abstractmethod
    def start(self) -> None:  # what, not how
        ...


class Car(Vehicle):
    def start(self) -> None:
        self._check_fuel()
        self._inject_fuel()
        self._fire_spark_plugs()
        print("Engine running")

    def _check_fuel(self): ...       # hidden details
    def _inject_fuel(self): ...
    def _fire_spark_plugs(self): ...


my_car: Vehicle = Car()
my_car.start()`,
      csharp: `public interface IVehicle
{
    void Start(); // what, not how
}

public class Car : IVehicle
{
    public void Start()
    {
        CheckFuel();
        InjectFuel();
        FireSparkPlugs();
        Console.WriteLine("Engine running");
    }

    private void CheckFuel() { /* ... */ }
    private void InjectFuel() { /* ... */ }
    private void FireSparkPlugs() { /* ... */ }
}

IVehicle myCar = new Car();
myCar.Start();`,
    },
    mistakes: [
      "Confusing it with encapsulation: abstraction hides complexity (how), encapsulation hides data (state).",
      "Creating interfaces for everything \"just in case\", even with only one simple implementation.",
      "Leaking details through the interface, e.g. start(fuelPressure, sparkDelay).",
    ],
    takeaway: "Callers see a simple what. The messy how stays inside.",
  },
  {
    id: "inheritance",
    name: "Inheritance",
    icon: "🌳",
    color: "#16a34a",
    tagline: "A child class reuses and extends a parent class (is-a).",
    definition:
      "Inheritance lets a class (child) take the fields and methods of another class (parent) and add or change behavior. " +
      "It models an is-a relationship: a Dog is an Animal.",
    analogy: {
      title: "A family tree",
      text: "Children inherit traits from their parents (eye color) but also have their own (a hobby).",
    },
    points: [
      "The child gets every public and protected member of the parent for free.",
      "The child can add new members (bark) and override existing ones (makeSound).",
      "Use it only for a true is-a relationship.",
      "Keep hierarchies shallow: deep trees become hard to change.",
    ],
    visualHint: "Click a class to see which members it inherits (gray) and which are its own (colored).",
    code: {
      typescript: `class Animal {
  constructor(public name: string) {}

  eat(): void {
    console.log(\`\${this.name} is eating\`);
  }

  makeSound(): void {
    console.log("...");
  }
}

class Dog extends Animal {
  override makeSound(): void {   // changes the parent's behavior
    console.log("Woof!");
  }

  fetch(): void {                // something only dogs do
    console.log(\`\${this.name} fetches the ball\`);
  }
}

const rex = new Dog("Rex");
rex.eat();        // inherited from Animal
rex.makeSound();  // Woof!
rex.fetch();      // Dog's own method`,
      java: `public class Animal {
    protected final String name;

    public Animal(String name) { this.name = name; }

    public void eat() { System.out.println(name + " is eating"); }

    public void makeSound() { System.out.println("..."); }
}

public class Dog extends Animal {
    public Dog(String name) { super(name); }

    @Override
    public void makeSound() { System.out.println("Woof!"); }

    public void fetch() { System.out.println(name + " fetches the ball"); }
}`,
      python: `class Animal:
    def __init__(self, name: str):
        self.name = name

    def eat(self) -> None:
        print(f"{self.name} is eating")

    def make_sound(self) -> None:
        print("...")


class Dog(Animal):
    def make_sound(self) -> None:   # override
        print("Woof!")

    def fetch(self) -> None:        # Dog's own method
        print(f"{self.name} fetches the ball")


rex = Dog("Rex")
rex.eat()         # inherited
rex.make_sound()  # Woof!`,
      csharp: `public class Animal
{
    public string Name { get; }
    public Animal(string name) => Name = name;

    public void Eat() => Console.WriteLine($"{Name} is eating");
    public virtual void MakeSound() => Console.WriteLine("...");
}

public class Dog : Animal
{
    public Dog(string name) : base(name) { }

    public override void MakeSound() => Console.WriteLine("Woof!");
    public void Fetch() => Console.WriteLine($"{Name} fetches the ball");
}`,
    },
    mistakes: [
      "Inheriting just to reuse code when there's no is-a relationship (a Car is not an Engine).",
      "Deep hierarchies (5+ levels) where a change at the top breaks everything below.",
      "Overriding a method and breaking what callers expect from the parent.",
    ],
    takeaway: "Use inheritance for a true is-a. Child = parent's members + its own.",
  },
  {
    id: "polymorphism",
    name: "Polymorphism",
    icon: "🦎",
    color: "#ea580c",
    tagline: "The same call does the right thing for each object.",
    definition:
      "Polymorphism means \"many forms\": you call the same method on different objects, and each one runs its own version. " +
      "The calling code doesn't need if/else for every type.",
    analogy: {
      title: "A universal remote",
      text: "One Power button turns on the TV, the speaker and the AC. Each device decides what \"turn on\" means for itself.",
    },
    points: [
      "Several classes share a method (from a parent class or an interface).",
      "Each class overrides it with its own behavior.",
      "Code works with the shared type (Shape) and calls the method without knowing the exact class.",
      "Adding a new class needs no change in the calling code.",
    ],
    visualHint: "Press shape.area() to call the same method on every shape. Each computes its own answer.",
    code: {
      typescript: `interface Shape {
  area(): number;
}

class Circle implements Shape {
  constructor(private radius: number) {}
  area() { return Math.PI * this.radius ** 2; }
}

class Square implements Shape {
  constructor(private side: number) {}
  area() { return this.side * this.side; }
}

class Triangle implements Shape {
  constructor(private base: number, private height: number) {}
  area() { return (this.base * this.height) / 2; }
}

const shapes: Shape[] = [new Circle(2), new Square(3), new Triangle(4, 5)];

for (const shape of shapes) {
  console.log(shape.area());  // same call, three different formulas
}`,
      java: `public interface Shape { double area(); }

public record Circle(double radius) implements Shape {
    public double area() { return Math.PI * radius * radius; }
}

public record Square(double side) implements Shape {
    public double area() { return side * side; }
}

public record Triangle(double base, double height) implements Shape {
    public double area() { return base * height / 2; }
}

List<Shape> shapes = List.of(new Circle(2), new Square(3), new Triangle(4, 5));
for (Shape shape : shapes) {
    System.out.println(shape.area());
}`,
      python: `import math
from abc import ABC, abstractmethod


class Shape(ABC):
    @abstractmethod
    def area(self) -> float: ...


class Circle(Shape):
    def __init__(self, radius: float): self.radius = radius
    def area(self) -> float: return math.pi * self.radius ** 2


class Square(Shape):
    def __init__(self, side: float): self.side = side
    def area(self) -> float: return self.side * self.side


class Triangle(Shape):
    def __init__(self, base: float, height: float): self.base, self.height = base, height
    def area(self) -> float: return self.base * self.height / 2


for shape in [Circle(2), Square(3), Triangle(4, 5)]:
    print(shape.area())  # same call, different formulas`,
      csharp: `public interface IShape { double Area(); }

public record Circle(double Radius) : IShape
{
    public double Area() => Math.PI * Radius * Radius;
}

public record Square(double Side) : IShape
{
    public double Area() => Side * Side;
}

public record Triangle(double Base, double Height) : IShape
{
    public double Area() => Base * Height / 2;
}

IShape[] shapes = [new Circle(2), new Square(3), new Triangle(4, 5)];
foreach (var shape in shapes)
    Console.WriteLine(shape.Area());`,
    },
    mistakes: [
      "Writing if (shape is Circle) … else if (shape is Square) … instead of calling shape.area().",
      "Forgetting override (Java @Override, C# override): a typo silently creates a new method.",
      "Overrides that change the meaning, e.g. area() that returns the perimeter.",
    ],
    takeaway: "One call, many behaviors. Each object knows its own version.",
  },
  {
    id: "composition",
    name: "Composition",
    icon: "🧩",
    color: "#db2777",
    tagline: "Build objects from other objects (has-a), and swap the parts.",
    definition:
      "Composition builds a class out of other objects it holds as fields: a Car has an Engine. " +
      "Instead of inheriting behavior, the class delegates to its parts, which can be swapped, even at runtime.",
    analogy: {
      title: "LEGO",
      text: "A LEGO car is made of pieces. Swap the wheels or the engine block and it's still a car, with different behavior.",
    },
    points: [
      "A class holds other objects as fields (has-a) and calls them to do the work.",
      "Parts are usually typed by an interface, so any matching part fits.",
      "Parts can be passed in through the constructor (dependency injection) and swapped.",
      "\"Prefer composition over inheritance\": it's more flexible and easier to test.",
    ],
    visualHint: "Swap the car's engine. The car's code doesn't change, but its behavior does.",
    code: {
      typescript: `interface Engine {
  start(): string;
}

class PetrolEngine implements Engine {
  start() { return "Vroom! ⛽"; }
}

class ElectricEngine implements Engine {
  start() { return "Hmmm… ⚡"; }
}

class Car {
  constructor(private engine: Engine) {}   // Car HAS-AN Engine

  start(): string {
    return this.engine.start();             // delegates to its part
  }

  swapEngine(engine: Engine): void {
    this.engine = engine;
  }
}

const car = new Car(new PetrolEngine());
car.start();                          // Vroom! ⛽
car.swapEngine(new ElectricEngine());
car.start();                          // Hmmm… ⚡`,
      java: `public interface Engine { String start(); }

public class PetrolEngine implements Engine {
    public String start() { return "Vroom!"; }
}

public class ElectricEngine implements Engine {
    public String start() { return "Hmmm..."; }
}

public class Car {
    private Engine engine; // has-a

    public Car(Engine engine) { this.engine = engine; }

    public String start() { return engine.start(); }

    public void swapEngine(Engine engine) { this.engine = engine; }
}`,
      python: `from typing import Protocol


class Engine(Protocol):
    def start(self) -> str: ...


class PetrolEngine:
    def start(self) -> str: return "Vroom! ⛽"


class ElectricEngine:
    def start(self) -> str: return "Hmmm… ⚡"


class Car:
    def __init__(self, engine: Engine):
        self.engine = engine          # has-a

    def start(self) -> str:
        return self.engine.start()    # delegates


car = Car(PetrolEngine())
car.engine = ElectricEngine()         # swap the part
print(car.start())                    # Hmmm… ⚡`,
      csharp: `public interface IEngine { string Start(); }

public class PetrolEngine : IEngine { public string Start() => "Vroom!"; }
public class ElectricEngine : IEngine { public string Start() => "Hmmm..."; }

public class Car
{
    private IEngine _engine; // has-a

    public Car(IEngine engine) => _engine = engine;

    public string Start() => _engine.Start();

    public void SwapEngine(IEngine engine) => _engine = engine;
}`,
    },
    mistakes: [
      "Using inheritance for has-a relationships (class Car extends Engine).",
      "Creating parts inside the class with new, so they can't be swapped or tested.",
      "Depending on a concrete part (PetrolEngine) instead of the interface (Engine).",
    ],
    takeaway: "Build from parts (has-a). Swap a part, change the behavior, keep the class.",
  },
];
