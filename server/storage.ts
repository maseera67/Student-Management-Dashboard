import { 
  students, courses, grades,
  type Student, type InsertStudent,
  type Course, type InsertCourse,
  type Grade, type InsertGrade,
  type StudentWithGrades,
  type User, type InsertUser,
  users
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  // Students
  getAllStudents(): Promise<Student[]>;
  getStudent(id: number): Promise<Student | undefined>;
  getStudentWithGrades(id: number): Promise<StudentWithGrades | undefined>;
  createStudent(student: InsertStudent): Promise<Student>;
  updateStudent(id: number, student: InsertStudent): Promise<Student | undefined>;
  deleteStudent(id: number): Promise<boolean>;

  // Courses
  getAllCourses(): Promise<Course[]>;
  getCourse(id: number): Promise<Course | undefined>;
  createCourse(course: InsertCourse): Promise<Course>;
  updateCourse(id: number, course: InsertCourse): Promise<Course | undefined>;
  deleteCourse(id: number): Promise<boolean>;

  // Grades
  getAllGrades(): Promise<Grade[]>;
  getGradesWithDetails(): Promise<(Grade & { student: Student; course: Course })[]>;
  getGrade(id: number): Promise<Grade | undefined>;
  createGrade(grade: InsertGrade): Promise<Grade>;
  updateGrade(id: number, grade: InsertGrade): Promise<Grade | undefined>;
  deleteGrade(id: number): Promise<boolean>;

  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
}

export class DatabaseStorage implements IStorage {
  // Students
  async getAllStudents(): Promise<Student[]> {
    return db.select().from(students).orderBy(students.createdAt);
  }

  async getStudent(id: number): Promise<Student | undefined> {
    const [student] = await db.select().from(students).where(eq(students.id, id));
    return student;
  }

  async getStudentWithGrades(id: number): Promise<StudentWithGrades | undefined> {
    const student = await this.getStudent(id);
    if (!student) return undefined;

    const studentGrades = await db
      .select()
      .from(grades)
      .where(eq(grades.studentId, id));

    const gradesWithCourses = await Promise.all(
      studentGrades.map(async (grade) => {
        const [course] = await db.select().from(courses).where(eq(courses.id, grade.courseId));
        return { ...grade, course };
      })
    );

    return { ...student, grades: gradesWithCourses };
  }

  async createStudent(student: InsertStudent): Promise<Student> {
    const [newStudent] = await db.insert(students).values(student).returning();
    return newStudent;
  }

  async updateStudent(id: number, student: InsertStudent): Promise<Student | undefined> {
    const [updated] = await db
      .update(students)
      .set(student)
      .where(eq(students.id, id))
      .returning();
    return updated;
  }

  async deleteStudent(id: number): Promise<boolean> {
    const result = await db.delete(students).where(eq(students.id, id)).returning();
    return result.length > 0;
  }

  // Courses
  async getAllCourses(): Promise<Course[]> {
    return db.select().from(courses).orderBy(courses.name);
  }

  async getCourse(id: number): Promise<Course | undefined> {
    const [course] = await db.select().from(courses).where(eq(courses.id, id));
    return course;
  }

  async createCourse(course: InsertCourse): Promise<Course> {
    const [newCourse] = await db.insert(courses).values(course).returning();
    return newCourse;
  }

  async updateCourse(id: number, course: InsertCourse): Promise<Course | undefined> {
    const [updated] = await db
      .update(courses)
      .set(course)
      .where(eq(courses.id, id))
      .returning();
    return updated;
  }

  async deleteCourse(id: number): Promise<boolean> {
    const result = await db.delete(courses).where(eq(courses.id, id)).returning();
    return result.length > 0;
  }

  // Grades
  async getAllGrades(): Promise<Grade[]> {
    return db.select().from(grades);
  }

  async getGradesWithDetails(): Promise<(Grade & { student: Student; course: Course })[]> {
    const allGrades = await db.select().from(grades);
    
    const gradesWithDetails = await Promise.all(
      allGrades.map(async (grade) => {
        const [student] = await db.select().from(students).where(eq(students.id, grade.studentId));
        const [course] = await db.select().from(courses).where(eq(courses.id, grade.courseId));
        return { ...grade, student, course };
      })
    );

    return gradesWithDetails;
  }

  async getGrade(id: number): Promise<Grade | undefined> {
    const [grade] = await db.select().from(grades).where(eq(grades.id, id));
    return grade;
  }

  async createGrade(grade: InsertGrade): Promise<Grade> {
    const [newGrade] = await db.insert(grades).values(grade).returning();
    return newGrade;
  }

  async updateGrade(id: number, grade: InsertGrade): Promise<Grade | undefined> {
    const [updated] = await db
      .update(grades)
      .set(grade)
      .where(eq(grades.id, id))
      .returning();
    return updated;
  }

  async deleteGrade(id: number): Promise<boolean> {
    const result = await db.delete(grades).where(eq(grades.id, id)).returning();
    return result.length > 0;
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }
}

export const storage = new DatabaseStorage();
