import { requireAdmin } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase/admin";

const extensions = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["application/pdf", "pdf"],
]);

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string; uploadId: string }> },
) {
  await requireAdmin();
  const { id, uploadId } = await params;
  const supabase = createAdminClient();
  const { data: upload, error } = await supabase
    .from("application_images")
    .select("id, storage_path, mime_type")
    .eq("application_id", id)
    .eq("id", uploadId)
    .maybeSingle();

  if (error || !upload) return new Response("File unavailable", { status: 404 });

  const { data: file, error: downloadError } = await supabase.storage
    .from("application-images")
    .download(upload.storage_path);
  if (downloadError || !file) return new Response("File unavailable", { status: 404 });

  const extension = extensions.get(upload.mime_type || file.type) ?? "bin";
  return new Response(file, {
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Disposition": `attachment; filename="application-${upload.id}.${extension}"`,
      "Content-Type": "application/octet-stream",
      "X-Content-Type-Options": "nosniff",
      "Cross-Origin-Resource-Policy": "same-origin",
    },
  });
}
