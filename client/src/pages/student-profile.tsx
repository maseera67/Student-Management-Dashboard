import { Link, useParams, useLocation } from "wouter";
import { ArrowLeft, Edit, Mail, Calendar, Building, GraduationCap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useQuery } from "@tanstack/react-query";
import type { StudentWithGrades, Course } from "@shared/schema";

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function getGradeColor(grade: string): string {
  const colors: Record<string, string> = {
    A: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    B: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    C: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
    D: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
    F: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  };
  return colors[grade] || "bg-muted text-muted-foreground";
}

function calculateGPA(grades: { grade: string }[]): string {
  if (grades.length === 0) return "N/A";
  
  const gradePoints: Record<string, number> = {
    A: 4.0,
    B: 3.0,
    C: 2.0,
    D: 1.0,
    F: 0.0,
  };
  
  const total = grades.reduce((sum, g) => sum + (gradePoints[g.grade] || 0), 0);
  return (total / grades.length).toFixed(2);
}

function getTotalCredits(grades: { course: { credits: number } }[]): number {
  return grades.reduce((sum, g) => sum + g.course.credits, 0);
}

export default function StudentProfile() {
  const params = useParams<{ id: string }>();
  const [, setLocation] = useLocation();

  const { data: student, isLoading, error } = useQuery<StudentWithGrades>({
    queryKey: ["/api/students", params.id],
  });

  if (error) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold mb-2">Student not found</h2>
        <p className="text-muted-foreground mb-4">The student you're looking for doesn't exist.</p>
        <Button asChild>
          <Link href="/students">Back to Students</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setLocation("/students")}
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1">
          <nav className="text-sm text-muted-foreground mb-1">
            <Link href="/students" className="hover:text-foreground">Students</Link>
            <span className="mx-2">/</span>
            <span>{isLoading ? "Loading..." : student?.name}</span>
          </nav>
        </div>
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row gap-8">
              <Skeleton className="w-24 h-24 rounded-full" />
              <div className="flex-1 space-y-4">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-4 w-32" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : student ? (
        <>
          <Card>
            <CardContent className="p-8">
              <div className="flex flex-col md:flex-row gap-8">
                <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center text-primary text-4xl font-bold shrink-0">
                  {student.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
                    <div>
                      <h1 className="text-3xl font-semibold tracking-tight" data-testid="text-student-name">
                        {student.name}
                      </h1>
                      <Badge variant="secondary" className="mt-2">{student.department}</Badge>
                    </div>
                    <Button asChild data-testid="button-edit-student">
                      <Link href={`/students/${student.id}/edit`}>
                        <Edit className="w-4 h-4 mr-2" />
                        Edit Student
                      </Link>
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-muted">
                        <Mail className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Email</p>
                        <p className="font-medium break-all" data-testid="text-student-email">{student.email}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-muted">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Date of Birth</p>
                        <p className="font-medium font-mono" data-testid="text-student-dob">{formatDate(student.dob)}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-muted">
                        <Building className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Department</p>
                        <p className="font-medium" data-testid="text-student-dept">{student.department}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-muted">
                        <GraduationCap className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Enrolled Since</p>
                        <p className="font-medium font-mono">{formatDate(student.createdAt.toString())}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-semibold">Enrolled Courses & Grades</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  {student.grades.length === 0 ? (
                    <div className="text-center py-12 px-6">
                      <GraduationCap className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
                      <h3 className="text-lg font-semibold mb-1">No courses enrolled</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        This student hasn't been enrolled in any courses yet.
                      </p>
                      <Button variant="outline" asChild>
                        <Link href="/grades">Assign Grades</Link>
                      </Button>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Course Code</TableHead>
                            <TableHead>Course Name</TableHead>
                            <TableHead className="text-center">Credits</TableHead>
                            <TableHead className="text-center">Grade</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {student.grades.map((gradeRecord) => (
                            <TableRow key={gradeRecord.id} data-testid={`row-grade-${gradeRecord.id}`}>
                              <TableCell className="font-mono text-sm">
                                {gradeRecord.course.code}
                              </TableCell>
                              <TableCell className="font-medium">
                                {gradeRecord.course.name}
                              </TableCell>
                              <TableCell className="text-center">
                                {gradeRecord.course.credits}
                              </TableCell>
                              <TableCell className="text-center">
                                <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm ${getGradeColor(gradeRecord.grade)}`}>
                                  {gradeRecord.grade}
                                </span>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-semibold">Academic Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground mb-1">Current GPA</p>
                    <p className="text-4xl font-bold text-primary" data-testid="text-student-gpa">
                      {calculateGPA(student.grades)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">out of 4.0</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                    <div className="text-center">
                      <p className="text-2xl font-bold">{student.grades.length}</p>
                      <p className="text-sm text-muted-foreground">Courses</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold">{getTotalCredits(student.grades)}</p>
                      <p className="text-sm text-muted-foreground">Credits</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
