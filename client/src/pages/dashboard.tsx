import { Users, BookOpen, GraduationCap, TrendingUp, Plus } from "lucide-react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import type { Student, Course, Grade } from "@shared/schema";

interface StatsCardProps {
  title: string;
  value: string | number;
  description: string;
  icon: React.ReactNode;
  isLoading?: boolean;
}

function StatsCard({ title, value, description, icon, isLoading }: StatsCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className="p-2 rounded-lg bg-primary/10 text-primary">
          {icon}
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-8 w-20" />
        ) : (
          <div className="text-3xl font-bold">{value}</div>
        )}
        <p className="text-xs text-muted-foreground mt-1">{description}</p>
      </CardContent>
    </Card>
  );
}

function calculateAverageGPA(grades: Grade[]): string {
  if (grades.length === 0) return "N/A";
  
  const gradePoints: Record<string, number> = {
    "A": 4.0,
    "B": 3.0,
    "C": 2.0,
    "D": 1.0,
    "F": 0.0,
  };
  
  const total = grades.reduce((sum, g) => sum + (gradePoints[g.grade] || 0), 0);
  return (total / grades.length).toFixed(2);
}

function getUniqueDepartments(students: Student[]): number {
  const departments = new Set(students.map(s => s.department));
  return departments.size;
}

export default function Dashboard() {
  const { data: students = [], isLoading: studentsLoading } = useQuery<Student[]>({
    queryKey: ["/api/students"],
  });

  const { data: courses = [], isLoading: coursesLoading } = useQuery<Course[]>({
    queryKey: ["/api/courses"],
  });

  const { data: grades = [], isLoading: gradesLoading } = useQuery<Grade[]>({
    queryKey: ["/api/grades"],
  });

  const isLoading = studentsLoading || coursesLoading || gradesLoading;
  const recentStudents = students.slice(0, 5);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight" data-testid="text-dashboard-title">
            Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">
            Welcome to the Student Management System
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild data-testid="button-add-student-quick">
            <Link href="/students/new">
              <Plus className="w-4 h-4 mr-2" />
              Add Student
            </Link>
          </Button>
          <Button variant="outline" asChild data-testid="button-add-course-quick">
            <Link href="/courses">
              <Plus className="w-4 h-4 mr-2" />
              Add Course
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Students"
          value={students.length}
          description="Enrolled students"
          icon={<Users className="w-5 h-5" />}
          isLoading={studentsLoading}
        />
        <StatsCard
          title="Active Courses"
          value={courses.length}
          description="Available courses"
          icon={<BookOpen className="w-5 h-5" />}
          isLoading={coursesLoading}
        />
        <StatsCard
          title="Average GPA"
          value={calculateAverageGPA(grades)}
          description="Across all students"
          icon={<TrendingUp className="w-5 h-5" />}
          isLoading={gradesLoading}
        />
        <StatsCard
          title="Departments"
          value={getUniqueDepartments(students)}
          description="Academic departments"
          icon={<GraduationCap className="w-5 h-5" />}
          isLoading={studentsLoading}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <CardTitle className="text-lg font-semibold">Recent Students</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/students">View All</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Skeleton className="w-10 h-10 rounded-full" />
                    <div className="flex-1">
                      <Skeleton className="h-4 w-32 mb-1" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </div>
                ))}
              </div>
            ) : recentStudents.length === 0 ? (
              <div className="text-center py-8">
                <Users className="w-12 h-12 mx-auto text-muted-foreground/50 mb-3" />
                <p className="text-sm text-muted-foreground">No students yet</p>
                <Button variant="outline" size="sm" className="mt-3" asChild>
                  <Link href="/students/new">Add First Student</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {recentStudents.map((student) => (
                  <Link
                    key={student.id}
                    href={`/students/${student.id}`}
                    className="flex items-center gap-3 p-2 -mx-2 rounded-lg hover-elevate active-elevate-2"
                    data-testid={`link-student-${student.id}`}
                  >
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold">
                      {student.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{student.name}</p>
                      <p className="text-sm text-muted-foreground truncate">{student.department}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <CardTitle className="text-lg font-semibold">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3">
            <Button variant="outline" className="justify-start h-auto py-4" asChild>
              <Link href="/students/new">
                <Users className="w-5 h-5 mr-3 text-primary" />
                <div className="text-left">
                  <div className="font-medium">Add New Student</div>
                  <div className="text-xs text-muted-foreground">Register a new student</div>
                </div>
              </Link>
            </Button>
            <Button variant="outline" className="justify-start h-auto py-4" asChild>
              <Link href="/courses">
                <BookOpen className="w-5 h-5 mr-3 text-primary" />
                <div className="text-left">
                  <div className="font-medium">Manage Courses</div>
                  <div className="text-xs text-muted-foreground">Add or edit courses</div>
                </div>
              </Link>
            </Button>
            <Button variant="outline" className="justify-start h-auto py-4" asChild>
              <Link href="/grades">
                <GraduationCap className="w-5 h-5 mr-3 text-primary" />
                <div className="text-left">
                  <div className="font-medium">Grade Management</div>
                  <div className="text-xs text-muted-foreground">Assign or update grades</div>
                </div>
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
