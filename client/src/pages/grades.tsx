import { useState } from "react";
import { Plus, Search, Edit, Trash2, GraduationCap, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { gradeFormSchema, type Student, type Course, type Grade } from "@shared/schema";
import { z } from "zod";

type FormData = z.infer<typeof gradeFormSchema>;

type GradeWithRelations = Grade & {
  student: Student;
  course: Course;
};

const GRADE_OPTIONS = ["A", "B", "C", "D", "F"] as const;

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

export default function Grades() {
  const [searchQuery, setSearchQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [gradeToEdit, setGradeToEdit] = useState<GradeWithRelations | null>(null);
  const [gradeToDelete, setGradeToDelete] = useState<GradeWithRelations | null>(null);
  const { toast } = useToast();

  const { data: grades = [], isLoading: gradesLoading } = useQuery<GradeWithRelations[]>({
    queryKey: ["/api/grades/detailed"],
  });

  const { data: students = [] } = useQuery<Student[]>({
    queryKey: ["/api/students"],
  });

  const { data: courses = [] } = useQuery<Course[]>({
    queryKey: ["/api/courses"],
  });

  const form = useForm<FormData>({
    resolver: zodResolver(gradeFormSchema),
    defaultValues: {
      studentId: 0,
      courseId: 0,
      grade: "A",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const response = await apiRequest("POST", "/api/grades", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/grades"] });
      queryClient.invalidateQueries({ queryKey: ["/api/grades/detailed"] });
      toast({
        title: "Grade assigned",
        description: "The grade has been successfully assigned.",
      });
      handleCloseDialog();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to assign grade. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const response = await apiRequest("PUT", `/api/grades/${gradeToEdit?.id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/grades"] });
      queryClient.invalidateQueries({ queryKey: ["/api/grades/detailed"] });
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      toast({
        title: "Grade updated",
        description: "The grade has been successfully updated.",
      });
      handleCloseDialog();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update grade. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/grades/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/grades"] });
      queryClient.invalidateQueries({ queryKey: ["/api/grades/detailed"] });
      toast({
        title: "Grade deleted",
        description: "The grade has been successfully removed.",
      });
      setDeleteDialogOpen(false);
      setGradeToDelete(null);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete grade. Please try again.",
        variant: "destructive",
      });
    },
  });

  const filteredGrades = grades.filter(
    (grade) =>
      grade.student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      grade.course.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      grade.course.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleOpenDialog = (grade?: GradeWithRelations) => {
    if (grade) {
      setGradeToEdit(grade);
      form.reset({
        studentId: grade.studentId,
        courseId: grade.courseId,
        grade: grade.grade as "A" | "B" | "C" | "D" | "F",
      });
    } else {
      setGradeToEdit(null);
      form.reset({
        studentId: 0,
        courseId: 0,
        grade: "A",
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setGradeToEdit(null);
    form.reset();
  };

  const handleDelete = (grade: GradeWithRelations) => {
    setGradeToDelete(grade);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (gradeToDelete) {
      deleteMutation.mutate(gradeToDelete.id);
    }
  };

  const onSubmit = (data: FormData) => {
    if (gradeToEdit) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;
  const isLoading = gradesLoading;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight" data-testid="text-grades-title">
            Grades
          </h1>
          <p className="text-muted-foreground mt-1">
            Assign and manage student grades
          </p>
        </div>
        <Button 
          onClick={() => handleOpenDialog()} 
          disabled={students.length === 0 || courses.length === 0}
          data-testid="button-assign-grade"
        >
          <Plus className="w-4 h-4 mr-2" />
          Assign Grade
        </Button>
      </div>

      {(students.length === 0 || courses.length === 0) && !isLoading && (
        <Card className="border-dashed">
          <CardContent className="py-8 text-center">
            <GraduationCap className="w-12 h-12 mx-auto text-muted-foreground/50 mb-3" />
            <h3 className="font-semibold mb-1">Before assigning grades</h3>
            <p className="text-sm text-muted-foreground">
              {students.length === 0 && courses.length === 0
                ? "You need to add students and courses first."
                : students.length === 0
                ? "You need to add students first."
                : "You need to add courses first."}
            </p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="pb-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by student or course..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
              data-testid="input-search-grades"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="w-10 h-10 rounded-full" />
                  <div className="flex-1">
                    <Skeleton className="h-4 w-32 mb-2" />
                    <Skeleton className="h-3 w-48" />
                  </div>
                  <Skeleton className="h-8 w-8 rounded-full" />
                </div>
              ))}
            </div>
          ) : filteredGrades.length === 0 ? (
            <div className="text-center py-12">
              <GraduationCap className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
              <h3 className="text-lg font-semibold mb-1">No grades found</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {searchQuery
                  ? "Try adjusting your search"
                  : "Start assigning grades to students"}
              </p>
              {!searchQuery && students.length > 0 && courses.length > 0 && (
                <Button onClick={() => handleOpenDialog()}>
                  <Plus className="w-4 h-4 mr-2" />
                  Assign First Grade
                </Button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto max-h-[calc(100vh-20rem)] overflow-y-auto">
              <Table>
                <TableHeader className="sticky top-0 bg-card z-10">
                  <TableRow>
                    <TableHead className="w-12"></TableHead>
                    <TableHead>Student</TableHead>
                    <TableHead>Course</TableHead>
                    <TableHead className="hidden md:table-cell">Course Code</TableHead>
                    <TableHead className="text-center">Grade</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredGrades.map((grade) => (
                    <TableRow key={grade.id} data-testid={`row-grade-${grade.id}`}>
                      <TableCell>
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold">
                          {grade.student.name.charAt(0).toUpperCase()}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{grade.student.name}</div>
                          <div className="text-sm text-muted-foreground">
                            {grade.student.department}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{grade.course.name}</TableCell>
                      <TableCell className="hidden md:table-cell">
                        <Badge variant="secondary" className="font-mono text-xs">
                          {grade.course.code}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm ${getGradeColor(grade.grade)}`}>
                          {grade.grade}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleOpenDialog(grade)}
                            data-testid={`button-edit-grade-${grade.id}`}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(grade)}
                            data-testid={`button-delete-grade-${grade.id}`}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {gradeToEdit ? "Edit Grade" : "Assign Grade"}
            </DialogTitle>
            <DialogDescription>
              {gradeToEdit
                ? "Update the grade for this enrollment."
                : "Select a student, course, and assign a grade."}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="studentId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Student *</FormLabel>
                    <Select
                      onValueChange={(value) => field.onChange(parseInt(value))}
                      value={field.value ? field.value.toString() : ""}
                      disabled={!!gradeToEdit}
                    >
                      <FormControl>
                        <SelectTrigger data-testid="select-grade-student">
                          <SelectValue placeholder="Select a student" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {students.map((student) => (
                          <SelectItem key={student.id} value={student.id.toString()}>
                            {student.name} - {student.department}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="courseId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Course *</FormLabel>
                    <Select
                      onValueChange={(value) => field.onChange(parseInt(value))}
                      value={field.value ? field.value.toString() : ""}
                      disabled={!!gradeToEdit}
                    >
                      <FormControl>
                        <SelectTrigger data-testid="select-grade-course">
                          <SelectValue placeholder="Select a course" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {courses.map((course) => (
                          <SelectItem key={course.id} value={course.id.toString()}>
                            {course.code} - {course.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="grade"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Grade *</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        value={field.value}
                        className="flex flex-wrap gap-3"
                        data-testid="radio-grade"
                      >
                        {GRADE_OPTIONS.map((grade) => (
                          <div key={grade} className="flex items-center">
                            <RadioGroupItem
                              value={grade}
                              id={`grade-${grade}`}
                              className="peer sr-only"
                            />
                            <Label
                              htmlFor={`grade-${grade}`}
                              className={`flex items-center justify-center w-12 h-12 rounded-lg border-2 cursor-pointer font-bold text-lg transition-all peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 ${getGradeColor(grade)}`}
                            >
                              {grade}
                            </Label>
                          </div>
                        ))}
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter className="gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCloseDialog}
                  data-testid="button-cancel-grade"
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isPending} data-testid="button-save-grade">
                  {isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      {gradeToEdit ? "Updating..." : "Assigning..."}
                    </>
                  ) : (
                    gradeToEdit ? "Update Grade" : "Assign Grade"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Grade</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the grade for {gradeToDelete?.student.name} in{" "}
              {gradeToDelete?.course.name}? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete-grade">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete-grade"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
