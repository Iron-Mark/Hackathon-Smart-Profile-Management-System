import { useEffect, useState } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { Surface } from "@/components/layout/Section";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import getFromDatabase from "@/tools/database/getFromDatabase";
import updateDatabase from "@/tools/database/updateDatabase";
import getFileFromFolder from "@/tools/buckets/getFileFromFolder";
import { logAudit } from "@/tools/database/logAudit";
import { toast } from "sonner";

interface Submission {
  id: string;
  user_id: string;
  document_type: string;
  file_name: string;
  status: string;
  submitted_at: string;
  facultyName?: string;
}

export default function AdminApprovalsPage() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchSubmissions = async () => {
    try {
      setIsLoading(true);
      const data = await getFromDatabase({
        table: "submissions",
        getAll: true,
        match: {},
      });

      // Fetch faculty names for these submissions
      const userIds = Array.from(new Set(data.map((s: any) => s.user_id)));
      const facultyData = await Promise.all(
        userIds.map((uid) =>
          getFromDatabase({
            table: "account_details",
            column: "name",
            getAll: false,
            match: { id: uid },
          })
        )
      );

      const userMap = userIds.reduce((acc: any, uid, index) => {
        acc[uid as string] = facultyData[index][0]?.name || "Unknown Faculty";
        return acc;
      }, {});

      const enrichedSubmissions = data.map((s: any) => ({
        ...s,
        facultyName: userMap[s.user_id],
      }));

      setSubmissions(enrichedSubmissions.sort((a: any, b: any) => new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime()));
    } catch (error) {
      console.error("Error fetching submissions:", error);
      toast.error("Failed to load submissions");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const handleAction = async (id: string, newStatus: string) => {
    try {
      await updateDatabase({
        table: "submissions",
        data: { status: newStatus },
        match: { id },
      });
      await logAudit('APPROVAL_ACTION', `Admin ${newStatus.toLowerCase()} submission ${id}`);
      toast.success(`Submission ${newStatus.toLowerCase()} successfully`);
      fetchSubmissions();
    } catch (error) {
      toast.error(`Failed to ${newStatus.toLowerCase()} submission`);
    }
  };

  return (
    <PageShell>
      <PageHeader title="Approvals" />
      <Surface>
        {isLoading ? (
          <ul aria-label="Loading submissions" className="divide-y divide-border">
            {Array.from({ length: 3 }).map((_, index) => (
              <li
                key={index}
                className="flex flex-col gap-3 p-4 sm:grid sm:grid-cols-[minmax(0,1.5fr)_minmax(10rem,0.7fr)_auto] sm:items-center sm:px-5"
              >
                <div className="min-w-0 space-y-2">
                  <Skeleton className="h-4 w-48 max-w-full" />
                  <Skeleton className="h-4 w-32" />
                </div>
                <Skeleton className="h-6 w-28" />
                <Skeleton className="h-11 w-52 max-w-full" />
              </li>
            ))}
          </ul>
        ) : submissions.length > 0 ? (
          <ul aria-label="Submission queue" className="divide-y divide-border">
            {submissions.map((submission) => (
              <li
                key={submission.id}
                className="flex flex-col gap-3 p-4 sm:grid sm:grid-cols-[minmax(0,1.5fr)_minmax(10rem,0.7fr)_auto] sm:items-center sm:px-5"
              >
                <div className="min-w-0">
                  <p className="break-words font-medium" title={submission.file_name}>
                    {submission.file_name}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {submission.facultyName}
                    <span aria-hidden="true"> / </span>
                    {submission.document_type}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge
                    variant={
                      submission.status === "Pending"
                        ? "secondary"
                        : submission.status === "Approved"
                          ? "default"
                          : "destructive"
                    }
                  >
                    {submission.status}
                  </Badge>
                  <time
                    className="text-sm text-muted-foreground"
                    dateTime={submission.submitted_at}
                  >
                    <span className="sr-only">Submitted </span>
                    {new Date(submission.submitted_at).toLocaleDateString()}
                  </time>
                </div>
                <div className="flex flex-wrap gap-2 sm:justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    className="min-h-11"
                    onClick={async () => {
                      const url = await getFileFromFolder({
                        bucketName: "pictures-and-documents",
                        fileName: submission.file_name,
                        type: submission.document_type,
                        userId: submission.user_id,
                      });
                      if (url) window.open(url, "_blank", "noopener,noreferrer");
                      else toast.error("Could not retrieve file URL");
                    }}
                  >
                    View
                  </Button>
                  {submission.status === "Pending" && (
                    <>
                      <Button
                        variant="default"
                        size="sm"
                        className="min-h-11 bg-success text-success-foreground hover:bg-success/90"
                        onClick={() => handleAction(submission.id, "Approved")}
                      >
                        Approve
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        className="min-h-11"
                        onClick={() => handleAction(submission.id, "Returned")}
                      >
                        Return
                      </Button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-4 py-8 text-center text-muted-foreground">
            No submissions yet.
          </p>
        )}
      </Surface>
    </PageShell>
  );
}
