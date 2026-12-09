import AppLayout from '@/layouts/AppLayout';
import { cn } from '@/lib/utils';
import { Head, Link, router, usePage } from '@inertiajs/react';

// ─── Types ────────────────────────────────────────────────────────────────────

interface RepositoryItem {
    id: number;
    title: string;
    tag: string;
    file_name: string;
    file_url: string;
    file_type: string | null;
    file_size: number | null;
    file_size_label: string;
    description: string | null;
    created_by: string | null;
    last_edited_by: string | null;
    created_at: string;
    updated_at: string;
}

interface Props {
    item: RepositoryItem;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getFileIcon(mimeType: string | null, fileName: string): { label: string; color: string } {
    const ext = fileName.split('.').pop()?.toLowerCase() ?? '';
    const mime = mimeType ?? '';
    if (mime.includes('pdf') || ext === 'pdf')             return { label: 'PDF',  color: 'bg-red-100 text-red-600' };
    if (mime.includes('word') || ext === 'docx' || ext === 'doc') return { label: 'DOC', color: 'bg-blue-100 text-blue-600' };
    if (mime.includes('spreadsheet') || mime.includes('excel') || ext === 'xlsx' || ext === 'xls') return { label: 'XLS', color: 'bg-green-100 text-green-600' };
    if (mime.includes('presentation') || mime.includes('powerpoint') || ext === 'pptx' || ext === 'ppt') return { label: 'PPT', color: 'bg-orange-100 text-orange-600' };
    if (mime.includes('image') || ['png','jpg','jpeg','gif','webp'].includes(ext)) return { label: 'IMG', color: 'bg-purple-100 text-purple-600' };
    if (mime.includes('text') || ext === 'txt' || ext === 'csv') return { label: 'TXT', color: 'bg-gray-100 text-gray-600' };
    return { label: 'FILE', color: 'bg-gray-100 text-gray-500' };
}

function formatDateTime(iso: string) {
    return new Date(iso).toLocaleString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric',
        hour: 'numeric', minute: '2-digit',
    });
}

function initials(name: string) {
    return name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function RepositoryShow({ item }: Props) {
    const { flash, auth } = usePage<{
        flash: { success: string | null };
        auth: { user: { role: string } | null };
    }>().props;

    const isAdmin = auth?.user?.role === 'admin';
    const icon = getFileIcon(item.file_type, item.file_name);

    return (
        <>
            <Head title={`Repository — ${item.title}`} />
            <AppLayout title="Repository Item Detail">

                {/* Flash */}
                {flash?.success && (
                    <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                        {flash.success}
                    </div>
                )}

                {/* Back + actions */}
                <div className="mb-5 flex items-center justify-between">
                    <Link href="/miso-repository"
                        className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700">
                        <ChevronLeftIcon className="h-3.5 w-3.5" />
                        Back to Repository
                    </Link>
                    {isAdmin && (
                        <div className="flex items-center gap-2">
                            <Link href={`/miso-repository/${item.id}/edit`}
                                className="rounded bg-[#1a1a2e] px-4 py-2 text-xs font-semibold text-white hover:bg-[#16213e]">
                                Edit Item
                            </Link>
                            <button type="button"
                                onClick={() => {
                                    if (confirm(`Delete "${item.title}"? This cannot be undone.`)) {
                                        router.delete(`/miso-repository/${item.id}`);
                                    }
                                }}
                                className="rounded border border-red-200 px-4 py-2 text-xs font-semibold text-red-500 hover:bg-red-50">
                                Delete
                            </button>
                        </div>
                    )}
                </div>

                {/* Detail card */}
                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

                    {/* Header */}
                    <div className="border-b border-gray-100 px-8 py-5">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <div className="mb-1 flex items-center gap-2">
                                    <span className={cn(
                                        'inline-flex items-center rounded px-2 py-0.5 text-[10px] font-bold',
                                        icon.color,
                                    )}>
                                        FILE / DOCUMENT
                                    </span>
                                </div>
                                <h2 className="text-xl font-bold text-gray-800">{item.title}</h2>
                                <span className="mt-1 inline-block rounded-full bg-[#e63946]/10 px-2.5 py-0.5 text-xs font-bold text-[#e63946]">
                                    {item.tag}
                                </span>
                            </div>
                            <div className="text-right text-xs text-gray-400">
                                <p><span className="font-semibold text-gray-500">Created:</span> {formatDateTime(item.created_at)}</p>
                                <p><span className="font-semibold text-gray-500">Last Modified:</span> {formatDateTime(item.updated_at)}</p>
                            </div>
                        </div>
                    </div>

                    {/* File attachment details */}
                    <div className="border-b border-gray-100 px-8 py-5">
                        <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-gray-400">
                            File Attachment Details
                        </p>
                        <div className="flex items-center justify-between gap-4 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
                            <div className="flex items-center gap-3">
                                <div className={cn(
                                    'flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg text-[11px] font-bold',
                                    icon.color,
                                )}>
                                    {icon.label}
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-gray-800">{item.file_name}</p>
                                    <p className="text-[10px] text-gray-500">
                                        {item.file_size_label}
                                        {item.file_type && <span> · Type: {item.file_type}</span>}
                                    </p>
                                </div>
                            </div>
                            <a
                                href={item.file_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                download={item.file_name}
                                className="flex flex-shrink-0 items-center gap-1.5 rounded bg-[#e63946] px-4 py-2 text-xs font-semibold text-white hover:bg-[#c1121f]"
                            >
                                <DownloadIcon className="h-3.5 w-3.5" />
                                Download File
                            </a>
                        </div>
                    </div>

                    {/* Description */}
                    <div className="border-b border-gray-100 px-8 py-5">
                        <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-gray-400">
                            File Remarks / Descriptions
                        </p>
                        {item.description ? (
                            <p className="whitespace-pre-wrap text-sm text-gray-700">{item.description}</p>
                        ) : (
                            <p className="text-xs text-gray-400">No description provided.</p>
                        )}
                    </div>

                    {/* Authorship */}
                    <div className="grid grid-cols-2 divide-x divide-gray-100 px-0 py-0">
                        <div className="px-8 py-5">
                            <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-gray-400">
                                Created By
                            </p>
                            {item.created_by ? (
                                <div className="flex items-center gap-2">
                                    <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-[#1a1a2e] text-[10px] font-bold text-white">
                                        {initials(item.created_by)}
                                    </div>
                                    <p className="text-sm font-semibold text-gray-800">{item.created_by}</p>
                                </div>
                            ) : (
                                <p className="text-xs text-gray-400">Unknown</p>
                            )}
                        </div>
                        <div className="px-8 py-5">
                            <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-gray-400">
                                Last Edited By
                            </p>
                            {item.last_edited_by ? (
                                <div className="flex items-center gap-2">
                                    <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-[#1a1a2e] text-[10px] font-bold text-white">
                                        {initials(item.last_edited_by)}
                                    </div>
                                    <p className="text-sm font-semibold text-gray-800">{item.last_edited_by}</p>
                                </div>
                            ) : (
                                <p className="text-xs text-gray-400">Unknown</p>
                            )}
                        </div>
                    </div>

                </div>

                <p className="mt-8 text-center text-[10px] text-gray-400">
                    System credited to the <strong className="text-gray-500">TEAM MISO</strong>, Saint Francis of Assisi College
                </p>

            </AppLayout>
        </>
    );
}

// ─── Icons ────────────────────────────────────────────────────────────────────

function ChevronLeftIcon({ className }: { className?: string }) {
    return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>;
}
function DownloadIcon({ className }: { className?: string }) {
    return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>;
}
