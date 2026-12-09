import AppLayout from '@/layouts/AppLayout';
import { cn } from '@/lib/utils';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useCallback, useState } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────

interface InventoryItem {
    id: number;
    asset_name: string;
    asset_number: string;
    classification: 'hardware' | 'software' | 'furniture' | 'other';
    category: string | null;
    brand_model: string | null;
    quantity: number;
    campus: string | null;
    office_department: string | null;
    status: 'active' | 'inactive' | 'disposed' | 'lost';
    condition: 'working' | 'for_repair' | 'defective' | 'for_disposal';
    received_by: string | null;
    custodian: string | null;
    image_url: string | null;
}

interface Paginated {
    data: InventoryItem[];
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
    campus?: string;
    classification?: string;
    status?: string;
    condition?: string;
    per_page?: string;
    [key: string]: string | undefined;
}

interface Props {
    items: Paginated;
    filters: Filters;
    campuses: string[];
    classifications: { value: string; label: string }[];
    statuses: { value: string; label: string }[];
    conditions: { value: string; label: string }[];
}

// ─── Style maps ───────────────────────────────────────────────────────────────

const CLASSIFICATION_STYLES: Record<string, string> = {
    hardware:  'bg-blue-100 text-blue-700',
    software:  'bg-purple-100 text-purple-700',
    furniture: 'bg-amber-100 text-amber-700',
    other:     'bg-gray-100 text-gray-600',
};

const CLASSIFICATION_ABBR: Record<string, string> = {
    hardware: 'HW', software: 'SW', furniture: 'FN', other: 'OT',
};

const STATUS_STYLES: Record<string, string> = {
    active:   'bg-emerald-100 text-emerald-700',
    inactive: 'bg-gray-100 text-gray-500',
    disposed: 'bg-red-100 text-red-600',
    lost:     'bg-orange-100 text-orange-600',
};

const CONDITION_STYLES: Record<string, string> = {
    working:      'text-emerald-600',
    for_repair:   'text-amber-600',
    defective:    'text-red-600',
    for_disposal: 'text-gray-500',
};

const CONDITION_LABELS: Record<string, string> = {
    working: 'Working', for_repair: 'For Repair',
    defective: 'Defective', for_disposal: 'For Disposal',
};

// ─── Main page ────────────────────────────────────────────────────────────────

