"use client";
export default function DeleteForm({ action, id }: { action: (fd: FormData) => Promise<void>; id: string }) {
  return (
    <form action={action} onSubmit={(e) => { if (!confirm("ลบรายการนี้? ย้อนกลับไม่ได้")) e.preventDefault(); }}>
      <input type="hidden" name="id" value={id} />
      <button className="rounded-full border border-red-400 px-3 py-1 text-xs text-red-600 hover:bg-red-50">ลบ</button>
    </form>
  );
}
