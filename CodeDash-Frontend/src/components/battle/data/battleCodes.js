// CodeDash Battle - 대결용 코드 데이터 (54개)
// 원본: codedash_battle_demo_7.html (998~1951줄)
// 구성: 3개 언어(C/Java/Python) × 3개 길이(short/mid/long) × 2개 난이도(Easy/Hard) × 3문제

export const BATTLE_CODES = [
  // ============================================
  // C 언어 - 짧은 (~200자) - Easy
  // ============================================
  {
    id: "c-short-easy-1", title: "Hello World", language: "C", length: "short", difficulty: "Easy",
    content: `#include <stdio.h>

int main() {
    printf("Hello, World!\n");
    return 0;
}`
  },
  {
    id: "c-short-easy-2", title: "두 수의 합", language: "C", length: "short", difficulty: "Easy",
    content: `#include <stdio.h>

int main() {
    int a = 10, b = 20;
    int sum = a + b;
    printf("%d\n", sum);
    return 0;
}`
  },
  {
    id: "c-short-easy-3", title: "변수 출력", language: "C", length: "short", difficulty: "Easy",
    content: `#include <stdio.h>

int main() {
    int age = 25;
    float height = 175.5;
    printf("%d %.1f\n", age, height);
    return 0;
}`
  },

  // ============================================
  // C 언어 - 짧은 (~200자) - Hard
  // ============================================
  {
    id: "c-short-hard-1", title: "포인터 기초", language: "C", length: "short", difficulty: "Hard",
    content: `#include <stdio.h>

int main() {
    int x = 42;
    int *p = &x;
    *p = *p + 10;
    printf("%d\n", x);
    return 0;
}`
  },
  {
    id: "c-short-hard-2", title: "비트 연산", language: "C", length: "short", difficulty: "Hard",
    content: `#include <stdio.h>

int main() {
    unsigned int a = 0xF0;
    unsigned int b = a >> 2;
    printf("%X\n", a & b);
    return 0;
}`
  },
  {
    id: "c-short-hard-3", title: "재귀 함수", language: "C", length: "short", difficulty: "Hard",
    content: `#include <stdio.h>

int f(int n) {
    return n <= 1 ? 1 : n * f(n - 1);
}

int main() {
    printf("%d\n", f(5));
    return 0;
}`
  },

  // ============================================
  // C 언어 - 중간 (~400자) - Easy
  // ============================================
  {
    id: "c-mid-easy-1", title: "for 루프 합계", language: "C", length: "mid", difficulty: "Easy",
    content: `#include <stdio.h>

int main() {
    int sum = 0;
    for (int i = 1; i <= 10; i++) {
        sum = sum + i;
    }
    printf("Sum: %d\n", sum);

    int product = 1;
    for (int j = 1; j <= 5; j++) {
        product = product * j;
    }
    printf("Product: %d\n", product);
    return 0;
}`
  },
  {
    id: "c-mid-easy-2", title: "조건문 분기", language: "C", length: "mid", difficulty: "Easy",
    content: `#include <stdio.h>

int main() {
    int score = 85;

    if (score >= 90) {
        printf("Grade: A\n");
    } else if (score >= 80) {
        printf("Grade: B\n");
    } else if (score >= 70) {
        printf("Grade: C\n");
    } else {
        printf("Grade: F\n");
    }
    return 0;
}`
  },
  {
    id: "c-mid-easy-3", title: "배열 출력", language: "C", length: "mid", difficulty: "Easy",
    content: `#include <stdio.h>

int main() {
    int nums[5] = {10, 20, 30, 40, 50};
    int total = 0;

    for (int i = 0; i < 5; i++) {
        printf("%d ", nums[i]);
        total += nums[i];
    }
    printf("\nTotal: %d\n", total);
    return 0;
}`
  },

  // ============================================
  // C 언어 - 중간 (~400자) - Hard
  // ============================================
  {
    id: "c-mid-hard-1", title: "구조체 사용", language: "C", length: "mid", difficulty: "Hard",
    content: `#include <stdio.h>

struct Point {
    int x;
    int y;
};

int main() {
    struct Point p1 = {3, 4};
    struct Point *ptr = &p1;
    ptr->x = ptr->x * 2;

    printf("(%d, %d)\n", p1.x, p1.y);
    int dist = p1.x * p1.x + p1.y * p1.y;
    printf("dist^2 = %d\n", dist);
    return 0;
}`
  },
  {
    id: "c-mid-hard-2", title: "동적 메모리", language: "C", length: "mid", difficulty: "Hard",
    content: `#include <stdio.h>
#include <stdlib.h>

int main() {
    int n = 5;
    int *arr = (int*)malloc(n * sizeof(int));

    for (int i = 0; i < n; i++) {
        arr[i] = i * i;
    }
    for (int i = 0; i < n; i++) {
        printf("%d ", arr[i]);
    }
    free(arr);
    return 0;
}`
  },
  {
    id: "c-mid-hard-3", title: "문자열 처리", language: "C", length: "mid", difficulty: "Hard",
    content: `#include <stdio.h>
#include <string.h>

int main() {
    char str[] = "Hello, World!";
    int len = strlen(str);
    int upper = 0;

    for (int i = 0; i < len; i++) {
        if (str[i] >= 'A' && str[i] <= 'Z') {
            upper++;
        }
    }
    printf("Upper: %d / %d\n", upper, len);
    return 0;
}`
  },

  // ============================================
  // C 언어 - 긴 (~700자) - Easy
  // ============================================
  {
    id: "c-long-easy-1", title: "구구단 출력", language: "C", length: "long", difficulty: "Easy",
    content: `#include <stdio.h>

int main() {
    int dan;

    for (dan = 2; dan <= 9; dan++) {
        printf("=== %d dan ===\n", dan);
        for (int i = 1; i <= 9; i++) {
            int result = dan * i;
            printf("%d * %d = %d\n", dan, i, result);
        }
        printf("\n");
    }

    printf("End of multiplication table\n");
    return 0;
}`
  },
  {
    id: "c-long-easy-2", title: "최댓값 찾기", language: "C", length: "long", difficulty: "Easy",
    content: `#include <stdio.h>

int main() {
    int nums[8] = {3, 7, 2, 9, 4, 1, 8, 5};
    int n = 8;
    int max = nums[0];
    int min = nums[0];
    int sum = 0;

    for (int i = 0; i < n; i++) {
        sum = sum + nums[i];
        if (nums[i] > max) {
            max = nums[i];
        }
        if (nums[i] < min) {
            min = nums[i];
        }
    }

    printf("Max: %d\n", max);
    printf("Min: %d\n", min);
    printf("Sum: %d\n", sum);
    return 0;
}`
  },
  {
    id: "c-long-easy-3", title: "별 패턴", language: "C", length: "long", difficulty: "Easy",
    content: `#include <stdio.h>

int main() {
    int height = 5;

    for (int i = 1; i <= height; i++) {
        for (int j = 1; j <= height - i; j++) {
            printf(" ");
        }
        for (int k = 1; k <= 2 * i - 1; k++) {
            printf("*");
        }
        printf("\n");
    }

    for (int i = 1; i <= height; i++) {
        printf("=");
    }
    printf("\n");
    return 0;
}`
  },

  // ============================================
  // C 언어 - 긴 (~700자) - Hard
  // ============================================
  {
    id: "c-long-hard-1", title: "버블 정렬", language: "C", length: "long", difficulty: "Hard",
    content: `#include <stdio.h>

void swap(int *a, int *b) {
    int temp = *a;
    *a = *b;
    *b = temp;
}

int main() {
    int arr[6] = {64, 34, 25, 12, 22, 11};
    int n = 6;

    for (int i = 0; i < n - 1; i++) {
        for (int j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                swap(&arr[j], &arr[j + 1]);
            }
        }
    }

    for (int i = 0; i < n; i++) {
        printf("%d ", arr[i]);
    }
    printf("\n");
    return 0;
}`
  },
  {
    id: "c-long-hard-2", title: "행렬 곱셈", language: "C", length: "long", difficulty: "Hard",
    content: `#include <stdio.h>

int main() {
    int A[2][2] = {{1, 2}, {3, 4}};
    int B[2][2] = {{5, 6}, {7, 8}};
    int C[2][2] = {0};

    for (int i = 0; i < 2; i++) {
        for (int j = 0; j < 2; j++) {
            for (int k = 0; k < 2; k++) {
                C[i][j] += A[i][k] * B[k][j];
            }
        }
    }

    for (int i = 0; i < 2; i++) {
        for (int j = 0; j < 2; j++) {
            printf("%d ", C[i][j]);
        }
        printf("\n");
    }
    return 0;
}`
  },
  {
    id: "c-long-hard-3", title: "연결 리스트", language: "C", length: "long", difficulty: "Hard",
    content: `#include <stdio.h>
#include <stdlib.h>

struct Node {
    int data;
    struct Node *next;
};

int main() {
    struct Node *head = (struct Node*)malloc(sizeof(struct Node));
    head->data = 10;

    struct Node *second = (struct Node*)malloc(sizeof(struct Node));
    second->data = 20;
    head->next = second;
    second->next = NULL;

    struct Node *cur = head;
    while (cur != NULL) {
        printf("%d ", cur->data);
        cur = cur->next;
    }
    return 0;
}`
  },

  // ============================================
  // Python - 짧은 (~200자) - Easy
  // ============================================
  {
    id: "py-short-easy-1", title: "Hello World", language: "Python", length: "short", difficulty: "Easy",
    content: `print("Hello, World!")
print("Welcome to Python")
name = "Alice"
print(f"Hi, {name}!")`
  },
  {
    id: "py-short-easy-2", title: "사칙연산", language: "Python", length: "short", difficulty: "Easy",
    content: `a = 15
b = 4
print(a + b)
print(a - b)
print(a * b)
print(a / b)
print(a % b)`
  },
  {
    id: "py-short-easy-3", title: "리스트 기초", language: "Python", length: "short", difficulty: "Easy",
    content: `nums = [1, 2, 3, 4, 5]
print(nums)
print(len(nums))
print(sum(nums))
print(max(nums))`
  },

  // ============================================
  // Python - 짧은 (~200자) - Hard
  // ============================================
  {
    id: "py-short-hard-1", title: "리스트 컴프리헨션", language: "Python", length: "short", difficulty: "Hard",
    content: `nums = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
squared = [x**2 for x in nums if x % 2 == 0]
print(squared)
print(sum(squared))`
  },
  {
    id: "py-short-hard-2", title: "람다와 map", language: "Python", length: "short", difficulty: "Hard",
    content: `data = [1, 2, 3, 4, 5]
doubled = list(map(lambda x: x * 2, data))
filtered = list(filter(lambda x: x > 5, doubled))
print(filtered)`
  },
  {
    id: "py-short-hard-3", title: "딕셔너리 정렬", language: "Python", length: "short", difficulty: "Hard",
    content: `scores = {"Alice": 85, "Bob": 92, "Carol": 78}
ranked = sorted(scores.items(), key=lambda x: -x[1])
for name, score in ranked:
    print(f"{name}: {score}")`
  },

  // ============================================
  // Python - 중간 (~400자) - Easy
  // ============================================
  {
    id: "py-mid-easy-1", title: "FizzBuzz", language: "Python", length: "mid", difficulty: "Easy",
    content: `def fizzbuzz(n):
    for i in range(1, n + 1):
        if i % 15 == 0:
            print("FizzBuzz")
        elif i % 3 == 0:
            print("Fizz")
        elif i % 5 == 0:
            print("Buzz")
        else:
            print(i)

fizzbuzz(15)`
  },
  {
    id: "py-mid-easy-2", title: "함수 정의", language: "Python", length: "mid", difficulty: "Easy",
    content: `def greet(name, age):
    print(f"Hello, {name}!")
    print(f"You are {age} years old.")
    return age + 1

def add(x, y):
    return x + y

next_age = greet("Alice", 25)
print(f"Next year: {next_age}")
result = add(10, 20)
print(result)`
  },
  {
    id: "py-mid-easy-3", title: "반복문 활용", language: "Python", length: "mid", difficulty: "Easy",
    content: `nums = [10, 20, 30, 40, 50]
total = 0
count = 0

for n in nums:
    total += n
    count += 1
    print(f"Step {count}: {n}")

average = total / count
print(f"Total: {total}")
print(f"Average: {average}")`
  },

  // ============================================
  // Python - 중간 (~400자) - Hard
  // ============================================
  {
    id: "py-mid-hard-1", title: "데코레이터", language: "Python", length: "mid", difficulty: "Hard",
    content: `def logger(func):
    def wrapper(*args, **kwargs):
        print(f"calling {func.__name__}")
        result = func(*args, **kwargs)
        print(f"returned {result}")
        return result
    return wrapper

@logger
def multiply(a, b):
    return a * b

multiply(3, 4)`
  },
  {
    id: "py-mid-hard-2", title: "제너레이터", language: "Python", length: "mid", difficulty: "Hard",
    content: `def fibonacci(n):
    a, b = 0, 1
    for _ in range(n):
        yield a
        a, b = b, a + b

fib_gen = fibonacci(10)
result = [x for x in fib_gen]
print(result)
print(sum(result))`
  },
  {
    id: "py-mid-hard-3", title: "예외 처리", language: "Python", length: "mid", difficulty: "Hard",
    content: `def divide(a, b):
    try:
        result = a / b
    except ZeroDivisionError:
        print("Cannot divide by zero")
        return None
    except TypeError as e:
        print(f"Type error: {e}")
        return None
    else:
        return result

print(divide(10, 2))
print(divide(10, 0))`
  },

  // ============================================
  // Python - 긴 (~700자) - Easy
  // ============================================
  {
    id: "py-long-easy-1", title: "성적 분석", language: "Python", length: "long", difficulty: "Easy",
    content: `students = [
    {"name": "Alice", "score": 85},
    {"name": "Bob", "score": 72},
    {"name": "Carol", "score": 91},
    {"name": "Dave", "score": 68},
]

total = 0
highest = 0
top_student = ""

for s in students:
    total += s["score"]
    if s["score"] > highest:
        highest = s["score"]
        top_student = s["name"]

average = total / len(students)
print(f"Average: {average}")
print(f"Top: {top_student} ({highest})")`
  },
  {
    id: "py-long-easy-2", title: "단어 카운트", language: "Python", length: "long", difficulty: "Easy",
    content: `text = "apple banana apple cherry banana apple"
words = text.split()
counts = {}

for w in words:
    if w in counts:
        counts[w] += 1
    else:
        counts[w] = 1

print("Word counts:")
for word, count in counts.items():
    print(f"  {word}: {count}")

most_common = max(counts, key=counts.get)
print(f"Most common: {most_common}")`
  },
  {
    id: "py-long-easy-3", title: "숫자 게임", language: "Python", length: "long", difficulty: "Easy",
    content: `numbers = [3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5]
even_count = 0
odd_count = 0
even_sum = 0
odd_sum = 0

for n in numbers:
    if n % 2 == 0:
        even_count += 1
        even_sum += n
    else:
        odd_count += 1
        odd_sum += n

print(f"Even: {even_count} numbers, sum={even_sum}")
print(f"Odd: {odd_count} numbers, sum={odd_sum}")
print(f"Total: {even_sum + odd_sum}")`
  },

  // ============================================
  // Python - 긴 (~700자) - Hard
  // ============================================
  {
    id: "py-long-hard-1", title: "클래스 상속", language: "Python", length: "long", difficulty: "Hard",
    content: `class Animal:
    def __init__(self, name, sound):
        self.name = name
        self.sound = sound

    def speak(self):
        return f"{self.name} says {self.sound}"

class Dog(Animal):
    def __init__(self, name):
        super().__init__(name, "Woof")

    def fetch(self):
        return f"{self.name} fetches the ball"

dog = Dog("Buddy")
print(dog.speak())
print(dog.fetch())
print(isinstance(dog, Animal))`
  },
  {
    id: "py-long-hard-2", title: "재귀 트리", language: "Python", length: "long", difficulty: "Hard",
    content: `class TreeNode:
    def __init__(self, value):
        self.value = value
        self.children = []

    def add(self, child):
        self.children.append(child)

def traverse(node, depth=0):
    print("  " * depth + str(node.value))
    for child in node.children:
        traverse(child, depth + 1)

root = TreeNode(1)
left = TreeNode(2)
right = TreeNode(3)
root.add(left)
root.add(right)
left.add(TreeNode(4))
traverse(root)`
  },
  {
    id: "py-long-hard-3", title: "정규식 활용", language: "Python", length: "long", difficulty: "Hard",
    content: `import re

text = "Contact: alice@test.com, bob@example.org, carol@mail.co.kr"
pattern = r"([a-zA-Z]+)@([a-zA-Z.]+)"

matches = re.findall(pattern, text)
print(f"Found {len(matches)} emails:")

for name, domain in matches:
    print(f"  Name: {name}, Domain: {domain}")

total_chars = sum(len(n) + len(d) + 1 for n, d in matches)
print(f"Total chars: {total_chars}")`
  },

  // ============================================
  // Java - 짧은 (~200자) - Easy
  // ============================================
  {
    id: "java-short-easy-1", title: "Hello World", language: "Java", length: "short", difficulty: "Easy",
    content: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}`
  },
  {
    id: "java-short-easy-2", title: "변수 출력", language: "Java", length: "short", difficulty: "Easy",
    content: `public class Main {
    public static void main(String[] args) {
        int age = 25;
        String name = "Alice";
        System.out.println(name);
        System.out.println(age);
    }
}`
  },
  {
    id: "java-short-easy-3", title: "간단 계산", language: "Java", length: "short", difficulty: "Easy",
    content: `public class Calc {
    public static void main(String[] args) {
        int x = 10;
        int y = 3;
        System.out.println(x + y);
        System.out.println(x * y);
    }
}`
  },

  // ============================================
  // Java - 짧은 (~200자) - Hard
  // ============================================
  {
    id: "java-short-hard-1", title: "삼항 연산자", language: "Java", length: "short", difficulty: "Hard",
    content: `public class Main {
    public static void main(String[] args) {
        int n = 7;
        String r = (n % 2 == 0) ? "even" : "odd";
        System.out.println(n + " is " + r);
    }
}`
  },
  {
    id: "java-short-hard-2", title: "비트 시프트", language: "Java", length: "short", difficulty: "Hard",
    content: `public class Bits {
    public static void main(String[] args) {
        int a = 0xF0;
        int b = a >>> 2;
        System.out.printf("%X%n", a & b);
    }
}`
  },
  {
    id: "java-short-hard-3", title: "정적 메서드", language: "Java", length: "short", difficulty: "Hard",
    content: `public class Util {
    static int sq(int n) { return n * n; }

    public static void main(String[] args) {
        System.out.println(sq(5) + sq(12));
    }
}`
  },

  // ============================================
  // Java - 중간 (~400자) - Easy
  // ============================================
  {
    id: "java-mid-easy-1", title: "for 루프", language: "Java", length: "mid", difficulty: "Easy",
    content: `public class Loop {
    public static void main(String[] args) {
        int sum = 0;
        for (int i = 1; i <= 10; i++) {
            sum = sum + i;
            System.out.println("Step " + i);
        }
        System.out.println("Total: " + sum);
    }
}`
  },
  {
    id: "java-mid-easy-2", title: "조건문", language: "Java", length: "mid", difficulty: "Easy",
    content: `public class Grade {
    public static void main(String[] args) {
        int score = 85;
        String grade;

        if (score >= 90) grade = "A";
        else if (score >= 80) grade = "B";
        else if (score >= 70) grade = "C";
        else grade = "F";

        System.out.println("Grade: " + grade);
    }
}`
  },
  {
    id: "java-mid-easy-3", title: "배열 출력", language: "Java", length: "mid", difficulty: "Easy",
    content: `public class Arr {
    public static void main(String[] args) {
        int[] nums = {10, 20, 30, 40, 50};
        int total = 0;

        for (int i = 0; i < nums.length; i++) {
            System.out.print(nums[i] + " ");
            total += nums[i];
        }
        System.out.println();
        System.out.println("Sum: " + total);
    }
}`
  },

  // ============================================
  // Java - 중간 (~400자) - Hard
  // ============================================
  {
    id: "java-mid-hard-1", title: "ArrayList 사용", language: "Java", length: "mid", difficulty: "Hard",
    content: `import java.util.ArrayList;

public class Lists {
    public static void main(String[] args) {
        ArrayList<Integer> list = new ArrayList<>();
        list.add(10);
        list.add(20);
        list.add(30);

        int sum = 0;
        for (Integer n : list) {
            sum += n;
        }
        System.out.println("Size: " + list.size());
        System.out.println("Sum: " + sum);
    }
}`
  },
  {
    id: "java-mid-hard-2", title: "HashMap 사용", language: "Java", length: "mid", difficulty: "Hard",
    content: `import java.util.HashMap;

public class Maps {
    public static void main(String[] args) {
        HashMap<String, Integer> scores = new HashMap<>();
        scores.put("Alice", 85);
        scores.put("Bob", 92);
        scores.put("Carol", 78);

        for (String key : scores.keySet()) {
            System.out.println(key + ": " + scores.get(key));
        }
    }
}`
  },
  {
    id: "java-mid-hard-3", title: "예외 처리", language: "Java", length: "mid", difficulty: "Hard",
    content: `public class TryDemo {
    public static void main(String[] args) {
        try {
            int[] arr = {1, 2, 3};
            System.out.println(arr[5]);
        } catch (ArrayIndexOutOfBoundsException e) {
            System.out.println("Index error: " + e.getMessage());
        } finally {
            System.out.println("Done");
        }
    }
}`
  },

  // ============================================
  // Java - 긴 (~700자) - Easy
  // ============================================
  {
    id: "java-long-easy-1", title: "구구단", language: "Java", length: "long", difficulty: "Easy",
    content: `public class Multi {
    public static void main(String[] args) {
        for (int dan = 2; dan <= 9; dan++) {
            System.out.println("=== " + dan + " dan ===");
            for (int i = 1; i <= 9; i++) {
                int result = dan * i;
                System.out.println(dan + " * " + i + " = " + result);
            }
            System.out.println();
        }
        System.out.println("End");
    }
}`
  },
  {
    id: "java-long-easy-2", title: "최댓값 찾기", language: "Java", length: "long", difficulty: "Easy",
    content: `public class MaxFinder {
    public static void main(String[] args) {
        int[] nums = {3, 7, 2, 9, 4, 1, 8, 5};
        int max = nums[0];
        int min = nums[0];
        int sum = 0;

        for (int i = 0; i < nums.length; i++) {
            sum += nums[i];
            if (nums[i] > max) max = nums[i];
            if (nums[i] < min) min = nums[i];
        }

        System.out.println("Max: " + max);
        System.out.println("Min: " + min);
        System.out.println("Sum: " + sum);
    }
}`
  },
  {
    id: "java-long-easy-3", title: "별 패턴", language: "Java", length: "long", difficulty: "Easy",
    content: `public class Stars {
    public static void main(String[] args) {
        int height = 5;

        for (int i = 1; i <= height; i++) {
            for (int j = 1; j <= height - i; j++) {
                System.out.print(" ");
            }
            for (int k = 1; k <= 2 * i - 1; k++) {
                System.out.print("*");
            }
            System.out.println();
        }

        for (int i = 0; i < height; i++) {
            System.out.print("=");
        }
    }
}`
  },

  // ============================================
  // Java - 긴 (~700자) - Hard
  // ============================================
  {
    id: "java-long-hard-1", title: "버블 정렬", language: "Java", length: "long", difficulty: "Hard",
    content: `public class Bubble {
    static void swap(int[] a, int i, int j) {
        int t = a[i];
        a[i] = a[j];
        a[j] = t;
    }

    public static void main(String[] args) {
        int[] arr = {64, 34, 25, 12, 22, 11};
        int n = arr.length;

        for (int i = 0; i < n - 1; i++) {
            for (int j = 0; j < n - i - 1; j++) {
                if (arr[j] > arr[j + 1]) {
                    swap(arr, j, j + 1);
                }
            }
        }

        for (int v : arr) {
            System.out.print(v + " ");
        }
    }
}`
  },
  {
    id: "java-long-hard-2", title: "클래스 상속", language: "Java", length: "long", difficulty: "Hard",
    content: `class Animal {
    String name;
    Animal(String n) { this.name = n; }
    void speak() { System.out.println(name + " makes a sound"); }
}

class Dog extends Animal {
    Dog(String n) { super(n); }
    @Override
    void speak() { System.out.println(name + " barks"); }
    void fetch() { System.out.println(name + " fetches"); }
}

public class Main {
    public static void main(String[] args) {
        Dog d = new Dog("Buddy");
        d.speak();
        d.fetch();
    }
}`
  },
  {
    id: "java-long-hard-3", title: "재귀 함수", language: "Java", length: "long", difficulty: "Hard",
    content: `public class Recursion {
    static int factorial(int n) {
        if (n <= 1) return 1;
        return n * factorial(n - 1);
    }

    static int fib(int n) {
        if (n < 2) return n;
        return fib(n - 1) + fib(n - 2);
    }

    public static void main(String[] args) {
        System.out.println("5! = " + factorial(5));
        System.out.println("fib(10) = " + fib(10));

        for (int i = 0; i < 8; i++) {
            System.out.print(fib(i) + " ");
        }
    }
}`
  },
];