export default function InventoryIndex({
    items, filters, campuses, classifications, statuses, conditions,
}: Props) {
    const { flash, auth } = usePage<{
        flash: { success: string | null };
        auth: { user: { role: string } | null };
    }>().props;

    const [search, setSearch]               = useState(filters.search ?? '');
    const [campus, setCampus]               = useState(filters.campus ?? '');
    const [classification, setClass]        = useState(filters.classification ?? '');
    const [status, setStatus]               = useState(filters.status ?? '');
    const [condition, setCondition]         = useState(filters.condition ?? '');

    const applyFilters = useCallback((overrides: Partial<Filters> = {}) => {
        router.get('/miso-inventory', {
            search, campus, classification, status, condition, ...overrides,
        }, { preserveState: true, replace: true });
    }, [campus, classification, condition, search, status]);

    const { data, from, to, total, links, current_page, last_page, per_page } = items;

    return (
        <>
            <Head title="MISO Inventory" />
            <AppLayout title="Asset Inventory Catalog">

                {/* Flash */}
                {flash?.success && (
                    <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                        {flash.success}
                    </div>
                )}

                {/* Page header */}
                <div className="mb-5 flex items-start justify-between">
                    <div>
                        <h2 className="text-xl font-bold text-gray-800">MISO Inventory</h2>
                        <p className="mt-0.5 text-xs text-gray-500">
                            Track and manage all ICT assets, equipment, and furniture.
                        </p>
                    </div>
                    <Link
                        href="/miso-inventory/create"
                        className="flex items-center gap-1.5 rounded bg-[#e63946] px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#c1121f]"
                    >
                        <PlusIcon className="h-3.5 w-3.5" />
                        Add Asset
                    </Link>
                </div>

                {/* Filters */}
                <div className="mb-5 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                    <div className="mb-3 relative">
                        <SearchIcon className="absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search asset name, number, category, recipient…"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                            className="w-full rounded border border-gray-200 py-2 pr-3 pl-8 text-xs text-gray-700 focus:border-blue-400 focus:ring-1 focus:ring-blue-400 focus:outline-none"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        <div>
                            <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-gray-500">Campus</label>
                            <select value={campus}
                                onChange={(e) => { setCampus(e.target.value); applyFilters({ campus: e.target.value }); }}
                                className="w-full rounded border border-gray-200 px-2 py-1.5 text-xs text-gray-700 focus:outline-none">
                                <option value="">All Campuses</option>
                                {campuses.map((c) => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-gray-500">Classification</label>
                            <select value={classification}
                                onChange={(e) => { setClass(e.target.value); applyFilters({ classification: e.target.value }); }}
                                className="w-full rounded border border-gray-200 px-2 py-1.5 text-xs text-gray-700 focus:outline-none">
                                <option value="">All</option>
                                {classifications.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-gray-500">Status</label>
                            <select value={status}
                                onChange={(e) => { setStatus(e.target.value); applyFilters({ status: e.target.value }); }}
                                className="w-full rounded border border-gray-200 px-2 py-1.5 text-xs text-gray-700 focus:outline-none">
                                <option value="">All</option>
                                {statuses.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-gray-500">Condition</label>
                            <select value={condition}
                                onChange={(e) => { setCondition(e.target.value); applyFilters({ condition: e.target.value }); }}
                                className="w-full rounded border border-gray-200 px-2 py-1.5 text-xs text-gray-700 focus:outline-none">
                                <option value="">All</option>
                                {conditions.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-100 text-xs">
                            <thead className="bg-gray-50">
                                <tr>
                                    {['Asset Tag / Name', 'Category & Type', 'Campus & Office',
                                      'Status & Condition', 'Received By / Custodian', 'Actions'].map((h) => (
                                        <th key={h} className={cn(
                                            'px-3 py-2.5 text-left text-[10px] font-semibold uppercase tracking-wide text-gray-500',
                                            h === 'Actions' && 'text-right',
                                        )}>
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {data.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="py-12 text-center text-xs text-gray-400">
                                            No inventory items found.
                                        </td>
                                    </tr>
                                ) : data.map((item) => (
                                    <tr key={item.id} className="hover:bg-gray-50">
                                        {/* Asset Tag / Name */}
                                        <td className="px-3 py-3">
                                            <div className="flex items-center gap-2.5">
                                                {item.image_url ? (
                                                    <img src={item.image_url} alt={item.asset_name}
                                                        className="h-9 w-9 flex-shrink-0 rounded border border-gray-200 object-cover" />
                                                ) : (
                                                    <div className={cn(
                                                        'flex h-9 w-9 flex-shrink-0 items-center justify-center rounded text-[10px] font-bold text-white',
                                                        CLASSIFICATION_STYLES[item.classification]?.replace('text-', 'text-').replace('bg-', 'bg-') ?? 'bg-gray-200',
                                                    )}>
                                                        <span className={cn('font-bold', CLASSIFICATION_STYLES[item.classification])}>
                                                            {CLASSIFICATION_ABBR[item.classification]}
                                                        </span>
                                                    </div>
                                                )}
                                                <div>
                                                    <p className="font-semibold text-gray-800">{item.asset_name}</p>
                                                    <p className="text-[10px] text-gray-400">{item.asset_number}</p>
                                                    <span className="text-[10px] text-gray-400">Qty: {item.quantity}</span>
                                                </div>
                                            </div>
                                        </td>

                                        {/* Category & Type */}
                                        <td className="px-3 py-3">
                                            <p className="text-gray-700">{item.category ?? '—'}</p>
                                            <span className={cn(
                                                'mt-0.5 inline-block rounded px-1.5 py-px text-[10px] font-bold uppercase tracking-wide',
                                                CLASSIFICATION_STYLES[item.classification],
                                            )}>
                                                {item.classification}
                                            </span>
                                        </td>

                                        {/* Campus & Office */}
                                        <td className="px-3 py-3">
                                            <p className="text-gray-700">{item.campus ?? '—'}</p>
                                            <p className="text-[10px] text-gray-400">{item.office_department ?? 'Unassigned Dept'}</p>
                                        </td>

                                        {/* Status & Condition */}
                                        <td className="px-3 py-3">
                                            <span className={cn(
                                                'inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize',
                                                STATUS_STYLES[item.status],
                                            )}>
                                                {item.status}
                                            </span>
                                            <p className={cn('mt-0.5 text-[10px] font-semibold uppercase tracking-wide', CONDITION_STYLES[item.condition])}>
                                                {CONDITION_LABELS[item.condition]}
                                            </p>
                                        </td>

                                        {/* Received By / Custodian */}
                                        <td className="px-3 py-3">
                                            <p className="font-medium text-gray-800">{item.received_by ?? '—'}</p>
                                            {item.custodian && (
                                                <p className="text-[10px] text-gray-400">Custodian: {item.custodian}</p>
                                            )}
                                        </td>

                                        {/* Actions */}
                                        <td className="px-3 py-3 text-right">
                                            <div className="flex items-center justify-end gap-3">
                                                <Link href={`/miso-inventory/${item.id}`}
                                                    className="font-medium text-blue-500 hover:text-blue-700">
                                                    View
                                                </Link>
                                                <Link href={`/miso-inventory/${item.id}/edit`}
                                                    className="font-medium text-gray-500 hover:text-gray-700">
                                                    Edit
                                                </Link>
                                                <button type="button"
                                                    className="font-medium text-red-500 hover:text-red-700"
                                                    onClick={() => {
                                                        if (confirm(`Delete "${item.asset_name}"? This cannot be undone.`)) {
                                                            router.delete(`/miso-inventory/${item.id}`);
                                                        }
                                                    }}>
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="flex items-center justify-between border-t border-gray-100 px-4 py-3">
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                            <span>Show</span>
                            <select value={per_page}
                                onChange={(e) => applyFilters({ per_page: e.target.value })}
                                className="rounded border border-gray-200 px-1.5 py-1 text-xs text-gray-700 focus:outline-none">
                                {[10, 15, 25, 50].map((n) => <option key={n} value={n}>{n}</option>)}
                            </select>
                            <span>Showing {from ?? 0}–{to ?? 0} of {total} entries</span>
                        </div>
                        <div className="flex items-center gap-1">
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
                </div>

                <p className="mt-6 text-center text-[10px] text-gray-400">
                    System developed by <strong className="text-gray-500">TEAM MISO</strong> · Saint Francis of Assisi College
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
