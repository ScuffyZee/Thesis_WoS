import AppLayout from '@/layouts/AppLayout';
import { cn } from '@/lib/utils';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useCallback, useState } from 'react';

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

interface Paginated {
    data: RepositoryItem[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
    links: { url: string | null; label: string; active: boolean }[];
}

interface Filters {
    search?: string;
    tag?: string;
    per_page?: string;
    [key: string]: string | undefined;
}

interface Props {
    items: Paginated;
    tags: string[];
    filters: Filters;
}

// ─── File icon helper ─────────────────────────────────────────────────────────

function getFileIcon(mimeType: string | null, fileName: string): { label: string; color: string } {
    const ext = fileName.split('.').pop()?.toLowerCase() ?? '';
    const mime = mimeType ?? '';

    if (mime.includes('pdf') || ext === 'pdf')
        return { label: 'PDF', color: 'bg-red-100 text-red-600' };
    if (mime.includes('word') || ext === 'docx' || ext === 'doc')
        return { label: 'DOC', color: 'bg-blue-100 text-blue-600' };
    if (mime.includes('spreadsheet') || mime.includes('excel') || ext === 'xlsx' || ext === 'xls')
        return { label: 'XLS', color: 'bg-green-100 text-green-600' };
    if (mime.includes('presentation') || mime.includes('powerpoint') || ext === 'pptx' || ext === 'ppt')
        return { label: 'PPT', color: 'bg-orange-100 text-orange-600' };
    if (mime.includes('image') || ['png','jpg','jpeg','gif','webp'].includes(ext))
        return { label: 'IMG', color: 'bg-purple-100 text-purple-600' };
    if (mime.includes('text') || ext === 'txt' || ext === 'csv')
        return { label: 'TXT', color: 'bg-gray-100 text-gray-600' };
    return { label: 'FILE', color: 'bg-gray-100 text-gray-500' };
}

function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric',
    });
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function RepositoryIndex({ items, tags, filters }: Props) {
    const { flash, auth } = usePage<{
        flash: { success: string | null };
        auth: { user: { role: string } | null };
    }>().props;

    const isAdmin = auth?.user?.role === 'admin';

    const [search, setSearch] = useState(filters.search ?? '');
    const [activeTag, setActiveTag] = useState(filters.tag ?? '');

    const applyFilters = useCallback((overrides: Partial<Filters> = {}) => {
        router.get('/miso-repository', {
            search, tag: activeTag, ...overrides,
        }, { preserveState: true, replace: true });
    }, [activeTag, search]);

    const { data, from, to, total, links, current_page, last_page, per_page } = items;

    return (
        <>
            <Head title="MISO Repository" />
            <AppLayout title="MISO Repository">

                {/* Flash */}
                {flash?.success && (
                    <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                        {flash.success}
                    </div>
                )}

                {/* Page header */}
                <div className="mb-5 flex items-start justify-between">
                    <div>
                        <h2 className="text-xl font-bold text-gray-800">MISO Repository</h2>
                        <p className="mt-0.5 text-xs text-gray-500">
                            Institutional files, forms, templates, and documents.
                        </p>
                    </div>
                    <Link
                        href="/miso-repository/create"
                        className="flex items-center gap-1.5 rounded bg-[#e63946] px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#c1121f]"
                    >
                        <PlusIcon className="h-3.5 w-3.5" />
                        Upload File
                    </Link>
                </div>

                {/* Search bar */}
                <div className="mb-4 relative">
                    <SearchIcon className="absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search title, tag, filename, description…"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                        className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pr-3 pl-9 text-xs text-gray-700 shadow-sm focus:border-blue-400 focus:ring-1 focus:ring-blue-400 focus:outline-none"
                    />
                </div>

                {/* Tag filter pills */}
                <div className="mb-5 flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={() => { setActiveTag(''); applyFilters({ tag: '' }); }}
                        className={cn(
                            'rounded-full px-3 py-1 text-xs font-semibold transition-colors',
                            activeTag === ''
                                ? 'bg-[#1a1a2e] text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200',
                        )}
                    >
                        All
                    </button>
                    {tags.map((tag) => (
                        <button
                            key={tag}
                            type="button"
                            onClick={() => { setActiveTag(tag); applyFilters({ tag }); }}
                            className={cn(
                                'rounded-full px-3 py-1 text-xs font-semibold transition-colors',
                                activeTag === tag
                                    ? 'bg-[#e63946] text-white'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200',
                            )}
                        >
                            {tag}
                        </button>
                    ))}
                </div>

                {/* Card grid */}
                {data.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-gray-200 bg-gray-50 py-16 text-center">
                        <FileIcon className="mx-auto mb-3 h-10 w-10 text-gray-300" />
                        <p className="text-sm text-gray-400">No files found.</p>
                        <p className="mt-1 text-xs text-gray-300">Try a different search or tag filter.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {data.map((item) => {
                            const icon = getFileIcon(item.file_type, item.file_name);
                            return (
                                <div key={item.id}
                                    className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md">
                                    {/* Card top */}
                                    <div className="flex items-start gap-3 p-4">
                                        <div className={cn(
                                            'flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg text-[11px] font-bold',
                                            icon.color,
                                        )}>
                                            {icon.label}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-semibold text-gray-800">
                                                {item.title}
                                            </p>
                                            <span className="mt-0.5 inline-block rounded-full bg-[#e63946]/10 px-2 py-px text-[10px] font-bold text-[#e63946]">
                                                {item.tag}
                                            </span>
                                        </div>
                                        {isAdmin && (
                                            <div className="flex flex-shrink-0 items-center gap-1.5">
                                                <Link href={`/miso-repository/${item.id}/edit`}
                                                    className="text-gray-400 hover:text-blue-500">
                                                    <PencilIcon className="h-3.5 w-3.5" />
                                                </Link>
                                                <button type="button"
                                                    onClick={() => {
                                                        if (confirm(`Delete "${item.title}"?`)) {
                                                            router.delete(`/miso-repository/${item.id}`);
                                                        }
                                                    }}
                                                    className="text-gray-400 hover:text-red-500">
                                                    <TrashIcon className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    {/* File info */}
                                    <div className="border-t border-gray-50 px-4 py-2">
                                        <p className="truncate text-[10px] text-gray-500">
                                            {item.file_name}
                                        </p>
                                        <p className="text-[10px] text-gray-400">
                                            {item.file_size_label}
                                            {item.file_type && (
                                                <span className="ml-1">· {item.file_type}</span>
                                            )}
                                        </p>
                                    </div>

                                    {/* Description */}
                                    {item.description && (
                                        <div className="px-4 py-2">
                                            <p className="line-clamp-2 text-[11px] text-gray-500">
                                                {item.description}
                                            </p>
                                        </div>
                                    )}

                                    {/* Footer */}
                                    <div className="mt-auto border-t border-gray-100 px-4 py-3">
                                        <p className="mb-2 text-[10px] text-gray-400">
                                            {item.created_by && (
                                                <span>By {item.created_by} · </span>
                                            )}
                                            {formatDate(item.updated_at)}
                                        </p>
                                        <div className="flex gap-2">
                                            <Link
                                                href={`/miso-repository/${item.id}`}
                                                className="flex flex-1 items-center justify-center gap-1.5 rounded border border-gray-200 py-1.5 text-[11px] font-semibold text-gray-600 hover:bg-gray-50"
                                            >
                                                <EyeIcon className="h-3.5 w-3.5" />
                                                View
                                            </Link>
                                            <a
                                                href={item.file_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                download={item.file_name}
                                                className="flex flex-1 items-center justify-center gap-1.5 rounded bg-[#e63946] py-1.5 text-[11px] font-semibold text-white hover:bg-[#c1121f]"
                                            >
                                                <DownloadIcon className="h-3.5 w-3.5" />
                                                Download
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Pagination */}
                {last_page > 1 && (
                    <div className="mt-6 flex items-center justify-between">
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                            <span>Show</span>
                            <select value={per_page}
                                onChange={(e) => applyFilters({ per_page: e.target.value })}
                                className="rounded border border-gray-200 px-1.5 py-1 text-xs focus:outline-none">
                                {[10, 15, 25, 50].map((n) => <option key={n} value={n}>{n}</option>)}
                            </select>
                            <span>Showing {from ?? 0}–{to ?? 0} of {total}</span>
                        </div>
                        <div className="flex gap-1">
                            <PageBtn label="← Prev" disabled={current_page === 1}
                                onClick={() => applyFilters({ page: String(current_page - 1) })} />
                            {links
                                .filter((l) => !l.label.includes('Previous') && !l.label.includes('Next'))
                                .map((l) => (
                                    <PageBtn key={l.label} label={l.label} active={l.active}
                                        disabled={!l.url}
                                        onClick={() => { if (l.url) router.visit(l.url); }} />
                                ))}
                            <PageBtn label="Next →" disabled={current_page === last_page}
                                onClick={() => applyFilters({ page: String(current_page + 1) })} />
                        </div>
                    </div>
                )}

                <p className="mt-8 text-center text-[10px] text-gray-400">
                    System credited to the <strong className="text-gray-500">TEAM MISO</strong>, Saint Francis of Assisi College
                </p>

            </AppLayout>
        </>
    );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function PageBtn({ label, active = false, disabled = false, onClick }: {
    label: string; active?: boolean; disabled?: boolean; onClick: () => void;
}) {
    return (
        <button type="button" disabled={disabled} onClick={onClick}
            className={cn(
                'min-w-[28px] rounded border px-2 py-1 text-[11px] font-medium transition-colors',
                active ? 'border-[#1a1a2e] bg-[#1a1a2e] text-white'
                       : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50',
                disabled && 'cursor-not-allowed opacity-40',
            )}>
            {label}
        </button>
    );
}

function SearchIcon({ className }: { className?: string }) {
    return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z" /></svg>;
}
function PlusIcon({ className }: { className?: string }) {
    return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>;
}
function FileIcon({ className }: { className?: string }) {
    return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" /></svg>;
}
function EyeIcon({ className }: { className?: string }) {
    return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>;
}
function DownloadIcon({ className }: { className?: string }) {
    return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>;
}
function PencilIcon({ className }: { className?: string }) {
    return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>;
}
function TrashIcon({ className }: { className?: string }) {
    return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;
}
