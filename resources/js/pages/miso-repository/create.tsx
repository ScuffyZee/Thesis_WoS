import AppLayout from '@/layouts/AppLayout';
import { cn } from '@/lib/utils';
import { Head, Link, router, useForm } from '@inertiajs/react';
import type { ChangeEvent } from 'react';
import { useRef, useState } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────

interface RepositoryItem {
    id: number;
    title: string;
    tag: string;
    file_name: string;
    file_url: string;
    file_type: string | null;
    file_size_label: string;
    description: string | null;
}

interface Props {
    item?: RepositoryItem;      // present in edit mode
    existingTags: string[];
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function RepositoryCreate({ item, existingTags }: Props) {
    const isEdit = !!item;

    const { data, setData, processing, errors } = useForm({
        title:       item?.title       ?? '',
        tag:         item?.tag         ?? '',
        description: item?.description ?? '',
    });

    const [file, setFile]             = useState<File | null>(null);
    const [customTag, setCustomTag]   = useState(!isEdit || !existingTags.includes(item?.tag ?? ''));
    const fileInputRef                = useRef<HTMLInputElement>(null);

    function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
        const f = e.target.files?.[0] ?? null;
        setFile(f);
        // Auto-fill title from filename if title is empty
        if (f && !data.title) {
            setData('title', f.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' '));
        }
    }

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();

        const payload = new FormData();
        payload.append('_method', isEdit ? 'PUT' : 'POST');
        payload.append('title',       data.title);
        payload.append('tag',         data.tag);
        payload.append('description', data.description);
        if (file) payload.append('file', file);

        const url = isEdit ? `/miso-repository/${item!.id}` : '/miso-repository';
        router.post(url, payload);
    }

    return (
        <>
            <Head title={isEdit ? `Edit — ${item!.title}` : 'Upload File'} />
            <AppLayout title={isEdit ? 'Edit Repository Item' : 'Upload to Repository'}>

                {/* Back link */}
                <Link
                    href={isEdit ? `/miso-repository/${item!.id}` : '/miso-repository'}
                    className="mb-5 inline-flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700"
                >
                    <ChevronLeftIcon className="h-3.5 w-3.5" />
                    {isEdit ? 'Back to Item' : 'Back to Repository'}
                </Link>

                <div className="mx-auto max-w-2xl">
                    <form onSubmit={handleSubmit}>
                        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

                            {/* Header */}
                            <div className="border-b border-gray-100 bg-gray-50 px-6 py-4">
                                <h3 className="text-sm font-bold text-gray-800">
                                    {isEdit ? 'Edit Repository Item' : 'Upload New File'}
                                </h3>
                            </div>

                            <div className="space-y-5 p-6">

                                {/* File upload */}
                                <div>
                                    <Label text={isEdit ? 'Replace File (optional)' : 'File'} required={!isEdit} />
                                    {file ? (
                                        <div className="flex items-center justify-between rounded-lg border border-blue-200 bg-blue-50 px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <FileIcon className="h-6 w-6 text-blue-500" />
                                                <div>
                                                    <p className="text-xs font-semibold text-gray-800">{file.name}</p>
                                                    <p className="text-[10px] text-gray-500">
                                                        {(file.size / 1024).toFixed(1)} KB
                                                    </p>
                                                </div>
                                            </div>
                                            <button type="button"
                                                onClick={() => { setFile(null); if (fileInputRef.current) fileInputRef.current.value = ''; }}
                                                className="text-xs text-red-500 hover:text-red-700">
                                                Remove
                                            </button>
                                        </div>
                                    ) : (
                                        <div
                                            onClick={() => fileInputRef.current?.click()}
                                            className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-200 bg-gray-50 py-10 transition-colors hover:border-blue-300 hover:bg-blue-50"
                                        >
                                            <UploadIcon className="mb-2 h-8 w-8 text-gray-300" />
                                            <p className="text-xs text-gray-500">
                                                <span className="font-semibold text-blue-500">Click to upload</span> or drag and drop
                                            </p>
                                            <p className="mt-0.5 text-[10px] text-gray-400">
                                                PDF, DOCX, XLSX, PPTX, images, and more — up to 50MB
                                            </p>
                                            {isEdit && item && (
                                                <p className="mt-2 text-[10px] text-gray-400">
                                                    Current file: <strong>{item.file_name}</strong> ({item.file_size_label})
                                                </p>
                                            )}
                                        </div>
                                    )}
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        className="hidden"
                                        onChange={handleFileChange}
                                    />
                                    {errors.file && <FieldError msg={errors.file} />}
                                </div>

                                {/* Title */}
                                <div>
                                    <Label text="Title" required />
                                    <input
                                        type="text"
                                        value={data.title}
                                        onChange={(e) => setData('title', e.target.value)}
                                        placeholder="e.g. PPT-Template-Presentation"
                                        className={inputCls(!!errors.title)}
                                    />
                                    <FieldError msg={errors.title} />
                                </div>

                                {/* Tag */}
                                <div>
                                    <Label text="Tag" required />
                                    <div className="space-y-2">
                                        {/* Existing tag pills */}
                                        {existingTags.length > 0 && (
                                            <div className="flex flex-wrap gap-2">
                                                {existingTags.map((tag) => (
                                                    <button
                                                        key={tag}
                                                        type="button"
                                                        onClick={() => { setData('tag', tag); setCustomTag(false); }}
                                                        className={cn(
                                                            'rounded-full px-3 py-1 text-xs font-semibold transition-colors',
                                                            data.tag === tag && !customTag
                                                                ? 'bg-[#e63946] text-white'
                                                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200',
                                                        )}
                                                    >
                                                        {tag}
                                                    </button>
                                                ))}
                                                <button
                                                    type="button"
                                                    onClick={() => { setCustomTag(true); setData('tag', ''); }}
                                                    className={cn(
                                                        'rounded-full px-3 py-1 text-xs font-semibold transition-colors',
                                                        customTag
                                                            ? 'bg-[#1a1a2e] text-white'
                                                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200',
                                                    )}
                                                >
                                                    + New Tag
                                                </button>
                                            </div>
                                        )}

                                        {/* Custom tag input */}
                                        {(customTag || existingTags.length === 0) && (
                                            <input
                                                type="text"
                                                value={data.tag}
                                                onChange={(e) => setData('tag', e.target.value.toUpperCase())}
                                                placeholder="e.g. MISO FORM, CMO, MANUAL"
                                                className={inputCls(!!errors.tag)}
                                                autoFocus={customTag}
                                            />
                                        )}
                                    </div>
                                    <FieldError msg={errors.tag} />
                                </div>

                                {/* Description */}
                                <div>
                                    <Label text="Description / Remarks" />
                                    <textarea
                                        value={data.description}
                                        onChange={(e) => setData('description', e.target.value)}
                                        rows={4}
                                        placeholder="Brief description, intended use, or remarks…"
                                        className={cn(inputCls(!!errors.description), 'resize-y')}
                                    />
                                    <FieldError msg={errors.description} />
                                </div>

                            </div>

                            {/* Footer */}
                            <div className="flex items-center justify-end gap-3 border-t border-gray-100 bg-gray-50 px-6 py-4">
                                <Link
                                    href={isEdit ? `/miso-repository/${item!.id}` : '/miso-repository'}
                                    className="rounded border border-gray-200 px-4 py-2 text-xs font-medium text-gray-600 hover:bg-gray-100"
                                >
                                    Cancel
                                </Link>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded bg-[#e63946] px-5 py-2 text-xs font-semibold text-white hover:bg-[#c1121f] disabled:opacity-60"
                                >
                                    {processing ? 'Uploading…' : isEdit ? 'Save Changes' : 'Upload File'}
                                </button>
                            </div>

                        </div>
                    </form>
                </div>

            </AppLayout>
        </>
    );
}

// ─── Form helpers ─────────────────────────────────────────────────────────────

function Label({ text, required }: { text: string; required?: boolean }) {
    return (
        <label className="mb-1.5 block text-xs font-medium text-gray-700">
            {text}{required && <span className="ml-0.5 text-red-500">*</span>}
        </label>
    );
}

function FieldError({ msg }: { msg?: string }) {
    if (!msg) return null;
    return <p className="mt-1 text-[10px] text-red-500">{msg}</p>;
}

function inputCls(error: boolean) {
    return cn(
        'w-full rounded border px-3 py-2 text-xs text-gray-700 focus:ring-1 focus:outline-none',
        error
            ? 'border-red-400 focus:border-red-400 focus:ring-red-200'
            : 'border-gray-200 focus:border-blue-400 focus:ring-blue-100',
    );
}

// ─── Icons ────────────────────────────────────────────────────────────────────

function ChevronLeftIcon({ className }: { className?: string }) {
    return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>;
}
function FileIcon({ className }: { className?: string }) {
    return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" /></svg>;
}
function UploadIcon({ className }: { className?: string }) {
    return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>;
}
